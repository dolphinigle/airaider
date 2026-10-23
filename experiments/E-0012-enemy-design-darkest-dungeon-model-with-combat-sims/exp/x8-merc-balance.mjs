// E-0012 X8 merc-side balance (design-v1.md §E X8). Throwaway design tool: imports the sim, owns no rules; the fixes live in x8-overrides.mjs.
//   node exp/x8-merc-balance.mjs cards  lvls=1,5,10 n=300 reps=2 fp=0.35 [ov=all] [pol=heuristic]
//        per ability: equipped share, use per turn when equipped, value = paired quest Δ vs an EMPTY slot
//        (rem: equipped card removed; frc: an unequipped card that fits the merc's rank forced into slot 4 vs slot 4 empty)
//   node exp/x8-merc-balance.mjs blind  lvl=5 n=60 keys='Skill|Name,...'   heuristic vs rollout-over-every-card on the same forced-in instances
//   node exp/x8-merc-balance.mjs strip  lvls=1,5,10 n=300                   every merc ability loses one status (or the number changes): Δ quest
//   node exp/x8-merc-balance.mjs skills lvls=1,5,10 n=1500                  random squads: quest win ~ skill counts (OLS), per-skill power spread
//   node exp/x8-merc-balance.mjs after  lvls=1,5,10 n=300 [ov=all]          quest battery before / after the overrides (T3, T4, T5, T7, use mix)
//   node exp/x8-merc-balance.mjs cell '<json>'                              (internal: one worker cell, JSON out)
// Quests = lab.mjs's (3 fights + random boss, fixed kits, rule packs, 1★, seed s*1009+L*13), foe HP on the measured real hit M'(L) (x123 hpM).
// Designed squads, heuristic player unless stated. Paired: the same squad, quest and fight seeds in both arms.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { P as P0, withParams } from '../sim/params.mjs';
import * as E from '../sim/engine.mjs';
import * as S from '../sim/statuses.mjs';
import { heuristic, naive, score, rollout } from '../sim/policy.mjs';
import { squad, mercAt } from '../sim/mercs.mjs';
import { K, setK, M, buildQuest } from '../sim/enemies.mjs';
import { snap, fightMetrics, ci, mean } from '../sim/metrics.mjs';
import { ABILITIES, GENERIC } from '../sim/abilities.mjs';
import { applyOverrides } from './x8-overrides.mjs';

const SELF = fileURLToPath(import.meta.url), args = process.argv.slice(2), cmd = args[0] || 'cards';
const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const pct = (x, d = 0) => (x == null || isNaN(x) ? '-' : (100 * x).toFixed(d)), f1 = x => (isNaN(x) ? '-' : x.toFixed(1)), f2 = x => (isNaN(x) ? '-' : x.toFixed(2));
const lvls = (d = '1,5,10') => String(opt.lvls || d).split(',').map(Number);
const keyOf = ab => `${ab.skill}|${ab.name.replace(/ \((?:[A-Z][\w -]+)\)$/, '')}`;
const abByKey = k => { const [sk, n] = k.split('|'); return sk === 'Generic' ? GENERIC[n] : ABILITIES[sk]?.[n]; };
const hash = (...xs) => { let h = 2166136261; for (const x of xs) for (const c of String(x)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 100000) / 100000; };
export function kindOf(ab) {
  if (!ab) return '?';
  if (ab.power && ab.target?.side === 'foe') return ab.cd || ab.usesBattle || ab.usesQuest ? 'atk-cd' : 'atk';
  if (ab.heal && ab.target?.side === 'ally') return 'heal';
  if (ab.target?.side === 'ally') return 'ally-buff';
  if (ab.target?.side === 'self') return 'self';
  return 'debuff';
}

// ---------- calibration (x123 hpM): foe HP on the real best hit M'(L), measured with the ORIGINAL abilities (before overrides)
function Mprime(L) { let m = 0; for (let s = 1; s <= 300; s++) { const d = mercAt(s * 7 + 1000, L), u = E.mercUnit(d), p = Math.max(.05, Math.min(.95, .5 + .005 * (d.attrs.LUK - 10))), inc = 1 + .01 * (d.attrs.STR - 10);
  m += Math.max(0, ...u.abilities.filter(E.isAttack).map(a => u.coins[a.name] * p * inc * (a.power || 0) * (a.hits || 1) * (a.mods ? 1.1 ** a.mods : 1))); } return m / 300; }
function setup(c) {
  setK(c.K || {}); setK({ hp: K.hp * Mprime(c.L) / M(c.L) });
  const log = c.ov ? applyOverrides(c.ov === 'all' ? 'all' : String(c.ov).split('+')) : [];
  if (c.strip) stripAll(c.strip);
  return { Pm: withParams(c.P || {}), log };
}
// strip: every merc ability loses status k (k: 'Mark' …) or gets the number changed ({ k, pot } / { k, n }); 'dotShare' etc. go through c.P
function stripAll(sp) {
  for (const sk of Object.values(ABILITIES)) for (const ab of Object.values(sk)) {
    for (const f of ['statuses', 'self']) if (ab[f]) {
      if (sp.drop) ab[f] = ab[f].filter(s => !sp.drop.includes(s.k));
      if (sp.set) ab[f] = ab[f].map(s => (s.k === sp.set.k ? { ...s, ...sp.set } : s));
    }
    if (sp.drop?.includes('shieldSelf') && ab.special?.shieldSelf) ab.special = { ...ab.special, shieldSelf: 0 };
  }
}

// ---------- policies: the sim's, plus a rollout that considers EVERY equipped card (policy-blindness check)
function rcards(f, u) {
  const P = f.P, Kk = P.rolloutK, Z = P.rolloutZ, acts = E.legalActions(f, u);
  const sc = acts.map(a => [a, score(f, u, a)]).sort((a, b) => b[1] - a[1]), cand = sc.slice(0, P.rolloutTopN).map(x => x[0]);
  for (const ab of u.abilities) { const b = sc.find(x => x[0].kind === 'ab' && x[0].ab === ab); if (b && !cand.includes(b[0])) cand.push(b[0]); }   // best target per card
  if (cand.length === 1) return cand[0];
  const val = g => { const s = E.summary(g); return g.result === 'win' ? 2 + s.hpFrac - 0.1 * s.downed : g.result ? 0.3 * (1 - s.foeHpFrac) : 0.5 + 0.5 * s.hpFrac + 0.5 * (1 - s.foeHpFrac) - 0.1 * s.downed; };
  const play = a => { const out = []; for (let k = 0; k < Kk; k++) { const g = E.clone(f); g.rs = (f.rs ^ Math.imul(k + 1, 0x9e3779b9)) | 0; g.stopRound = g.round + P.rolloutDepth;
    E.act(g, g.units[u.id], a); let v; while ((v = E.advance(g))) E.act(g, v, heuristic(g, v)); out.push(val(g)); } return out; };
  const base = play(cand[0]); let best = cand[0], bt = 0;
  for (const a of cand.slice(1)) { const v = play(a), d = v.map((x, k) => x - base[k]), m = mean(d), se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, Kk - 1) / Kk) || 1e-9;
    if (m > 0 && m / se > Z && m / se > bt) { bt = m / se; best = a; } }
  return best;
}
// h2: the heuristic, but a buff that lasts several uses is worth every use (policy.mjs counts Emboldened / Empowered / Keen once, Raging twice)
const BUFF_USE = { Emboldened: [s => s.pot, 1], Empowered: [s => s.pot, 1], Keen: [s => Math.min(1, s.pot), 1], Raging: [s => s.pot, 2] };
function h2(f, u) {
  let best = null, bv = -Infinity; const foe = E.line(f, E.other(u.side))[0];
  for (const a of E.legalActions(f, u)) {
    let v = score(f, u, a);
    if (a.kind === 'ab' && !E.isAttack(a.ab) && foe) for (const s0 of a.ab.statuses || []) { const b = BUFF_USE[s0.k]; if (!b) continue;
      const s = { ...s0, pot: (s0.pot ?? f.P.st[s0.k].pot) * (s0.str ? f.P.strength[s0.str] : 1), n: s0.n ?? f.P.st[s0.k].n }, extra = Math.max(0, Math.min(s.n, 3) - b[1]); if (!extra) continue;
      for (const t of (s0.to === 'self' ? [u] : a.ts.ids.map(i => f.units[i]))) if (t.merc && !t.out) v += 0.8 * b[0](s) * extra * Math.max(0, ...t.abilities.filter(E.isAttack).map(x => E.expectedDamage(f, t, x, foe))); }
    if (v > bv) { bv = v; best = a; }
  }
  return best;
}
// quick: RULE EMULATION (no engine edit). A card that neither damages nor heals is a quick action: once a round a merc may use one
// before its main action (the merc is put back at the front of the queue, as extraTurn does). Chosen by h2's score when positive.
const isQuick = ab => !E.isAttack(ab) && !ab.heal && ['ally', 'self'].includes(ab.target?.side);
function quick(base, squadOnce = false) {   // squadOnce: one quick action per round for the whole squad
  return function q(f, u) {
    if (u.quickRound !== f.round && !(squadOnce && f.quickRound === f.round)) { const acts = E.legalActions(f, u).filter(a => a.kind === 'ab' && isQuick(a.ab));
      if (acts.length) { const pick = h2pick(f, u, acts); if (pick) { u.quickRound = f.round; f.quickRound = f.round; f.queue.unshift(u.id); return pick; } } }
    return base(f, u);
  };
}
function h2pick(f, u, acts) { let best = null, bv = 0; const foe = E.line(f, E.other(u.side))[0];
  for (const a of acts) { let v = score(f, u, a); if (foe) v += h2extra(f, u, a, foe); if (a.ab.cd) v += 0.5; if (v > bv) { bv = v; best = a; } } return best; }
function h2extra(f, u, a, foe) { let v = 0;
  for (const s0 of a.ab.statuses || []) { const b = BUFF_USE[s0.k]; if (!b) continue;
    const s = { pot: (s0.pot ?? f.P.st[s0.k].pot) * (s0.str ? f.P.strength[s0.str] : 1), n: s0.n ?? f.P.st[s0.k].n }, extra = Math.max(0, Math.min(s.n, 3) - b[1]); if (!extra) continue;
    for (const t of (s0.to === 'self' ? [u] : a.ts.ids.map(i => f.units[i]))) if (t.merc && !t.out) v += 0.8 * b[0](s) * extra * Math.max(0, ...t.abilities.filter(E.isAttack).map(x => E.expectedDamage(f, t, x, foe))); }
  return v; }
const POL = { heuristic, naive, rollout, rcards, h2, quick: quick(h2), quickS: quick(h2, true), quickH: quick(heuristic) };

// ---------- one quest with per-merc ability use + 'takes more' stacking census on merc attacks
const TAKES = ['Mark', 'Exposed', 'Shocked', 'Staggered'];
function quest(defs, L, s, rep, polName, Pm, st) {
  const q = buildQuest(L, 3, { boss: 'random', kits: 'fixed', packs: 'rules', stars: 1, seed: s * 1009 + L * 13 });
  const units = defs.map(d => E.mercUnit(d, Pm)), n = units.length, base = POL[polName];
  const pol = !st ? base : (f, u) => { const a = base(f, u); if (a.kind === 'ab' && E.isAttack(a.ab)) { const t = f.units[a.ts.main ?? a.ts.ids[0]]; if (t && !t.merc) { const c = TAKES.filter(k => S.has(t, k)).length; st.atk++; st.c[Math.min(c, 3)]++; st.mult += S.takenMult(t); } } return a; };
  const out = { won: false, hp1: 0, prog: 0, uses: units.map(() => ({})), turns: units.map(() => 0) };
  for (let i = 0; i < q.all.length; i++) {
    const f = E.newFight({ mercs: units, foes: q.all[i], seed: s * 7919 + i + rep * 104729, params: Pm, log: false, events: true }), s0 = snap(f);
    E.runFight(f, pol); const m = fightMetrics(f, s0); if (i === 0) out.hp1 = m.hpLost;
    for (const e of f.ev) if (e.id < n) { if (e.t === 'turn') out.turns[e.id]++; else if (e.t === 'use' && !e.free) { const k = keyOf({ skill: e.skill, name: e.ab }); out.uses[e.id][k] = (out.uses[e.id][k] || 0) + 1; } }
    if (!m.win) { out.prog = i + (1 - E.summary(f).foeHpFrac); break; }
    out.prog = i + 1; E.betweenFights(units, Pm);
  }
  out.won = out.prog === q.all.length; return out;
}
const withEquip = (d, names) => ({ ...d, equip: names });
const add = (agg, k, o) => { const a = (agg[k] ||= { n: 0, w: 0, w2: 0, h: 0, h2: 0, p: 0, uses: 0, turns: 0 }); a.n++; a.w += o.w; a.w2 += o.w * o.w; a.h += o.h; a.h2 += o.h * o.h; a.p += o.p; a.uses += o.uses; a.turns += o.turns; };

// ---------- worker cells
function cellCards(c) {   // { L, seeds:[a,b], reps, fp, sq, pol, ov }
  const { Pm, log } = setup(c), agg = { base: {}, rem: {}, frc: {} }, sum = { n: 0, won: 0, hp1: 0 }, st = { atk: 0, c: [0, 0, 0, 0], mult: 0 };
  for (let s = c.seeds[0]; s <= c.seeds[1]; s++) {
    const defs = squad(s, c.L, c.sq || 'designed'), eq = defs.map(d => E.equip(d).map(a => a.name));
    for (let rep = 0; rep < (c.reps || 1); rep++) {
      const B = quest(defs, c.L, s, rep, c.pol, Pm, st); sum.n++; sum.won += B.won; sum.hp1 += B.hp1;
      defs.forEach((d, i) => eq[i].forEach(nm => { const k = keyOf(d.abilities.find(a => a.name === nm)); add(agg.base, k, { w: B.won, h: B.hp1, p: B.prog, uses: B.uses[i][k] || 0, turns: B.turns[i] }); }));
      if (c.census) continue;
      defs.forEach((d, i) => {
        for (const nm of eq[i]) {   // removal: the card's slot left empty
          const k = keyOf(d.abilities.find(a => a.name === nm)), ds = defs.map((x, j) => (j === i ? withEquip(x, eq[i].filter(y => y !== nm)) : x));
          const R = quest(ds, c.L, s, rep, c.pol, Pm); add(agg.rem, k, { w: B.won - R.won, h: R.hp1 - B.hp1, p: B.prog - R.prog, uses: B.uses[i][k] || 0, turns: B.turns[i] });
        }
        const base3 = eq[i].length >= 4 ? eq[i].slice(0, 3) : eq[i], cands = d.abilities.filter(a => !eq[i].includes(a.name) && a.from.includes(i + 1) && hash(s, i, a.name, c.L) < (c.fp ?? 0.35));
        if (!cands.length) return;
        const B3 = base3.length === eq[i].length ? B : quest(defs.map((x, j) => (j === i ? withEquip(x, base3) : x)), c.L, s, rep, c.pol, Pm);
        for (const a of cands) {   // forced in: slot 4 = this card vs slot 4 empty
          const k = keyOf(a), F = quest(defs.map((x, j) => (j === i ? withEquip(x, [...base3, a.name]) : x)), c.L, s, rep, c.pol, Pm);
          add(agg.frc, k, { w: F.won - B3.won, h: B3.hp1 - F.hp1, p: F.prog - B3.prog, uses: F.uses[i][k] || 0, turns: F.turns[i] });
        }
      });
    }
  }
  return { c, agg, sum, st, log };
}
function cellBlind(c) {   // forced-in instances of the given keys, every policy in c.pols, paired
  const { Pm } = setup(c), keys = new Set(c.keys), out = {};
  for (let s = c.seeds[0]; s <= c.seeds[1]; s++) {
    const defs = squad(s, c.L, 'designed'), eq = defs.map(d => E.equip(d).map(a => a.name));
    defs.forEach((d, i) => {
      const own = d.abilities.filter(a => keys.has(keyOf(a)) && a.from.includes(i + 1)); if (!own.length) return;
      for (const a of own) {
        const has = eq[i].includes(a.name), base3 = has ? eq[i].filter(n => n !== a.name) : eq[i].length >= 4 ? eq[i].slice(0, 3) : eq[i], k = keyOf(a);
        for (const pol of c.pols) {
          const W = quest(defs.map((x, j) => (j === i ? withEquip(x, [...base3, a.name]) : x)), c.L, s, 0, pol, Pm), O = quest(defs.map((x, j) => (j === i ? withEquip(x, base3) : x)), c.L, s, 0, pol, Pm);
          add((out[pol] ||= {}), k, { w: W.won - O.won, h: O.hp1 - W.hp1, p: W.prog - O.prog, uses: W.uses[i][k] || 0, turns: W.turns[i] });
        }
      }
    });
  }
  return { c, out };
}
function cellQuests(c) {   // plain battery: quest, hp1, use mix by kind; c.sq, c.pol, c.off
  const { Pm, log } = setup(c), sum = { n: 0, won: 0, hp1: 0, prog: 0 }, kinds = {}, keys = {}, skills = [], st = { atk: 0, c: [0, 0, 0, 0], mult: 0 };
  for (let s = c.seeds[0]; s <= c.seeds[1]; s++) {
    const defs = squad(s, c.L + (c.off || 0), c.sq || 'designed'), B = quest(defs, c.L, s, 0, c.pol || 'heuristic', Pm, st);
    sum.n++; sum.won += B.won; sum.hp1 += B.hp1; sum.prog += B.prog;
    B.uses.forEach(u => { for (const [k, v] of Object.entries(u)) { const kd = kindOf(abByKey(k)); kinds[kd] = (kinds[kd] || 0) + v; keys[k] = (keys[k] || 0) + v; } });
    if (c.skills) skills.push({ w: B.won, p: B.prog, sk: defs.flatMap(d => Object.keys(d.skills)) });
  }
  return { c, sum, kinds, keys, skills, st, log };
}

// ---------- driver
function runCells(cells, par = +(opt.par || 4)) {
  return new Promise(res => { const out = new Array(cells.length); let next = 0, done = 0;
    const go = () => { if (next >= cells.length) return; const i = next++, p = spawn(process.execPath, [SELF, 'cell', JSON.stringify(cells[i])]); let buf = '';
      p.stdout.on('data', d => (buf += d)); p.stderr.on('data', d => process.stderr.write(d));
      p.on('close', () => { try { out[i] = JSON.parse(buf.trim().split('\n').at(-1)); } catch (e) { console.error('cell failed', JSON.stringify(cells[i]), buf.slice(-400)); out[i] = null; } if (++done === cells.length) res(out); else go(); }); };
    for (let k = 0; k < Math.min(par, cells.length); k++) go(); });
}
const chunks = (n, sz, o) => { const out = []; for (let a = 1; a <= n; a += sz) out.push({ ...o, seeds: [a, Math.min(n, a + sz - 1)] }); return out; };
const mergeAgg = (into, from) => { for (const [k, a] of Object.entries(from)) { const b = (into[k] ||= { n: 0, w: 0, w2: 0, h: 0, h2: 0, p: 0, uses: 0, turns: 0 }); for (const f in a) b[f] += a[f]; } return into; };
const stat = a => { const mw = a.w / a.n, mh = a.h / a.n, sw = Math.sqrt(Math.max(0, a.w2 / a.n - mw * mw) / a.n), sh = Math.sqrt(Math.max(0, a.h2 / a.n - mh * mh) / a.n); return { n: a.n, w: mw, h: mh, p: a.p / a.n, sw: 1.96 * sw, sh: 1.96 * sh, use: a.uses / Math.max(1, a.turns) }; };
const save = (name, o) => { import('node:fs').then(fs => { fs.mkdirSync(new URL('../raw/', import.meta.url), { recursive: true }); fs.writeFileSync(new URL(`../raw/x8-${name}.json`, import.meta.url), JSON.stringify(o)); }); };

if (cmd === 'cell') {
  const c = JSON.parse(args[1]); console.log(JSON.stringify(c.type === 'blind' ? cellBlind(c) : c.type === 'quests' ? cellQuests(c) : cellCards(c)));
} else if (cmd === 'cards') {
  const N = +(opt.n || 300), sz = +(opt.chunk || 20), Ls = lvls(), tag = opt.tag || (opt.ov ? 'cards-ov' : 'cards'), cells = [];
  for (const L of Ls) cells.push(...chunks(N, sz, { L, reps: +(opt.reps || 2), fp: +(opt.fp || 0.35), pol: opt.pol || 'heuristic', sq: opt.sq || 'designed', ov: opt.ov, census: !!opt.census }));
  const rs = (await runCells(cells)).filter(Boolean), res = {};
  for (const L of Ls) { const r = rs.filter(x => x.c.L === L), A = { base: {}, rem: {}, frc: {} }, sum = { n: 0, won: 0, hp1: 0 }, st = { atk: 0, c: [0, 0, 0, 0], mult: 0 };
    for (const x of r) { for (const k of ['base', 'rem', 'frc']) mergeAgg(A[k], x.agg[k]); for (const f in sum) sum[f] += x.sum[f]; st.atk += x.st.atk; st.mult += x.st.mult; x.st.c.forEach((v, i) => (st.c[i] += v)); }
    res[L] = { A, sum, st }; }
  save(tag, res);
  for (const L of Ls) { const { A, sum, st } = res[L], slots = sum.n * 4;
    console.log(`\n=== Lv${L} · ${opt.ov ? 'AFTER overrides ' + opt.ov : 'before'} · ${sum.n} quests (${N} designed squads × ${opt.reps || 2} reps) · quest ${pct(sum.won / sum.n)}% · fight-1 HP lost ${pct(sum.hp1 / sum.n)}%`);
    console.log(`'takes more' on merc attack targets: ${st.c.map((v, i) => `${i}${i === 3 ? '+' : ''}: ${pct(v / st.atk, 1)}%`).join(' · ')} · mean taken × ${f2(st.mult / st.atk)}`);
    console.log('card                                   kind      eq%  use/turn | rem n  Δquest ±     ΔHP1 ±   | frc n  Δquest ±     ΔHP1 ±');
    const keys = [...new Set([...Object.keys(A.base), ...Object.keys(A.frc)])].sort((a, b) => (A.base[b]?.n || 0) - (A.base[a]?.n || 0));
    for (const k of keys) { const b = A.base[k], r = A.rem[k] && stat(A.rem[k]), fc = A.frc[k] && stat(A.frc[k]); if ((b?.n || 0) < 8 && (fc?.n || 0) < 8) continue;
      console.log(`${k.slice(0, 38).padEnd(38)} ${kindOf(abByKey(k)).padEnd(9)} ${pct((b?.n || 0) / slots, 1).padStart(5)} ${b ? pct(b.uses / b.turns).padStart(5) + '%' : '     -'}  | ${r ? `${String(r.n).padStart(4)} ${pct(r.w, 1).padStart(6)} ±${pct(r.sw).padEnd(3)} ${pct(r.h, 1).padStart(6)} ±${pct(r.sh).padEnd(3)}` : '                              '} | ${fc ? `${String(fc.n).padStart(4)} ${pct(fc.w, 1).padStart(6)} ±${pct(fc.sw).padEnd(3)} ${pct(fc.h, 1).padStart(6)} ±${pct(fc.sh).padEnd(3)} use ${pct(fc.use)}%` : ''}`); }
  }
} else if (cmd === 'blind') {
  const N = +(opt.n || 60), L = +(opt.lvl || 5), keys = String(opt.keys).split(','), pols = String(opt.pols || 'heuristic,rcards').split(',');
  const rs = (await runCells(chunks(N, +(opt.chunk || 5), { type: 'blind', L, keys, pols, ov: opt.ov }))).filter(Boolean), out = {};
  for (const r of rs) for (const [p, a] of Object.entries(r.out)) mergeAgg((out[p] ||= {}), a);
  save('blind-' + (opt.tag || L), out);
  console.log(`BLIND Lv${L} · forced-in card vs its slot empty, same instances per policy · ${N} designed squads`);
  console.log('card                                   ' + pols.map(p => `${p.padEnd(8)} n  Δquest ±    ΔHP1   use`.padEnd(46)).join(''));
  for (const k of keys) console.log(`${k.slice(0, 38).padEnd(38)} ` + pols.map(p => { const a = out[p]?.[k]; if (!a) return '-'.padEnd(46); const s = stat(a); return `${String(s.n).padStart(10)} ${pct(s.w, 1).padStart(6)} ±${pct(s.sw).padEnd(3)} ${pct(s.h, 1).padStart(6)} ${pct(s.use).padStart(4)}%`.padEnd(46); }).join(''));
} else if (cmd === 'strip') {
  const N = +(opt.n || 300), Ls = lvls(), V = {
    base: {}, 'no Mark': { strip: { drop: ['Mark'] } }, 'no Exposed': { strip: { drop: ['Exposed'] } }, 'no Shocked': { strip: { drop: ['Shocked'] } }, 'no Sundered': { strip: { drop: ['Sundered'] } },
    'no takes-more (4)': { strip: { drop: ['Mark', 'Exposed', 'Shocked', 'Sundered'] } }, 'no Weakened': { strip: { drop: ['Weakened'] } }, 'no Chilled': { strip: { drop: ['Chilled'] } }, 'no Stun': { strip: { drop: ['Stun'] } },
    'no DoT (merc)': { P: { dotShare: 0 } }, 'DoT 25%': { P: { dotShare: 0.25 } }, 'DoT 35%': { P: { dotShare: 0.35 } },
    'no Braced': { strip: { drop: ['Braced'] } }, 'Braced 40%': { strip: { set: { k: 'Braced', pot: 0.4 } } }, 'no Taunting': { strip: { drop: ['Taunting'] } }, 'no Guarded': { strip: { drop: ['Guarded'] } },
    'no Riposte': { strip: { drop: ['Riposte'] } }, 'Riposte 100%': { strip: { set: { k: 'Riposte', pot: 1.0 } } }, 'no self-shield on hits': { strip: { drop: ['shieldSelf'] } },
    'no Emboldened': { strip: { drop: ['Emboldened'] } }, 'no Haste': { strip: { drop: ['Haste'] } }, 'no Blessed': { strip: { drop: ['Blessed'] } }, 'no Regen': { strip: { drop: ['Regen'] } },
  }, pick = opt.only ? opt.only.split(',') : Object.keys(V), cells = [];
  for (const L of Ls) for (const v of pick) cells.push(...chunks(N, +(opt.chunk || 50), { type: 'quests', L, v, ...V[v], ov: opt.ov }));
  const rs = (await runCells(cells)).filter(Boolean), get = (L, v) => { const r = rs.filter(x => x.c.L === L && x.c.v === v), s = { n: 0, won: 0, hp1: 0, prog: 0 }; for (const x of r) for (const f in s) s[f] += x.sum[f]; return s; };
  console.log(`STRIP · every merc ability loses the status (or the number changes); foes untouched · ${N} designed squads, heuristic, paired quests · Δ vs base`);
  console.log('variant                   ' + Ls.map(L => `Lv${L}: quest  Δ     HP1 Δ`.padEnd(30)).join(''));
  for (const v of pick) console.log(v.padEnd(25) + ' ' + Ls.map(L => { const b = get(L, 'base'), x = get(L, v); return `${pct(x.won / x.n).padStart(9)} ${v === 'base' ? '     ' : ((x.won / x.n - b.won / b.n) * 100).toFixed(1).padStart(5)}  ${pct(x.hp1 / x.n, 1).padStart(5)} ${v === 'base' ? '    ' : ((x.hp1 / x.n - b.hp1 / b.n) * 100).toFixed(1).padStart(4)}`.padEnd(30); }).join(''));
  console.log(`(paired quest Δ at n=${N}: about ±${(100 * 1.96 * Math.sqrt(0.2 / N)).toFixed(0)} points; HP1 Δ about ±1)`);
} else if (cmd === 'skills') {
  const N = +(opt.n || 1500), Ls = lvls(), cells = [];
  for (const L of Ls) cells.push(...chunks(N, +(opt.chunk || 75), { type: 'quests', L, sq: opt.sq || 'random', skills: true, ov: opt.ov }));
  const rs = (await runCells(cells)).filter(Boolean);
  for (const L of Ls) {
    const rows = rs.filter(x => x.c.L === L).flatMap(x => x.skills), names = [...new Set(rows.flatMap(r => r.sk))].sort(), idx = Object.fromEntries(names.map((n, i) => [n, i + 1])), p = names.length + 1;
    const XtX = Array.from({ length: p }, () => new Array(p).fill(0)), Xty = new Array(p).fill(0);
    for (const r of rows) { const x = new Array(p).fill(0); x[0] = 1; for (const s of r.sk) x[idx[s]] += 1; for (let i = 0; i < p; i++) { Xty[i] += x[i] * r.w; for (let j = 0; j < p; j++) XtX[i][j] += x[i] * x[j]; } }
    for (let i = 1; i < p; i++) XtX[i][i] += 1;   // a light ridge for skills seen rarely
    const A = XtX.map((row, i) => [...row, Xty[i]]); for (let i = 0; i < p; i++) { let m = i; for (let k = i + 1; k < p; k++) if (Math.abs(A[k][i]) > Math.abs(A[m][i])) m = k; [A[i], A[m]] = [A[m], A[i]]; for (let k = 0; k < p; k++) if (k !== i) { const fct = A[k][i] / A[i][i]; for (let j = i; j <= p; j++) A[k][j] -= fct * A[i][j]; } }
    const beta = A.map((row, i) => row[p] / row[i]), w = mean(rows.map(r => r.w)), res = rows.reduce((s, r) => { let y = beta[0]; for (const sk of r.sk) y += beta[idx[sk]]; return s + (r.w - y) ** 2; }, 0) / (rows.length - p);
    const inv = (() => { const n = p, M2 = XtX.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]); for (let i = 0; i < n; i++) { let m = i; for (let k = i + 1; k < n; k++) if (Math.abs(M2[k][i]) > Math.abs(M2[m][i])) m = k; [M2[i], M2[m]] = [M2[m], M2[i]]; const d = M2[i][i]; for (let j = 0; j < 2 * n; j++) M2[i][j] /= d; for (let k = 0; k < n; k++) if (k !== i) { const fct = M2[k][i]; for (let j = 0; j < 2 * n; j++) M2[k][j] -= fct * M2[i][j]; } } return M2.map(r => r.slice(n)); })();
    const m = names.length, mb = mean(names.map(n => beta[idx[n]])), cse = i => { let v = 0; for (let a = 1; a <= m; a++) for (let b = 1; b <= m; b++) v += ((a === i) - 1 / m) * ((b === i) - 1 / m) * inv[a][b]; return Math.sqrt(res * v); };   // contrast vs the mean skill (skill counts are collinear with the intercept)
    const list = names.map(n => ({ n, b: beta[idx[n]] - mb, se: cse(idx[n]), cnt: rows.filter(r => r.sk.includes(n)).length })).sort((a, b) => b.b - a.b);
    console.log(`\nSKILLS Lv${L} · ${rows.length} ${opt.sq || 'random'} squads · quest ${pct(w)}% · OLS: quest points per merc holding the skill, vs the average skill (± 95%)`);
    console.log(list.map(x => `${x.n.padEnd(17)} ${(x.b * 100 >= 0 ? '+' : '') + (x.b * 100).toFixed(1).padStart(5)} ±${(196 * x.se).toFixed(0).padEnd(3)} (in ${pct(x.cnt / rows.length)}% of squads)`).join('\n'));
    const bs = list.map(x => x.b * 100); console.log(`spread: sd ${f1(Math.sqrt(mean(bs.map(b => (b - mean(bs)) ** 2))))} points; top 3 − bottom 3 ${f1(mean(bs.slice(0, 3)) - mean(bs.slice(-3)))} points`);
  }
} else if (cmd === 'after') {
  const N = +(opt.n || 300), Ls = lvls(), ov = opt.ov || 'all', cells = [], tagOf = [];
  for (const L of Ls) for (const [t, o] of [['before', {}], ['after', { ov }]]) for (const [pt, po] of [['heur', {}], ['naive', { pol: 'naive' }], ['random', { sq: 'random' }]]) { const cs = chunks(N, +(opt.chunk || 50), { type: 'quests', L, ...o, ...po, tag: `${t} ${pt}` }); cells.push(...cs); }
  if (opt.rn) for (const L of String(opt.rl || '5').split(',').map(Number)) for (const [t, o] of [['before', {}], ['after', { ov }]]) cells.push(...chunks(+opt.rn, 5, { type: 'quests', L, ...o, pol: 'rcards', tag: `${t} rcards` }), ...chunks(+opt.rn, 20, { type: 'quests', L, ...o, tag: `${t} heur-rn` }));
  const rs = (await runCells(cells)).filter(Boolean), get = (L, tag) => { const r = rs.filter(x => x.c.L === L && x.c.tag === tag); if (!r.length) return null; const s = { n: 0, won: 0, hp1: 0, prog: 0 }, kinds = {}, keys = {}, st = { atk: 0, c: [0, 0, 0, 0], mult: 0 };
    for (const x of r) { for (const f in s) s[f] += x.sum[f]; for (const [k, v] of Object.entries(x.kinds)) kinds[k] = (kinds[k] || 0) + v; for (const [k, v] of Object.entries(x.keys)) keys[k] = (keys[k] || 0) + v; st.atk += x.st.atk; st.mult += x.st.mult; x.st.c.forEach((v, i) => (st.c[i] += v)); }
    s.q = s.won / s.n; s.kinds = kinds; s.keys = keys; s.st = st; s.log = r[0].log; return s; };
  const ovLog = get(Ls[0], 'after heur')?.log || []; console.log(`AFTER · overrides ${ov} (${ovLog.length} ability edits) · n=${N} designed squads per cell (random squads for T5)`);
  const d = (a, b) => `${((a.q - b.q) * 100).toFixed(0)} ±${(100 * Math.hypot(ci(a.q, a.n), ci(b.q, b.n))).toFixed(0)}`;
  console.log('lvl       quest   ±  HP1 | T4 heur−naive | T5 designed−random | use mix (share of merc actions)');
  for (const L of Ls) for (const t of ['before', 'after']) { const h = get(L, `${t} heur`), nv = get(L, `${t} naive`), rd = get(L, `${t} random`), tot = Object.values(h.kinds).reduce((a, b) => a + b, 0);
    console.log(`Lv${String(L).padEnd(2)} ${t.padEnd(6)} ${pct(h.q).padStart(4)}  ±${pct(ci(h.q, h.n))}  ${pct(h.hp1 / h.n).padStart(3)} | ${d(h, nv).padEnd(13)} | ${d(h, rd).padEnd(18)} | ${Object.entries(h.kinds).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${pct(v / tot)}`).join(' · ')}`); }
  if (opt.rn) for (const L of String(opt.rl || '5').split(',').map(Number)) for (const t of ['before', 'after']) { const r = get(L, `${t} rcards`), h = get(L, `${t} heur-rn`); if (r && h) console.log(`Lv${L} ${t}: rollout-over-cards ${pct(r.q)}% vs heuristic ${pct(h.q)}% on the same ${r.n} quests: ${d(r, h)}`); }
  console.log('\ntop cards by share of merc actions (Lv' + Ls.at(-1) + ' before → after):');
  const b = get(Ls.at(-1), 'before heur'), a = get(Ls.at(-1), 'after heur'), tb = Object.values(b.keys).reduce((x, y) => x + y, 0), ta = Object.values(a.keys).reduce((x, y) => x + y, 0);
  const top = [...new Set([...Object.entries(b.keys).sort((x, y) => y[1] - x[1]).slice(0, 12), ...Object.entries(a.keys).sort((x, y) => y[1] - x[1]).slice(0, 12)].map(x => x[0]))];
  console.log(top.map(k => `${k.padEnd(38)} ${pct((b.keys[k] || 0) / tb, 1).padStart(5)}% → ${pct((a.keys[k] || 0) / ta, 1).padStart(5)}%`).join('\n'));
  for (const L of Ls) { const h = get(L, 'before heur'), g = get(L, 'after heur'); console.log(`Lv${L} 'takes more' stacks on merc attack targets (0/1/2/3+): before ${h.st.c.map(v => pct(v / h.st.atk)).join('/')} ×${f2(h.st.mult / h.st.atk)} · after ${g.st.c.map(v => pct(v / g.st.atk)).join('/')} ×${f2(g.st.mult / g.st.atk)}`); }
  if (opt.showlog) console.log('\n' + ovLog.join('\n'));
}
if (cmd === 'sum') {   // node exp/x8-merc-balance.mjs sum [tag=cards] : by card kind, dead cards, top cards (reads raw/x8-<tag>.json)
  const fs = await import('node:fs'), res = JSON.parse(fs.readFileSync(new URL(`../raw/x8-${opt.tag || 'cards'}.json`, import.meta.url))), minN = +(opt.min || 20);
  for (const [L, { A, sum }] of Object.entries(res)) {
    const slots = sum.n * 4, by = {};
    for (const [k, b] of Object.entries(A.base)) { const kd = kindOf(abByKey(k)), r = A.rem[k] || { n: 0, w: 0, h: 0 }, o = (by[kd] ||= { eq: 0, uses: 0, turns: 0, rn: 0, rw: 0, rh: 0, cards: 0, dead: 0 });
      o.eq += b.n; o.uses += b.uses; o.turns += b.turns; o.rn += r.n; o.rw += r.w; o.rh += r.h; if (b.n >= minN) { o.cards++; if (b.uses / b.turns < 0.08) o.dead++; } }
    console.log(`\nLv${L} by kind (designed squads, heuristic): kind · share of equipped slots · use per turn when equipped · removal Δquest / ΔHP1 (mean per card instance) · cards (n≥${minN}) used on <8% of turns`);
    for (const [kd, o] of Object.entries(by).sort((a, b) => b[1].eq - a[1].eq)) console.log(`  ${kd.padEnd(9)} ${pct(o.eq / slots).padStart(3)}%  use ${pct(o.uses / o.turns).padStart(3)}%  Δquest ${pct(o.rw / o.rn, 1).padStart(5)}  ΔHP1 ${pct(o.rh / o.rn, 1).padStart(4)}  dead ${o.dead}/${o.cards}`);
    const rows = Object.entries(A.base).filter(([, b]) => b.n >= minN).map(([k, b]) => ({ k, kd: kindOf(abByKey(k)), use: b.uses / b.turns, eq: b.n / slots, r: A.rem[k] && stat(A.rem[k]) }));
    console.log(`  dead (use < 8%): ` + rows.filter(x => x.use < 0.08).sort((a, b) => a.use - b.use).map(x => `${x.k.split('|')[1]} ${pct(x.use)}%`).join(', '));
    console.log(`  top removal Δquest: ` + rows.filter(x => x.r).sort((a, b) => b.r.w - a.r.w).slice(0, 10).map(x => `${x.k.split('|')[1]} +${pct(x.r.w)}±${pct(x.r.sw)} (use ${pct(x.use)}%, eq ${pct(x.eq, 1)}%)`).join(', '));
    const sk = {}; for (const x of rows) { const s = x.k.split('|')[0], o = (sk[s] ||= { eq: 0, w: 0, n: 0 }); o.eq += x.eq; if (x.r) { o.w += x.r.w * x.r.n; o.n += x.r.n; } }
    console.log(`  equipped share by skill: ` + Object.entries(sk).sort((a, b) => b[1].eq - a[1].eq).map(([s, o]) => `${s} ${pct(o.eq)}`).join(', '));
  }
}
if (cmd === 'ablate') {   // node exp/x8-merc-balance.mjs ablate lvls=1,5,10 n=300 : each override alone, all, all but one (heuristic, designed, paired quests)
  const { ORDER } = await import('./x8-overrides.mjs'), N = +(opt.n || 300), Ls = lvls(), V = { base: null, all: 'all', ...Object.fromEntries(ORDER.map(o => [`only ${o}`, o])), ...Object.fromEntries(ORDER.map(o => [`all but ${o}`, ORDER.filter(x => x !== o).join('+')])) };
  if (opt.sets) for (const x of opt.sets.split(';')) { const [k, v] = x.split('='); V[k] = v; }   // sets='name=ov+ov;…'
  const pick = opt.only ? opt.only.split(',') : opt.sets ? ['base', ...opt.sets.split(';').map(x => x.split('=')[0])] : Object.keys(V), cells = [];
  for (const L of Ls) for (const v of pick) cells.push(...chunks(N, +(opt.chunk || 50), { type: 'quests', L, v, ov: V[v], pol: opt.pol, sq: opt.sq, P: opt.P ? JSON.parse(opt.P) : undefined, K: opt.K ? JSON.parse(opt.K) : undefined }));
  const rs = (await runCells(cells)).filter(Boolean), get = (L, v) => { const r = rs.filter(x => x.c.L === L && x.c.v === v), s = { n: 0, won: 0, hp1: 0 }; for (const x of r) for (const f in s) s[f] += x.sum[f]; return s; };
  console.log(`ABLATE · ${N} designed squads, ${opt.pol || 'heuristic'}, paired quests${opt.K ? ' · K ' + opt.K : ''} · quest% (Δ vs base) · fight-1 HP lost`);
  for (const v of pick) console.log(v.padEnd(18) + Ls.map(L => { const b = get(L, 'base'), x = get(L, v); return `  Lv${L} ${pct(x.won / x.n).padStart(3)} (${((x.won / x.n - b.won / b.n) * 100).toFixed(1).padStart(5)}) ${pct(x.hp1 / x.n, 1)}`; }).join(''));
}
