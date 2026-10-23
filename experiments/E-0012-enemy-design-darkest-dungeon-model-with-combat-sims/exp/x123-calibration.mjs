// E-0012 X1 + X2 + X3 calibration (design-v1.md §E). Throwaway design tool: imports the sim, owns no rules.
//   node exp/x123-calibration.mjs land                 X2: analytic merc→foe land rates per rule, real mercs' equipped debuffs, by level
//   node exp/x123-calibration.mjs x2 [n=200]           X2: rules × levels quest battery (win, HP, debuff use, in-fight land rate)
//   node exp/x123-calibration.mjs x3 [n=200]           X3: foe→merc control rules × levels (lost turns, locks, fun proxies)
//   node exp/x123-calibration.mjs grid lvls=1,5,10 hp=2,2.5,3 dmg=.2,.25 bossHp=1.5,2 [n=200]   X1: K grid, one row per cell
//   node exp/x123-calibration.mjs final [n=300] [rn=40]  X1 report at the chosen params: T1-T3 by level, T4, T5, T6, T7, C8 shape
//   node exp/x123-calibration.mjs cell '<json>'        (internal: one cell, JSON out; the driver runs 4 in parallel)
// Cell = { L, pol, sq, off, n, seed0, P: {params overrides}, K: {enemies K overrides}, resOff: foe resist offset (attackHeads test) }.
// Quests are lab.mjs's (buildQuest(L, 3, boss random, fixed kits, rule packs, 1★), seed s*1009+L*13): paired across cells.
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
const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => a.split('=')));
const pct = (x, d = 0) => (x == null || isNaN(x) ? '-' : (100 * x).toFixed(d)), f1 = x => (x == null || isNaN(x) ? '-' : x.toFixed(1)), f2 = x => (isNaN(x) ? '-' : x.toFixed(2));
const tail = (n, p, k) => { let t = 0; for (let h = Math.max(0, k); h <= n; h++) { let c = 1; for (let i = 0; i < h; i++) c = (c * (n - i)) / (i + 1); t += c * p ** h * (1 - p) ** (n - h); } return t; };

// ---------- merc→foe land chance (mirrors engine lands() for every P.landRule)
function landP(P, u, coins, skillLvl, r, crit = P.mercCrit) {
  const p = Math.max(P.headsClamp[0], Math.min(P.headsClamp[1], P.headsBase + P.lukPerPoint * ((u.attrs?.LUK ?? 10) - 10) + (u.st ? S.headsShift(u) : 0)));
  if (P.landRule === 'chance') return Math.max(0, Math.min(1, P.statusBaseChance - r));
  if (P.landRule === 'attackHeads') return crit + (1 - crit) * tail(coins, p, Math.ceil(r * coins));
  return tail(skillLvl, p, P.landHeads) * (P.resistAfterFlip ? 1 - r : 1);
}
const hostileNeg = ab => ab.target?.side === 'foe' ? (ab.statuses || []).filter(s => s.to !== 'self' && S.isNeg(s.k)) : [];

// ---------- X2 rules (merc→foe) and X3 rules (foe→merc)
export const X2 = {
  'flip>=2': { P: { landRule: 'skillFlip', landHeads: 2 } },              // working rule: skill-level coins, 2+ heads, then resist
  'flip>=1': { P: { landRule: 'skillFlip', landHeads: 1 } },
  'atk-heads': { P: { landRule: 'attackHeads' } },                         // the attack's heads share ≥ resist (today's resists: 0.2 normal)
  'atk-heads+.25': { P: { landRule: 'attackHeads' }, resOff: 0.25 },        // same, every foe resist +0.25 (normal needs 45% heads)
  'chance90': { P: { landRule: 'chance', statusBaseChance: 0.9 } },         // flat: 90% − resist
};
export const X3 = {
  'fixed45/R.5': { P: { foeLandRule: 'fixed', stunResist: 0.5 }, K: { stunChance: 0.45 } },   // current
  'fixed60/R.5': { P: { foeLandRule: 'fixed', stunResist: 0.5 }, K: { stunChance: 0.6 } },
  'fixed60/R1': { P: { foeLandRule: 'fixed', stunResist: 1.0 }, K: { stunChance: 0.6 } },     // a stun makes the merc stun-proof for 2 rounds
  'fixed75/R1': { P: { foeLandRule: 'fixed', stunResist: 1.0 }, K: { stunChance: 0.75 } },
  'save.5': { P: { foeLandRule: 'mercSaves', saveFrac: 0.5 } },          // merc flips CON coins, saves on heads ≥ half (all foe debuffs)
  'save.6': { P: { foeLandRule: 'mercSaves', saveFrac: 0.6 } },
};

// ---------- one cell: n quests, metrics + land tracking + fight shape
const xform = (fights, off) => (!off ? fights : fights.map(fs => fs.map(d => ({ ...d, resist: (d.resist ?? 0) + off, resists: Object.fromEntries(Object.entries(d.resists || {}).map(([k, v]) => [k, v + off])) }))));
function tracked(pol, P, st) {   // wraps a policy: counts actions, debuff actions, expected landings at the moment of use (vs the target's real resist)
  return (f, u) => {
    const a = pol(f, u); if (a.kind !== 'ab') return a; st.acts++;
    const hs = hostileNeg(a.ab); if (!hs.length) return a; st.deb++;
    for (const s of hs) for (const id of s.to === 'main' ? [a.ts.main ?? a.ts.ids[0]] : a.ts.ids) {
      const t = f.units[id]; if (!t || t.merc) continue;
      const r = (t.resists?.[s.k] ?? t.resist ?? 0) + (s.k === 'Stun' && S.has(t, 'StunResist') ? P.stunResist : 0);
      st.tries++; st.exp += landP(P, u, u.coins[a.ab.name] || 1, u.skillLvl?.[a.ab.skill] ?? 0, r);
    }
    return a;
  };
}
function shape(f, s0) {   // fight shape from events: damage per attack action each side, mitigation share (heal + shield) on mercs
  const o = { mAct: 0, mDmg: 0, fAct: 0, fDmg: 0, taken: 0, stunUses: 0, lostStun: 0, mercTurns: 0 };
  const isAtkName = (u, n) => { const ab = u.abilities.find(a => a.name === n); return ab && E.isAttack(ab); };
  for (const e of f.ev) {
    const u = f.units[e.id];
    if (e.t === 'use' && u) { if (isAtkName(u, e.ab)) u.merc ? o.mAct++ : o.fAct++; if (!u.merc && u.abilities.find(a => a.name === e.ab)?.statuses?.some(s => s.k === 'Stun')) o.stunUses++; }
    if (e.t === 'dmg' && !e.dot && e.src != null) { const s = f.units[e.src]; if (s.merc && !u.merc) o.mDmg += e.n; if (!s.merc && u.merc) { o.fDmg += e.n; } }
    if (e.t === 'dmg' && u?.merc) o.taken += e.n;
    if (e.t === 'lost' && u?.merc && e.why === 'stun') o.lostStun++;
    if (e.t === 'endTurn' && u?.merc) o.mercTurns++;
  }
  const ms = f.units.filter(u => u.merc), net = ms.reduce((s, u) => s + s0[u.id].hp - u.hp, 0);
  o.mitig = o.taken ? Math.max(0, (o.taken - net) / o.taken) : 0; return o;
}
const sqCache = new Map(), squadOf = (s, L, mode) => { const k = `${s}|${L}|${mode}`; if (!sqCache.has(k)) sqCache.set(k, squad(s, L, mode)); return sqCache.get(k); };
// M'(L): the merc's real expected hit (best equipped attack: coins × heads × STR × power × hits × 1.1^mods), same 300 recruits as levelTable.
// hpM: true → H uses M' instead of M (K.hp × M'(L)/M(L)), i.e. foe HP tracks what mercs really hit for (X1 C8 fix under test).
let MP = null;
export function Mprime(L) {
  if (!MP) { MP = [null]; for (let l = 1; l <= 12; l++) { let m = 0; for (let s = 1; s <= 300; s++) { const d = mercAt(s * 7 + 1000, l), u = E.mercUnit(d), p = Math.max(.05, Math.min(.95, .5 + .005 * (d.attrs.LUK - 10))), inc = 1 + .01 * (d.attrs.STR - 10);
    m += Math.max(0, ...u.abilities.filter(E.isAttack).map(a => u.coins[a.name] * p * inc * (a.power || 0) * (a.hits || 1) * (a.mods ? 1.1 ** a.mods : 1))); } MP.push(m / 300); } }
  return MP[L];
}
export function runCell(c) {
  setK(c.K || {}); if (c.hpM) setK({ hp: K.hp * Mprime(c.L) / M(c.L) });
  const P = withParams(c.P || {}), mL = c.L + (c.off || 0), N = c.n || 200, seed0 = c.seed0 || 0;
  const st = { acts: 0, deb: 0, tries: 0, exp: 0 }, pol = tracked(POLICIES[c.pol || 'heuristic'], P, st), qs = [], sh = [];
  for (let s = 1 + seed0; s <= N + seed0; s++) {
    const q = buildQuest(c.L, c.fights ?? 3, { boss: c.boss || 'random', kits: 'fixed', packs: 'rules', stars: c.stars ?? 1, seed: s * 1009 + c.L * 13 });
    const fights = xform(q.all, c.resOff), units = squadOf(s, mL, c.sq || 'designed').map(d => E.mercUnit(d, P)), out = [];
    for (let i = 0; i < fights.length; i++) {
      const f = E.newFight({ mercs: units, foes: fights[i], seed: s * 7919 + i, params: P, log: false, events: true }), s0 = snap(f);
      E.runFight(f, pol); const m = fightMetrics(f, s0); m.boss = q.boss && i === fights.length - 1; out.push(m);
      const x = shape(f, s0); x.boss = m.boss; x.L = c.L; sh.push(x);
      if (!m.win) break; E.betweenFights(units, P);
    }
    const tot = units.reduce((a, u) => a + u.maxHp, 0);
    qs.push({ won: out.length === fights.length && out.at(-1).win, fights: out, hpEnd: units.reduce((a, u) => a + u.hp, 0) / tot, stressEnd: mean(units.map(u => u.stress)) });
  }
  const a = aggQuests(qs), sum = (xs, k) => xs.reduce((s, x) => s + x[k], 0), reg = sh.filter(x => !x.boss), bs = sh.filter(x => x.boss);
  const shp = xs => ({ mHit: sum(xs, 'mDmg') / Math.max(1, sum(xs, 'mAct')), fHit: sum(xs, 'fDmg') / Math.max(1, sum(xs, 'fAct')), mitig: mean(xs.map(x => x.mitig)),
    lostPerFight: sum(xs, 'lostStun') / Math.max(1, xs.length), lostShare: sum(xs, 'lostStun') / Math.max(1, sum(xs, 'mercTurns')), stunUses: sum(xs, 'stunUses') / Math.max(1, xs.length),
    lostFights: xs.filter(x => x.lostStun).length / Math.max(1, xs.length) });
  const strip = g => { const { n, win, rounds, hpLost, downs, dd, stress, spike, lock, slog, r1down, held } = g; return { n, win, rounds, hpLost, downs, dd, stress, spike, lock, slog, r1down, held }; };
  return { c, n: N, quest: a.quest, reg: strip(a.reg), boss: strip(a.boss), all: strip(a.all), hpEnd: a.hpEnd, stressEnd: a.stressEnd,
    land: { debShare: st.deb / Math.max(1, st.acts), rate: st.exp / Math.max(1, st.tries), tries: st.tries }, shape: { reg: shp(reg), boss: shp(bs) },
    lv: { H: H(c.L), F: F(c.L), M: M(c.L), mercHP: mercHP(c.L) } };
}

// ---------- parallel driver (4 workers, each cell in its own process so K overrides never leak)
function runCells(cells, par = +(opt.par || 4)) {
  return new Promise(res => {
    const out = new Array(cells.length); let next = 0, done = 0;
    const go = () => { if (next >= cells.length) return; const i = next++, p = spawn(process.execPath, [SELF, cells[i].stress ? 'scell' : 'cell', JSON.stringify(cells[i])]); let buf = '';
      p.stdout.on('data', d => (buf += d)); p.stderr.on('data', d => process.stderr.write(d));
      p.on('close', () => { out[i] = JSON.parse(buf.trim().split('\n').at(-1)); if (++done === cells.length) res(out); else go(); }); };
    for (let k = 0; k < Math.min(par, cells.length); k++) go();
  });
}
const merge = (...o) => o.reduce((a, b) => ({ ...a, ...(b || {}), P: { ...a.P, ...(b?.P || {}) }, K: { ...a.K, ...(b?.K || {}) } }), { P: {}, K: {} });
const lvls = (d = '1,3,5,8,10') => String(opt.lvls || d).split(',').map(Number), N = +(opt.n || 200);
const band = (x, lo, hi) => (x < lo ? '↓' : x > hi ? '↑' : ' ');
const HEAD = 'cell                  lvl  quest ±   boss  regWin  regHP  rnds/boss  spike lock slog r1dn | deb% land% | lost/f lostF% | mHit/H fHit/mHP mitig';
function line(name, r) {
  const g = r.reg, b = r.boss, s = r.shape.reg;
  return `${name.padEnd(21)} ${String(r.c.L).padStart(3)}  ${pct(r.quest).padStart(4)}${band(r.quest, .6, .8)}±${pct(ci(r.quest, r.n))} ${pct(b.win).padStart(4)}${band(b.win, .7, .85)} ${pct(g.win, 1).padStart(5)}${band(g.win, .93, .99)} ${pct(g.hpLost).padStart(4)}${band(g.hpLost, .15, .35)} ${f1(g.rounds).padStart(4)}/${f1(b.rounds).padEnd(4)}  ${pct(r.all.spike, 1).padStart(4)} ${pct(r.all.lock, 1).padStart(4)} ${pct(r.all.slog, 1).padStart(4)} ${pct(r.all.r1down, 1).padStart(4)} | ${pct(r.land.debShare, 1).padStart(4)} ${pct(r.land.rate).padStart(4)} | ${f2(s.lostPerFight).padStart(5)} ${pct(s.lostFights).padStart(4)}  | ${f2(s.mHit / r.lv.H).padStart(5)} ${f2(s.fHit / r.lv.mercHP).padStart(6)} ${pct(s.mitig).padStart(4)}`;
}

// X3 stress: a control-heavy pack (3 shield-bash Guards that reach merc ranks 1-2, cd 2, + a Bruiser), single fights from full HP
export function runStress(c) {
  setK(c.K || {}); const P = withParams(c.P || {}), N = c.n || 400, ms = [];
  let lost = 0, turns = 0, lostF = 0, maxRun = 0, uses = 0;
  for (let s = 1; s <= N; s++) {
    const r = rng(s * 31 + c.L), foes = [0, 1, 2].map(() => { const d = buildFoe(c.L, 'Guard', { family: 'Bandits', r });
      d.abilities = d.abilities.map(a => (a.name === 'Stunning Shield Bash' ? { ...a, from: [1, 2, 3], target: { ...a.target, ranks: [1, 2] }, cd: 2 } : a)); return d; });
    foes.splice(1, 0, buildFoe(c.L, 'Bruiser', { family: 'Bandits', r }));
    const f = E.newFight({ mercs: squadOf(s, c.L, 'designed'), foes, seed: s * 7919, params: P, log: false, events: true }), s0 = snap(f);
    E.runFight(f, POLICIES.heuristic); const m = fightMetrics(f, s0); ms.push(m);
    const x = shape(f, s0); lost += x.lostStun; turns += x.mercTurns; uses += x.stunUses; if (x.lostStun) lostF++;
    const run = {}; for (const e of f.ev) { const u = f.units[e.id]; if (!u?.merc) continue; if (e.t === 'turn') run[e.id] = 0; if (e.t === 'lost' && e.why === 'stun') { run[e.id] = (run[e.id] || 0) + 1; maxRun = Math.max(maxRun, run[e.id]); } }
  }
  const win = ms.filter(m => m.win).length / N, lock = ms.filter(m => m.locks).length / N, spike = ms.filter(m => m.spikes).length / N, hp = mean(ms.map(m => m.hpLost)), rounds = mean(ms.map(m => m.rounds));
  return { c, n: N, win, lock, spike, hp, rounds, lostShare: lost / turns, lostPerFight: lost / N, lostF: lostF / N, landPerUse: lost / Math.max(1, uses), maxRun };
}

if (cmd === 'cell') { console.log(JSON.stringify(runCell(JSON.parse(args[1])))); }
else if (cmd === 'scell') { console.log(JSON.stringify(runStress(JSON.parse(args[1])))); }
else if (cmd === 'x3stress') {
  const base = JSON.parse(opt.base || 'null'), cells = [], names = [];
  for (const L of lvls('1,5,10')) for (const [name, r] of Object.entries(X3)) { cells.push({ L, n: +(opt.n || 400), ...merge(base, r), stress: true }); names.push(name); }
  const rs = await runCells(cells); console.log(`X3 STRESS · 3 stunning Guards (reach merc 1-2, cd 2) + Bruiser · designed squad full HP · heuristic · n=${cells[0].n} fights per cell`);
  console.log('rule              lvl  win%  HPlost rnds | lost turns/fight  share of merc turns  fights w/ lost turn  stun lands per use | lock% maxRun spike%');
  rs.forEach((r, i) => { if (i && r.c.L !== rs[i - 1].c.L) console.log(''); console.log(`${names[i].padEnd(17)} ${String(r.c.L).padStart(3)}  ${pct(r.win).padStart(4)}  ${pct(r.hp).padStart(5)}  ${f1(r.rounds)} | ${f2(r.lostPerFight).padStart(16)}  ${pct(r.lostShare, 1).padStart(19)}  ${pct(r.lostF).padStart(19)}  ${pct(r.landPerUse).padStart(18)} | ${pct(r.lock, 1).padStart(5)} ${String(r.maxRun).padStart(6)} ${pct(r.spike, 1).padStart(6)}`); });
}
else if (cmd === 'land') {   // analytic: equipped hostile debuffs of 300 real mercs per level, land chance per rule vs resist 0.2 / 0.45 / 0.75
  console.log('X2 analytic land chance of a merc\'s equipped debuff abilities (300 recruits per level; mean over abilities), vs foe resist 0.2 (normal) / 0.45 (resistant) / 0.75 (strong)');
  console.log('rule             ' + lvls().map(L => `Lv${L}`.padEnd(17)).join(''));
  const rows = {};
  for (const [name, rule] of Object.entries(X2)) {
    const P = withParams(rule.P), cells = [];
    for (const L of lvls()) {
      const acc = [0, 0, 0], dead = [0]; let k = 0;
      for (let s = 1; s <= 300; s++) { const d = mercAt(s * 7 + 1000, L), u = E.mercUnit(d, P);
        for (const ab of u.abilities) if (hostileNeg(ab).length) { k++; [0.2, 0.45, 0.75].forEach((r, i) => (acc[i] += landP(P, u, u.coins[ab.name], u.skillLvl[ab.skill] ?? 0, r + (rule.resOff || 0)))); if (landP(P, u, u.coins[ab.name], u.skillLvl[ab.skill] ?? 0, 0.2 + (rule.resOff || 0)) === 0) dead[0]++; } }
      cells.push((acc.map(x => pct(x / k)).join('/') + ` d${pct(dead[0] / k)}`).padEnd(17)); rows[L] = k;
    }
    console.log(name.padEnd(17) + cells.join(''));
  }
  console.log('d = share of equipped debuff abilities that can never land vs a normal foe (dead buttons, C11)');
  for (const L of lvls()) { let deb = 0, merc = 0, lv = [], coins = []; for (let s = 1; s <= 300; s++) { const d = mercAt(s * 7 + 1000, L), u = E.mercUnit(d); const ds = u.abilities.filter(a => hostileNeg(a).length); if (ds.length) merc++; deb += ds.length; ds.forEach(a => { lv.push(u.skillLvl[a.skill] ?? 0); coins.push(u.coins[a.name]); }); }
    console.log(`Lv${L}: ${pct(merc / 300)}% of mercs equip a debuff (${f2(deb / 300)} per merc); skill level of those abilities ${f1(mean(lv))} (min ${Math.min(...lv)}), coins ${f1(mean(coins))}`); }
}
else if (cmd === 'x2' || cmd === 'x3') {
  const rules = cmd === 'x2' ? X2 : X3, base = cmd === 'x3' ? JSON.parse(opt.base || 'null') : null, cells = [], names = [];
  for (const L of lvls(cmd === 'x2' ? '1,3,5,10' : '1,5,10')) for (const [name, r] of Object.entries(rules)) { const m = merge(base, r); cells.push({ L, pol: opt.pol || 'heuristic', sq: 'designed', n: N, ...m }); names.push(name); }
  const rs = await runCells(cells); console.log(`${cmd.toUpperCase()} · heuristic · designed · n=${N} quests per cell (3 fights + random boss) · ↑↓ outside target band`); console.log(HEAD);
  rs.forEach((r, i) => { if (i && r.c.L !== rs[i - 1].c.L) console.log(''); console.log(line(names[i], r)); });
}
else if (cmd === 'grid') {
  const ax = k => String(opt[k] ?? K[k]).split(',').map(Number), base = JSON.parse(opt.base || '{}'), cells = [], names = [];
  for (const L of lvls('1,5,10')) for (const hp of ax('hp')) for (const dmg of ax('dmg')) for (const bossHp of ax('bossHp')) {
    const m = merge(base, { K: { hp, dmg, bossHp } }); cells.push({ L, pol: 'heuristic', sq: 'designed', n: N, ...m }); names.push(`hp${hp} d${dmg} b${bossHp}`); }
  const rs = await runCells(cells); console.log(`GRID · heuristic · designed · n=${N} · base ${JSON.stringify(base)}`); console.log(HEAD);
  rs.forEach((r, i) => { if (i && r.c.L !== rs[i - 1].c.L) console.log(''); console.log(line(names[i], r)); });
}
else if (cmd === 'final') {   // the chosen params are the files' defaults; base= adds overrides
  const base = merge(JSON.parse(opt.base || '{}')), Ls = lvls('1,3,5,8,10'), rn = +(opt.rn || 40), cells = [], tag = [];
  const add = (t, c) => { cells.push({ pol: 'heuristic', sq: 'designed', n: N, off: 0, ...base, ...c }); tag.push(t); };
  for (const L of Ls) { add('heuristic designed', { L }); add('naive designed', { L, pol: 'naive' }); add('heuristic random', { L, sq: 'random' }); add('heur 2 under', { L, off: -2 }); add('heur 2 over', { L, off: 2 }); }
  for (const L of String(opt.rl || '1,5,10').split(',').map(Number)) { add('rollout designed', { L, pol: 'rollout', n: rn }); add('heur designed rn', { L, n: rn }); }
  const rs = await runCells(cells), get = (t, L) => rs.find((r, i) => tag[i] === t && r.c.L === L);
  console.log(`FINAL · K ${JSON.stringify({ hp: K.hp, dmg: K.dmg, bossHp: K.bossHp, ...base.K })} · P ${JSON.stringify(base.P)} · n=${N} (rollout ${rn})`); console.log(HEAD);
  rs.forEach((r, i) => { if (r.c.off < 0 && r.c.L < 3) return; console.log(line(`${tag[i]}`, r)); });
  const d = (a, b) => `${((a.quest - b.quest) * 100).toFixed(0)} ±${(100 * Math.hypot(ci(a.quest, a.n), ci(b.quest, b.n))).toFixed(0)}`;
  console.log('\nlvl | T4 heur−naive | T4 rollout−heur (n=' + rn + ') | T5 designed−random | T6 2under / on / 2over');
  for (const L of Ls) { const h = get('heuristic designed', L), nv = get('naive designed', L), rd = get('heuristic random', L), lo = get('heur 2 under', L), hi = get('heur 2 over', L), ro = get('rollout designed', L), hr = get('heur designed rn', L);
    console.log(`${String(L).padStart(3)} | ${d(h, nv).padEnd(13)} | ${(ro ? d(ro, hr) + ` (${pct(ro.quest)} vs ${pct(hr.quest)})` : '-').padEnd(26)} | ${d(h, rd).padEnd(18)} | ${lo && L > 2 ? pct(lo.quest) : '-'} / ${pct(h.quest)} / ${hi ? pct(hi.quest) : '-'}`); }
  console.log('\nC8 shape (heuristic designed, regular fights): merc hit/H = merc damage per attack action ÷ foe standard HP (hits to kill a weight-1 foe = 1/x); foe hit/mercHP (hits to die = 1/x); mitig = share of damage taken undone by heals+shields');
  for (const L of Ls) { const h = get('heuristic designed', L), s = h.shape.reg, b = h.shape.boss; console.log(`Lv${L}: kill a std foe in ${f1(h.lv.H / s.mHit)} merc attacks · die in ${f1(h.lv.mercHP / s.fHit)} foe attacks · mitig ${pct(s.mitig)}% (boss fight ${pct(b.mitig)}%) · rounds ${f1(h.reg.rounds)} / boss ${f1(h.boss.rounds)} · stress/merc per fight ${f1(h.reg.stress)}`); }
}
