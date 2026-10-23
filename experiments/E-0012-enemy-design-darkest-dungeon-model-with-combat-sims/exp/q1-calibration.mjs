// E-0012 round 3, Q1: DD-aligned calibration. Throwaway design tool: imports the sim, owns no rules (arms are K/P overrides, each fully spelled out).
//   (A) current math: the level slope on foe DAMAGE (K.dmgPerLv), uniform role HP weights, boss 1.5 packs, no heal cap.
//   (B) DD-aligned math (research/dd-encounters-and-math.md A.4-A.5): the slope on foe HP (K.hpSlope, D-0069 "foes scale by HP"), foe hit a flat share of merc HP,
//       HP weights by DD size class (K.hpClass), boss ~2 packs, merc heals capped vs the target's max HP (P.healCap 0.2 single / 0.1 area).
//   node exp/q1-calibration.mjs grid arm=A|B lvls=1,5,10 n=600 seed0=2400 [dmg=..] [dmgPerLv=..] [hpSlope=..] [bossHp=..] [bossDmg=..] [hp=..]   comma lists = axes
//   node exp/q1-calibration.mjs bossmech arm=B lvl=10 n=600 seed0=3000 [k=..] [p=..] [sc=..]   boss fights by mechanic: win, rounds, slog, 20-round caps
//   sc=0.15 (grid/final/bossmech): test option, every merc heal AND shield card (ally and self) sized ≤ sc × max HP (capSustain; the engine's P.healCap caps only ally heals)
//   node exp/q1-calibration.mjs final arm=A|B [k='{"dmg":0.25}'] lvls=1,3,5,8,10 n=600 seed0=3000 rn=120 rl=1,5,10   full battery (targets, T4-T7, C8, kill-before-acting, debuff worth)
// Quests = lab.mjs's (buildQuest(L, 3, random boss, fixed kits, rule packs, 1★), seed s*1009+L*13) → paired across cells with the same seeds.
// Each cell runs in its own process (4 at a time) and is cached in raw/q1-cache/ (key = the cell JSON), so a battery can be run in chunks and re-assembled.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { withParams } from '../sim/params.mjs';
import * as E from '../sim/engine.mjs';
import { POLICIES } from '../sim/policy.mjs';
import { squad } from '../sim/mercs.mjs';
import { K, setK, H, F, M, mercHP, buildQuest, roleHp, DD_MATH } from '../sim/enemies.mjs';
import { snap, fightMetrics, aggQuests, ci, mean, runQuestM } from '../sim/metrics.mjs';

const SELF = fileURLToPath(import.meta.url), CACHE = path.join(path.dirname(SELF), '..', 'raw', 'q1-cache');
const args = process.argv.slice(2), cmd = args[0] || 'final';
const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const pct = (x, d = 0) => (x == null || isNaN(x) ? '-' : (100 * x).toFixed(d)), f1 = x => (x == null || isNaN(x) ? '-' : x.toFixed(1)), f2 = x => (x == null || isNaN(x) ? '-' : x.toFixed(2));
const sgn = (x, d = 0) => (x >= 0 ? '+' : '') + (100 * x).toFixed(d);

// ---------- the two arms, every knob spelled out (independent of the files' current defaults)
export const ARMS = {
  A: { K: { hp: 2.6, dmg: 0.25, dmgPerLv: 0.025, hpSlope: 0, hpClass: null, bossHp: 1.5, bossDmg: 0.75 }, P: { healCap: 0 } },
  B: { K: { hp: 2.6, dmg: 0.25, dmgPerLv: 0, hpSlope: 0.025, hpClass: DD_MATH.k.hpClass, bossHp: 2.0, bossDmg: 0.75 }, P: { healCap: 0.2 } },
};
const ROLES_SHOWN = ['Fodder', 'Skirmisher', 'Striker', 'Bruiser', 'Guard', 'Brute'];

// C8 shape: merc damage per attack action, foe damage per attack action, mitigation (share of damage taken undone by heals + shields)
function shape(f, s0) {
  const o = { mAct: 0, mDmg: 0, fAct: 0, fDmg: 0, taken: 0 };
  const isAtk = (u, n) => { const ab = u.abilities.find(a => a.name === n); return ab && E.isAttack(ab); };
  for (const e of f.ev) {
    const u = f.units[e.id];
    if (e.t === 'use' && u && isAtk(u, e.ab)) u.merc ? o.mAct++ : o.fAct++;
    if (e.t === 'dmg' && !e.dot && e.src != null) { const s = f.units[e.src]; if (s.merc && !u.merc) o.mDmg += e.n; if (!s.merc && u.merc) o.fDmg += e.n; }
    if (e.t === 'dmg' && u?.merc) o.taken += e.n;
  }
  const net = f.units.filter(u => u.merc).reduce((s, u) => s + s0[u.id].hp - u.hp, 0); o.mitig = o.taken ? Math.max(0, (o.taken - net) / o.taken) : 0; return o;
}
// kill before acting: per starting foe of a regular fight, did it die before its first own turn (a stunned lost turn is not acting)? per round: died before acting that round
function kba(f, ids, acc) {
  const turned = new Set(), turnedR = new Set(); let r = 0;
  for (const e of f.ev) {
    if (e.t === 'round') { r = e.r; turnedR.clear(); }
    if (e.t === 'turn') { turned.add(e.id); turnedR.add(e.id); }
    if (e.t === 'death' && ids.includes(e.id)) { const role = f.units[e.id].d.role, a = (acc[role] ||= { n: 0, died: 0, first: 0, round: 0 }); a.died++; if (!turned.has(e.id)) a.first++; if (!turnedR.has(e.id)) a.round++; }
  }
  for (const id of ids) { const role = f.units[id].d.role; (acc[role] ||= { n: 0, died: 0, first: 0, round: 0 }).n++; }
}
// test option sc (cell.sustainCap): DD's "sustain stays a flat share of max HP" applied to EVERY merc heal and shield card (ally and self), not only ally heals
// (P.healCap): each card's heal / shield power is scaled down so its expected amount (coins × heads chance × power, × healSize for heals) is ≤ sc × the merc's
// max HP (area cards half that). A card-level stand-in for an engine rule (the engine caps only ally heals); used to test why B slogs at high level.
function capSustain(d, sc, P) {
  const p = Math.max(P.headsClamp[0], Math.min(P.headsClamp[1], P.headsBase + P.lukPerPoint * (d.attrs.LUK - 10))), hp = P.mercHpBase + P.mercHpPerCon * (d.attrs.CON - 10);
  const fix = ab => { if (!['ally', 'self'].includes(ab.target?.side) || !(ab.heal || ab.shield)) return ab; const cap = sc * hp * (ab.target.area === 'all' ? 0.5 : 1), c = E.coinsFor(d, ab) * p * P.hit, o = { ...ab };
    if (ab.heal && c * ab.heal * (P.healMeter === 'size' ? P.healSize : 1) > cap) o.heal = +(cap / (c * (P.healMeter === 'size' ? P.healSize : 1))).toFixed(3);
    if (ab.shield && c * ab.shield > cap) o.shield = +(cap / c).toFixed(3); return o; };
  return { ...d, abilities: d.abilities.map(fix) };
}
const sqCache = new Map(), squadOf = (s, L, mode) => { const k = `${s}|${L}|${mode}`; if (!sqCache.has(k)) sqCache.set(k, squad(s, L, mode)); return sqCache.get(k); };
export function runCell(c) {
  const arm = ARMS[c.arm]; setK({ ...arm.K, ...(c.K || {}) });
  const P = withParams({ ...arm.P, ...(c.P || {}) }), mL = c.L + (c.off || 0), N = c.n || 200, seed0 = c.seed0 || 0;
  if (mL < 1 || mL > 12) return { c, skip: true };
  const qs = [], sh = [], kb = {}, pk = { n: 0, bodies: 0, hp: 0 }, t0 = performance.now();
  for (let s = 1 + seed0; s <= N + seed0; s++) {
    const q = buildQuest(c.L, 3, { boss: 'random', kits: 'fixed', packs: 'rules', stars: 1, seed: s * 1009 + c.L * 13, mercs: 4 }), fights = q.all;
    for (const p of q.fights) { pk.n++; pk.bodies += p.foes.length; pk.hp += p.foes.reduce((t, d) => t + d.hp, 0); }
    const units = squadOf(s, mL, c.sq || 'designed').map(d => E.mercUnit(c.sustainCap ? capSustain(d, c.sustainCap, P) : d, P)), out = [];
    for (let i = 0; i < fights.length; i++) {
      const f = E.newFight({ mercs: units, foes: fights[i], seed: s * 7919 + i, params: P, log: false, events: true }), s0 = snap(f);
      const ids = f.units.filter(u => !u.merc).map(u => u.id), boss = !!q.boss && i === fights.length - 1;
      E.runFight(f, POLICIES[c.pol || 'heuristic']); const m = fightMetrics(f, s0); m.boss = boss; m.cap = f.result === 'cap'; out.push(m);
      const x = shape(f, s0); x.boss = boss; sh.push(x); if (!boss) kba(f, ids, kb);
      if (!m.win) break; E.betweenFights(units, P);
    }
    const tot = units.reduce((a, u) => a + u.maxHp, 0);
    qs.push({ won: out.length === fights.length && out.at(-1).win, fights: out, hpEnd: units.reduce((a, u) => a + u.hp, 0) / tot, stressEnd: mean(units.map(u => u.stress)) });
  }
  const a = aggQuests(qs), sum = (xs, k) => xs.reduce((s, x) => s + x[k], 0);
  const shp = xs => ({ mAct: sum(xs, 'mAct'), mDmg: sum(xs, 'mDmg'), fAct: sum(xs, 'fAct'), fDmg: sum(xs, 'fDmg'), mitigS: sum(xs, 'mitig'), k: xs.length });
  const strip = g => { const { n, win, rounds, hpLost, downs, dd, stress, spike, lock, slog, r1down, held } = g; return { n, win, rounds, hpLost, downs, dd, stress, spike, lock, slog, r1down, held }; };
  const caps = qs.flatMap(q => q.fights).filter(m => m.cap).length;
  return { c, n: N, wins: qs.map(q => (q.won ? 1 : 0)), reg: strip(a.reg), boss: strip(a.boss), all: strip(a.all), caps, hpEnd: a.hpEnd, stressEnd: a.stressEnd,
    shape: { reg: shp(sh.filter(x => !x.boss)), boss: shp(sh.filter(x => x.boss)) }, kb, pk,
    lv: { H: H(c.L), F: F(c.L), M: M(c.L), mercHP: mercHP(c.L), hpW: Object.fromEntries(ROLES_SHOWN.map(r => [r, roleHp(r)])), bossHp: K.bossHp }, ms: (performance.now() - t0) / N };
}
// merge chunks of the same cell (rollout runs in chunks)
function mergeR(a, b) {
  const w = (x, y, na, nb) => (isNaN(x) ? y : isNaN(y) ? x : (x * na + y * nb) / Math.max(1, na + nb));
  const g = (A, B) => Object.fromEntries(Object.keys(A).map(k => [k, k === 'n' ? A.n + B.n : w(A[k], B[k], A.n, B.n)]));
  const sh = (A, B) => Object.fromEntries(Object.keys(A).map(k => [k, A[k] + B[k]]));
  return { ...a, n: a.n + b.n, wins: [...a.wins, ...b.wins], reg: g(a.reg, b.reg), boss: g(a.boss, b.boss), all: g(a.all, b.all), caps: a.caps + b.caps,
    shape: { reg: sh(a.shape.reg, b.shape.reg), boss: sh(a.shape.boss, b.shape.boss) }, c: { ...a.c, n: a.n + b.n, seed0: Math.min(a.c.seed0, b.c.seed0) } };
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
      const p = spawn(process.execPath, [SELF, 'cell', JSON.stringify(cells[i])]); let buf = '';
      p.stdout.on('data', d => (buf += d)); p.stderr.on('data', d => process.stderr.write(d));
      p.on('close', () => { const line = buf.trim().split('\n').at(-1); out[i] = JSON.parse(line); fs.writeFileSync(kf, line); fin(); }); };
    if (!cells.length) res(out); else for (let k = 0; k < Math.min(par, cells.length); k++) go();
  });
}
const lvls = (d = '1,3,5,8,10') => String(opt.lvls || d).split(',').map(Number), N = +(opt.n || 600), seed0 = +(opt.seed0 ?? 2400), arm = opt.arm || 'A';
const kOver = () => JSON.parse(opt.k || '{}'), pOver = () => JSON.parse(opt.p || '{}');
const paired = (a, b) => { const k = Math.min(a.wins.length, b.wins.length), d = a.wins.slice(0, k).map((w, i) => w - b.wins[i]), m = mean(d), sd = Math.sqrt(mean(d.map(x => (x - m) ** 2)) * k / Math.max(1, k - 1)); return [m, 1.96 * sd / Math.sqrt(k)]; };
const pd = (a, b) => { const [m, h] = paired(a, b); return `${sgn(m)} ±${pct(h)}`; };
const qr = r => mean(r.wins), band = (x, lo, hi) => (x < lo ? '↓' : x > hi ? '↑' : ' ');
const HEAD = 'cell                         lvl  quest ±   boss  regWin regHP  rnds/boss  spike lock slog bslog r1dn caps | kill/die mitig | ms/q';
function line(name, r) {
  const g = r.reg, b = r.boss, s = r.shape.reg, q = qr(r);
  return `${name.padEnd(28)} ${String(r.c.L).padStart(3)}  ${pct(q).padStart(4)}${band(q, .6, .8)}±${pct(ci(q, r.n))} ${pct(b.win).padStart(4)}${band(b.win, .7, .85)} ${pct(g.win, 1).padStart(5)} ${pct(g.hpLost).padStart(4)}${band(g.hpLost, .15, .35)} ${f1(g.rounds).padStart(4)}/${f1(b.rounds).padEnd(4)}${band(b.rounds, 6, 10)} ${pct(r.all.spike, 1).padStart(4)} ${pct(r.all.lock, 1).padStart(4)} ${pct(r.all.slog, 1).padStart(4)} ${pct(b.slog, 1).padStart(5)} ${pct(r.all.r1down, 1).padStart(4)} ${String(r.caps).padStart(4)} | ${f1(r.lv.H / (s.mDmg / s.mAct))}/${f1(r.lv.mercHP / (s.fDmg / s.fAct))} ${pct(s.mitigS / s.k).padStart(4)} | ${r.ms.toFixed(0)}`;
}
// fit score for a grid row set: distance of quest and boss from the band centres (70, 77.5), plus penalties outside T1/T2/T7
const score = rs => mean(rs.map(r => { const q = qr(r), b = r.boss, g = r.reg; return (q - 0.70) ** 2 + (b.win - 0.775) ** 2 + 0.5 * (Math.max(0, 6 - b.rounds) + Math.max(0, b.rounds - 10)) ** 2 / 100 + 4 * Math.max(0, r.all.slog - 0.02) ** 2 + 4 * Math.max(0, 0.15 - g.hpLost) ** 2; }));

const MAIN = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (!MAIN) {}
else if (cmd === 'cell') console.log(JSON.stringify(runCell(JSON.parse(args[1]))));
else if (cmd === 'grid') {
  const base = ARMS[arm].K, ax = k => (opt[k] != null ? String(opt[k]).split(',').map(Number) : [base[k]]), cells = [], names = [];
  const combos = []; for (const hp of ax('hp')) for (const dmg of ax('dmg')) for (const dmgPerLv of ax('dmgPerLv')) for (const hpSlope of ax('hpSlope')) for (const bossHp of ax('bossHp')) for (const bossDmg of ax('bossDmg')) combos.push({ hp, dmg, dmgPerLv, hpSlope, bossHp, bossDmg });
  for (const k of combos) for (const L of lvls('1,5,10')) { cells.push({ arm, L, pol: 'heuristic', sq: 'designed', n: N, seed0, K: k, P: pOver(), ...(opt.sc ? { sustainCap: +opt.sc } : {}) }); names.push(Object.entries(k).filter(([q, v]) => v !== base[q] || opt[q]).map(([q, v]) => `${q} ${v}`).join(' ') || 'base'); }
  const rs = await runCells(cells);
  console.log(`GRID arm ${arm}${opt.sc ? ' · sustain cap ' + opt.sc : ''} · heuristic · designed · n=${N} (seeds ${seed0 + 1}-${seed0 + N}) · base K ${JSON.stringify({ ...base, hpClass: base.hpClass ? 'DD' : null })} P ${JSON.stringify({ ...ARMS[arm].P, ...pOver() })}`); console.log(HEAD);
  rs.forEach((r, i) => { if (i && names[i] !== names[i - 1]) console.log(`   fit ${(1000 * score(rs.filter((x, j) => names[j] === names[i - 1]))).toFixed(1)}\n`); console.log(line(names[i], r)); });
  console.log(`   fit ${(1000 * score(rs.filter((x, j) => names[j] === names.at(-1)))).toFixed(1)}`);
  const by = [...new Set(names)].map(nm => [nm, score(rs.filter((x, j) => names[j] === nm))]).sort((a, b) => a[1] - b[1]);
  console.log('\nbest fits (lower = closer to quest 70 / boss 77.5 at every level, penalties outside T1 boss 6-10, slog 2%, HP 15%):'); by.slice(0, 6).forEach(([nm, s]) => console.log(`  ${(1000 * s).toFixed(1).padStart(6)}  ${nm}`));
}
else if (cmd === 'final') {
  const Ls = lvls(), rn = +(opt.rn || 120), cells = [], tag = [], s0 = +(opt.seed0 ?? 3000), Kx = kOver(), Px = pOver(), DL = String(opt.dl || '1,5,10').split(',').map(Number);
  const add = (t, c) => { cells.push({ arm, pol: 'heuristic', sq: 'designed', off: 0, n: N, seed0: s0, K: Kx, P: Px, ...(opt.sc ? { sustainCap: +opt.sc } : {}), ...c, P: { ...Px, ...(c.P || {}) } }); tag.push(t); };
  for (const L of Ls) { add('heuristic', { L }); add('naive', { L, pol: 'naive' }); add('random squad', { L, sq: 'random' });
    for (const off of [-2, -1, 1, 2]) add(`off ${off > 0 ? '+' : ''}${off}`, { L, off });
    if (DL.includes(L)) { add('debuffs never land', { L, P: { landRule: 'chance', statusBaseChance: 0 } }); add('debuffs always land', { L, P: { landRule: 'chance', statusBaseChance: 9 } }); } }
  const CH = 20; for (const L of String(opt.rl || '1,5,10').split(',').map(Number)) if (Ls.includes(L)) for (let k = 0; k < rn; k += CH) add('rollout', { L, pol: 'rollout', n: Math.min(CH, rn - k), seed0: s0 + k, chunk: true });
  const raw = await runCells(cells), rs = [], tg = [];
  raw.forEach((r, i) => { const j = rs.findIndex((x, q) => r.c.chunk && tg[q] === tag[i] && x.c.L === r.c.L); if (j < 0) { rs.push(r); tg.push(tag[i]); } else rs[j] = mergeR(rs[j], r); });
  const get = (t, L) => rs.find((r, i) => tg[i] === t && r.c.L === L && !r.skip);
  console.log(`FINAL arm ${arm}${opt.sc ? ' · sustain cap ' + opt.sc + ' (heal+shield cards, ally+self)' : ''} · K ${JSON.stringify({ ...ARMS[arm].K, hpClass: ARMS[arm].K.hpClass ? 'DD' : null, ...Kx })} · P ${JSON.stringify({ ...ARMS[arm].P, ...Px })} · n=${N} (rollout ${rn}) · seeds ${s0 + 1}-${s0 + N} · ± = 95%`); console.log(HEAD);
  rs.forEach((r, i) => { if (!r.skip) console.log(line(tg[i], r)); });
  console.log('\nlvl | T4 heur−naive | T4 rollout−heur (paired n=' + rn + ') | T5 designed−random | T6 2under / 1under / on / 1over / 2over (quest %) | T6 half-line ≤');
  for (const L of Ls) { const h = get('heuristic', L), nv = get('naive', L), rd = get('random squad', L), ro = get('rollout', L), o = k => get(`off ${k > 0 ? '+' : ''}${k}`, L);
    console.log(`${String(L).padStart(3)} | ${pd(h, nv).padEnd(13)} | ${(ro ? `${pd(ro, h)} (${pct(qr(ro))} vs ${pct(mean(h.wins.slice(0, ro.n)))})` : '-').padEnd(32)} | ${pd(h, rd).padEnd(18)} | ${[-2, -1].map(k => (o(k) ? pct(qr(o(k))) : '-')).join(' / ')} / ${pct(qr(h))} / ${[1, 2].map(k => (o(k) ? pct(qr(o(k))) : '-')).join(' / ')} | ${pct(qr(h) / 2)}`); }
  const pw = L => M(L) * mercHP(L);
  console.log('\nT6 in power units (power = M′ × mercHP of the merc level ÷ on-level; quest % @ ratio) · ratio where the quest halves (log-linear interpolation) · one level = ×');
  for (const L of Ls) { const pts = [-2, -1, 0, 1, 2].map(k => [k, k ? get(`off ${k > 0 ? '+' : ''}${k}`, L) : get('heuristic', L)]).filter(([, r]) => r).map(([k, r]) => [Math.log(pw(L + k) / pw(L)), qr(r)]);
    const on = qr(get('heuristic', L)), at = y => { for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; if ((y0 - y) * (y1 - y) <= 0 && y1 !== y0) return Math.exp(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0)); } return NaN; };
    console.log(`Lv${String(L).padEnd(2)} ${pts.map(([x, y]) => `${pct(y)}@${f2(Math.exp(x))}`).join('  ')} · halves at ×${f2(at(on / 2))} · one level ×${f2(pw(L + 1) / pw(L))}`); }
  console.log('\nC8 shape (heuristic, regular fights): attacks to kill = foe HP ÷ merc damage per attack action (area totals count) · weight-1 standard foe, then by role (HP weight), the boss · pack = mean pack HP ÷ dmg/attack ÷ bodies · die = mercHP ÷ foe dmg per attack · mitig = damage taken undone by heals+shields');
  for (const L of Ls) { const h = get('heuristic', L), s = h.shape.reg, md = s.mDmg / s.mAct, Hl = h.lv.H;
    console.log(`Lv${String(L).padEnd(2)} kill: std ${f1(Hl / md)} · ${ROLES_SHOWN.map(r => `${r} ${f1(Hl * h.lv.hpW[r] / md)}`).join(' · ')} · boss ${f1(h.lv.bossHp * 4 * Hl / md)} · pack ${f1(h.pk.hp / h.pk.n / md / (h.pk.bodies / h.pk.n))}/foe (${f2(h.pk.bodies / h.pk.n)} bodies) | die ${f1(h.lv.mercHP / (s.fDmg / s.fAct))} · mitig ${pct(s.mitigS / s.k)}% (boss ${pct(h.shape.boss.mitigS / h.shape.boss.k)}%) · rounds ${f1(h.reg.rounds)}/${f1(h.boss.rounds)} · H ${f1(Hl)} F ${f1(h.lv.F)} dmg/atk ${f1(md)}`); }
  console.log('\nkill before acting (heuristic, regular fights; starting foes): % of that role\'s units killed before their FIRST own turn · (% of its deaths that came before it acted in that round)');
  for (const L of Ls) { const kb = get('heuristic', L).kb, all = Object.values(kb).reduce((a, x) => ({ n: a.n + x.n, first: a.first + x.first, died: a.died + x.died, round: a.round + x.round }), { n: 0, first: 0, died: 0, round: 0 });
    const f = x => (x ? `${pct(x.first / x.n)}% (${pct(x.round / Math.max(1, x.died))}%) n${x.n}` : '-');
    console.log(`Lv${String(L).padEnd(2)} Skirmisher ${f(kb.Skirmisher)} · Fodder ${f(kb.Fodder)} · Striker ${f(kb.Striker)} · Bruiser ${f(kb.Bruiser)} · all foes ${f(all)}`); }
  console.log('\nmerc debuff layer (heuristic, paired): always lands − never lands · default (flip ≥ 1) − never');
  for (const L of DL) { const h = get('heuristic', L), nv = get('debuffs never land', L), al = get('debuffs always land', L); if (nv && al) console.log(`Lv${String(L).padEnd(2)} always−never ${pd(al, nv)} (${pct(qr(al))} vs ${pct(qr(nv))}) · default−never ${pd(h, nv)}`); }
}
else if (cmd === 'bossmech') {   // side check: boss fights by mechanic (win, rounds, slog = > 12 rounds, cap = 20-round timeout), squad carried through the quest
  const A = ARMS[arm]; setK({ ...A.K, ...kOver() }); const P = withParams({ ...A.P, ...pOver() }), L = +(opt.lvl || 10), by = {};
  for (let s = 1 + seed0; s <= N + seed0; s++) {
    const q = buildQuest(L, 3, { boss: 'random', kits: 'fixed', packs: 'rules', stars: 1, seed: s * 1009 + L * 13, mercs: 4 });
    const d = squadOf(s, L, 'designed').map(x => (opt.sc ? capSustain(x, +opt.sc, P) : x));
    const b = runQuestM({ mercs: d, fights: q.all, policy: POLICIES.heuristic, seed: s, params: P, bossIndex: q.all.length - 1 }).fights.find(x => x.boss); if (!b) continue;
    const o = (by[q.boss.boss.boss] ||= { n: 0, win: 0, rounds: 0, slog: 0, cap: 0 }); o.n++; o.win += b.win; o.rounds += b.rounds; o.slog += b.slog; o.cap += b.result === 'cap'; }
  console.log(`BOSSMECH arm ${arm} Lv${L} n=${N} seeds ${seed0 + 1}-${seed0 + N} k=${opt.k || '{}'} p=${opt.p || '{}'}${opt.sc ? ' sc ' + opt.sc : ''}\nmech        n  win%  rounds  slog%  cap`);
  for (const [m, o] of Object.entries(by).sort()) console.log(`${m.padEnd(10)} ${String(o.n).padStart(3)}  ${pct(o.win / o.n).padStart(4)}  ${f1(o.rounds / o.n).padStart(6)}  ${pct(o.slog / o.n).padStart(5)}  ${o.cap}`);
}
else console.log('commands: grid | final | bossmech (see the header)');
