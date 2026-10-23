// E-0012 X8 adversarial verify (throwaway). Re-runs X8's final battery on NEW seeds with exact paired CIs, plus controls:
//   naiveQ  = the naive player ALSO gets the quick rule (it is a game rule, not player skill): is X8's T4 rise an artifact?
//   xtra    = heuristic + one free extra FULL action per squad per round: what a free action is worth, whatever card it plays
//   sup3    = the support override at 3.0 attacks of payoff (X8 tested 1.5): "a support turn loses whatever its size"?
//   node exp/x8-verify.mjs bat lvls=1,5,10 n=500 off=5000      node exp/x8-verify.mjs rz lvl=5 n=40 off=5000
// Quest, calibration and policies are copied from x8-merc-balance.mjs (it runs a CLI on import, so it can't be imported).
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { P, withParams } from '../sim/params.mjs';
import * as E from '../sim/engine.mjs';
import { heuristic, naive, score, makeRollout } from '../sim/policy.mjs';
import { squad, mercAt } from '../sim/mercs.mjs';
import { K, setK, M, buildQuest } from '../sim/enemies.mjs';
import { ABILITIES } from '../sim/abilities.mjs';
import { applyOverrides } from './x8-overrides.mjs';

const SELF = fileURLToPath(import.meta.url), args = process.argv.slice(2), cmd = args[0] || 'bat';
const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const lvls = String(opt.lvls || '1,5,10').split(',').map(Number);

function Mprime(L) { let m = 0; for (let s = 1; s <= 300; s++) { const d = mercAt(s * 7 + 1000, L), u = E.mercUnit(d), p = Math.max(.05, Math.min(.95, .5 + .005 * (d.attrs.LUK - 10))), inc = 1 + .01 * (d.attrs.STR - 10);
  m += Math.max(0, ...u.abilities.filter(E.isAttack).map(a => u.coins[a.name] * p * inc * (a.power || 0) * (a.hits || 1) * (a.mods ? 1.1 ** a.mods : 1))); } return m / 300; }
// support override with a payoff target X (a copy of x8-overrides 'support' with 1.5 → X)
function supportX(X) {
  const potOf = s => (s.pot ?? P.st[s.k]?.pot ?? 0) * (s.str ? P.strength[s.str] : 1), nOf = s => s.n ?? P.st[s.k]?.n ?? 1, r2 = x => Math.round(x * 100) / 100;
  const DMG = { Emboldened: potOf, Raging: potOf, Empowered: potOf, Keen: potOf, Blessed: s => potOf(s) / P.headsBase }, DEF = new Set(['Braced', 'Regen', 'Leech', 'Steeled', 'Haste', 'Frostguard']);
  for (const sk of Object.values(ABILITIES)) for (const ab of Object.values(sk)) {
    if ((ab.power && ab.target?.side === 'foe') || ab.heal || ab.shield || !['ally', 'self'].includes(ab.target?.side) || !ab.statuses?.length) continue;
    const T = ab.target?.area === 'all' ? 3 : ab.target?.withBehind ? 2 : 1;
    ab.statuses = ab.statuses.map(s0 => { const s = { ...s0 }; if (s.potLost) return s;
      if (DMG[s.k]) { const v = () => DMG[s.k](s) * nOf(s) * T;
        if (v() < X) s.n = Math.min(3, Math.max(nOf(s), Math.ceil(X / (DMG[s.k](s) * T))));
        if (v() < X) { const want = X / (nOf(s) * T); s.pot = r2(s.k === 'Blessed' ? want * P.headsBase : want); delete s.str; } }
      else if (DEF.has(s.k) && nOf(s) < 3) s.n = 3;
      return s; });
  }
}
const OV = { base: null, final: ['support', 'reachSoft', 'front', 'heal', 'taunt', 'exposed', 'dot'], support: ['support'], sup3: 'sup3' };

// ---------- policies (h2 / quick copied from x8; naiveQ and xtra are the controls)
const BUFF_USE = { Emboldened: [s => s.pot, 1], Empowered: [s => s.pot, 1], Keen: [s => Math.min(1, s.pot), 1], Raging: [s => s.pot, 2] };
function h2extra(f, u, a, foe) { let v = 0;
  for (const s0 of a.ab.statuses || []) { const b = BUFF_USE[s0.k]; if (!b) continue;
    const s = { pot: (s0.pot ?? f.P.st[s0.k].pot) * (s0.str ? f.P.strength[s0.str] : 1), n: s0.n ?? f.P.st[s0.k].n }, extra = Math.max(0, Math.min(s.n, 3) - b[1]); if (!extra) continue;
    for (const t of (s0.to === 'self' ? [u] : a.ts.ids.map(i => f.units[i]))) if (t.merc && !t.out) v += 0.8 * b[0](s) * extra * Math.max(0, ...t.abilities.filter(E.isAttack).map(x => E.expectedDamage(f, t, x, foe))); }
  return v; }
function h2(f, u) { let best = null, bv = -Infinity; const foe = E.line(f, E.other(u.side))[0];
  for (const a of E.legalActions(f, u)) { let v = score(f, u, a); if (a.kind === 'ab' && !E.isAttack(a.ab) && foe) v += h2extra(f, u, a, foe); if (v > bv) { bv = v; best = a; } } return best; }
const isQuick = ab => !E.isAttack(ab) && !ab.heal && ['ally', 'self'].includes(ab.target?.side);
function h2pick(f, u, acts) { let best = null, bv = 0; const foe = E.line(f, E.other(u.side))[0];
  for (const a of acts) { let v = score(f, u, a); if (foe) v += h2extra(f, u, a, foe); if (a.ab.cd) v += 0.5; if (v > bv) { bv = v; best = a; } } return best; }
const naivePick = (f, u, acts) => acts[0];   // a naive player: the first quick card in equip order, first target
function quickS(base, pick) { return (f, u) => {
  if (u.quickRound !== f.round && f.quickRound !== f.round) { const acts = E.legalActions(f, u).filter(a => a.kind === 'ab' && isQuick(a.ab));
    if (acts.length) { const p = pick(f, u, acts); if (p) { u.quickRound = f.round; f.quickRound = f.round; f.queue.unshift(u.id); f.nQuick = (f.nQuick || 0) + 1; return p; } } }
  return base(f, u); }; }
const xtra = base => (f, u) => { if (f.quickRound !== f.round) { f.quickRound = f.round; f.queue.unshift(u.id); f.nQuick = (f.nQuick || 0) + 1; } return base(f, u); };
const POL = { heur: heuristic, naive, h2, quickS: quickS(h2, h2pick), naiveQ: quickS(naive, naivePick), xtra: xtra(heuristic),
  rz2: makeRollout({ z: 2 }), rz05: makeRollout({ z: 0.5 }) };

function quest(defs, L, s, pol, Pm, key) {
  const q = buildQuest(L, 3, { boss: 'random', kits: 'fixed', packs: 'rules', stars: 1, seed: s * 1009 + L * 13 });
  const units = defs.map(d => E.mercUnit(d, Pm)); let prog = 0, hp1 = 0, quick = 0, turns = 0, use = 0;
  for (let i = 0; i < q.all.length; i++) {
    const f = E.newFight({ mercs: units, foes: q.all[i], seed: s * 7919 + i, params: Pm, log: false, events: true }), hp0 = units.reduce((a, u) => a + u.hp, 0), mx = units.reduce((a, u) => a + u.maxHp, 0);
    E.runFight(f, pol); quick += f.nQuick || 0;
    for (const e of f.ev) if (e.id < units.length) { if (e.t === 'turn') turns++; else if (key && e.t === 'use' && !e.free && e.ab === key.name && e.id === key.i) use++; }
    if (i === 0) hp1 = (hp0 - units.reduce((a, u) => a + u.hp, 0)) / mx;
    if (f.result !== 'win') { prog = i; break; } prog = i + 1; E.betweenFights(units, Pm);
  }
  return { w: +(prog === q.all.length), hp1, quick, turns, use };
}
function setup(c) { setK({ hp: K.hp * Mprime(c.L) / M(c.L) }); if (c.ov === 'sup3') supportX(3); else if (c.ov) applyOverrides(c.ov); return withParams({}); }
function cellBat(c) { const Pm = setup(c), out = [];
  for (let s = c.seeds[0]; s <= c.seeds[1]; s++) { const r = quest(squad(s, c.L, c.sq || 'designed'), c.L, s, POL[c.pol], Pm); out.push([s, r.w, +r.hp1.toFixed(3), r.quick, r.turns]); }
  return { c, out }; }
// forced-in support cards at Lv L: rollout at Z=2 (X8's rcards threshold) vs Z=0.5: does the rollout ever find value the heuristic misses?
const RZ_KEYS = ['Leadership|Embolden Ally', 'Leadership|Embolden All Allies', 'Precision|Sharpen Ally', 'Leadership|Brace All Allies', 'Holy|Bless All Allies', 'Precision|Bless Ally', 'Performance|Emboldening Song'];
function cellRz(c) { const Pm = setup(c), out = [];
  for (let s = c.seeds[0]; s <= c.seeds[1]; s++) { const defs = squad(s, c.L, 'designed'), eq = defs.map(d => E.equip(d).map(a => a.name));
    defs.forEach((d, i) => { for (const a of d.abilities.filter(a => RZ_KEYS.includes(`${a.skill}|${a.name}`) && a.from.includes(i + 1))) {
      const base3 = eq[i].includes(a.name) ? eq[i].filter(n => n !== a.name) : eq[i].length >= 4 ? eq[i].slice(0, 3) : eq[i];
      const row = { s, k: a.name };
      for (const pol of c.pols) { const W = quest(defs.map((x, j) => (j === i ? { ...x, equip: [...base3, a.name] } : x)), c.L, s, POL[pol], Pm, { name: a.name, i }), O = quest(defs.map((x, j) => (j === i ? { ...x, equip: base3 } : x)), c.L, s, POL[pol], Pm);
        row[pol] = [W.w - O.w, +(O.hp1 - W.hp1).toFixed(3), W.use, W.turns]; }
      out.push(row); } }); }
  return { c, out }; }

function runCells(cells, par = +(opt.par || 6)) {
  return new Promise(res => { const out = new Array(cells.length); let next = 0, done = 0;
    const go = () => { if (next >= cells.length) return; const i = next++, p = spawn(process.execPath, [SELF, 'cell', JSON.stringify(cells[i])]); let buf = '';
      p.stdout.on('data', d => (buf += d)); p.stderr.on('data', d => process.stderr.write(d));
      p.on('close', () => { try { out[i] = JSON.parse(buf.trim().split('\n').at(-1)); } catch { console.error('cell failed', buf.slice(-300)); out[i] = null; } if (++done === cells.length) res(out); else go(); }); };
    for (let k = 0; k < Math.min(par, cells.length); k++) go(); });
}
const chunks = (n, sz, off, o) => { const out = []; for (let a = off + 1; a <= off + n; a += sz) out.push({ ...o, seeds: [a, Math.min(off + n, a + sz - 1)] }); return out; };
// exact paired difference: mean of per-quest (a − b) and its 95% interval; also the discordant share
const paired = (A, B) => { const d = A.map((x, i) => x[1] - B[i][1]), n = d.length, m = d.reduce((s, x) => s + x, 0) / n, v = d.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1);
  return { m: 100 * m, ci: 196 * Math.sqrt(v / n), disc: d.filter(x => x).length / n }; };

if (cmd === 'cell') { const c = JSON.parse(args[1]); console.log(JSON.stringify(c.type === 'rz' ? cellRz(c) : cellBat(c))); }
else if (cmd === 'bat') {
  const N = +(opt.n || 500), off = +(opt.off || 5000);
  const ARMS = [['heur base', 'heur', 'base'], ['h2 base', 'h2', 'base'], ['quickS base', 'quickS', 'base'], ['quickS final', 'quickS', 'final'], ['naive base', 'naive', 'base'], ['naive final', 'naive', 'final'],
    ['naiveQ final', 'naiveQ', 'final'], ['naiveQ base', 'naiveQ', 'base'], ['xtra base', 'xtra', 'base'], ['h2 support', 'h2', 'support'], ['h2 sup3', 'h2', 'sup3'], ['heur sup3', 'heur', 'sup3'],
    ['quickS final random', 'quickS', 'final', 'random'], ['heur base random', 'heur', 'base', 'random']];
  const cells = []; for (const L of lvls) for (const [tag, pol, ov, sq] of ARMS) cells.push(...chunks(N, 50, off, { L, tag, pol, ov: OV[ov], sq }));
  const rs = (await runCells(cells)).filter(Boolean), get = (L, tag) => rs.filter(r => r.c.L === L && r.c.tag === tag).flatMap(r => r.out).sort((a, b) => a[0] - b[0]);
  console.log(`X8 VERIFY · new seeds ${off + 1}-${off + N} · ${N} designed squads per arm · quest % (95% binomial) · fight-1 HP lost · quick/extra actions per quest · turns per quest`);
  for (const L of lvls) { console.log(`\nLv${L}`);
    for (const [tag] of ARMS) { const A = get(L, tag), q = A.reduce((s, x) => s + x[1], 0) / A.length;
      console.log(`  ${tag.padEnd(20)} ${(100 * q).toFixed(1).padStart(5)} ±${(196 * Math.sqrt(q * (1 - q) / A.length)).toFixed(1)}  hp1 ${(100 * A.reduce((s, x) => s + x[2], 0) / A.length).toFixed(1)}  quick ${(A.reduce((s, x) => s + x[3], 0) / A.length).toFixed(1)}  turns ${(A.reduce((s, x) => s + x[4], 0) / A.length).toFixed(1)}`); }
    for (const [a, b] of [['quickS base', 'heur base'], ['quickS final', 'heur base'], ['quickS final', 'quickS base'], ['xtra base', 'heur base'], ['quickS base', 'xtra base'],
      ['quickS final', 'naive final'], ['quickS final', 'naiveQ final'], ['heur base', 'naive base'], ['naiveQ final', 'naive final'], ['naiveQ base', 'naive base'],
      ['h2 support', 'h2 base'], ['h2 sup3', 'h2 base'], ['heur sup3', 'heur base'], ['quickS final', 'quickS final random'], ['heur base', 'heur base random']]) {
      const p = paired(get(L, a), get(L, b)); console.log(`  Δ ${a} − ${b}`.padEnd(46) + `${p.m >= 0 ? '+' : ''}${p.m.toFixed(1)} ±${p.ci.toFixed(1)}  (discordant ${(100 * p.disc).toFixed(0)}%)`); }
  }
} else if (cmd === 'rz') {
  const N = +(opt.n || 40), off = +(opt.off || 5000), L = +(opt.lvl || 5), ov = opt.ov ? OV[opt.ov] : null, pols = ['heur', 'rz2', 'rz05'];
  const rs = (await runCells(chunks(N, 4, off, { type: 'rz', L, pols, ov }))).filter(Boolean).flatMap(r => r.out);
  console.log(`RZ Lv${L} ${opt.ov || 'base'} · ${rs.length} forced-in support instances (${N} designed squads): card vs slot empty · Δquest ±95% · ΔHP1 · use per turn`);
  for (const p of pols) { const d = rs.map(r => r[p][0]), n = d.length, m = d.reduce((s, x) => s + x, 0) / n, sd = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1));
    console.log(`  ${p.padEnd(5)} Δquest ${(100 * m).toFixed(1)} ±${(196 * sd / Math.sqrt(n)).toFixed(1)}  ΔHP1 ${(100 * rs.reduce((s, r) => s + r[p][1], 0) / n).toFixed(1)}  use ${(100 * rs.reduce((s, r) => s + r[p][2], 0) / rs.reduce((s, r) => s + r[p][3] / 4, 0)).toFixed(0)}% of the merc's turns`); }
}
