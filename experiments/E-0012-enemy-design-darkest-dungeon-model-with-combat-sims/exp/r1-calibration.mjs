// E-0012 round 2, R1 calibration (round2-brief.md "Re-test"). Throwaway design tool: imports the sim, owns no rules.
//   node exp/r1-calibration.mjs land                         landing rules, analytic: real mercs' equipped debuffs vs on-level normal / resistant foes, and vs lower foes (leveling reward)
//   node exp/r1-calibration.mjs x2 [n=600] [lvls=..]          landing rules × levels quest battery (paired): quest, debuff share of actions, in-fight land%
//   node exp/r1-calibration.mjs grid lvls=1,5,10 hp=.. dmg=.. bossHp=.. [rest=0.15] [n=300] [seed0=0] [base=<json>]   K grid, one row per cell
//   node exp/r1-calibration.mjs final [n=600] [rn=150] [rest=0.15] [seed0=600] [base=<json>]   targets T1-T7 + C8 at the files' K (+ base), heuristic/naive/random/off, rollout at rl=1,5,10
//   node exp/r1-calibration.mjs t6 [n=400] [rest=..]          quest vs merc level offset −3..+3 and the power ratio (M′ × mercHP) of each offset (T6 in power units)
//   node exp/r1-calibration.mjs stars [n=600] [rest=..]       side table: 1★ vs the round-1 x4 star schedule (one upgraded foe per regular pack, on top) vs stars=mix (builder, budget-paid)
// Cell = { L, pol, sq, off, n, seed0, P, K, dmgLv, up, stars }: P/K overrides; dmgLv = s → foe hit × (1 + s(L−1)) (default K.dmgPerLv; 0 = flat); up = 'x4' star schedule.
// Quests = lab.mjs's: buildQuest(L, 3, random boss, fixed kits, rule packs), seed s*1009+L*13 → paired across every cell with the same seeds. Cells run 4 in parallel, one process each.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { withParams, P as P0 } from '../sim/params.mjs';
import * as E from '../sim/engine.mjs';
import * as S from '../sim/statuses.mjs';
import { POLICIES } from '../sim/policy.mjs';
import { squad, mercAt } from '../sim/mercs.mjs';
import { K, setK, H, F, M, mercHP, buildQuest, buildFoe, rng } from '../sim/enemies.mjs';
import { snap, fightMetrics, aggQuests, ci, mean } from '../sim/metrics.mjs';

const SELF = fileURLToPath(import.meta.url);
const args = process.argv.slice(2), cmd = args[0] || 'final';
const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const pct = (x, d = 0) => (x == null || isNaN(x) ? '-' : (100 * x).toFixed(d)), f1 = x => (x == null || isNaN(x) ? '-' : x.toFixed(1)), f2 = x => (x == null || isNaN(x) ? '-' : x.toFixed(2));
const sgn = (x, d = 0) => (x >= 0 ? '+' : '') + (100 * x).toFixed(d);
const hostileNeg = ab => (ab.target?.side === 'foe' ? (ab.statuses || []).filter(s => s.to !== 'self' && S.isNeg(s.k)) : []);

// ---------- landing rules under test (D-0069: a separate skill flip, heads ≥ threshold, working 2)
export const LAND = {
  'chance90': { landRule: 'chance', statusBaseChance: 0.9 },   // flat: 90% − resist (round-1 default)
  'flip>=1': { landRule: 'flip', landHeads: 1 },              // D-0069 with threshold 1: skill-level coins, ≥ 1 head, then the resist roll
  'flip>=2': { landRule: 'flip', landHeads: 2 },              // D-0069 working threshold 2 (skill Lv 1 can never land)
  'coscale': { landRule: 'coscale' },                         // DD: 85% + 5%/skill level − (resist + 5%/foe level + 5%/star)
};
// analytic land chance: mirrors engine.landChance with a stand-in foe (level, star, resist)
function landA(P, d, u, ab, foe) {
  const p = Math.max(P.headsClamp[0], Math.min(P.headsClamp[1], P.headsBase + P.lukPerPoint * (d.attrs.LUK - 10))), sk = u.skillLvl?.[ab.skill] ?? 0, r = foe.resist;
  if (P.landRule === 'chance') return Math.max(0, Math.min(1, P.statusBaseChance - r));
  if (P.landRule === 'coscale') return Math.max(0, Math.min(1, P.coBase + P.coPerSkill * sk - (r + P.coResistPerLvl * (foe.L - 1) + P.coResistPerStar * (foe.star - 1))));
  return E.tail(sk, p, P.landHeads) * (P.resistAfterFlip ? 1 - r : 1);
}

// ---------- one cell
function tracked(pol, st) {   // counts actions, debuff actions, expected landing at the moment of use (engine.landChance vs the real target)
  return (f, u) => {
    const a = pol(f, u); if (a.kind !== 'ab' || !u.merc) return a; st.acts++;
    const hs = hostileNeg(a.ab); if (!hs.length) return a; st.deb++;
    for (const s of hs) for (const id of s.to === 'main' ? [a.ts.main ?? a.ts.ids[0]] : a.ts.ids) { const t = f.units[id]; if (!t || t.merc) continue; st.tries++; st.exp += E.landChance(f, u, t, s.k, a.ab); }
    return a;
  };
}
function shape(f, s0) {   // C8: damage per attack action each side, mitigation share (heals + shields undo) on mercs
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
// round-1 x4 star schedule, paid ON TOP of the 1★ pack: Lv 1-3 one 2★ (no mods) · Lv 4-6 one 3★ · Lv 7-8 one 4★ · Lv 9-10 one 5★ (E8-dealt mods), a random foe per regular pack
const x4Star = L => (L <= 3 ? 2 : L <= 6 ? 3 : L <= 8 ? 4 : 5);
function upgrade(fights, nReg, L, s) {
  const r = rng(s * 4099 + L);
  return fights.map((fs, i) => { if (i >= nReg) return fs; const k = Math.floor(r() * fs.length), d = fs[k]; let rank = 1; for (let j = 0; j < k; j++) rank += fs[j].size || 1;
    const nd = buildFoe(L, d.role, { family: d.family, star: x4Star(L), r, rank, kits: 'fixed' }); return fs.map((x, j) => (j === k ? nd : x)); });
}
const sqCache = new Map(), squadOf = (s, L, mode) => { const k = `${s}|${L}|${mode}`; if (!sqCache.has(k)) sqCache.set(k, squad(s, L, mode)); return sqCache.get(k); };
export function runCell(c) {
  setK(c.K || {}); const sl = c.dmgLv ?? K.dmgPerLv ?? 0;   // the level slope: K.dmgPerLv by default; if F() does not apply it yet, the cell scales K.dmg at its level
  if (Math.abs(F(5) - K.dmg * mercHP(5)) < 1e-9) setK({ dmg: K.dmg * (1 + sl * (c.L - 1)) }); else setK({ dmgPerLv: sl });
  const P = withParams(c.P || {}), mL = c.L + (c.off || 0), N = c.n || 200, seed0 = c.seed0 || 0;
  if (mL < 1 || mL > 12) return { c, skip: true };
  const st = { acts: 0, deb: 0, tries: 0, exp: 0 }, pol = tracked(POLICIES[c.pol || 'heuristic'], st), qs = [], sh = [], t0 = performance.now();
  for (let s = 1 + seed0; s <= N + seed0; s++) {
    const q = buildQuest(c.L, 3, { boss: c.boss || 'random', kits: 'fixed', packs: 'rules', stars: c.stars ?? 1, seed: s * 1009 + c.L * 13, mercs: 4 });
    const fights = c.up === 'x4' ? upgrade(q.all, q.fights.length, c.L, s) : q.all;
    const units = squadOf(s, mL, c.sq || 'designed').map(d => E.mercUnit(d, P)), out = [];
    for (let i = 0; i < fights.length; i++) {
      const f = E.newFight({ mercs: units, foes: fights[i], seed: s * 7919 + i, params: P, log: false, events: true }), s0 = snap(f);
      E.runFight(f, pol); const m = fightMetrics(f, s0); m.boss = !!q.boss && i === fights.length - 1; out.push(m);
      const x = shape(f, s0); x.boss = m.boss; sh.push(x);
      if (!m.win) break; E.betweenFights(units, P);
    }
    const tot = units.reduce((a, u) => a + u.maxHp, 0);
    qs.push({ won: out.length === fights.length && out.at(-1).win, fights: out, hpEnd: units.reduce((a, u) => a + u.hp, 0) / tot, stressEnd: mean(units.map(u => u.stress)) });
  }
  const a = aggQuests(qs), sum = (xs, k) => xs.reduce((s, x) => s + x[k], 0);
  const shp = xs => ({ mHit: sum(xs, 'mDmg') / Math.max(1, sum(xs, 'mAct')), fHit: sum(xs, 'fDmg') / Math.max(1, sum(xs, 'fAct')), mitig: mean(xs.map(x => x.mitig)) });
  const strip = g => { const { n, win, rounds, hpLost, downs, dd, stress, spike, lock, slog, r1down, held } = g; return { n, win, rounds, hpLost, downs, dd, stress, spike, lock, slog, r1down, held }; };
  return { c, n: N, quest: a.quest, wins: qs.map(q => (q.won ? 1 : 0)), reg: strip(a.reg), boss: strip(a.boss), all: strip(a.all), hpEnd: a.hpEnd, stressEnd: a.stressEnd,
    land: { deb: st.deb / Math.max(1, st.acts), rate: st.exp / Math.max(1, st.tries), tries: st.tries },
    shape: { reg: shp(sh.filter(x => !x.boss)), boss: shp(sh.filter(x => x.boss)) }, lv: { H: H(c.L), F: F(c.L), M: M(c.L), mercHP: mercHP(c.L), dmg: K.dmg }, ms: (performance.now() - t0) / N };
}

// merge two chunk results of the same cell (weighted by their counts)
function mergeR(a, b) {
  const w = (x, y, na, nb) => (isNaN(x) ? y : isNaN(y) ? x : (x * na + y * nb) / Math.max(1, na + nb));
  const g = (A, B) => Object.fromEntries(Object.keys(A).map(k => [k, k === 'n' ? A.n + B.n : w(A[k], B[k], A.n, B.n)]));
  const o = { ...a, n: a.n + b.n, wins: [...a.wins, ...b.wins], reg: g(a.reg, b.reg), boss: g(a.boss, b.boss), all: g(a.all, b.all), hpEnd: w(a.hpEnd, b.hpEnd, a.n, b.n), stressEnd: w(a.stressEnd, b.stressEnd, a.n, b.n), ms: w(a.ms, b.ms, a.n, b.n) };
  o.quest = mean(o.wins); o.land = { deb: w(a.land.deb, b.land.deb, a.n, b.n), rate: w(a.land.rate, b.land.rate, a.land.tries, b.land.tries), tries: a.land.tries + b.land.tries };
  o.shape = Object.fromEntries(['reg', 'boss'].map(k => [k, Object.fromEntries(Object.keys(a.shape[k]).map(q => [q, w(a.shape[k][q], b.shape[k][q], a.n, b.n)]))]));
  o.c = { ...a.c, n: o.n }; return o;
}
// ---------- parallel driver
function runCells(cells, par = +(opt.par || 4)) {
  return new Promise(res => {
    const out = new Array(cells.length); let next = 0, done = 0;
    const go = () => { if (next >= cells.length) return; const i = next++, p = spawn(process.execPath, [SELF, 'cell', JSON.stringify(cells[i])]); let buf = '';
      p.stdout.on('data', d => (buf += d)); p.stderr.on('data', d => process.stderr.write(d));
      p.on('close', () => { out[i] = JSON.parse(buf.trim().split('\n').at(-1)); if (++done === cells.length) res(out); else go(); }); };
    for (let k = 0; k < Math.min(par, cells.length); k++) go();
  });
}
const merge = (...o) => o.reduce((a, b) => ({ ...a, ...(b || {}), P: { ...a.P, ...(b?.P || {}) }, K: { ...a.K, ...(b?.K || {}) } }), { P: {}, K: {} });
const lvls = (d = '1,3,5,8,10') => String(opt.lvls || d).split(',').map(Number), N = +(opt.n || 300), seed0 = +(opt.seed0 || 0);
const restP = () => (opt.rest != null ? { restHeal: +opt.rest } : {});
// paired difference of two cells on the same seeds: mean and 95% half-width
const paired = (a, b) => { const d = a.wins.map((w, i) => w - b.wins[i]), m = mean(d), sd = Math.sqrt(mean(d.map(x => (x - m) ** 2)) / Math.max(1, d.length - 1)); return [m, 1.96 * sd]; };
const pd = (a, b) => { const [m, h] = paired(a, b); return `${sgn(m)} ±${pct(h)}`; };
const band = (x, lo, hi) => (x < lo ? '↓' : x > hi ? '↑' : ' ');
const HEAD = 'cell                      lvl  quest ±   boss  regWin  regHP  rnds/boss  spike lock slog bslog r1dn held | deb% land% | kill/die mitig | ms/q';
function line(name, r) {
  const g = r.reg, b = r.boss, s = r.shape.reg;
  return `${name.padEnd(25)} ${String(r.c.L).padStart(3)}  ${pct(r.quest).padStart(4)}${band(r.quest, .6, .8)}±${pct(ci(r.quest, r.n))} ${pct(b.win).padStart(4)}${band(b.win, .7, .85)} ${pct(g.win, 1).padStart(5)}${band(g.win, .93, .99)} ${pct(g.hpLost).padStart(4)}${band(g.hpLost, .15, .35)} ${f1(g.rounds).padStart(4)}/${f1(b.rounds).padEnd(4)}  ${pct(r.all.spike, 1).padStart(4)} ${pct(r.all.lock, 1).padStart(4)} ${pct(r.all.slog, 1).padStart(4)} ${pct(b.slog, 1).padStart(5)} ${pct(r.all.r1down, 1).padStart(4)} ${pct(r.all.held, 1).padStart(4)} | ${pct(r.land.deb, 1).padStart(4)} ${pct(r.land.rate).padStart(4)} | ${f1(r.lv.H / s.mHit)}/${f1(r.lv.mercHP / s.fHit)} ${pct(s.mitig).padStart(4)} | ${r.ms.toFixed(0)}`;
}

if (cmd === 'cell') console.log(JSON.stringify(runCell(JSON.parse(args[1]))));
else if (cmd === 'land') {
  // equipped hostile debuffs of 300 real recruits per merc level (same seeds as levelTable); foe stand-ins: on-level 1★ normal (resist .2) / resistant (.45) / 3★ normal; Lv 1 foe; foe 2 levels under
  const Ls = lvls('1,2,3,4,5,6,8,10'), rows = [];
  console.log('LAND (analytic) · equipped hostile debuffs of 300 recruits per merc level · mean land chance % vs: on-level 1★ normal (resist 0.2) / on-level resistant (0.45) / on-level 3★ normal / a Lv 1 normal foe / a foe 2 levels under · d = dead vs on-level normal');
  for (const [name, over] of Object.entries(LAND)) {
    const P = withParams(over), cells = [];
    for (const L of Ls) {
      const acc = [0, 0, 0, 0, 0]; let k = 0, dead = 0;
      for (let s = 1; s <= 300; s++) { const d = mercAt(s * 7 + 1000, L), u = E.mercUnit(d, P);
        for (const ab of E.equip(d)) if (hostileNeg(ab).length) { k++;
          const vs = [{ L, star: 1, resist: .2 }, { L, star: 1, resist: .45 }, { L, star: 3, resist: .2 }, { L: 1, star: 1, resist: .2 }, { L: Math.max(1, L - 2), star: 1, resist: .2 }].map(fo => landA(P, d, u, ab, fo));
          vs.forEach((x, i) => (acc[i] += x)); if (vs[0] === 0) dead++; } }
      cells.push(acc.map(x => pct(x / k)).join('/') + ` d${pct(dead / k)}`); rows.push({ name, L, on: acc[0] / k });
    }
    console.log(`\n${name}`); Ls.forEach((L, i) => console.log(`  Lv${String(L).padEnd(3)} ${cells[i]}`));
  }
  console.log('\nskill level of equipped debuff abilities by merc level:');
  for (const L of Ls) { const lv = []; let mercs = 0; for (let s = 1; s <= 300; s++) { const d = mercAt(s * 7 + 1000, L), u = E.mercUnit(d); const ds = E.equip(d).filter(a => hostileNeg(a).length); if (ds.length) mercs++; ds.forEach(a => lv.push(u.skillLvl[a.skill] ?? 0)); }
    console.log(`  Lv${L}: ${pct(mercs / 300)}% of mercs equip a debuff; skill level mean ${f1(mean(lv))} (min ${Math.min(...lv)}, max ${Math.max(...lv)})`); }
}
else if (cmd === 'x2') {
  const base = merge(JSON.parse(opt.base || '{}'), { P: restP() }), cells = [], names = [];
  for (const L of lvls()) for (const [name, over] of Object.entries(LAND)) { cells.push({ L, pol: opt.pol || 'heuristic', sq: 'designed', n: N, seed0, ...merge(base, { P: over }) }); names.push(name); }
  const rs = await runCells(cells);
  console.log(`X2 LANDING · ${opt.pol || 'heuristic'} · designed · n=${N} paired quests per cell (seeds ${seed0 + 1}-${seed0 + N}) · base ${JSON.stringify(base)} · ↑↓ outside band · Δ = paired vs chance90`); console.log(HEAD + ' | Δquest');
  rs.forEach((r, i) => { if (i && r.c.L !== rs[i - 1].c.L) console.log(''); const b = rs.find(x => x.c.L === r.c.L && names[rs.indexOf(x)] === 'chance90'); console.log(line(names[i], r) + ' | ' + (r === b ? '' : pd(r, b))); });
}
else if (cmd === 'grid') {
  const ax = k => String(opt[k] ?? K[k]).split(',').map(Number), base = merge(JSON.parse(opt.base || '{}'), { P: restP() }), cells = [], names = [];
  const slopes = String(opt.dmgLv ?? 0).split(',').map(Number);
  for (const L of lvls('1,5,10')) for (const hp of ax('hp')) for (const dmg of ax('dmg')) for (const bossHp of ax('bossHp')) for (const dl of slopes) {
    cells.push({ L, pol: 'heuristic', sq: 'designed', n: N, seed0, dmgLv: dl, ...merge(base, { K: { hp, dmg, bossHp } }) }); names.push(`hp${hp} d${dmg} b${bossHp}${dl ? ' s' + dl : ''}`); }
  const rs = await runCells(cells); console.log(`GRID · heuristic · designed · n=${N} (seeds ${seed0 + 1}-${seed0 + N}) · base ${JSON.stringify(base)}`); console.log(HEAD);
  rs.forEach((r, i) => { if (i && r.c.L !== rs[i - 1].c.L) console.log(''); console.log(line(names[i], r)); });
}
else if (cmd === 'final') {
  const base = merge(JSON.parse(opt.base || '{}'), { P: restP() }), Ls = lvls(), rn = +(opt.rn || 150), cells = [], tag = [], s0 = +(opt.seed0 ?? 600);
  const add = (t, c) => { cells.push({ pol: 'heuristic', sq: 'designed', off: 0, n: N, seed0: s0, ...base, ...c }); tag.push(t); };
  for (const L of Ls) { add('heuristic designed', { L }); add('naive designed', { L, pol: 'naive' }); add('heuristic random', { L, sq: 'random' }); add('heur 2 under', { L, off: -2 }); add('heur 2 over', { L, off: 2 }); }
  const CH = 25;   // rollout cells run in chunks of CH seeds (parallel), merged back
  for (const L of String(opt.rl || '1,5,10').split(',').map(Number)) for (let k = 0; k < rn; k += CH) { const c = { L, n: Math.min(CH, rn - k), seed0: s0 + k, chunk: true };
    add('rollout designed', { ...c, pol: 'rollout' }); add('heur designed (rn)', c); add('naive designed (rn)', { ...c, pol: 'naive' }); }
  const raw = await runCells(cells), rs = [], tg = [];
  raw.forEach((r, i) => { const j = rs.findIndex((x, q) => r.c.chunk && tg[q] === tag[i] && x.c.L === r.c.L); if (j < 0) { rs.push(r); tg.push(tag[i]); } else rs[j] = mergeR(rs[j], r); });
  tag.length = 0; tag.push(...tg);
  const get = (t, L) => rs.find((r, i) => tag[i] === t && r.c.L === L && !r.skip);
  console.log(`FINAL · K ${JSON.stringify({ hp: K.hp, dmg: K.dmg, bossHp: K.bossHp, ...base.K })} · P ${JSON.stringify(base.P)} · n=${N} (rollout ${rn}) · seeds ${s0 + 1}-${s0 + N}`); console.log(HEAD);
  rs.forEach((r, i) => { if (!r.skip) console.log(line(tag[i], r)); });
  console.log('\nlvl | T4 heur−naive (paired) | T4 roll−heur (paired, n=' + rn + ') | T5 designed−random | T6 2under / on / 2over (quest %)');
  for (const L of Ls) { const h = get('heuristic designed', L), nv = get('naive designed', L), rd = get('heuristic random', L), lo = get('heur 2 under', L), hi = get('heur 2 over', L), ro = get('rollout designed', L), hr = get('heur designed (rn)', L);
    console.log(`${String(L).padStart(3)} | ${pd(h, nv).padEnd(22)} | ${(ro ? pd(ro, hr) + ` (${pct(ro.quest)} vs ${pct(hr.quest)})` : '-').padEnd(30)} | ${pd(h, rd).padEnd(18)} | ${lo ? pct(lo.quest) : '-'} / ${pct(h.quest)} / ${hi ? pct(hi.quest) : '-'}`); }
  console.log('\nC8 shape (heuristic designed, regular fights): attacks to kill a standard foe (H ÷ merc damage per attack action) · foe attacks to down a merc (mercHP ÷ foe damage per attack action) · mitig = share of damage taken undone by heals + shields');
  for (const L of Ls) { const h = get('heuristic designed', L), s = h.shape.reg, b = h.shape.boss; console.log(`Lv${String(L).padEnd(2)} kill in ${f1(h.lv.H / s.mHit)} · die in ${f1(h.lv.mercHP / s.fHit)} · mitig ${pct(s.mitig)}% (boss ${pct(b.mitig)}%) · rounds ${f1(h.reg.rounds)} / boss ${f1(h.boss.rounds)} · stress/merc/fight ${f1(h.reg.stress)} · H ${f1(h.lv.H)} F ${f1(h.lv.F)}`); }
}
else if (cmd === 't6') {
  const base = merge(JSON.parse(opt.base || '{}'), { P: restP() }), cells = [], offs = [-3, -2, -1, 0, 1, 2, 3];
  for (const L of lvls('1,3,5,8,10')) for (const off of offs) cells.push({ L, off, pol: 'heuristic', sq: 'designed', n: N, seed0, ...base });
  const rs = (await runCells(cells)).filter(r => !r.skip), pw = L => M(L) * mercHP(L);
  console.log(`T6 · heuristic designed · n=${N} · base ${JSON.stringify(base)} · power = M′(L) × mercHP(L) (offence × durability), ratio = merc power ÷ on-level power`);
  console.log('lvl | ' + offs.map(o => `off ${o > 0 ? '+' : ''}${o}`.padEnd(15)).join('') + ' (quest % @ power ratio)');
  for (const L of lvls('1,3,5,8,10')) console.log(`${String(L).padStart(3)} | ` + offs.map(o => { const r = rs.find(x => x.c.L === L && x.c.off === o); return (r ? `${pct(r.quest)} @${f2(pw(L + o) / pw(L))}` : '-').padEnd(15); }).join(''));
  console.log('\ninterpolated (log power ratio, linear in quest): power ratio where the quest halves / reaches 90%, and quest at ratio 0.67 / 1.5');
  for (const L of lvls('1,3,5,8,10')) {
    const pts = rs.filter(x => x.c.L === L).sort((a, b) => a.c.off - b.c.off).map(r => [Math.log(pw(L + r.c.off) / pw(L)), r.quest]), on = rs.find(x => x.c.L === L && x.c.off === 0).quest;
    const at = y => { for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; if ((y0 - y) * (y1 - y) <= 0 && y1 !== y0) return Math.exp(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0)); } return NaN; };
    const qAt = x => { const lx = Math.log(x); for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; if (lx >= x0 && lx <= x1) return y0 + ((lx - x0) * (y1 - y0)) / (x1 - x0); } return NaN; };
    console.log(`Lv${String(L).padEnd(2)} on-level ${pct(on)} · halves at ratio ${f2(at(on / 2))} · 90% at ratio ${f2(at(0.9))} · quest at ×0.67 ${pct(qAt(0.67))} · at ×1.5 ${pct(qAt(1.5))} · one level = ×${f2(pw(L + 1) / pw(L))} power`);
  }
}
else if (cmd === 'stars') {
  const base = merge(JSON.parse(opt.base || '{}'), { P: restP() }), cells = [], tag = [];
  for (const L of lvls()) { for (const [t, c] of [['1★ packs', {}], ['x4 schedule (+1 foe)', { up: 'x4' }], ['stars=mix (budget)', { stars: 'mix' }]]) { cells.push({ L, pol: 'heuristic', sq: 'designed', n: N, seed0, ...base, ...c }); tag.push(t); } }
  const rs = await runCells(cells);
  console.log(`STARS · heuristic designed · n=${N} paired · base ${JSON.stringify(base)} · x4 schedule: one foe per regular pack upgraded to ${[1, 3, 5, 8, 10].map(L => `Lv${L} ${x4Star(L)}★`).join(', ')} (on top of the budget) · mix: buildPack stars='mix' (budget-paid)`); console.log(HEAD + ' | Δquest vs 1★');
  rs.forEach((r, i) => { if (i && r.c.L !== rs[i - 1].c.L) console.log(''); const b = rs.find((x, j) => x.c.L === r.c.L && tag[j] === '1★ packs'); console.log(line(tag[i], r) + ' | ' + (r === b ? '' : pd(r, b))); });
}
else console.log('commands: land | x2 | grid | final | t6 | stars (see the header)');
