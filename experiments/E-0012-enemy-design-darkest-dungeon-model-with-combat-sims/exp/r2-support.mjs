// E-0012 round 2, R2: support that fits D-0041 ("everyone acts once per round", "not buff A then A attack"). Throwaway design tool: imports the sim, owns no rules.
//   node exp/r2-support.mjs calib [n=300] [lvls=1,5,10] [mults=..]   K.dmg multiplier per support arm so its heuristic quest matches 'none' (seeds 1-300) → raw/r2s-match.json
//   node exp/r2-support.mjs main  [n=600] [seed0=600]                 arms × Lv: heuristic / naive (same rule) / random squads at the matched K, + raw power at K×1, + readability rules off
//   node exp/r2-support.mjs swap  [n=600] [seed0=600] [arms=..]      card value vs the next-best card (the equip rule's next pick), per card class, paired
//   node exp/r2-support.mjs heal  [n=600] [seed0=600] [sup=none,rider] healMeter none / cooldown / size 0.6 / size 0.8: quest, T4, T5, heal use, heal swap value
//   node exp/r2-support.mjs chain [n=600] [seed0=600] [lvls=5,10]    3-quest chains (stress + unhealed HP carry): does a stress price meter stress-priced heals?
//   node exp/r2-support.mjs sum                                       re-prints every table from raw/r2s-*.json
// Every cell: designed squads unless named, quests = lab.mjs's (3 rule packs at 1★ + random boss, fixed kits, seed s*1009+L*13), fight seeds s*7919+i (paired across cells).
// Foe basis: levelTable() is frozen BEFORE the readability rules touch merc cards (R1's calibrated basis), K = files' defaults + the R1 level slope K.dmgPerLv
// (applied here while enemies.mjs F() does not read it). Readability rules ON in every cell unless ov=off: x8 'exposed' (one 'takes more' status, Mark a tag),
// 'reachSoft' + 'front' (card budget for reach/area, front premium), 'taunt' (Taunting comes with Braced).
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import { withParams } from '../sim/params.mjs';
import * as E from '../sim/engine.mjs';
import { POLICIES } from '../sim/policy.mjs';
import { squad } from '../sim/mercs.mjs';
import { K, setK, F, mercHP, levelTable, buildQuest, rng } from '../sim/enemies.mjs';
import { snap, fightMetrics, aggQuests, ci, mean } from '../sim/metrics.mjs';
import { applyOverrides } from './x8-overrides.mjs';

// naiveAtk: the naive habit that ignores the new rule's cards (plays the first 0-cd plain attack on the front-most foe; takes a free quick card like naive).
// T4 fair uses the BETTER of the two naive habits per level, so a rule can't inflate T4 by giving the naive player a worse habit.
const naiveAtk = (f, u) => { const acts = E.legalActions(f, u), q = acts.find(a => a.quick); if (q) return q;
  for (const ab of u.abilities) { if (!E.isAttack(ab) || ab.cd || ab.allies) continue; const a = acts.filter(x => x.kind === 'ab' && x.ab === ab && !x.quick);
    if (a.length) return a.reduce((p, x) => (E.rankOf(f, f.units[x.ts.main ?? x.ts.ids[0]]) < E.rankOf(f, f.units[p.ts.main ?? p.ts.ids[0]]) ? x : p)); }
  return POLICIES.naive(f, u); };
const POL = { ...POLICIES, naiveAtk };
const SELF = fileURLToPath(import.meta.url), RAW = new URL('../raw/', import.meta.url).pathname;
const args = process.argv.slice(2), cmd = args[0] || 'sum';
const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const pct = (x, d = 0) => (x == null || isNaN(x) ? '-' : (100 * x).toFixed(d)), f1 = x => (x == null || isNaN(x) ? '-' : x.toFixed(1)), f2 = x => (x == null || isNaN(x) ? '-' : x.toFixed(2));
const sgn = (x, d = 0) => (isNaN(x) ? '-' : (x >= 0 ? '+' : '') + (100 * x).toFixed(d));
const READ = ['reachSoft', 'front', 'taunt', 'exposed'], K0 = K.dmg;
export const ARMS = { none: { support: 'none' }, quick: { support: 'quick' }, quickTank: { support: 'quickTank' }, rider: { support: 'rider' }, hybrid: { support: 'hybrid' } };
const METERS = { none: { healMeter: 'none' }, cooldown: { healMeter: 'cooldown' }, size60: { healMeter: 'size', healSize: 0.6 }, size80: { healMeter: 'size', healSize: 0.8 } };

// card classes, read on the ORIGINAL equipped card (before P.support / P.healMeter rewrite it)
const kind = ab => (E.isAttack(ab) ? 'attack' : ab.heal && ab.target?.side === 'ally' ? 'heal' : E.isSupport(ab) ? (E.isTankCard(ab) ? 'tank' : ab.target.side === 'self' ? 'self' : 'ally') : ab.target?.side === 'foe' ? 'debuff' : 'other');
const SUP = new Set(['ally', 'self', 'tank']);
const stressHeal = ab => !!(ab.heal && ab.target?.side === 'ally' && ab.stressCost);

// ---------- one cell (its own process: the readability rules mutate ABILITIES)
function setup(c) {
  levelTable();                                                  // freeze the foe basis (M′, mercHP) on the unmodified cards
  if (c.ov !== 'off') applyOverrides(c.ov || READ);
  const flat = Math.abs(F(5) - K.dmg * mercHP(5)) < 1e-9, sl = K.dmgPerLv || 0;
  setK({ dmg: K0 * (c.mult ?? 1) * (flat ? 1 + sl * (c.L - 1) : 1) });
}
function unitsOf(defs, P, c) {
  return defs.map(d => { const u = E.mercUnit(d, P); u.kinds = Object.fromEntries(E.equip(d).map(a => [a.name, kind(a)])); u.sh = new Set(E.equip(d).filter(stressHeal).map(a => a.name));
    if (c.stressMul != null) u.abilities = u.abilities.map(a => (stressHeal(a) ? { ...a, stressCost: Math.round(a.stressCost * c.stressMul) } : a));
    return u; });
}
const newTr = () => ({ cards: {}, acts: 0, sup: 0, quick: 0, heal: 0, sh: 0, shFights: 0, fights: 0 });
function track(f, tr) {
  const turns = {}, uses = {}; tr.fights++;
  for (const e of f.ev) { const u = f.units[e.id]; if (!u?.merc) continue;
    if (e.t === 'turn') turns[e.id] = (turns[e.id] || 0) + 1;
    if (e.t === 'use') { (uses[e.id] ||= {})[e.ab] = (uses[e.id][e.ab] || 0) + 1; tr.acts++; const k = u.kinds[e.ab]; if (SUP.has(k)) tr.sup++; if (k === 'heal') tr.heal++; if (e.quick) tr.quick++; if (u.sh.has(e.ab)) tr.sh++; } }
  for (const u of f.units) { if (!u.merc) continue; if (u.sh.size) tr.shFights++;
    for (const ab of u.abilities) { const key = `${ab.skill}|${ab.name}`, x = (tr.cards[key] ||= { kind: u.kinds[ab.name], turns: 0, uses: 0, fights: 0 });
      x.turns += turns[u.id] || 0; x.uses += uses[u.id]?.[ab.name] || 0; x.fights++; } }
}
function quest(units, c, P, pol, s, link = 0, tr = null) {
  const q = buildQuest(c.L, 3, { boss: 'random', kits: 'fixed', packs: 'rules', stars: 1, seed: s * 1009 + c.L * 13 + link * 7777, mercs: 4 }), out = [];
  for (let i = 0; i < q.all.length; i++) {
    const f = E.newFight({ mercs: units, foes: q.all[i], seed: s * 7919 + i + link * 104729, params: P, log: false, events: true }), s0 = snap(f);
    E.runFight(f, pol); const m = fightMetrics(f, s0); m.boss = !!q.boss && i === q.all.length - 1; delete m.use; out.push(m); if (tr) track(f, tr);
    if (!m.win) break; E.betweenFights(units, P);
  }
  return { won: out.length === q.all.length && out.at(-1).win, fights: out, stressEnd: mean(units.map(u => u.stress)), broke: units.filter(u => u.broke === 'Breakdown').length };
}
const strip = g => { const { n, win, rounds, hpLost, downs, dd, stress, spike, lock, slog, r1down } = g; return { n, win, rounds, hpLost, downs, dd, stress, spike, lock, slog, r1down }; };
const sqCache = new Map(), defsOf = (s, L, mode) => { const k = `${s}|${L}|${mode}`; if (!sqCache.has(k)) sqCache.set(k, squad(s, L, mode)); return sqCache.get(k); };

export function runCell(c) {
  setup(c); const P = withParams(c.P || {}), pol = POL[c.pol || 'heuristic'], N = c.n || 300, s0 = c.seed0 || 0, t0 = performance.now();
  if (c.mode === 'swap') return swapCell(c, P, pol, N, s0);
  if (c.mode === 'chain') return chainCell(c, P, pol, N, s0);
  const tr = newTr(), qs = [];
  for (let s = 1 + s0; s <= N + s0; s++) qs.push(quest(unitsOf(defsOf(s, c.L, c.sq || 'designed'), P, c), c, P, pol, s, 0, tr));
  const a = aggQuests(qs);
  return { c, n: N, quest: a.quest, wins: qs.map(q => +q.won), reg: strip(a.reg), boss: strip(a.boss), all: strip(a.all), tr, dmg: K.dmg, ms: (performance.now() - t0) / N };
}
// card value vs the next-best card: for each seed, one random equipped instance per class (with an alternative) is swapped for the card the equip rule picks
// when that card is not offered; the quest is replayed (same seeds). Δ = won(with card) − won(with the alternative).
function swapCell(c, P, pol, N, s0) {
  const out = [], classes = c.classes || ['attack', 'heal', 'ally', 'self', 'tank', 'debuff'], none = {};
  for (let s = 1 + s0; s <= N + s0; s++) {
    const defs = defsOf(s, c.L, 'designed'), base = quest(unitsOf(defs, P, c), c, P, pol, s).won, r = rng(s * 31 + c.L), pool = {};
    defs.forEach((d, mi) => { const eq = E.equip(d), names = eq.map(a => a.name);
      eq.forEach((ab, si) => { const k = kind(ab); if (!classes.includes(k)) return;
        const alt = E.equip({ ...d, equip: undefined, abilities: d.abilities.filter(a => a !== ab) }).find(a => !names.includes(a.name));
        if (!alt) { none[k] = (none[k] || 0) + 1; return; } (pool[k] ||= []).push({ mi, si, ab, alt, names }); }); });
    for (const k of classes) { const xs = pool[k]; if (!xs?.length) continue; const x = xs[Math.floor(r() * xs.length)];
      const nm = [...x.names]; nm[x.si] = x.alt.name; const d2 = defs.map((d, j) => (j === x.mi ? { ...d, equip: nm } : d));
      const won = quest(unitsOf(d2, P, c), c, P, pol, s).won; out.push({ s, k, name: x.ab.name, alt: x.alt.name, altKind: kind(x.alt), d: +base - +won }); }
  }
  return { c, n: N, inst: out, none };
}
// a chain of c.chain quests with the same units (stress, unhealed HP and Breakdown carry; E.betweenQuests between won quests)
function chainCell(c, P, pol, N, s0) {
  const rows = [];
  for (let s = 1 + s0; s <= N + s0; s++) {
    const units = unitsOf(defsOf(s, c.L, 'designed'), P, c), holder = units.some(u => u.sh.size), links = [];
    for (let k = 0; k < c.chain; k++) { const tr = newTr(), q = quest(units, c, P, pol, s, k, tr);
      links.push({ won: +q.won, stress: q.stressEnd, broke: q.broke, shUse: tr.shFights ? tr.sh / tr.shFights : null, maxSt: Math.max(...units.map(u => u.stress)) });
      if (!q.won) break; E.betweenQuests(units, P); }
    rows.push({ s, holder, links });
  }
  return { c, n: N, rows };
}

// ---------- parallel driver (4 processes)
function runCells(cells, par = +(opt.par || 4)) {
  return new Promise(res => {
    const out = new Array(cells.length); let next = 0, done = 0;
    const go = () => { if (next >= cells.length) return; const i = next++, p = spawn(process.execPath, ['--max-old-space-size=4096', SELF, 'cell', JSON.stringify(cells[i])]); let buf = '';
      p.stdout.on('data', d => (buf += d)); p.stderr.on('data', d => process.stderr.write(d));
      p.on('close', () => { out[i] = JSON.parse(buf.trim().split('\n').at(-1)); process.stderr.write(`\r${++done}/${cells.length} cells`); if (done === cells.length) { process.stderr.write('\n'); res(out); } else go(); }); };
    for (let k = 0; k < Math.min(par, cells.length); k++) go();
  });
}
const lvls = (d = '1,5,10') => String(opt.lvls || d).split(',').map(Number), N = +(opt.n || 600), seed0 = +(opt.seed0 ?? 600);
const save = (name, o) => fs.writeFileSync(RAW + name, JSON.stringify(o)), load = name => JSON.parse(fs.readFileSync(RAW + name, 'utf8'));
const paired = (a, b) => { const d = a.map((w, i) => w - b[i]), m = mean(d), sd = Math.sqrt(mean(d.map(x => (x - m) ** 2)) * d.length / Math.max(1, d.length - 1)); return [m, 1.96 * sd / Math.sqrt(d.length)]; };
const pd = (a, b) => { const [m, h] = paired(a.wins || a, b.wins || b); return `${sgn(m)} ±${pct(h)}`; };
const meanCI = xs => { const m = mean(xs), sd = Math.sqrt(mean(xs.map(x => (x - m) ** 2)) * xs.length / Math.max(1, xs.length - 1)); return [m, 1.96 * sd / Math.sqrt(Math.max(1, xs.length))]; };
const sum = (o, k) => Object.values(o).reduce((s, x) => s + x[k], 0);
function deadStats(tr, minTurns = 60) {   // per card name: use per turn when equipped; dead = < 8%. Slot share = holder-fights weighted.
  const by = {}; let slots = 0, deadSlots = 0, supSlots = 0, supDead = 0;
  for (const x of Object.values(tr.cards)) { if (x.turns < minTurns) continue; const u = x.uses / x.turns, dead = u < 0.08, b = (by[x.kind] ||= { n: 0, dead: 0, use: 0, w: 0 });
    b.n++; b.dead += dead; b.use += x.uses; b.w += x.turns; slots += x.fights; deadSlots += dead ? x.fights : 0; if (SUP.has(x.kind)) { supSlots += x.fights; supDead += dead ? x.fights : 0; } }
  return { by, dead: deadSlots / Math.max(1, slots), supDead: supDead / Math.max(1, supSlots) };
}

// ---------- commands
if (cmd === 'cell') console.log(JSON.stringify(runCell(JSON.parse(args[1]))));
else if (cmd === 'calib') {
  const mults = String(opt.mults || '0.94,1,1.06,1.12,1.2,1.3').split(',').map(Number), n = +(opt.n || 300), cells = [];
  for (const L of lvls()) { cells.push({ L, P: ARMS.none, mult: 1, n, seed0: 0, arm: 'none' }); for (const arm of Object.keys(ARMS).filter(a => a !== 'none')) for (const mult of mults) cells.push({ L, P: ARMS[arm], mult, n, seed0: 0, arm }); }
  const rs = await runCells(cells), match = {};
  console.log(`CALIB · heuristic designed · seeds 1-${n} · quest % by K.dmg multiplier (× the R1 default 0.25 × level slope) · target = 'none' at ×1`);
  for (const L of lvls()) {
    const t = rs.find(r => r.c.L === L && r.c.arm === 'none').quest; match[L] = { none: 1 }; console.log(`\nLv${L} none ${pct(t, 1)}`);
    for (const arm of Object.keys(ARMS).filter(a => a !== 'none')) {
      const pts = rs.filter(r => r.c.L === L && r.c.arm === arm).map(r => [r.c.mult, r.quest]).sort((a, b) => a[0] - b[0]);
      const near = pts, mx = mean(near.map(p => p[0])), my = mean(near.map(p => p[1]));   // one line through every grid point (quest is ~linear in ×0.94-1.3; n=300 points are ±5 each)
      const b = near.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / Math.max(1e-9, near.reduce((s, p) => s + (p[0] - mx) ** 2, 0)), m = b < 0 ? mx + (t - my) / b : NaN;
      match[L][arm] = +Math.max(0.85, Math.min(1.5, isNaN(m) ? 1 : m)).toFixed(3);
      console.log(`  ${arm.padEnd(10)} ${pts.map(([x, y]) => `×${x} ${pct(y, 1)}`).join('  ')}  → matched ×${match[L][arm]}`);
    }
  }
  save('r2s-match.json', match); console.log('\n→ raw/r2s-match.json');
}
else if (cmd === 'calib2') {   // refine: two multipliers bracketing the first match, n=600 on seeds 1-600 (same seeds as the 'none' target), a line through both
  const m0 = load('r2s-match.json'), n = +(opt.n || 600), d = +(opt.d || 0.05), cells = [];
  for (const L of lvls()) { cells.push({ L, P: ARMS.none, mult: 1, n, seed0: 0, arm: 'none' }); for (const arm of Object.keys(ARMS).filter(a => a !== 'none')) for (const mult of [m0[L][arm] - d, m0[L][arm] + d]) cells.push({ L, P: ARMS[arm], mult: +mult.toFixed(3), n, seed0: 0, arm }); }
  const rs = await runCells(cells), match = {};
  console.log(`CALIB2 · heuristic designed · seeds 1-${n} · two multipliers around the first match`);
  for (const L of lvls()) { const t = rs.find(r => r.c.L === L && r.c.arm === 'none').quest; match[L] = { none: 1 }; console.log(`Lv${L} none ${pct(t, 1)}`);
    for (const arm of Object.keys(ARMS).filter(a => a !== 'none')) { const [a, b] = rs.filter(r => r.c.L === L && r.c.arm === arm).sort((x, y) => x.c.mult - y.c.mult), SL = -65;   // pooled slope (quest points per ×1 of K.dmg, calib: −60…−76); a 2-point slope at n=600 is too noisy
      match[L][arm] = +Math.max(0.85, Math.min(1.5, (a.c.mult + b.c.mult) / 2 + (100 * t - 50 * (a.quest + b.quest)) / SL)).toFixed(3);
      console.log(`  ${arm.padEnd(10)} ×${a.c.mult} ${pct(a.quest, 1)}  ×${b.c.mult} ${pct(b.quest, 1)}  → ×${match[L][arm]} (was ×${m0[L][arm]})`); } }
  save('r2s-match.json', match); console.log('→ raw/r2s-match.json');
}
else if (cmd === 'main') {
  const match = load('r2s-match.json'), cells = [];
  for (const L of lvls()) for (const arm of Object.keys(ARMS)) { const m = match[L][arm], b = { L, P: ARMS[arm], n: N, seed0, arm };
    cells.push({ ...b, mult: m, pol: 'heuristic', tag: 'h' }, { ...b, mult: m, pol: 'naive', tag: 'nv' }, { ...b, mult: m, sq: 'random', tag: 'rd' });
    if (arm !== 'none') cells.push({ ...b, mult: m, pol: 'naiveAtk', tag: 'nva' });
    if (arm !== 'none') cells.push({ ...b, mult: 1, tag: 'raw' });
    else cells.push({ ...b, mult: 1, ov: 'off', tag: 'h-off' }, { ...b, mult: 1, ov: 'off', pol: 'naive', tag: 'nv-off' }, { ...b, mult: 1, ov: 'off', sq: 'random', tag: 'rd-off' }); }
  save('r2s-main.json', await runCells(cells)); printMain();
}
else if (cmd === 'swap') {
  const match = load('r2s-match.json'), cells = [], arms = String(opt.arms || Object.keys(ARMS).join(',')).split(',');
  for (const L of lvls()) for (const arm of arms) for (let k = 0; k < N; k += 150) cells.push({ L, P: ARMS[arm], mult: match[L][arm], n: Math.min(150, N - k), seed0: seed0 + k, arm, mode: 'swap' });
  save('r2s-swap.json', await runCells(cells)); printSwap('r2s-swap.json');
}
else if (cmd === 'heal') {
  const match = load('r2s-match.json'), cells = [], sups = String(opt.sup || 'none,rider').split(',');
  for (const L of lvls()) for (const sup of sups) for (const [mt, mp] of Object.entries(METERS)) { const b = { L, P: { ...ARMS[sup], ...mp }, mult: match[L][sup], n: N, seed0, arm: sup, meter: mt };
    cells.push({ ...b, tag: 'h' }, { ...b, pol: 'naive', tag: 'nv' }, { ...b, sq: 'random', tag: 'rd' });
    for (let k = 0; k < N; k += 150) cells.push({ ...b, n: Math.min(150, N - k), seed0: seed0 + k, mode: 'swap', classes: ['heal'], tag: 'sw' }); }
  save('r2s-heal.json', await runCells(cells)); printHeal();
}
else if (cmd === 'chain') {
  const match = load('r2s-match.json'), cells = [], sup = opt.sup || 'none';
  const arms = { 'price ×1 (as written)': {}, 'price 0 (free)': { stressMul: 0 }, 'price ×2': { stressMul: 2 }, 'price ×1 + cd 1': { P: { healMeter: 'cooldown' } } };
  for (const L of lvls('5,10')) for (const [name, a] of Object.entries(arms)) for (let k = 0; k < N; k += 150)
    cells.push({ L, mult: match[L][sup], n: Math.min(150, N - k), seed0: seed0 + k, mode: 'chain', chain: 3, ...a, P: { ...ARMS[sup], ...(a.P || {}) }, name });
  save('r2s-chain.json', await runCells(cells)); printChain();
}
else if (cmd === 'sum') { for (const [f, p] of [['r2s-main.json', printMain], ['r2s-swap.json', () => printSwap('r2s-swap.json')], ['r2s-heal.json', printHeal], ['r2s-chain.json', printChain]]) if (fs.existsSync(RAW + f)) { p(); console.log(''); } }

// ---------- printing
function printMain() {
  const rs = load('r2s-main.json'), g = (L, arm, tag) => rs.find(r => r.c.L === L && r.c.arm === arm && r.c.tag === tag);
  console.log(`MAIN · n=${rs[0].n} paired quests per cell (seeds ${rs[0].c.seed0 + 1}-${rs[0].c.seed0 + rs[0].n}) · readability rules on · K.dmg matched per arm so its heuristic quest ≈ none's (calib seeds 1-300, refined by calib2 on seeds 1-600)`);
  console.log('quest = heuristic designed at matched K · raw = Δ quest at K×1 vs none (the rule\'s power) · T4 = heur − naive (naive plays the same rule) · T5 = designed − random · all paired ±95%');
  console.log('T4 fair = heuristic − the better naive habit (naive: plays the rule\'s cards first · naiveAtk: ignores them; * = naiveAtk was better) · naive quests listed per arm below');
  console.log('dead = share of equipped slots whose card is used on < 8% of the holder\'s turns (all cards / support cards) · sup = support share of merc actions · quick/q');
  for (const L of lvls()) {
    console.log(`\nLv${L}  arm        Kx    quest  raw Δ        T4 fair      T5            rnds reg/boss  HPlost  spike lock slog r1dn | dead all/sup  sup%  heal%  quick/q`);
    for (const arm of Object.keys(ARMS)) { const h = g(L, arm, 'h'), nv0 = g(L, arm, 'nv'), nva = g(L, arm, 'nva'), nv = nva && nva.quest > nv0.quest ? nva : nv0, rd = g(L, arm, 'rd'), raw = g(L, arm, 'raw'), n0 = g(L, 'none', 'h'), ds = deadStats(h.tr);
      console.log(`     ${arm.padEnd(10)} ${f2(h.c.mult)}  ${pct(h.quest).padStart(4)}   ${(raw ? pd(raw, n0) : '·').padEnd(11)}  ${pd(h, nv).padEnd(11)}${nv === nva ? '*' : ' '} ${pd(h, rd).padEnd(12)}  ${f1(h.reg.rounds)}/${f1(h.boss.rounds)}      ${pct(h.reg.hpLost).padStart(3)}%   ${pct(h.all.spike, 1)} ${pct(h.all.lock, 1)} ${pct(h.all.slog, 1)} ${pct(h.all.r1down, 1)} | ${pct(ds.dead).padStart(3)}/${pct(ds.supDead).padStart(3)}%   ${pct(h.tr.sup / h.tr.acts, 1).padStart(4)}  ${pct(h.tr.heal / h.tr.acts, 1).padStart(4)}  ${f1(h.tr.quick / h.n)}`); }
    const h0 = g(L, 'none', 'h'), off = g(L, 'none', 'h-off'), nvo = g(L, 'none', 'nv-off'), rdo = g(L, 'none', 'rd-off');
    console.log('     naive / naiveAtk quest: ' + Object.keys(ARMS).map(arm => `${arm} ${pct(g(L, arm, 'nv').quest)}${g(L, arm, 'nva') ? '/' + pct(g(L, arm, 'nva').quest) : ''}`).join(' · '));
    console.log(`     readability rules off (none, K×1): quest ${pct(off.quest)} · on − off ${pd(h0, off)} · T4 ${pd(off, nvo)} · T5 ${pd(off, rdo)}`);
    console.log('     support cards by kind, use per turn when equipped (dead names / names with ≥ 60 turns): ' + Object.keys(ARMS).map(arm => { const ds = deadStats(g(L, arm, 'h').tr).by;
      return `${arm} ` + ['ally', 'self', 'tank', 'heal'].map(k => ds[k] ? `${k} ${pct(ds[k].use / ds[k].w)}% (${ds[k].dead}/${ds[k].n})` : `${k} -`).join(' '); }).join(' · '));
  }
}
function swapRows(inst, by = 'k') {
  const grp = {}; for (const x of inst) (grp[x[by]] ||= []).push(x);
  return Object.fromEntries(Object.entries(grp).map(([k, xs]) => { const [m, h] = meanCI(xs.map(x => x.d)); return [k, { n: xs.length, m, h, altAtk: xs.filter(x => x.altKind === 'attack').length / xs.length }]; }));
}
function printSwap(file) {
  const rs = load(file).filter(r => r.c.mode === 'swap'), keys = [...new Set(rs.map(r => `${r.c.L}|${r.c.arm}|${r.c.meter || ''}`))];
  console.log(`SWAP · card value = quest won with the card − won with the next-best card the merc knows (the equip rule's next pick), paired seeds; one random instance per class per squad · ±95%`);
  console.log('cell              ' + ['attack', 'heal', 'ally', 'self', 'tank', 'debuff'].map(k => k.padEnd(20)).join('') + '(Δ quest points, n, share of alternatives that are attacks)');
  for (const key of keys) { const [L, arm, mt] = key.split('|'), inst = rs.filter(r => `${r.c.L}|${r.c.arm}|${r.c.meter || ''}` === key).flatMap(r => r.inst), t = swapRows(inst);
    console.log(`Lv${L} ${arm}${mt ? ' ' + mt : ''}`.padEnd(18) + ['attack', 'heal', 'ally', 'self', 'tank', 'debuff'].map(k => (t[k] ? `${sgn(t[k].m)}±${pct(t[k].h)} n${t[k].n} a${pct(t[k].altAtk)}` : '-').padEnd(20)).join('')); }
}
function printHeal() {
  const rs = load('r2s-heal.json'), g = (L, arm, mt, tag) => rs.filter(r => r.c.L === L && r.c.arm === arm && r.c.meter === mt && r.c.tag === tag);
  console.log(`HEAL METER · n=${N} paired · K matched per support arm (as main) · Δ vs meter none under the same support rule · heal% = heal share of merc actions · stress-heal use = uses per fight by squads holding one`);
  for (const L of [...new Set(rs.map(r => r.c.L))]) for (const arm of [...new Set(rs.map(r => r.c.arm))]) {
    console.log(`\nLv${L} support ${arm}   meter     quest  Δ vs none    T4 fair     T5           HPlost  heal%  sh-use  rnds | heal card vs next-best (swap)`);
    for (const mt of Object.keys(METERS)) { const [h] = g(L, arm, mt, 'h'), [nv] = g(L, arm, mt, 'nv'), [rd] = g(L, arm, mt, 'rd'), [h0] = g(L, arm, 'none', 'h'); if (!h) continue;
      const sw = swapRows(g(L, arm, mt, 'sw').flatMap(r => r.inst)).heal, swn = swapRows(g(L, arm, mt, 'sw').flatMap(r => r.inst).filter(x => x.k === 'heal'), 'name'), dh = swn['Dark Heal'];
      console.log(`                    ${mt.padEnd(9)} ${pct(h.quest).padStart(4)}   ${(mt === 'none' ? '·' : pd(h, h0)).padEnd(11)} ${pd(h, nv).padEnd(11)} ${pd(h, rd).padEnd(12)} ${pct(h.reg.hpLost).padStart(3)}%   ${pct(h.tr.heal / h.tr.acts, 1).padStart(4)}  ${f2(h.tr.sh / Math.max(1, h.tr.shFights))}   ${f1(h.reg.rounds)} | ${sw ? `${sgn(sw.m)} ±${pct(sw.h)} (n ${sw.n})` : '-'}${dh ? ` · Dark Heal ${sgn(dh.m)} ±${pct(dh.h)} (n ${dh.n})` : ''}`); }
  }
}
function printChain() {
  const rs = load('r2s-chain.json'), names = [...new Set(rs.map(r => r.c.name))];
  console.log('CHAIN · 3 quests in a row, same units (stress, unhealed HP, Breakdown carry; between quests 50% of missing HP back, stress −10) · heuristic designed · stress-priced heals = Dark Heal (6), Dark Heal All Allies (10)');
  console.log('per link: won % of reached · stress/merc at end · Breakdown mercs per squad · stress-heal uses per fight (holders) · whole chain won; "holders" = squads with a stress-priced heal equipped; Δ chain = paired vs price ×1');
  for (const L of [...new Set(rs.map(r => r.c.L))]) {
    const base = rs.filter(r => r.c.L === L && r.c.name === names[0]).flatMap(r => r.rows);
    for (const grp of ['holders', 'others']) {
      console.log(`\nLv${L} ${grp} (${base.filter(r => (grp === 'holders') === r.holder).length} squads)   link 1                     link 2                     link 3                     | chain won  Δ chain`);
      for (const nm of names) { const rows = rs.filter(r => r.c.L === L && r.c.name === nm).flatMap(r => r.rows).filter(r => (grp === 'holders') === r.holder), b = base.filter(r => (grp === 'holders') === r.holder);
        const cells = [0, 1, 2].map(k => { const at = rows.filter(r => r.links[k]).map(r => r.links[k]), u = at.filter(x => x.shUse != null);
          return `${pct(mean(at.map(x => x.won)))}% st${f1(mean(at.map(x => x.stress)))} br${f2(mean(at.map(x => x.broke)))} u${u.length ? f2(mean(u.map(x => x.shUse))) : '-'}`.padEnd(27); });
        const won = rows.map(r => +(r.links.length === 3 && r.links[2].won === 1)), bw = b.map(r => +(r.links.length === 3 && r.links[2].won === 1));
        console.log(`  ${nm.padEnd(24)} ${cells.join('')}| ${pct(mean(won)).padStart(3)}% ±${pct(ci(mean(won), won.length))}  ${nm === names[0] ? '·' : pd(won, bw)}`); }
    }
  }
}
