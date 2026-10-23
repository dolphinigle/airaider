// E-0012 R2 adversarial verify (r2-support.md). Throwaway: imports the sim and R2's own cell runner, owns no rules.
//   node exp/r2-verify.mjs rep   [n=600] [seed0=3000]   R2's own 'cell' command on FRESH seeds: none/quick/rider × h/nv/nva/rd at R2's matched K (+ rider raw K×1)
//   node exp/r2-verify.mjs new   [n=600] [seed0=3000]   new arms in a copy of R2's quest harness (sanity: 'none h' must equal R2's cell exactly):
//        riderStrip = rider with the support part removed (a 0.7 attack, nothing rides) · heal80cd = ally heals ×0.8 KEEPING cooldowns · size80 / none (R2's)
//   node exp/r2-verify.mjs chain [n=600] [seed0=3000]   3-quest chains, Dark Heal holders: with Dark Heal vs the equip rule's next pick, price ×1 and price 0
//   node exp/r2-verify.mjs fb                           how many rider cards use basicOf's plain fallback (their skill has no 0-cd attack)
//   node exp/r2-verify.mjs sum
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import { withParams } from '../sim/params.mjs';
import * as E from '../sim/engine.mjs';
import { POLICIES } from '../sim/policy.mjs';
import { squad } from '../sim/mercs.mjs';
import { K, setK, F, mercHP, levelTable, buildQuest } from '../sim/enemies.mjs';
import { snap, fightMetrics, aggQuests, mean } from '../sim/metrics.mjs';
import { applyOverrides } from './x8-overrides.mjs';

const SELF = fileURLToPath(import.meta.url), R2 = new URL('./r2-support.mjs', import.meta.url).pathname, RAW = new URL('../raw/', import.meta.url).pathname;
const args = process.argv.slice(2), cmd = args[0] || 'sum', opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => a.split('=')));
const N = +(opt.n || 600), S0 = +(opt.seed0 ?? 3000), LV = String(opt.lvls || '1,5,10').split(',').map(Number);
const MATCH = JSON.parse(fs.readFileSync(RAW + 'r2s-match.json', 'utf8')), READ = ['reachSoft', 'front', 'taunt', 'exposed'], K0 = K.dmg;
const naiveAtk = (f, u) => { const acts = E.legalActions(f, u), q = acts.find(a => a.quick); if (q) return q;   // copied from r2-support.mjs
  for (const ab of u.abilities) { if (!E.isAttack(ab) || ab.cd || ab.allies) continue; const a = acts.filter(x => x.kind === 'ab' && x.ab === ab && !x.quick);
    if (a.length) return a.reduce((p, x) => (E.rankOf(f, f.units[x.ts.main ?? x.ts.ids[0]]) < E.rankOf(f, f.units[p.ts.main ?? p.ts.ids[0]]) ? x : p)); }
  return POLICIES.naive(f, u); };
const POL = { ...POLICIES, naiveAtk };
const SUPK = new Set(['ally', 'self', 'tank']);
const kind = ab => (E.isAttack(ab) ? 'attack' : ab.heal && ab.target?.side === 'ally' ? 'heal' : E.isSupport(ab) ? (E.isTankCard(ab) ? 'tank' : ab.target.side === 'self' ? 'self' : 'ally') : ab.target?.side === 'foe' ? 'debuff' : 'other');

// ---------- copy of R2's harness (setup, quest) with a unit hook c.mod
function setup(c) { levelTable(); applyOverrides(READ); const flat = Math.abs(F(5) - K.dmg * mercHP(5)) < 1e-9; setK({ dmg: K0 * (c.mult ?? 1) * (flat ? 1 + (K.dmgPerLv || 0) * (c.L - 1) : 1) }); }
const MODS = {
  riderStrip: a => (a.rider ? { ...a, allies: { name: a.allies.name, skill: a.allies.skill, target: a.allies.target } } : a),   // the attack stays, nothing rides
  heal80cd: a => (a.heal && a.target?.side === 'ally' ? { ...a, heal: +(a.heal * 0.8).toFixed(3) } : a),                     // smaller heals, cooldowns kept
};
function unitsOf(defs, P, c) {
  return defs.map(d => { const u = E.mercUnit(d, P); u.kinds = Object.fromEntries(E.equip(d).map(a => [a.name, kind(a)]));
    if (c.mod) u.abilities = u.abilities.map(MODS[c.mod]); if (c.stressMul != null) u.abilities = u.abilities.map(a => (a.heal && a.stressCost ? { ...a, stressCost: Math.round(a.stressCost * c.stressMul) } : a));
    return u; });
}
function track(f, tr) { const turns = {}, uses = {};
  for (const e of f.ev) { const u = f.units[e.id]; if (!u?.merc) continue; if (e.t === 'turn') turns[e.id] = (turns[e.id] || 0) + 1;
    if (e.t === 'use') { (uses[e.id] ||= {})[e.ab] = (uses[e.id][e.ab] || 0) + 1; tr.acts++; if (SUPK.has(u.kinds[e.ab])) tr.sup++; } }
  for (const u of f.units) if (u.merc) for (const ab of u.abilities) { const x = (tr.cards[`${ab.skill}|${ab.name}`] ||= { kind: u.kinds[ab.name], turns: 0, uses: 0, fights: 0 }); x.turns += turns[u.id] || 0; x.uses += uses[u.id]?.[ab.name] || 0; x.fights++; } }
function quest(units, c, P, pol, s, link = 0, tr = null) {
  const q = buildQuest(c.L, 3, { boss: 'random', kits: 'fixed', packs: 'rules', stars: 1, seed: s * 1009 + c.L * 13 + link * 7777, mercs: 4 }), out = [];
  for (let i = 0; i < q.all.length; i++) {
    const f = E.newFight({ mercs: units, foes: q.all[i], seed: s * 7919 + i + link * 104729, params: P, log: false, events: true }), s0 = snap(f);
    E.runFight(f, pol); const m = fightMetrics(f, s0); m.boss = !!q.boss && i === q.all.length - 1; delete m.use; out.push(m); if (tr) track(f, tr);
    if (!m.win) break; E.betweenFights(units, P);
  }
  return { won: out.length === q.all.length && out.at(-1).win, fights: out };
}
function runCell(c) {
  setup(c); const P = withParams(c.P || {}), pol = POL[c.pol || 'heuristic'];
  if (c.mode === 'chain') return chainCell(c, P, pol);
  const tr = { cards: {}, acts: 0, sup: 0 }, qs = [];
  for (let s = c.seed0 + 1; s <= c.seed0 + c.n; s++) qs.push(quest(unitsOf(squad(s, c.L, c.sq || 'designed'), P, c), c, P, pol, s, 0, tr));
  const a = aggQuests(qs); return { c, quest: a.quest, wins: qs.map(q => +q.won), rounds: [a.reg.rounds, a.boss.rounds], spike: a.all.spike, tr };
}
// chain: holders of Dark Heal (either kind) only; arm 'with' as equipped, 'swap' = that card replaced by the equip rule's next pick (as R2's swap)
function chainCell(c, P, pol) {
  const rows = [];
  for (let s = c.seed0 + 1; s <= c.seed0 + c.n; s++) {
    let defs = squad(s, c.L, 'designed'); const mi = defs.findIndex(d => E.equip(d).some(a => /^Dark Heal/.test(a.name))); if (mi < 0) continue;
    if (c.swap) { const d = defs[mi], eq = E.equip(d), names = eq.map(a => a.name), si = eq.findIndex(a => /^Dark Heal/.test(a.name));
      const alt = E.equip({ ...d, equip: undefined, abilities: d.abilities.filter(a => a !== eq[si]) }).find(a => !names.includes(a.name)); if (!alt) { rows.push({ s, noAlt: 1 }); continue; }
      names[si] = alt.name; defs = defs.map((x, j) => (j === mi ? { ...x, equip: names } : x)); }
    const units = unitsOf(defs, P, c), links = [];
    for (let k = 0; k < 3; k++) { const q = quest(units, c, P, pol, s, k); links.push(+q.won); if (!q.won) break; E.betweenQuests(units, P); }
    rows.push({ s, links, chain: +(links.length === 3 && links[2] === 1), l1: links[0] });
  }
  return { c, rows };
}

// ---------- driver
function runCells(cells, par = 4) { return new Promise(res => { const out = []; let next = 0, done = 0;
  const go = () => { if (next >= cells.length) return; const i = next++, c = cells[i], p = spawn(process.execPath, ['--max-old-space-size=4096', c.r2 ? R2 : SELF, 'cell', JSON.stringify(c)]); let buf = '';
    p.stdout.on('data', d => (buf += d)); p.stderr.on('data', d => process.stderr.write(d));
    p.on('close', () => { out[i] = JSON.parse(buf.trim().split('\n').at(-1)); out[i].c = c; process.stderr.write(`\r${++done}/${cells.length}`); if (done === cells.length) { process.stderr.write('\n'); res(out); } else go(); }); };
  for (let k = 0; k < par; k++) go(); }); }
const save = (n, o) => fs.writeFileSync(RAW + n, JSON.stringify(o)), load = n => JSON.parse(fs.readFileSync(RAW + n, 'utf8'));
const pmean = d => { const m = mean(d), sd = Math.sqrt(mean(d.map(x => (x - m) ** 2)) * d.length / (d.length - 1)); return [m, 1.96 * sd / Math.sqrt(d.length)]; };
const fmt = ([m, h]) => `${m >= 0 ? '+' : ''}${(100 * m).toFixed(1)} ±${(100 * h).toFixed(1)}`;
const dz = (...xs) => xs[0].map((_, i) => xs.reduce((s, x, j) => s + (j % 2 ? -1 : 1) * x[i], 0));   // a − b + c − d per seed: (h − nv) − (h0 − nv0) is dz(h, nv, nv0, h0)
function dead(tr) { let sl = 0, dl = 0; for (const x of Object.values(tr.cards)) { if (x.turns < 60 || !SUPK.has(x.kind)) continue; sl += x.fights; if (x.uses / x.turns < 0.08) dl += x.fights; } return dl / Math.max(1, sl); }

if (cmd === 'cell') console.log(JSON.stringify(runCell(JSON.parse(args[1]))));
else if (cmd === 'rep') { const cells = [];
  for (const L of LV) for (const arm of ['none', 'quick', 'rider']) { const b = { r2: 1, L, P: { support: arm }, mult: MATCH[L][arm], n: N, seed0: S0, arm };
    cells.push({ ...b, tag: 'h' }, { ...b, pol: 'naive', tag: 'nv' }, { ...b, sq: 'random', tag: 'rd' }); if (arm !== 'none') cells.push({ ...b, pol: 'naiveAtk', tag: 'nva' }, { ...b, mult: 1, tag: 'raw' }); }
  save('r2v-rep.json', (await runCells(cells)).map(r => ({ c: r.c, quest: r.quest, wins: r.wins, rounds: [r.reg.rounds, r.boss.rounds], spike: r.all.spike, tr: r.tr }))); }
else if (cmd === 'new') { const cells = [];
  for (const L of LV) { const rb = { L, P: { support: 'rider' }, mult: MATCH[L].rider, n: N, seed0: S0 }, nb = { L, P: { support: 'none' }, mult: 1, n: N, seed0: S0 };
    cells.push({ ...nb, arm: 'none', tag: 'h' }, { ...rb, arm: 'riderStrip', mod: 'riderStrip', tag: 'h' }, { ...rb, arm: 'riderStrip', mod: 'riderStrip', pol: 'naive', tag: 'nv' },
      { ...rb, arm: 'riderStrip', mod: 'riderStrip', pol: 'naiveAtk', tag: 'nva' }, { ...rb, arm: 'riderStrip', mod: 'riderStrip', sq: 'random', tag: 'rd' });
    for (const [arm, x] of [['heal80cd', { mod: 'heal80cd' }], ['size80', { P: { support: 'none', healMeter: 'size', healSize: 0.8 } }]])
      cells.push({ ...nb, ...x, arm, tag: 'h' }, { ...nb, ...x, arm, pol: 'naive', tag: 'nv' }, { ...nb, ...x, arm, sq: 'random', tag: 'rd' }); }
  save('r2v-new.json', await runCells(cells)); }
else if (cmd === 'chain') { const cells = [];
  for (const L of String(opt.lvls || '5,10').split(',').map(Number)) for (const [pr, sm] of [['x1', null], ['free', 0]]) for (const swap of [0, 1]) for (let k = 0; k < N; k += 150)
    cells.push({ L, P: { support: 'none' }, mult: MATCH[L].none, n: 150, seed0: S0 + k, mode: 'chain', swap, pr, ...(sm != null ? { stressMul: sm } : {}) });
  save('r2v-chain.json', await runCells(cells)); }
else if (cmd === 'fb') {
  for (const L of LV) { let tot = 0, fbk = 0, back = 0; const names = {};
    for (let s = S0 + 1; s <= S0 + N; s++) for (const d of squad(s, L, 'designed')) for (const ab of E.equip(d)) { if (!E.isSupport(ab)) continue; tot++;
      if (!(d.abilities || []).some(a => E.isAttack(a) && !a.cd && a.skill === ab.skill && !a.allies)) { fbk++; names[ab.skill] = (names[ab.skill] || 0) + 1; if (!ab.from?.some(r => r <= 2)) back++; } }
    console.log(`Lv${L}: support cards equipped ${tot}, plain-fallback rider ${fbk} (${(100 * fbk / tot).toFixed(0)}%; any-rank 0.7 hit ${back}) · skills: ${Object.entries(names).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => k + ' ' + v).join(', ')}`); } }
else if (cmd === 'sum') {
  if (fs.existsSync(RAW + 'r2v-rep.json')) { const rs = load('r2v-rep.json'), g = (L, a, t) => rs.find(r => r.c.L === L && r.c.arm === a && r.c.tag === t);
    console.log(`REP · R2's cell on fresh seeds ${S0 + 1}-${S0 + N} · paired ±95%`);
    for (const L of LV) { const n0 = g(L, 'none', 'h');
      for (const a of ['none', 'quick', 'rider']) { const h = g(L, a, 'h'), nv = [g(L, a, 'nv'), g(L, a, 'nva')].filter(Boolean).sort((x, y) => y.quest - x.quest)[0], rd = g(L, a, 'rd'), raw = g(L, a, 'raw');
        const t4 = dz(h.wins, nv.wins), t5 = dz(h.wins, rd.wins);
        console.log(`Lv${L} ${a.padEnd(6)} quest ${(100 * h.quest).toFixed(1)} (vs none ${fmt(pmean(dz(h.wins, n0.wins)))})  raw ${raw ? fmt(pmean(dz(raw.wins, n0.wins))) : '·'}  T4 ${fmt(pmean(t4))}  T5 ${fmt(pmean(t5))}` +
          (a === 'none' ? '' : `  ΔT4 vs none ${fmt(pmean(dz(h.wins, nv.wins, g(L, 'none', 'nv').wins, n0.wins)))}  ΔT5 vs none ${fmt(pmean(dz(h.wins, rd.wins, g(L, 'none', 'rd').wins, n0.wins)))}`) +
          `  dead sup ${(100 * dead(h.tr)).toFixed(0)}%  sup% ${(100 * h.tr.sup / h.tr.acts).toFixed(1)}  rounds ${h.rounds.map(x => x.toFixed(1)).join('/')}  spike ${(100 * h.spike).toFixed(1)}`); } } }
  if (fs.existsSync(RAW + 'r2v-new.json') && fs.existsSync(RAW + 'r2v-rep.json')) { const rs = load('r2v-new.json'), rp = load('r2v-rep.json'), g = (L, a, t) => rs.find(r => r.c.L === L && r.c.arm === a && r.c.tag === t), gr = (L, a, t) => rp.find(r => r.c.L === L && r.c.arm === a && r.c.tag === t);
    console.log(`\nNEW · same seeds · sanity: my harness 'none h' vs R2's cell (must be 0)`);
    for (const L of LV) { const mine = g(L, 'none', 'h'), r2 = gr(L, 'none', 'h'), rh = gr(L, 'rider', 'h'), sh = g(L, 'riderStrip', 'h'), snv = [g(L, 'riderStrip', 'nv'), g(L, 'riderStrip', 'nva')].sort((x, y) => y.quest - x.quest)[0], srd = g(L, 'riderStrip', 'rd');
      const rnv = [gr(L, 'rider', 'nv'), gr(L, 'rider', 'nva')].sort((x, y) => y.quest - x.quest)[0];
      console.log(`Lv${L} sanity Δ ${fmt(pmean(dz(mine.wins, r2.wins)))} · riderStrip quest ${(100 * sh.quest).toFixed(1)}  rider − riderStrip (value of the riding support) ${fmt(pmean(dz(rh.wins, sh.wins)))}` +
        `  T4 strip ${fmt(pmean(dz(sh.wins, snv.wins)))} (rider − strip ${fmt(pmean(dz(rh.wins, rnv.wins, snv.wins, sh.wins)))})  T5 strip ${fmt(pmean(dz(sh.wins, srd.wins)))} (rider − strip ${fmt(pmean(dz(rh.wins, gr(L, 'rider', 'rd').wins, srd.wins, sh.wins)))})  dead sup strip ${(100 * dead(sh.tr)).toFixed(0)}% vs rider ${(100 * dead(rh.tr)).toFixed(0)}%  sup% ${(100 * sh.tr.sup / sh.tr.acts).toFixed(1)} vs ${(100 * rh.tr.sup / rh.tr.acts).toFixed(1)}`);
      for (const a of ['heal80cd', 'size80']) { const h = g(L, a, 'h'), nv = g(L, a, 'nv'), rd = g(L, a, 'rd'), n0 = mine, nv0 = gr(L, 'none', 'nv'), rd0 = gr(L, 'none', 'rd');
        console.log(`   ${a.padEnd(8)} quest ${(100 * h.quest).toFixed(1)} Δ vs none ${fmt(pmean(dz(h.wins, n0.wins)))}  T4 ${fmt(pmean(dz(h.wins, nv.wins)))} (Δ vs none ${fmt(pmean(dz(h.wins, nv.wins, nv0.wins, n0.wins)))})  T5 Δ vs none ${fmt(pmean(dz(h.wins, rd.wins, rd0.wins, n0.wins)))}`); } } }
  if (fs.existsSync(RAW + 'r2v-chain.json')) { const rs = load('r2v-chain.json');
    console.log('\nCHAIN · Dark Heal holders, 3 quests · with DH − with next-best card, paired by seed');
    for (const L of [...new Set(rs.map(r => r.c.L))]) for (const pr of ['x1', 'free']) {
      const w = rs.filter(r => r.c.L === L && r.c.pr === pr && !r.c.swap).flatMap(r => r.rows), sw = rs.filter(r => r.c.L === L && r.c.pr === pr && r.c.swap).flatMap(r => r.rows), by = Object.fromEntries(sw.filter(x => !x.noAlt).map(x => [x.s, x]));
      const pr2 = w.filter(x => by[x.s]); console.log(`Lv${L} price ${pr.padEnd(4)} holders ${w.length} (paired ${pr2.length}) · chain won ${(100 * mean(pr2.map(x => x.chain))).toFixed(1)} vs ${(100 * mean(pr2.map(x => by[x.s].chain))).toFixed(1)}  Δ chain ${fmt(pmean(pr2.map(x => x.chain - by[x.s].chain)))}  Δ link1 ${fmt(pmean(pr2.map(x => x.l1 - by[x.s].l1)))}`); } }
}
