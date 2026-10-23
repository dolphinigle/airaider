// E-0012 round 3, Q2: ENCOUNTER DESIGN. Throwaway design tool: imports the sim (defaults = round-3 decided rules + Q1 DD-aligned math), owns no rules.
// Arms are buildQuest/buildPack options (SCHEMA 'Encounter-builder options') plus three local test rules, each spelled out below:
//   rulesPlus  q4's composition rule: at most one of each protect / setup / payoff / summon role per pack (Guard, Marker, Payoff, Summoner; Healer and Horror
//              are already ≤ 1). Rejection: a violating pack is rebuilt from a fresh rng (≤ 40 tries).
//   elite      one shown elite room: fight `at` rebuilt at mult × budget with stars '2-4' (free fill). optin: the player skips it when squad HP < optin.
//   kSquad     small squads: the best ordered k-subset of the designed 4 by mercs.teamScore (a squad built for k mercs, not the first k).
// Commands (each cell runs in its own process, 4 at a time, cached in raw/q2-cache/ by the cell JSON):
//   node exp/q2-encounters.mjs a|small|d|b|c|e|fam [n=600] [seed0=6000] [fn=700]      the batteries (a pack size, small squads, d pacing, b roster, c picking, e corpses)
//   node exp/q2-encounters.mjs camp [C=300]                                            campaign proxies (20-quest campaigns; no fights)
// Seeds: quests s = seed0+1 … seed0+n (fresh block 6001-6600; Q1 used ≤ 4200), buildQuest seed s·1009 + L·13, fight seed s·7919 + i (= lab.mjs), so arms are
// paired on squads and fight rng; packs differ by arm. Fight cells (one fight per regular pack, from full HP and from 30% HP) use seeds 6001-6700.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { withParams } from '../sim/params.mjs';
import * as E from '../sim/engine.mjs';
import { POLICIES } from '../sim/policy.mjs';
import { squad, teamScore } from '../sim/mercs.mjs';
import { setK, buildQuest, buildPack, budgetFor, rng, FAMILIES } from '../sim/enemies.mjs';
import { snap, fightMetrics, ci, mean } from '../sim/metrics.mjs';

const SELF = fileURLToPath(import.meta.url), RAW = path.join(path.dirname(SELF), '..', 'raw'), CACHE = path.join(RAW, 'q2-cache');
const args = process.argv.slice(2), cmd = args[0] || 'a';
const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const N = +(opt.n || 600), FN = +(opt.fn || 700), S0 = +(opt.seed0 ?? 6000);
const pct = (x, d = 0) => (x == null || isNaN(x) ? '-' : (100 * x).toFixed(d)), f1 = x => (x == null || isNaN(x) ? '-' : x.toFixed(1)), f2 = x => (x == null || isNaN(x) ? '-' : x.toFixed(2));
const sgn = (x, d = 0) => (isNaN(x) ? '-' : (x >= 0 ? '+' : '') + (100 * x).toFixed(d));

// ---------- quests for a cell
const PROTECT = ['Guard', 'Marker', 'Payoff', 'Summoner'];
const plusOK = p => PROTECT.every(rn => p.foes.filter(d => d.role === rn).length <= 1);
export function questFor(c, s) {
  const L = c.L, mercs = c.mercs || 4, seed = s * 1009 + L * 13, q0 = c.q || {};
  const opts = { boss: c.boss ?? 'random', kits: 'fixed', packs: 'rules', stars: 1, mercs, ...q0, seed };
  if (q0.rosterPerQuest) { opts.roster = 'bestiary'; opts.rosterSeed = s; }
  const q = buildQuest(L, c.nF ?? 3, opts), base = opts.budget ?? budgetFor(mercs);
  const again = (i, extra, rs) => buildPack(L, base * (extra.mult ?? opts.pacing?.[i] ?? 1), rng(rs), { ...opts, family: q.family, guest: q.guest,
    bodies: Array.isArray(opts.bodies) ? opts.bodies[i] ?? 'free' : opts.bodies, mult: opts.pacing?.[i] ?? 1, ...extra });
  if (c.rulesPlus && !opts.mash) q.fights.forEach((p, i) => { let t = 0, x = p; while (!plusOK(x) && t < 40) x = again(i, {}, seed * 31 + i * 1000 + ++t); q.fights[i] = x; });
  if (c.elite) { const { at, mult, stars } = c.elite; q.fights[at] = again(at, { mult, stars, bodies: 'free' }, seed ^ 0x5eed); q.elite = at; }
  q.all = [...q.fights.map(p => p.foes), ...(q.boss ? [q.boss.foes] : [])];
  return q;
}
// identity of a foe as a player meets it: family + role + its kit (names); stars shown separately
export const idOf = d => `${d.family}|${d.role}|${d.abilities.filter(a => a.name !== 'Flail').map(a => a.name).sort().join('+')}`;
const sqCache = new Map();
function squadOf(s, L, mode, k = 4) {
  const key = `${s}|${L}|${mode}|${k}`; if (sqCache.has(key)) return sqCache.get(key);
  const four = squad(s, L, mode); let best = four;
  if (k < 4) { let bv = -Infinity; const go = (pre, rest) => { if (pre.length === k) { const v = teamScore(pre); if (v > bv) { bv = v; best = pre; } return; } rest.forEach((d, i) => go([...pre, d], rest.filter((_, j) => j !== i))); }; go([], four); }
  sqCache.set(key, best); return best;
}
const hpShare = us => us.reduce((t, u) => t + u.hp, 0) / us.reduce((t, u) => t + u.maxHp, 0);
const backReach = us => us.filter(u => u.abilities.some(a => E.isAttack(a) && (!a.target.ranks || a.target.ranks.some(r => r >= 3)))).length / us.length;
// corpse / back-rank stats for one fight: foe damage to mercs by the foe's STARTING rank (3-4 vs 1-2), the round starting back-rankers die, merc hits on corpses
function rankStats(f, startIds) {
  const back = new Set(), o = { bd: 0, fd: 0, bk: [], ch: 0, ma: 0 }; let at = 1;
  for (const id of startIds) { const u = f.units[id]; if (at >= 3) back.add(id); at += u.size; }
  const died = {};
  for (const e of f.ev) {
    if (e.t === 'dmg' && e.src != null) { const s = f.units[e.src], t = f.units[e.id]; if (!s.merc && t.merc) back.has(e.src) ? (o.bd += e.n) : (o.fd += e.n); if (s.merc && t.corpse) o.ch++; }
    if (e.t === 'use' && e.side === 'm') o.ma++;
    if (e.t === 'death' && back.has(e.id)) died[e.id] = e.r;
  }
  for (const id of back) o.bk.push(died[id] ?? f.round + 1);
  return o;
}

// ---------- a quest cell: per quest { w won, fam, br backReach, F: per fight [win, hpLost, rounds, spike, slog, r1down, boss, startHp, idx, skipped] }
export function questCell(c) {
  setK(c.K || {}); const P = withParams({ ...(c.P || {}) }), L = c.L, mL = L + (c.off || 0), pol = POLICIES[c.pol || 'heuristic'], out = [];
  for (let s = c.seed0 + 1; s <= c.seed0 + c.n; s++) {
    const q = questFor(c, s), units = squadOf(s, mL, c.sq || 'designed', c.mercs || 4).map(d => E.mercUnit(d, P)), F = [], R = [];
    let won = true;
    for (let i = 0; i < q.all.length; i++) {
      const boss = !!q.boss && i === q.all.length - 1, st = hpShare(units);
      if (c.elite?.optin && q.elite === i && st < c.elite.optin) { F.push([1, 0, 0, 0, 0, 0, 0, +st.toFixed(3), i, 1]); continue; }
      const f = E.newFight({ mercs: units, foes: q.all[i], seed: s * 7919 + i, params: P, log: false, events: true }), s0 = snap(f), ids = [...f.lines.f];
      E.runFight(f, pol); const m = fightMetrics(f, s0);
      F.push([m.win ? 1 : 0, +m.hpLost.toFixed(4), m.rounds, m.spikes ? 1 : 0, m.slog ? 1 : 0, m.r1down ? 1 : 0, boss ? 1 : 0, +st.toFixed(3), i, 0]);
      if (c.rank && !boss) R.push(rankStats(f, ids));
      if (!m.win) { won = false; break; } E.betweenFights(units, P);
    }
    const p = q.fights; out.push({ w: won ? 1 : 0, fam: q.family, br: +backReach(units).toFixed(2), F, R: c.rank ? R : undefined,
      pk: p.map(x => [x.bodies, x.ranks, +(x.threat / x.budget).toFixed(3)]) });
  }
  return { c, qs: out };
}
// ---------- a fight cell: every regular pack of quest s fought once from full HP and once from 30% HP (fresh squads)
export function fightCell(c) {
  setK(c.K || {}); const P = withParams({ ...(c.P || {}) }), L = c.L, pol = POLICIES[c.pol || 'heuristic'], out = [];
  for (let s = c.seed0 + 1; s <= c.seed0 + c.n; s++) {
    const q = questFor({ ...c, boss: 'none' }, s);
    q.fights.forEach((p, i) => {
      const run = low => { const us = squadOf(s, L, c.sq || 'designed', c.mercs || 4).map(d => E.mercUnit(d, P)); if (low) for (const u of us) u.hp = Math.max(1, Math.round(low * u.maxHp));
        const f = E.newFight({ mercs: us, foes: p.foes, seed: s * 7919 + i, params: P, log: false, events: true }), s0 = snap(f); E.runFight(f, pol); return fightMetrics(f, s0); };
      const a = run(0), b = run(0.3);
      out.push({ s, i, fam: q.family, ids: p.foes.map(d => idOf(d) + '*' + d.star), w: a.win ? 1 : 0, h: +a.hpLost.toFixed(4), r: a.rounds, sp: a.spikes ? 1 : 0, sl: a.slog ? 1 : 0,
        lw: b.win ? 1 : 0, bo: p.bodies, ra: p.ranks, th: +(p.threat / p.budget).toFixed(3) });
    });
  }
  return { c, fs: out };
}

// ---------- parallel driver with a cache
function runCells(cells, par = +(opt.par || 4)) {
  fs.mkdirSync(CACHE, { recursive: true });
  const key = c => path.join(CACHE, crypto.createHash('sha1').update(JSON.stringify(c)).digest('hex').slice(0, 16) + '.json');
  return new Promise(res => {
    const out = new Array(cells.length); let next = 0, done = 0;
    const fin = () => { if (++done === cells.length) res(out); else go(); };
    const go = () => { if (next >= cells.length) return; const i = next++, kf = key(cells[i]);
      if (fs.existsSync(kf)) { out[i] = JSON.parse(fs.readFileSync(kf, 'utf8')); return setImmediate(fin); }
      const p = spawn(process.execPath, ['--max-old-space-size=4096', SELF, 'cell', JSON.stringify(cells[i])]); let buf = '';
      p.stdout.on('data', d => (buf += d)); p.stderr.on('data', d => process.stderr.write(d));
      p.on('close', () => { const line = buf.trim().split('\n').at(-1); out[i] = JSON.parse(line); fs.writeFileSync(kf, line); fin(); }); };
    if (!cells.length) res(out); else for (let k = 0; k < Math.min(par, cells.length); k++) go();
  });
}

// ---------- aggregation
const Q = (L, q, more = {}) => ({ kind: 'q', L, n: N, seed0: S0, q, ...more });
const FC = (L, q, more = {}) => ({ kind: 'f', L, n: FN, seed0: S0, q, ...more });
const quantile = (xs, p) => { const a = [...xs].sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(p * a.length))] : NaN; };
function aggQ(r) {
  const qs = r.qs, all = qs.flatMap(q => q.F.filter(x => !x[9])), reg = all.filter(x => !x[6]), boss = all.filter(x => x[6]);
  const rate = (xs, k) => mean(xs.map(x => x[k])), bs = qs.map(q => q.F.find(x => x[6])).filter(Boolean);
  return { n: qs.length, quest: mean(qs.map(q => q.w)), wins: qs.map(q => q.w), regWin: rate(reg, 0), regHp: rate(reg, 1), regR: rate(reg, 2), bossWin: rate(boss, 0), bossN: boss.length, bossR: rate(boss, 2),
    reach: bs.length / qs.length, bossSt: mean(bs.map(x => x[7])), spike: rate(all, 3), slog: rate(all, 4), r1: rate(all, 5), hpSd: Math.sqrt(mean(reg.map(x => (x[1] - rate(reg, 1)) ** 2))),
    hp90: quantile(reg.map(x => x[1]), 0.9), bodies: mean(qs.flatMap(q => q.pk.map(p => p[0]))), ranks: mean(qs.flatMap(q => q.pk.map(p => p[1]))), fill: mean(qs.flatMap(q => q.pk.map(p => p[2]))),
    skip: mean(qs.flatMap(q => q.F.filter(x => x[9]).map(() => 1)).concat(qs.map(() => 0))) };
}
function aggF(r) {
  const fs2 = r.fs, h = fs2.map(x => x.h);
  return { n: fs2.length, win: mean(fs2.map(x => x.w)), hp: mean(h), sd: Math.sqrt(mean(h.map(x => (x - mean(h)) ** 2))), p90: quantile(h, 0.9), over40: mean(h.map(x => (x > 0.4 ? 1 : 0))),
    low: mean(fs2.map(x => x.lw)), spike: mean(fs2.map(x => x.sp)), slog: mean(fs2.map(x => x.sl)), rounds: mean(fs2.map(x => x.r)), bodies: mean(fs2.map(x => x.bo)), ranks: mean(fs2.map(x => x.ra)), fill: mean(fs2.map(x => x.th)) };
}
const paired = (a, b) => { const k = Math.min(a.length, b.length), d = a.slice(0, k).map((w, i) => w - b[i]), m = mean(d), sd = Math.sqrt(mean(d.map(x => (x - m) ** 2)) * k / Math.max(1, k - 1)); return [m, 1.96 * sd / Math.sqrt(k)]; };
const pd = (a, b) => { const [m, h] = paired(a, b); return `${sgn(m)} ±${pct(h)}`; };
// predictability: R² of a leave-one-out prediction of a fight's full-HP cost from its roster (mean cost of other fights holding each foe identity+star)
function predict(fs2) {
  const y = fs2.map(x => x.h), g = mean(y), sum = {}, cnt = {}, ps = {};
  for (const x of fs2) for (const id of new Set(x.ids)) { sum[id] = (sum[id] || 0) + x.h; cnt[id] = (cnt[id] || 0) + 1; }
  const sig = x => [...x.ids].sort().join(','); for (const x of fs2) { const k = sig(x); (ps[k] ||= []).push(x.h); }
  let ssr = 0, sst = 0, ssrP = 0, sstP = 0, rep = 0, cov = 0;
  for (const x of fs2) {
    const ids = [...new Set(x.ids)], est = ids.map(id => (cnt[id] > 1 ? (sum[id] - x.h) / (cnt[id] - 1) : null)).filter(v => v != null);
    cov += est.length / ids.length; const p = est.length ? mean(est) : g; ssr += (x.h - p) ** 2; sst += (x.h - g) ** 2;
    const grp = ps[sig(x)]; if (grp.length > 1) { rep++; const pp = (grp.reduce((a, b) => a + b, 0) - x.h) / (grp.length - 1); ssrP += (x.h - pp) ** 2; sstP += (x.h - g) ** 2; }
  }
  return { r2: 1 - ssr / sst, cov: cov / fs2.length, rep: rep / fs2.length, r2pack: rep ? 1 - ssrP / sstP : NaN, ids: Object.keys(cnt).length };
}
const QH = 'arm                        lvl quest ±   boss reach bossSt regWin regHP hpSD hp90 rnds/boss spike slog r1  | bodies ranks fill';
const qline = (name, a, L) => `${name.padEnd(26)} ${String(L).padStart(3)}  ${pct(a.quest).padStart(3)} ±${pct(ci(a.quest, a.n))}  ${pct(a.bossWin).padStart(3)}  ${pct(a.reach).padStart(3)}   ${pct(a.bossSt).padStart(3)}   ${pct(a.regWin, 1).padStart(5)} ${pct(a.regHp).padStart(4)}  ${pct(a.hpSd).padStart(3)}  ${pct(a.hp90).padStart(3)}  ${f1(a.regR)}/${f1(a.bossR)}  ${pct(a.spike, 1).padStart(4)} ${pct(a.slog, 1).padStart(4)} ${pct(a.r1, 1).padStart(3)} | ${f2(a.bodies)}  ${f2(a.ranks)}  ${pct(a.fill)}`;
const FH = 'arm                        lvl   n   win  HP  sd  p90 >40%  low30win ±   spike slog rnds | bodies ranks fill';
const fline = (name, a, L) => `${name.padEnd(26)} ${String(L).padStart(3)} ${String(a.n).padStart(4)} ${pct(a.win, 1).padStart(5)} ${pct(a.hp).padStart(3)} ${pct(a.sd).padStart(3)}  ${pct(a.p90).padStart(3)}  ${pct(a.over40, 1).padStart(4)}   ${pct(a.low, 1).padStart(5)} ±${pct(ci(a.low, a.n), 1)}  ${pct(a.spike, 1).padStart(4)} ${pct(a.slog, 1).padStart(4)} ${f1(a.rounds)} | ${f2(a.bodies)}  ${f2(a.ranks)}  ${pct(a.fill)}`;

// one battery: arms × levels; heuristic designed always; naive (T4) and random squad (T5) at tLvls; fight cells at fLvls
async function battery(title, arms, { lvls = [1, 5, 10], tLvls = [1, 5, 10], fLvls = [1, 5, 10], base = null } = {}) {
  const cells = [], idx = [];
  for (const [name, q, more = {}] of arms) for (const L of lvls) {
    idx.push([name, L, 'h', cells.push(Q(L, q, more)) - 1]);
    if (tLvls.includes(L)) { idx.push([name, L, 'n', cells.push(Q(L, q, { ...more, pol: 'naive' })) - 1]); idx.push([name, L, 'r', cells.push(Q(L, q, { ...more, sq: 'random' })) - 1]); }
    if (fLvls.includes(L)) idx.push([name, L, 'f', cells.push(FC(L, q, more)) - 1]);
  }
  const rs = await runCells(cells), get = (nm, L, k) => { const x = idx.find(i => i[0] === nm && i[1] === L && i[2] === k); return x ? rs[x[3]] : null; };
  console.log(`\n=== ${title} · heuristic, designed squads · quests n=${N} (seeds ${S0 + 1}-${S0 + N}) · fight cells ${FN} quests' regular packs (full HP and 30% HP)`);
  console.log(QH); for (const L of lvls) { for (const [nm] of arms) console.log(qline(nm, aggQ(get(nm, L, 'h')), L)); console.log(''); }
  if (fLvls.length) { console.log(FH); for (const L of fLvls) { for (const [nm] of arms) { const f = get(nm, L, 'f'); if (f) console.log(fline(nm, aggF(f), L)); } console.log(''); } }
  console.log('paired quest Δ (± 95%): T4 = heuristic − naive, T5 = designed − random' + (base ? `, vs ${base} = this arm − ${base} (heuristic designed)` : ''));
  for (const L of lvls) for (const [nm] of arms) { const h = get(nm, L, 'h'), nv = get(nm, L, 'n'), rd = get(nm, L, 'r'), b0 = base && get(base, L, 'h');
    const parts = []; if (nv) parts.push(`T4 ${pd(aggQ(h).wins, aggQ(nv).wins)}`); if (rd) parts.push(`T5 ${pd(aggQ(h).wins, aggQ(rd).wins)}`); if (b0 && nm !== base) parts.push(`vs ${base} ${pd(aggQ(h).wins, aggQ(b0).wins)}`);
    if (parts.length) console.log(`  Lv${String(L).padEnd(3)}${nm.padEnd(26)} ${parts.join(' · ')}`); }
  return { rs, get };
}

// ---------- campaigns (no fights): 20 quests in a row at Lv 5, a random family per quest (as the lab); identity proxies
function campaign(arm, C = 300) {
  const out = { met: [], metQ: [], distinct: [], packs: [], rep10: [], repQ: [], byQ: Array(20).fill(0), byQn: Array(20).fill(0), fam: [] };
  for (let c = 1; c <= C; c++) {
    const seen = new Set(), seenQ = new Set(), sigs = new Map(); let met = 0, metQ = 0, tot = 0, rep = 0, repQ = 0, fights = 0;
    for (let k = 0; k < 20; k++) {
      const a = typeof arm === 'function' ? arm(k) : arm, q = questFor({ L: 5, q: a, boss: 'none', rulesPlus: a.rulesPlus }, 900000 + c * 101 + k), qSig = new Set(), thisQ = new Set();
      for (const p of q.fights) {
        const ids = p.foes.map(idOf), sig = p.foes.map(d => idOf(d) + '*' + d.star).sort().join(',');
        for (const id of ids) { tot++; if (seen.has(id)) met++; if (seenQ.has(id)) { metQ++; out.byQ[k]++; } out.byQn[k]++; thisQ.add(id); }
        ids.forEach(id => seen.add(id)); fights++; if (sigs.has(sig)) rep++; if (qSig.has(sig)) repQ++; sigs.set(sig, 1); qSig.add(sig);
      }
      thisQ.forEach(id => seenQ.add(id));
    }
    out.met.push(met / tot); out.metQ.push(metQ / tot); out.distinct.push(seen.size); out.packs.push(sigs.size); out.rep10.push(10 * rep / fights); out.repQ.push(10 * repQ / fights);
  }
  return { met: mean(out.met), metQ: mean(out.metQ), distinct: mean(out.distinct), packs: mean(out.packs), rep10: mean(out.rep10), repQ: mean(out.repQ),
    curve: [0, 1, 4, 9, 19].map(k => out.byQ[k] / out.byQn[k]) };
}

// ---------- the arms
const FREE = {}, DD3 = { pacing: [0.75, 0.75, 1], bodies: [3, 3, 'free'] };
const ROSTERS = [   // (b) all on DD3 structure (2 hallway fights of 3 bodies at 0.75 × budget + 1 room fight, free fill), so the mash draws hall + room groups
  ['gen role-kits', { ...DD3 }], ['gen dealt-per-foe', { ...DD3, kits: 'dealt' }], ['gen per-quest N6', { ...DD3, rosterPerQuest: true, rosterN: 6 }],
  ['bestiary N4', { ...DD3, roster: 'bestiary', rosterN: 4 }], ['bestiary N6', { ...DD3, roster: 'bestiary', rosterN: 6 }], ['bestiary N8', { ...DD3, roster: 'bestiary', rosterN: 8 }],
  ['bestiary N12', { ...DD3, roster: 'bestiary', rosterN: 12 }], ['mash K12', { ...DD3, mash: true, mashK: 12 }], ['mash K24', { ...DD3, mash: true, mashK: 24 }]];

const MAIN = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (!MAIN) {}
else if (cmd === 'cell') { const c = JSON.parse(args[1]); console.log(JSON.stringify(c.kind === 'f' ? fightCell(c) : questCell(c))); }
else if (cmd === 'a') {   // (a) pack size at equal budget (4 mercs)
  await battery('(a) pack size at equal threat budget (4 mercs, budget 4, 3 room fights + random boss)', [['free (fill by role mix)', FREE], ['bodies 2', { bodies: 2 }], ['bodies 3', { bodies: 3 }], ['bodies 4 (always full)', { bodies: 4 }]], { base: 'free (fill by role mix)' });
}
else if (cmd === 'amatch') {   // (a) cost-matched: budget × m per arm so the full-HP cost matches free's; fight cells only at Lv 5 → choose m
  const ms = String(opt.ms || '0.7,0.8,0.9,1,1.1,1.2').split(',').map(Number), cells = [], idx = [];
  for (const b of [2, 3, 4]) for (const m of ms) for (const L of [1, 5, 10]) idx.push([b, m, L, cells.push(FC(L, { bodies: b, budget: 4 * m }, { n: 300 })) - 1]);
  for (const L of [1, 5, 10]) idx.push(['free', 1, L, cells.push(FC(L, {}, { n: 300 })) - 1]);
  const rs = await runCells(cells); console.log('(a) cost match: full-HP fight cells, n=300 quests × 3 packs, budget 4 × m'); console.log('bodies   m    L   ' + FH.slice(27));
  for (const [b, m, L, i] of idx) console.log(`${String(b).padEnd(6)} ${String(m).padEnd(4)} ${String(L).padStart(3)} ` + fline('', aggF(rs[i]), L).slice(30));
}
else if (cmd === 'amatched') {   // (a) quest battery at the matched budgets (opt mb='2:0.8,3:0.9,4:1')
  const mb = Object.fromEntries(String(opt.mb || '2:0.85,3:0.9,4:1').split(',').map(x => x.split(':').map(Number)));
  await battery(`(a') pack size at MATCHED regular-fight cost (budget 4 × ${JSON.stringify(mb)})`, [['free (fill by role mix)', FREE], ...[2, 3, 4].map(b => [`bodies ${b} ×${mb[b]}`, { bodies: b, budget: 4 * mb[b] }])], { base: 'free (fill by role mix)' });
}
else if (cmd === 'smatch') {   // small squads: budget × m for 2 mercs (bodies free/1/2), fight cells at Lv 5 → the budget that gives a 4-merc fight shape
  const ms = String(opt.ms || '1,1.25,1.5,1.75,2').split(',').map(Number), cells = [], idx = [], B2 = budgetFor(2);
  for (const b of ['free', 1, 2]) for (const m of ms) idx.push([b, m, cells.push(FC(5, { ...(b === 'free' ? {} : { bodies: b }), budget: B2 * m }, { n: 300, mercs: 2 })) - 1]);
  const rs = await runCells(cells); console.log(`small squads cost match: 2 mercs, Lv 5, full-HP fight cells (n=300 quests × 3 packs), budget ${B2.toFixed(2)} × m`); console.log('bodies   m    ' + FH.slice(27));
  for (const [b, m, i] of idx) console.log(`${String(b).padEnd(6)} ${String(m).padEnd(5)}` + fline('', aggF(rs[i]), 5).slice(26));
}
else if (cmd === 'small') {   // (a) small squads: 1 and 2 mercs (squads built for k mercs), budget budgetFor(k)
  const arms = [], L5 = [1, 5, 10];
  for (const k of [2, 1]) for (const b of k === 2 ? ['free', 1, 2, 3] : ['free', 1, 2]) arms.push([`${k} merc${k > 1 ? 's' : ''} bodies ${b}`, b === 'free' ? {} : { bodies: b }, { mercs: k }]);
  await battery('(a) small squads (budget 4·(k/4)^1.5: 2 mercs 1.41, 1 merc 0.5; boss scaled the same)', arms, { lvls: L5, tLvls: [5], fLvls: [5] });
}
else if (cmd === 'd') {   // (d) pacing
  const arms = [
    ['flat 1/1/1', { pacing: [1, 1, 1] }], ['rising .8/1/1.2', { pacing: [0.8, 1, 1.2] }], ['front 1.2/1/.8', { pacing: [1.2, 1, 0.8] }],
    ['elite .8/.8/E1.4', { pacing: [0.8, 0.8, 1] }, { elite: { at: 2, mult: 1.4, stars: '2-4' } }], ['elite opt-in <50% skip', { pacing: [0.8, 0.8, 1] }, { elite: { at: 2, mult: 1.4, stars: '2-4', optin: 0.5 } }],
    ['DD3 hall,hall,room', DD3], ['DD4 hall×3,room', { pacing: [0.75, 0.75, 0.75, 1], bodies: [3, 3, 3, 'free'] }, { nF: 4 }]];
  if (opt.more) arms.push(['elite opt-in <75% skip', { pacing: [0.8, 0.8, 1] }, { elite: { at: 2, mult: 1.4, stars: '2-4', optin: 0.75 } }],
    ['DD4 halls .85', { pacing: [0.85, 0.85, 0.85, 1], bodies: [3, 3, 3, 'free'] }, { nF: 4 }], ['DD5 hall×4,room', { pacing: [0.75, 0.75, 0.75, 0.75, 1], bodies: [3, 3, 3, 3, 'free'] }, { nF: 5 }],
    ['DD5 halls .85', { pacing: [0.85, 0.85, 0.85, 0.85, 1], bodies: [3, 3, 3, 3, 'free'] }, { nF: 5 }]);
  const { get } = await battery('(d) pacing across a quest (regular fights; boss random; budget multipliers per fight)', arms, { base: 'flat 1/1/1', tLvls: [5], fLvls: [] });
  console.log('\nper fight position (Lv 1/5/10): HP lost % · spike % · skipped % of quests, for fights 1..n, then the boss (HP at entry %)');
  for (const L of [1, 5, 10]) for (const [nm] of arms) { const qs = get(nm, L, 'h').qs, nF = Math.max(...qs.map(q => q.F.length)), cols = [];
    for (let i = 0; i < nF; i++) { const xs = qs.map(q => q.F.find(x => x[8] === i)).filter(Boolean), run = xs.filter(x => !x[9]); cols.push(`${i + 1}${run.length && run[0][6] ? 'B' : ''}: ${pct(mean(run.map(x => x[1])))} ${pct(mean(run.map(x => x[3])), 1)}${xs.some(x => x[9]) ? ' skip ' + pct(xs.filter(x => x[9]).length / qs.length) : ''}${run.length && run[0][6] ? ' entry ' + pct(mean(run.map(x => x[7]))) : ''}`); }
    console.log(`  Lv${String(L).padEnd(3)}${nm.padEnd(26)} ${cols.join(' | ')}`); }
}
else if (cmd === 'b') {   // (b) roster
  const { rs, get } = await battery('(b) roster: generated vs fixed bestiary vs mash (all on DD3: hall, hall, room)', ROSTERS, { base: 'gen role-kits', tLvls: [5], fLvls: [1, 5, 10] });
  console.log('\npredictability from the roster (full-HP fight cells; LOO): R² per-foe = each foe identity+star\'s mean cost in other fights; cov = share of a fight\'s foes seen elsewhere; rep = share of fights whose exact pack recurs; R² pack = from that pack\'s other fights');
  for (const L of [1, 5, 10]) for (const [nm] of ROSTERS) { const p = predict(get(nm, L, 'f').fs); console.log(`  Lv${String(L).padEnd(3)}${nm.padEnd(22)} R² per-foe ${f2(p.r2).padStart(5)} · cov ${pct(p.cov).padStart(3)}% · identities ${String(p.ids).padStart(5)} · rep ${pct(p.rep).padStart(3)}% · R² pack ${f2(p.r2pack)}`); }
}
else if (cmd === 'c') {   // (c) how the engine picks: rules, families, memory (on DD3)
  await battery('(c) how the engine picks (DD3 structure; roster bestiary N6 unless named)', [
    ['bestiary N6', { ...DD3, roster: 'bestiary', rosterN: 6 }], ['bestiary N6 + memory 2', { ...DD3, roster: 'bestiary', rosterN: 6, memory: 2 }],
    ['bestiary N6 + rulesPlus', { ...DD3, roster: 'bestiary', rosterN: 6 }, { rulesPlus: true }], ['bestiary N6 + 2 families', { ...DD3, roster: 'bestiary', rosterN: 6, families: 2 }],
    ['gen role-kits + rulesPlus', { ...DD3 }, { rulesPlus: true }], ['gen role-kits', { ...DD3 }], ['mash K24 + memory 2', { ...DD3, mash: true, mashK: 24, memory: 2 }]], { base: 'bestiary N6', tLvls: [5], fLvls: [5] });
}
else if (cmd === 'fam') {   // (c) family as a difficulty dial: each family fixed, Lv 1/5/10
  await battery('(c) family = difficulty? each family fixed (DD3, bestiary N6)', Object.keys(FAMILIES).map(fm => [fm, { ...DD3, roster: 'bestiary', rosterN: 6, family: fm }]), { tLvls: [5], fLvls: [] });
}
else if (cmd === 'fam2') {   // the family dial on the lab's default structure (3 room fights, generated role kits), Lv 5, and with families 2
  await battery('(c) family = difficulty? each family fixed, lab default structure (flat, generated role kits) and + guest family', [...Object.keys(FAMILIES).map(fm => [fm, { family: fm }]),
    ...Object.keys(FAMILIES).map(fm => [fm + ' + guest', { ...DD3, roster: 'bestiary', rosterN: 6, family: fm, families: 2 }])], { lvls: [5], tLvls: [], fLvls: [] });
}
else if (cmd === 'e') {   // (e) corpses
  const { get } = await battery('(e) corpses (DD: a dead foe holds its ranks 2 rounds or until hit) · DD3 · bestiary N6', [['corpses off', { ...DD3, roster: 'bestiary', rosterN: 6 }, { rank: true }], ['corpses on', { ...DD3, roster: 'bestiary', rosterN: 6 }, { rank: true, P: { corpses: true } }]], { base: 'corpses off', fLvls: [5] });
  console.log('\nback-rank threat and reach dependence (regular fights; foes by STARTING rank; squads by share of mercs with an attack reaching rank 3-4)');
  for (const L of [1, 5, 10]) for (const sq of ['h', 'r']) for (const nm of ['corpses off', 'corpses on']) {
    const qs = get(nm, L, sq).qs, R = qs.flatMap(q => q.R), bd = mean(R.map(x => x.bd)), fd = mean(R.map(x => x.fd)), bk = mean(R.flatMap(x => x.bk)), ch = R.reduce((t, x) => t + x.ch, 0) / R.reduce((t, x) => t + x.ma, 0);
    const lo = qs.filter(q => q.br <= 0.5), hi = qs.filter(q => q.br > 0.5);
    console.log(`  Lv${String(L).padEnd(3)}${(sq === 'h' ? 'designed' : 'random').padEnd(9)}${nm.padEnd(12)} back-rank foe dmg/fight ${f1(bd)} (front ${f1(fd)}, back share ${pct(bd / (bd + fd))}%) · back-rankers die round ${f2(bk)} · merc actions on corpses ${pct(ch, 1)}% · quest by reach: ≤½ ${pct(mean(lo.map(q => q.w)))}% (n ${lo.length}) / >½ ${pct(mean(hi.map(q => q.w)))}% (n ${hi.length})`);
  }
}
else if (cmd === 'camp') {   // campaign proxies
  const C = +(opt.C || 300), arms = [...ROSTERS, ['gen role-kits + memory 2', { ...DD3, memory: 2 }], ['bestiary N6 + memory 2', { ...DD3, roster: 'bestiary', rosterN: 6, memory: 2 }],
    ['mash K24 + memory 2', { ...DD3, mash: true, mashK: 24, memory: 2 }], ['bestiary N6 + 2 families', { ...DD3, roster: 'bestiary', rosterN: 6, families: 2 }],
    ['mixed: mash K12 q1-10, bestiary N6 q11-20', k => (k < 10 ? { ...DD3, mash: true, mashK: 12 } : { ...DD3, roster: 'bestiary', rosterN: 6 })]];
  console.log(`campaign proxies: ${C} campaigns × 20 quests × 3 regular fights at Lv 5, a random family per quest (5 families). met = share of foe instances whose identity (family+role+kit) the player met before in this campaign (any earlier fight / an earlier quest); curve = met-in-an-earlier-quest at quests 1/2/5/10/20; distinct = foe identities seen; packs = distinct exact packs (identities + stars); repeats per 10 fights of an exact pack seen earlier in the campaign / in the same quest`);
  console.log('arm                                        met  metQ  curve q1/2/5/10/20      distinct packs rep/10 inQuest/10');
  for (const [nm, a] of arms) { const x = campaign(a, C); console.log(`${nm.padEnd(42)} ${pct(x.met).padStart(4)} ${pct(x.metQ).padStart(4)}   ${x.curve.map(v => pct(v).padStart(3)).join(' ')}       ${f1(x.distinct).padStart(6)} ${f1(x.packs).padStart(5)} ${f2(x.rep10).padStart(5)}  ${f2(x.repQ).padStart(5)}`); }
}
else console.log('commands: a | amatch | amatched | small | d | b | c | fam | e | camp   (see the header)');
