// E-0012 X6 kits from merc skills + X7 pack rules (design-v1.md E1, E2, E4, E5, C7, C9, T5, T7, T9). Throwaway design tool: imports the sim, owns no rules.
//   node exp/x67-kits-packs.mjs kits  [L=5 K=30 m=30]   X6: per role × kind, the FIXED hand kit vs K engine-DEALT kits vs the same dealt kits NORMALIZED
//        (damage per attack action scaled to the fixed kit's). Probe = 2 copies of the test foe + 1 fixed companion, m designed squads (paired), full HP and low-HP (25%) starts.
//   node exp/x67-kits-packs.mjs abil  [L=5 m=60]        X6: every merc ability in foe hands: 3 probe foes with [ability, Probe Strike] vs [Probe Strike] only (paired squads)
//   node exp/x67-kits-packs.mjs packs [lvls=3,5,8 n=300 abl=5]   X7: quests (3 packs + a fixed super boss) per pack arm: rules / random / each rule off / dealt / dealtN kits
//   node exp/x67-kits-packs.mjs size  [L=5 n=300]       X7: 1- and 2-merc squads × pack budget × pack size cap, vs the 4-merc baseline (per-fight shape)
//   node exp/x67-kits-packs.mjs speed [L=5 n=300]       X7/E4: speed × HP variants of a fast role (Skirmisher) and a back role (Striker)
//   node exp/x67-kits-packs.mjs syn   [L=5 n=300 rn=80] X7/T9: Marker + Payoff packs: pair / no Mark / no payoff × naive, heuristic, kill-Marker-first, kill-Payoff-first, rollout
// Bed: foe HP on M′ (x5 hpM), calibrated defaults (params.mjs, enemies.mjs K). Seeded everywhere; cells run in parallel processes (par=4).
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { withParams } from '../sim/params.mjs';
import * as E from '../sim/engine.mjs';
import * as S from '../sim/statuses.mjs';
import { naive, heuristic, rollout, score } from '../sim/policy.mjs';
import { squad, mercAt, teamScore } from '../sim/mercs.mjs';
import { ABILITIES } from '../sim/abilities.mjs';
import { K, H, F, mercHP, speedAt, ROLES, FAMILIES, buildFoe, buildBoss, foeAbility, threatOf, rng } from '../sim/enemies.mjs';
import { snap, fightMetrics, mean } from '../sim/metrics.mjs';
import { hpM, FEATS } from './x5-mechanics.mjs';

const SELF = fileURLToPath(import.meta.url), args = process.argv.slice(2), cmd = args[0] || 'kits';
const opt = Object.fromEntries(args.filter(a => a.includes('=')).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]));
const P = withParams({}), LOW = 0.25;   // the low-HP start (share of max HP) for the danger fight: 'w50' columns = win from LOW HP (Death's Door makes 50% starts ~98% wins)
const FAMS = Object.keys(FAMILIES);   // the real families, before the probe ones are added
FAMILIES.ProbeH = { kind: 'human', roles: Object.keys(ROLES), def: {}, twist: 'none' };     // neutral families for probes (no resists, no twist)
FAMILIES.ProbeM = { kind: 'monster', roles: Object.keys(ROLES), def: {}, twist: 'none' };
const pfam = kind => (kind === 'monster' ? 'ProbeM' : 'ProbeH');
const pct = (x, d = 0) => (x == null || isNaN(x) ? '-' : (100 * x).toFixed(d)), f1 = x => (x == null || isNaN(x) ? '-' : x.toFixed(1)), f2 = x => (x == null || isNaN(x) ? '-' : x.toFixed(2));
const sgn = (x, d = 0) => (x == null || isNaN(x) ? '-' : (x >= 0 ? '+' : '') + (100 * x).toFixed(d));
const sd = xs => { const m = mean(xs); return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, xs.length - 1)); };
const pd = (a, b) => { const d = a.map((x, i) => x - b[i]), m = mean(d); return { m, ci: 1.96 * sd(d) / Math.sqrt(Math.max(1, d.length)) }; };
const pds = (a, b, d = 0) => { const x = pd(a, b); return `${sgn(x.m, d)}±${pct(x.ci, d)}`; };
const ci = (p, n) => 1.96 * Math.sqrt(Math.max(p * (1 - p), 0.25 / n) / n);

// ---------- squads (cached per process)
const SQ = new Map(), sq = (s, L, mode = 'designed') => { const k = `${s}|${L}|${mode}`; if (!SQ.has(k)) SQ.set(k, squad(s, L, mode)); return SQ.get(k); };
function squadK(s, L, k) {   // best k of the same 12 recruits by teamScore over every order (k = 4: squad())
  if (k >= 4) return sq(s, L); const key = `${s}|${L}|k${k}`; if (SQ.has(key)) return SQ.get(key);
  const pool = Array.from({ length: 12 }, (_, i) => mercAt(s * 100 + i + 1, L)); let best = null, bv = -Infinity;
  const perms = a => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms(a.filter((_, j) => j !== i)).map(p => [x, ...p])));
  const combos = (i, acc) => { if (acc.length === k) { for (const p of perms(acc)) { const v = teamScore(p); if (v > bv) { bv = v; best = p; } } return; } for (let j = i; j < pool.length; j++) combos(j + 1, [...acc, pool[j]]); };
  combos(0, []); SQ.set(key, best); return best;
}

// ---------- one fight → compact record (start: merc HP share at the start; ev extras: per foe id turns/deaths/damage)
function fight(defs, foes, pol, seed, start = 1) {
  const units = defs.map(d => { const u = E.mercUnit(d, P); if (start < 1) u.hp = Math.max(1, Math.round(u.maxHp * start)); return u; });
  const f = E.newFight({ mercs: units, foes, seed, params: P, log: false, events: true }), s0 = snap(f); E.runFight(f, pol);
  return { f, rec: summ(f, s0) };
}
function summ(f, s0) {
  const m = fightMetrics(f, s0); let lost = 0, wasted = 0, cur = null, used = false;
  for (const e of f.ev) { const u = f.units[e.id];
    if (e.t === 'lost' && u?.merc) lost++;
    if (e.t === 'turn' && u?.merc) { cur = e.id; used = false; }
    if (e.t === 'use' && e.id === cur) used = true;
    if (e.t === 'endTurn' && e.id === cur) { if (!used) wasted++; cur = null; } }
  return { w: m.win ? 1 : 0, hp: +m.hpLost.toFixed(3), sp: m.spikes ? 1 : 0, lk: m.locks ? 1 : 0, sl: m.slog ? 1 : 0, r1: m.r1down ? 1 : 0, dn: m.downs + m.dd, r: m.rounds, lost, wasted, st: +m.stress.toFixed(1) };
}
const foeUses = f => { const c = {}; for (const e of f.ev) if (e.t === 'use' && e.side === 'f') c[e.ab] = (c[e.ab] || 0) + 1; return c; };

// ---------- kits: readability proxies + damage normalization (E1: the engine prices the numbers)
const SIMPLE_SP = new Set(['move', 'moveFirst', 'push', 'pull', 'moreVs', 'summon']);
function kitStats(d) {
  const ab = d.abilities.filter(a => a.name !== 'Flail'), fx = new Set(); let complex = 0;
  for (const a of ab) { for (const s of [...(a.statuses || []), ...(a.self || [])]) fx.add(s.k); if (a.heal) fx.add('heal'); if (a.shield) fx.add('shield'); if (a.stress) fx.add('stress');
    if (a.target?.area && a.target.area !== 'one') fx.add('area:' + a.target.area); for (const k in a.special || {}) { fx.add('sp:' + k); if (!SIMPLE_SP.has(k)) complex++; } }
  const stun = ab.some(a => (a.statuses || []).some(s => s.k === 'Stun'));
  return { size: ab.length, fx: fx.size, complex, stun, names: ab.map(a => a.name) };
}
const areaF = a => { const t = a.target || {}; if (t.area === 'all') return Math.min(4, t.ranks?.length ?? 4) * 0.75; if (t.area === 'arc') return 1 + 1.5 * (a.splash ?? 0.5);
  if (t.area === 'bounce') return 1 + 0.9 * (a.splash ?? 0.6); if (t.area === 'chain') return (a.chain || [1, 0.5]).reduce((s, x) => s + x, 0) * 0.85; if (t.area === 'pair') return 1.8; return 1; };
const atkVal = a => (a.dmg || 0) * (a.hits || 1) * areaF(a) * (1 + (a.special?.execute || 0) * 0.3 + (a.special?.desperate || 0) * 0.25) + (a.statuses || []).filter(s => ['Bleed', 'Poison', 'Burn'].includes(s.k)).reduce((s, x) => s + (x.pot || 0) * 3 * (x.chance ?? 0.6), 0) * areaF(a);
function dmgPerAttack(d) { let w = 0, v = 0; for (const a of d.abilities) { if (a.name === 'Flail' || !E.isAttack(a)) continue; const we = (a.weight ?? 1) / (1 + (a.cd || 0)) * (a.usesBattle != null ? 0.4 : 1); w += we; v += we * atkVal(a); } return w ? v / w : 0; }
export function normalize(d, ref, cap) {   // scale this foe's damage (hits, DoTs, riposte) so its damage per attack action = the reference kit's
  const x = dmgPerAttack(d), k = x ? dmgPerAttack(ref) / x : 1;
  const sc = a => { if (a.name === 'Flail') return a; const o = { ...a }; if (o.dmg) o.dmg = Math.round(Math.min(cap, o.dmg * k) * 10) / 10;
    for (const f of ['statuses', 'self']) if (o[f]) o[f] = o[f].map(s => (['Bleed', 'Poison', 'Burn', 'Riposte'].includes(s.k) && s.pot ? { ...s, pot: s.pot * k } : s)); return o; };
  return { ...d, abilities: d.abilities.map(sc), normK: k };
}

// ---------- X6 kits cell
const PROBE = { Bruiser: ['T', 'T', 'Striker'], Guard: ['T', 'T', 'Striker'], Skirmisher: ['T', 'T', 'Striker'], Payoff: ['T', 'T', 'Marker'], Fodder: ['T', 'T', 'Striker'],
  Striker: ['Bruiser', 'T', 'T'], Caster: ['Bruiser', 'T', 'T'], Horror: ['Bruiser', 'T', 'T'], Healer: ['Bruiser', 'T', 'T'], Summoner: ['Bruiser', 'T', 'T'], Marker: ['Payoff', 'T', 'T'], Brute: ['T', 'Striker'] };
export const ROLEKINDS = Object.keys(ROLES).flatMap(r => [[r, 'human'], ...(JSON.stringify(ROLES[r].pools.monster) !== JSON.stringify(ROLES[r].pools.human) ? [[r, 'monster']] : [])]);
function kitsCell(c) {
  const { L, role, kind, Kd, m } = c, fam = pfam(kind), cap = K.maxHit * mercHP(L);
  const comp = rn => buildFoe(L, rn, { family: fam, kits: 'fixed', r: rng(5) });
  const ref = buildFoe(L, role, { family: fam, kits: 'fixed', r: rng(1) });
  const arms = [{ mode: 'fixed', seed: 0, T: () => ref }];
  for (let k = 1; k <= Kd; k++) { const seed = k * 7919 + role.length * 31 + (kind === 'monster' ? 5 : 0), mk = () => buildFoe(L, role, { family: fam, kits: 'dealt', r: rng(seed) });
    arms.push({ mode: 'dealt', seed, T: mk }, { mode: 'dealtN', seed, T: () => normalize(mk(), ref, cap) }); }
  const out = [];
  for (const a of arms) {
    const t0 = a.T(), st = kitStats(t0), foes = () => PROBE[role].map(x => (x === 'T' ? a.T() : comp(x))), hp = [], w50 = [], uses = {}; let sp = 0, lk = 0, sl = 0, lost = 0, dn = 0, r = 0, stz = 0;
    for (let s = 1; s <= m; s++) {
      const x = fight(sq(s, L), foes(), heuristic, s * 7919 + 1), y = fight(sq(s, L), foes(), heuristic, s * 7919 + 2, LOW);
      hp.push(x.rec.hp); w50.push(y.rec.w); sp += x.rec.sp + y.rec.sp; lk += x.rec.lk + y.rec.lk; sl += x.rec.sl; lost += x.rec.lost; dn += x.rec.dn; r += x.rec.r; stz += x.rec.st;
      for (const [k2, v] of Object.entries(foeUses(x.f))) uses[k2] = (uses[k2] || 0) + v;
    }
    out.push({ mode: a.mode, seed: a.seed, st, normK: t0.normK, dpa: +dmgPerAttack(t0).toFixed(2), hp, w50, sp: sp / (2 * m), lk: lk / (2 * m), sl: sl / m, lost: lost / m, dn: dn / m, r: r / m, stz: stz / m,
      dead: st.names.filter(n => !uses[n]).length, uses });
  }
  return { c, out };
}
function reportKits(rs) {
  const L = rs[0]?.c.L, m = rs[0]?.c.m;
  console.log(`\n=== X6 kits · Lv ${L} · per role × kind: fixed kit vs ${rs[0]?.c.Kd} dealt kits (and the same kits normalized) · ${m} designed squads per kit (paired), heuristic`);
  console.log('probe: 2 copies of the test foe + 1 fixed companion · HP = squad HP lost from full (%) · w50 = win from a 25% HP start · spread = SD of kit means after removing noise · out = kits whose HP is > fixed+50% or < fixed−40%');
  console.log('role/kind          fixed HP w50 spk |  dealt HP mean  spread  range       out↑/↓  w50 min  spk  lock | dealtN spread out↑/↓ w50min | size fx cplx dead stun%(f/d)');
  const allD = [], allN = [];
  for (const r of rs) {
    const fx = r.out.find(o => o.mode === 'fixed'), D = r.out.filter(o => o.mode === 'dealt'), N = r.out.filter(o => o.mode === 'dealtN');
    const fm = mean(fx.hp), spread = arm => { const ms = arm.map(o => mean(o.hp)), noise = mean(arm.map(o => sd(o.hp) ** 2 / o.hp.length)); return Math.sqrt(Math.max(0, sd(ms) ** 2 - noise)); };
    const outl = arm => [arm.filter(o => mean(o.hp) > fm * 1.5).length, arm.filter(o => mean(o.hp) < fm * 0.6).length].join('/');
    const dm = D.map(o => mean(o.hp)); allD.push(...D.map(o => mean(o.hp) / fm)); allN.push(...N.map(o => mean(o.hp) / fm));
    console.log(`${(r.c.role + '/' + r.c.kind).padEnd(18)} ${pct(fm).padStart(5)} ${pct(mean(fx.w50)).padStart(3)} ${pct(fx.sp, 1).padStart(4)} | ${pct(mean(dm)).padStart(8)}  ${pct(spread(D)).padStart(6)}  ${(pct(Math.min(...dm)) + '–' + pct(Math.max(...dm))).padEnd(10)}  ${outl(D).padStart(5)}  ${pct(Math.min(...D.map(o => mean(o.w50)))).padStart(6)}  ${pct(mean(D.map(o => o.sp)), 1).padStart(4)} ${pct(mean(D.map(o => o.lk)), 1).padStart(4)} | ${pct(spread(N)).padStart(9)} ${outl(N).padStart(5)}  ${pct(Math.min(...N.map(o => mean(o.w50)))).padStart(5)} | ${fx.st.size}/${f1(mean(D.map(o => o.st.size)))} ${fx.st.fx}/${f1(mean(D.map(o => o.st.fx)))} ${fx.st.complex}/${f1(mean(D.map(o => o.st.complex)))} ${fx.dead}/${f1(mean(D.map(o => o.dead)))} ${fx.st.stun ? 100 : 0}/${pct(mean(D.map(o => (o.st.stun ? 1 : 0))))}`);
  }
  const q = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(p * (s.length - 1))]; };
  console.log(`\nall dealt kits, HP lost ÷ the role's fixed kit: p10 ${f2(q(allD, 0.1))} · median ${f2(q(allD, 0.5))} · p90 ${f2(q(allD, 0.9))} · share > 1.5× ${pct(allD.filter(x => x > 1.5).length / allD.length)}% · share < 0.6× ${pct(allD.filter(x => x < 0.6).length / allD.length)}%  (n=${allD.length})`);
  console.log(`normalized:                         p10 ${f2(q(allN, 0.1))} · median ${f2(q(allN, 0.5))} · p90 ${f2(q(allN, 0.9))} · share > 1.5× ${pct(allN.filter(x => x > 1.5).length / allN.length)}% · share < 0.6× ${pct(allN.filter(x => x < 0.6).length / allN.length)}%`);
  // extremes, with their kits (what made them outliers)
  const flat = rs.flatMap(r => { const fm = mean(r.out.find(o => o.mode === 'fixed').hp); return r.out.filter(o => o.mode !== 'fixed').map(o => ({ ...o, role: r.c.role, kind: r.c.kind, rel: mean(o.hp) / fm })); });
  for (const mode of ['dealt', 'dealtN']) { const xs = flat.filter(o => o.mode === mode).sort((a, b) => b.rel - a.rel);
    console.log(`\n${mode}: top 6 / bottom 4 kits (HP ÷ fixed, w50, kit):`); for (const o of [...xs.slice(0, 6), ...xs.slice(-4)]) console.log(`  ${f2(o.rel)}  w50 ${pct(mean(o.w50))}  ${o.role}/${o.kind}: ${o.st.names.join(', ')}${o.normK ? ` (×${f2(o.normK)})` : ''}`); }
  // what predicts a dealt kit's threat: damage per attack action (the normalizer's basis), kit size, stun
  const D = flat.filter(o => o.mode === 'dealt'), cor = (xs, ys) => { const mx = mean(xs), my = mean(ys); let a = 0, b = 0, c2 = 0; xs.forEach((x, i) => { a += (x - mx) * (ys[i] - my); b += (x - mx) ** 2; c2 += (ys[i] - my) ** 2; }); return a / Math.sqrt(b * c2); };
  const fixedDpa = Object.fromEntries(rs.map(r => [r.c.role + r.c.kind, r.out.find(o => o.mode === 'fixed').dpa]));
  console.log(`\npredictors of dealt threat (HP ÷ fixed): r(dmg per attack ÷ fixed's) = ${f2(cor(D.map(o => o.dpa / fixedDpa[o.role + o.kind]), D.map(o => o.rel)))} · r(kit size) = ${f2(cor(D.map(o => o.st.size), D.map(o => o.rel)))} · r(stun) = ${f2(cor(D.map(o => (o.st.stun ? 1 : 0)), D.map(o => o.rel)))} · r(complex specials) = ${f2(cor(D.map(o => o.st.complex), D.map(o => o.rel)))}`);
}

// ---------- X6 ability screen: every merc ability in foe hands
const ALL_AB = Object.entries(ABILITIES).flatMap(([sk, o]) => Object.values(o).map(a => ({ ...a, skill: a.skill || sk })));
function probeFoe(L, extra) {
  const hit = F(L), unit = { L, H: H(L), hit, heal: K.heal * H(L), cap: K.maxHit * mercHP(L), summon: rn => buildFoe(L, rn, { family: 'ProbeH', kits: 'fixed', r: rng(3), summoned: true }) };
  const strike = { name: 'Probe Strike', skill: 'Probe', from: [1, 2, 3, 4], target: { side: 'foe' }, dmg: Math.round(hit * 10) / 10, type: 'Physical', weight: 3 };
  const abs = [strike]; if (extra) { const a = foeAbility(extra, unit); abs.unshift({ ...a, from: [1, 2, 3, 4], weight: 3 }); }
  return { name: 'Probe', role: 'Probe', size: 1, hp: Math.round(H(L)), speed: speedAt(L, 5), def: {}, resist: 0.2, resists: {}, mods: [], moreCap: K.moreCap, abilities: abs, tags: ['probe'], threat: 1 };
}
const tagsOf = a => { const st = [...(a.statuses || []), ...(a.self || [])], sp = a.special || {}, has = k => st.some(s => s.k === k), t = [];
  const hostile = a.target?.side === 'foe';
  if (hostile && has('Stun')) t.push('stun'); if (sp.push || sp.pull) t.push('displace'); if (has('Grappled')) t.push('grapple');
  if (sp.extraTurn || sp.allyCooldowns || sp.cooldowns || has('Echo') || has('Haste')) t.push('tempo');
  if (has('Hidden')) t.push('hide'); if (has('Taunting') || has('Guarded') || has('Braced') || a.shield || sp.shieldSelf) t.push('protect');
  if (has('Riposte') || has('Frostguard') || has('Vengeful') || sp.perSelf) t.push('retaliate'); if (a.heal || has('Regen') || sp.healSelf || has('Leech') || sp.cashIn?.heal || sp.onKill?.heal) t.push('sustain');
  if (sp.execute || sp.desperate || sp.payback || sp.morePerDebuff || sp.moreVs) t.push('conditional'); if (['Emboldened', 'Raging', 'Empowered', 'Keen', 'Blessed', 'Lingering'].some(has)) t.push('buff');
  if (hostile && ['Weakened', 'Exposed', 'Mark', 'Blinded', 'Slowed', 'Chilled', 'Sundered', 'Staggered', 'Shocked'].some(has)) t.push('debuff');
  if (['Bleed', 'Poison', 'Burn'].some(has) && hostile) t.push('dot'); if (a.target?.area && a.target.area !== 'one' && hostile) t.push('area'); if (sp.onKill?.carry) t.push('carry');
  if (a.hits > 1) t.push('multihit'); if (!t.length) t.push(hostile ? 'plain' : 'other'); return t; };
function abilCell(c) {
  const { L, m, ids } = c, out = [];
  for (const id of ids) {
    const a = id < 0 ? null : ALL_AB[id], hp = [], w50 = []; let sp = 0, lk = 0, lost = 0, wasted = 0, dn = 0, r = 0, st = 0, used = 0, sl = 0, err = null;
    try { probeFoe(L, a); } catch (e) { err = String(e.message || e); }
    if (!err) for (let s = 1; s <= m; s++) {
      const foes = () => [probeFoe(L, a), probeFoe(L, a), probeFoe(L, a)], x = fight(sq(s, L), foes(), heuristic, s * 7919 + 11), y = fight(sq(s, L), foes(), heuristic, s * 7919 + 12, LOW);
      hp.push(x.rec.hp); w50.push(y.rec.w); sp += x.rec.sp + y.rec.sp; lk += x.rec.lk + y.rec.lk; lost += x.rec.lost; wasted += x.rec.wasted; dn += x.rec.dn; r += x.rec.r; st += x.rec.st; sl += x.rec.sl;
      if (a) used += foeUses(x.f)[a.name] || 0;
    }
    out.push({ id, name: a ? `${a.skill}|${a.name}` : '(baseline)', tags: a ? tagsOf(a) : [], err, hp, w50, sp: sp / (2 * m), lk: lk / (2 * m), lost: lost / m, wasted: wasted / m, dn: dn / m, r: r / m, st: st / m, sl: sl / m, used: used / m });
  }
  return { c, out };
}
function reportAbil(rs) {
  const all = rs.flatMap(r => r.out), base = all.find(o => o.id < 0), ok = all.filter(o => o.id >= 0 && !o.err), L = rs[0].c.L, m = rs[0].c.m;
  console.log(`\n=== X6 ability screen · Lv ${L} · ${ok.length} merc abilities in foe hands (${all.filter(o => o.err).length} failed to convert) · 3 probe foes [ability, Probe Strike 1.0 F] vs [Probe Strike] · m=${m} designed squads (paired)`);
  console.log(`baseline: HP lost ${pct(mean(base.hp))}% · w50 ${pct(mean(base.w50))}% · spikes ${pct(base.sp, 1)}% · rounds ${f1(base.r)} · merc lost turns ${f2(base.lost)}/fight · wasted ${f2(base.wasted)}`);
  for (const o of ok) { o.d = pd(o.hp, base.hp); o.dw = mean(o.w50) - mean(base.w50); }
  const row = o => `${o.name.padEnd(44)} ΔHP ${sgn(o.d.m).padStart(4)}±${pct(o.d.ci).padEnd(2)} Δw50 ${sgn(o.dw).padStart(4)}  spk ${pct(o.sp, 1).padStart(4)} lock ${pct(o.lk, 1).padStart(4)} lost ${f2(o.lost)} wasted ${f2(o.wasted)} rds ${f1(o.r)} used ${f1(o.used)}  [${o.tags.join(' ')}]`;
  const by = [...ok].sort((a, b) => b.d.m - a.d.m);
  console.log('\ntop 20 by HP lost vs baseline (a foe action that beats a plain 100% hit):'); by.slice(0, 20).forEach(o => console.log('  ' + row(o)));
  console.log('\nbottom 8:'); by.slice(-8).forEach(o => console.log('  ' + row(o)));
  console.log('\nT7 flags (spikes ≥ 3% or any lock or lost turns ≥ 0.4/fight or slog ≥ 3% or rounds ≥ baseline + 1.5):');
  ok.filter(o => o.sp >= 0.03 || o.lk > 0 || o.lost >= 0.4 || o.sl >= 0.03 || o.r >= base.r + 1.5).sort((a, b) => b.sp - a.sp).forEach(o => console.log('  ' + row(o)));
  console.log('\nby mechanic tag (mean over abilities with the tag): n · ΔHP · Δw50 · spikes · lost turns · wasted turns · rounds · max ΔHP (ability)');
  const tags = [...new Set(ok.flatMap(o => o.tags))];
  for (const t of tags.sort()) { const xs = ok.filter(o => o.tags.includes(t)), mx = xs.reduce((a, b) => (b.d.m > a.d.m ? b : a));
    console.log(`  ${t.padEnd(12)} ${String(xs.length).padStart(3)}  ${sgn(mean(xs.map(o => o.d.m))).padStart(4)}  ${sgn(mean(xs.map(o => o.dw))).padStart(4)}  ${pct(mean(xs.map(o => o.sp)), 1).padStart(5)}  ${f2(mean(xs.map(o => o.lost)))}  ${f2(mean(xs.map(o => o.wasted)))}  ${f1(mean(xs.map(o => o.r)))}  ${sgn(mx.d.m)} (${mx.name})`); }
  if (all.some(o => o.err)) console.log('\nconversion failures: ' + all.filter(o => o.err).map(o => `${o.name}: ${o.err}`).join('; '));
}

// ---------- X7 pack builder: enemies.mjs buildPack's logic line for line, with each E5 rule a switch
export const RULES_ALL = { famRoles: 1, roles2: 1, healer1: 1, horror1: 1, stun1: 1, pair: 1, fodder: 1, place: 1 };
const meanRank = rn => ROLES[rn].ranks.reduce((a, b) => a + b, 0) / ROLES[rn].ranks.length;
function placeOk(roles) { let at = 1; for (const x of roles) { const sz = ROLES[x.role].size || 1, span = Array.from({ length: sz }, (_, i) => at + i); if (!span.some(q => ROLES[x.role].ranks.includes(q))) return false; at += sz; } return at <= 5; }
const stunsAb = a => (a.statuses || []).some(s => s.k === 'Stun');
export function packOf(L, budget, r, famName, R = RULES_ALL, o = {}) {
  const fam = FAMILIES[famName], roleList = R.famRoles ? fam.roles : Object.keys(ROLES), cap = o.cap ?? 4, pk = (a) => a[Math.floor(r() * a.length)];
  for (let tries = 0; tries < 60; tries++) {
    const chosen = []; let left = budget, size = 0; const count = pred => chosen.filter(pred).length;
    for (let guard = 0; guard < 12 && size < cap; guard++) {
      const cands = roleList.filter(rn => { const sz = ROLES[rn].size || 1; if (size + sz > cap || (chosen.length && threatOf(rn) > left + 0.35)) return false;
        if (R.healer1 && ROLES[rn].healer && count(x => ROLES[x.role].healer)) return false; if (R.horror1 && ROLES[rn].horror && count(x => ROLES[x.role].horror)) return false;
        if (R.fodder && rn === 'Fodder' && !chosen.length) return false;
        if (R.pair) { if (rn === 'Payoff' && !fam.roles.includes('Marker')) return false; if (rn === 'Marker' && !count(x => x.role === 'Payoff') && (!fam.roles.includes('Payoff') || size + 2 > cap || threatOf('Marker') + threatOf('Payoff') > left + 0.35)) return false; }
        return true; });
      if (!cands.length) break;
      const rn = pk(cands), t = threatOf(rn, 1); if (t > left + 0.35 && chosen.length) break;
      chosen.push({ role: rn, star: 1 }); left -= t; size += ROLES[rn].size || 1;
      if (R.pair && rn === 'Marker' && !count(x => x.role === 'Payoff')) { chosen.push({ role: 'Payoff', star: 1 }); left -= threatOf('Payoff', 1); size += 1; }
      if (left <= 0.3) break;
    }
    if (R.roles2 && cap >= 2 && new Set(chosen.map(x => x.role)).size < 2) continue;
    chosen.sort((a, b) => meanRank(a.role) - meanRank(b.role) || (r() - 0.5));
    if (R.place && !placeOk(chosen)) continue;
    let stunner = 0, at = 1; const defs = [];
    for (const x of chosen) { let d = buildFoe(L, x.role, { family: famName, star: 1, kits: o.kits === 'dealtN' ? 'dealt' : o.kits, r, noStun: R.stun1 && stunner >= 1, rank: at });
      if (o.kits === 'dealtN') d = normalize(d, buildFoe(L, x.role, { family: famName, kits: 'fixed', r: rng(1) }), K.maxHit * mercHP(L));
      if (d.abilities.some(stunsAb)) stunner++; at += d.size; defs.push(d); }
    return { family: famName, foes: defs };
  }
  return null;
}
const packInfo = p => { const roles = p.foes.map(d => d.role), cnt = pr => p.foes.filter(pr).length;
  return { n: p.foes.length, roles: new Set(roles).size, heal: cnt(d => ROLES[d.role]?.healer), horror: cnt(d => ROLES[d.role]?.horror), stun: cnt(d => d.abilities.some(stunsAb)),
    lonePay: roles.includes('Payoff') && !roles.includes('Marker') ? 1 : 0, loneMark: roles.includes('Marker') && !roles.includes('Payoff') ? 1 : 0, misplaced: placeOk(p.foes.map(d => ({ role: d.role }))) ? 0 : 1 }; };

// ---------- X7 packs cell: per seed, 3 packs + a fixed super boss (same family and boss across arms); designed and random squads; per pack a full-HP and a 25%-HP fight
export const PACK_ARMS = {
  rules: { R: RULES_ALL, kits: 'fixed' }, random: { R: {}, kits: 'fixed' },
  dealt: { R: RULES_ALL, kits: 'dealt' }, dealtN: { R: RULES_ALL, kits: 'dealtN' }, 'random+dealt': { R: {}, kits: 'dealt' },
  ...Object.fromEntries(Object.keys(RULES_ALL).map(k => [`-${k}`, { R: { ...RULES_ALL, [k]: 0 }, kits: 'fixed' }])),
};
function quest(defs, fights, seed) {   // carried HP; → { won, reached, recs }
  const units = defs.map(d => E.mercUnit(d, P)), recs = [];
  for (let i = 0; i < fights.length; i++) { const f = E.newFight({ mercs: units, foes: fights[i], seed: seed * 7919 + i, params: P, log: false, events: true }), s0 = snap(f); E.runFight(f, heuristic);
    const rec = summ(f, s0); recs.push(rec); if (!rec.w) return { won: 0, reached: i, recs }; E.betweenFights(units, P); }
  return { won: 1, reached: fights.length, recs };
}
function packsCell(c) {
  const { L, arms } = c, out = [];
  for (let s = c.s0; s <= c.s1; s++) {
    const fam = FAMS[Math.floor(rng(s * 17 + L)() * FAMS.length)], boss = buildBoss(L, 'super', { family: fam, r: rng(s * 7 + L * 3), kits: 'fixed' }).foes, rec = { s, fam, arms: {} };
    for (const arm of arms) {
      const A = PACK_ARMS[arm], r = rng(s * 1009 + L * 13), packs = [];
      for (let i = 0; i < 3; i++) { const p = packOf(L, K.budget, r, fam, A.R, { kits: A.kits }); if (p) packs.push(p); }
      if (packs.length < 3) { rec.arms[arm] = null; continue; }
      const fights = [...packs.map(p => p.foes), boss], qd = quest(sq(s, L), fights, s), qr = quest(sq(s, L, 'random'), fights, s);
      const per = packs.map((p, i) => { const x = fight(sq(s, L), p.foes, heuristic, s * 7919 + 100 + i).rec, y = fight(sq(s, L), p.foes, heuristic, s * 7919 + 200 + i, LOW).rec, z = fight(sq(s, L, 'random'), p.foes, heuristic, s * 7919 + 100 + i).rec;
        return { ...x, w50: y.w, sp50: y.sp, lk50: y.lk, hpR: z.hp, info: packInfo(p) }; });
      rec.arms[arm] = { qd: qd.won, qdReach: qd.reached, qr: qr.won, per };
    }
    out.push(rec);
  }
  return { c, out };
}
function reportPacks(rs) {
  const byL = {}; for (const r of rs) (byL[r.c.L] ||= []).push(...r.out);
  for (const L of Object.keys(byL)) {
    const recs = byL[L].sort((a, b) => a.s - b.s), arms = rs.find(r => r.c.L == L).c.arms;
    console.log(`\n=== X7 packs · Lv ${L} · n=${recs.length} seeds · quest = 3 packs (budget ${K.budget}, 1★) + the same super boss per seed · designed (d) and random (r) squads, heuristic · per pack: fresh full-HP fight + fresh 25%-HP fight (w50 column)`);
    console.log('arm            quest d  ±   vs rules    | T5 d−r (paired)  | pack HP lost mean  SD   p90  | w50  min-pack w50 share<80% | spike  spk50 lock  slog  r1dn rnds lost/f wasted/f | foes roles heal≥2 stun≥2 horror≥2 lonePay misplaced');
    const base = recs.map(r => r.arms.rules?.qd ?? 0);
    for (const arm of arms) {
      const ok = recs.filter(r => r.arms[arm]), q = ok.map(r => r.arms[arm].qd), qr = ok.map(r => r.arms[arm].qr), per = ok.flatMap(r => r.arms[arm].per);
      const hp = per.map(x => x.hp), srt = [...hp].sort((a, b) => a - b), w50 = per.map(x => x.w50), info = per.map(x => x.info);
      const vs = arm === 'rules' ? '' : pds(recs.filter(r => r.arms[arm] && r.arms.rules).map(r => r.arms[arm].qd), recs.filter(r => r.arms[arm] && r.arms.rules).map(r => r.arms.rules.qd));
      console.log(`${arm.padEnd(14)} ${pct(mean(q)).padStart(5)}  ±${pct(ci(mean(q), q.length)).padEnd(3)} ${vs.padEnd(11)} | ${pds(q, qr).padEnd(15)}  | ${pct(mean(hp)).padStart(10)}  ${pct(sd(hp)).padStart(4)} ${pct(srt[Math.floor(0.9 * (srt.length - 1))]).padStart(4)}  | ${pct(mean(w50)).padStart(3)}  ${pct(mean(w50.map(x => (x < 1 ? 1 : 0)))).padStart(5)}%lost     ${pct(mean(per.map(x => x.sp)), 1).padStart(5)}  ${pct(mean(per.map(x => x.sp50)), 1).padStart(5)} ${pct(mean(per.map(x => x.lk)), 1).padStart(4)} ${pct(mean(per.map(x => x.sl)), 1).padStart(5)} ${pct(mean(per.map(x => x.r1)), 1).padStart(4)} ${f1(mean(per.map(x => x.r))).padStart(4)} ${f2(mean(per.map(x => x.lost))).padStart(6)} ${f2(mean(per.map(x => x.wasted))).padStart(7)} | ${f1(mean(info.map(i => i.n))).padStart(4)} ${f1(mean(info.map(i => i.roles))).padStart(5)} ${pct(mean(info.map(i => (i.heal >= 2 ? 1 : 0)))).padStart(5)}% ${pct(mean(info.map(i => (i.stun >= 2 ? 1 : 0)))).padStart(5)}% ${pct(mean(info.map(i => (i.horror >= 2 ? 1 : 0)))).padStart(6)}% ${pct(mean(info.map(i => i.lonePay))).padStart(6)}% ${pct(mean(info.map(i => i.misplaced))).padStart(6)}%`);
    }
    // pack features → danger (all arms pooled): what makes a pack spiky or deadly
    const per = recs.flatMap(r => arms.flatMap(a => (r.arms[a] ? r.arms[a].per : [])));
    const feat = (name, pr) => { const a = per.filter(pr), b = per.filter(x => !pr(x)); if (a.length < 20) return; console.log(`  ${name.padEnd(22)} n ${String(a.length).padStart(5)}  HP ${pct(mean(a.map(x => x.hp)))} vs ${pct(mean(b.map(x => x.hp)))}  w50 ${pct(mean(a.map(x => x.w50)))} vs ${pct(mean(b.map(x => x.w50)))}  spike ${pct(mean(a.map(x => x.sp)), 1)} vs ${pct(mean(b.map(x => x.sp)), 1)}  lost/f ${f2(mean(a.map(x => x.lost)))} vs ${f2(mean(b.map(x => x.lost)))}  slog ${pct(mean(a.map(x => x.sl)), 1)} vs ${pct(mean(b.map(x => x.sl)), 1)}  team gap (HP r−d) ${pct(mean(a.map(x => x.hpR - x.hp)))} vs ${pct(mean(b.map(x => x.hpR - x.hp)))}`); };
    console.log(`pack features (all arms pooled, ${per.length} packs; with vs without):`);
    feat('2+ healers', x => x.info.heal >= 2); feat('2+ stunners', x => x.info.stun >= 2); feat('2+ Horrors', x => x.info.horror >= 2); feat('Payoff without Marker', x => x.info.lonePay); feat('Marker without Payoff', x => x.info.loneMark);
    feat('misplaced foe', x => x.info.misplaced); feat('one role only', x => x.info.roles < 2); feat('4 foes', x => x.info.n >= 4); feat('2 or fewer foes', x => x.info.n <= 2);
  }
}

// ---------- X7 size cell: k mercs × budget × size cap (rules on; ≥ 2 roles only when the cap allows)
export const SIZE_ARMS = { 'k4 b4 c4': [4, 4, 4], 'k2 b1.5 c2': [2, 1.5, 2], 'k2 b2 c2': [2, 2, 2], 'k2 b2.5 c2': [2, 2.5, 2], 'k2 b1.5 c4': [2, 1.5, 4], 'k2 b2 c4': [2, 2, 4], 'k2 b2.5 c4': [2, 2.5, 4],
  'k1 b0.75 c1': [1, 0.75, 1], 'k1 b1 c1': [1, 1, 1], 'k1 b1.25 c1': [1, 1.25, 1], 'k1 b0.75 c2': [1, 0.75, 2], 'k1 b1 c2': [1, 1, 2], 'k1 b1.25 c2': [1, 1.25, 2] };
function sizeCell(c) {
  const { L, arms } = c, out = [];
  for (let s = c.s0; s <= c.s1; s++) {
    const fam = FAMS[Math.floor(rng(s * 17 + L)() * FAMS.length)], rec = { s, arms: {} };
    for (const arm of arms) {
      const [k, b, cap] = SIZE_ARMS[arm], defs = squadK(s, L, k), r = rng(s * 1009 + L * 13), packs = [];
      for (let i = 0; i < 3; i++) { const p = packOf(L, b, r, fam, RULES_ALL, { cap, kits: 'fixed' }) || packOf(L, b, r, 'Bandits', RULES_ALL, { cap, kits: 'fixed' }); if (p) packs.push(p); }
      if (packs.length < 3) { rec.arms[arm] = null; continue; }
      const q = quest(defs, packs.map(p => p.foes), s);
      const per = packs.map((p, i) => { const x = fight(defs, p.foes, heuristic, s * 7919 + 100 + i).rec, y = fight(defs, p.foes, heuristic, s * 7919 + 200 + i, LOW).rec, z = fight(defs, p.foes, naive, s * 7919 + 100 + i).rec;
        return { ...x, w50: y.w, sp50: y.sp, lk50: y.lk, hpN: z.hp, wN: z.w, nf: p.foes.length }; });
      rec.arms[arm] = { q: q.won, per };
    }
    out.push(rec);
  }
  return { c, out };
}
function reportSize(rs) {
  const recs = rs.flatMap(r => r.out), arms = rs[0].c.arms;
  console.log(`\n=== X7 size · Lv ${rs[0].c.L} · n=${recs.length} seeds · designed k-merc squads (best k of 12 by teamScore) · 3 rule packs per arm · per pack fresh full-HP / 25%-HP fights + a 3-pack carried run (no boss) · heuristic (naive for the decision gap)`);
  console.log('arm            3-pack run  | HP lost  SD  | win full  w50  | spike  spk50 lock   r1dn  rnds  lost/f | foes/pack | heur−naive HP saved  win(full) h/n');
  for (const arm of arms) { const ok = recs.filter(r => r.arms[arm]), per = ok.flatMap(r => r.arms[arm].per), q = ok.map(r => r.arms[arm].q);
    console.log(`${arm.padEnd(14)} ${pct(mean(q)).padStart(5)} ±${pct(ci(mean(q), q.length)).padEnd(3)} | ${pct(mean(per.map(x => x.hp))).padStart(6)}  ${pct(sd(per.map(x => x.hp))).padStart(3)} | ${pct(mean(per.map(x => x.w)), 1).padStart(6)}  ${pct(mean(per.map(x => x.w50))).padStart(4)} | ${pct(mean(per.map(x => x.sp)), 1).padStart(5)}  ${pct(mean(per.map(x => x.sp50)), 1).padStart(5)} ${pct(mean(per.map(x => x.lk)), 1).padStart(4)}  ${pct(mean(per.map(x => x.r1)), 1).padStart(5)}  ${f1(mean(per.map(x => x.r))).padStart(4)}  ${f2(mean(per.map(x => x.lost))).padStart(5)} | ${f1(mean(per.map(x => x.nf))).padStart(5)}     | ${pct(mean(per.map(x => x.hpN - x.hp))).padStart(8)}             ${pct(mean(per.map(x => x.w)))}/${pct(mean(per.map(x => x.wN)))}`); }
}

// ---------- X7/E4 speed cell: speed × HP variants of a role (2 copies) in a fixed probe
export const SPEED_V = { 'fast-fragile': [7, 0.7], 'fast-tanky': [7, 1.2], 'slow-fragile': [3, 0.7], 'slow-tanky': [3, 1.2], 'mid': [5, 0.95] };
function speedCell(c) {
  const { L, role, m } = c, out = {};
  for (const [v, [spd, hpw]] of Object.entries(SPEED_V)) {
    const T = () => { const d = buildFoe(L, role, { family: 'ProbeH', kits: 'fixed', r: rng(1) }); return { ...d, name: `${v} ${role}`, speed: +speedAt(L, spd).toFixed(1), hp: Math.round(H(L) * hpw) }; };
    const comp = rn => buildFoe(L, rn, { family: 'ProbeH', kits: 'fixed', r: rng(5) }), foes = () => (role === 'Striker' ? [comp('Bruiser'), T(), T()] : [T(), T(), comp('Striker')]);
    const res = { h: [], n: [] };
    for (let s = 1; s <= m; s++) for (const [pk, pol] of [['h', heuristic], ['n', naive]]) {
      const x = fight(sq(s, L), foes(), pol, s * 7919 + 31), y = fight(sq(s, L), foes(), pol, s * 7919 + 32, LOW), f = x.f;
      const tids = f.units.filter(u => !u.merc && u.name.startsWith(v)).map(u => u.id), acted = new Set(), pre = new Set(); let tdmg = 0, alld = 0;
      for (const e of f.ev) { if (e.t === 'turn' && tids.includes(e.id)) acted.add(e.id); if (e.t === 'death' && tids.includes(e.id) && !acted.has(e.id)) pre.add(e.id);
        if (e.t === 'dmg' && f.units[e.id]?.merc) { alld += e.n; if (tids.includes(e.src)) tdmg += e.n; } }
      res[pk].push({ ...x.rec, w50: y.rec.w, sp50: y.rec.sp, pre: pre.size / tids.length, tshare: alld ? tdmg / alld : 0 });
    }
    out[v] = res;
  }
  return { c, out };
}
function reportSpeed(rs) {
  for (const r of rs) { const { role, L, m } = r.c;
    console.log(`\n=== E4 speed × HP · ${role} (2 copies, fixed kit; Lv-1 speed shown, + ${K.speedPerLv}/Lv) · Lv ${L} · m=${m} designed squads (paired across variants) · heuristic (naive)`);
    console.log('variant        spd  HPw | HP lost (naive)  w50 (naive) | spike  spk50  r1dn | killed before acting h/n | its share of merc damage | heur−naive HP saved (paired)');
    for (const [v, [spd, hpw]] of Object.entries(SPEED_V)) { const h = r.out[v].h, n = r.out[v].n;
      console.log(`${v.padEnd(14)} ${String(spd).padStart(3)}  ${hpw.toFixed(2)} | ${pct(mean(h.map(x => x.hp))).padStart(5)} (${pct(mean(n.map(x => x.hp)))})   ${pct(mean(h.map(x => x.w50))).padStart(4)} (${pct(mean(n.map(x => x.w50)))})  | ${pct(mean(h.map(x => x.sp)), 1).padStart(5)}  ${pct(mean(h.map(x => x.sp50)), 1).padStart(5)}  ${pct(mean(h.map(x => x.r1)), 1).padStart(4)} | ${pct(mean(h.map(x => x.pre))).padStart(5)} / ${pct(mean(n.map(x => x.pre)))}            | ${pct(mean(h.map(x => x.tshare))).padStart(5)}                   | ${pds(n.map(x => x.hp), h.map(x => x.hp))}`); }
  }
}

// ---------- X7/T9 synergy cell: Bruiser, Payoff, Marker, Striker
const markAb = a => (a.statuses || []).some(s => s.k === 'Mark') && a.target?.side === 'foe';
const payAb = a => [].concat(a.special?.moreVs || []).some(x => x.k === 'Mark') || a.target?.pick === 'marked';
function synFoes(L, kind, v) {
  const fam = pfam(kind), mk = rn => buildFoe(L, rn, { family: fam, kits: 'fixed', r: rng(5) });
  const out = [mk('Bruiser'), mk('Payoff'), mk('Marker'), mk('Striker')];
  if (v === 'strong') { out[2] = { ...out[2], abilities: out[2].abilities.map(a => (markAb(a) ? { ...a, statuses: a.statuses.map(x => (x.k === 'Mark' ? { ...x, chance: 0.9, n: 3 } : x)) } : a)) };
    out[1] = { ...out[1], abilities: out[1].abilities.map(a => (payAb(a) ? { ...a, special: { ...a.special, moreVs: { k: 'Mark', more: 1.5 } }, weight: 6, when: 'markedExists' } : a)) }; }   // a synergy worth breaking: Mark lands 90% for 3 rounds; payoff +150% vs Marked, its first pick when a Mark is up
  if (v === 'noMark') out[2] = { ...out[2], abilities: out[2].abilities.filter(a => !markAb(a)) };
  if (v === 'noPay') out[1] = { ...out[1], abilities: out[1].abilities.map(a => (payAb(a) ? { ...a, special: { ...a.special, moreVs: undefined }, target: { ...a.target, pick: a.target?.pick === 'marked' ? undefined : a.target?.pick }, rule: undefined } : a)) };
  return out;
}
const bias = role => (f, u) => { const acts = E.legalActions(f, u); let best = acts[0], bv = -Infinity;
  for (const a of acts) { let v = score(f, u, a); if (a.kind === 'ab' && E.isAttack(a.ab) && a.ts.ids.some(i => f.units[i].d?.role === role && f.units[i].side !== u.side)) v += 6; if (v > bv) { bv = v; best = a; } } return best; };
function tallied(tally) { return (f, u) => { const h = heuristic(f, u), r = rollout(f, u), tr = a => (a.kind === 'ab' && E.isAttack(a.ab) ? f.units[a.ts.main ?? a.ts.ids[0]]?.d?.role || '-' : a.kind);
  tally.n++; if (h !== r && !(h.kind === r.kind && h.ab === r.ab && h.ts?.main === r.ts?.main)) { tally.diff++; const k = `${tr(h)}→${tr(r)}`; tally.sw[k] = (tally.sw[k] || 0) + 1; } return r; }; }
function synCell(c) {
  const { L, kind, s0, s1, rn } = c, out = {}, tally = {};
  for (const v of ['pair', 'noMark', 'noPay', 'strong']) { out[v] = {};
    const pols = { n: naive, h: heuristic, hM: bias('Marker'), hP: bias('Payoff'), ...(v === 'pair' || v === 'strong' ? { ro: tallied(tally[v] ||= { n: 0, diff: 0, sw: {} }) } : {}) };
    for (const [pk, pol] of Object.entries(pols)) { const xs = [];
      for (let s = s0; s <= s1; s++) { if (pk === 'ro' && s > rn) break;
        const x = fight(sq(s, L), synFoes(L, kind, v), pol, s * 7919 + 41), y = fight(sq(s, L), synFoes(L, kind, v), pol, s * 7919 + 42, LOW), f = x.f;
        const id = role => f.units.find(u => !u.merc && u.d?.role === role)?.id, mId = id('Marker'), pId = id('Payoff'); let dM = null, dP = null, pd = 0, all = 0;
        for (const e of f.ev) { if (e.t === 'death' && e.id === mId) dM = e.r; if (e.t === 'death' && e.id === pId) dP = e.r; if (e.t === 'dmg' && f.units[e.id]?.merc) { all += e.n; if (e.src === pId) pd += e.n; } }
        xs.push({ s, ...x.rec, w50: y.rec.w, sp50: y.rec.sp, mFirst: dM != null && (dP == null || dM < dP || (dM === dP)) ? 1 : 0, dM: dM ?? 99, pShare: all ? pd / all : 0 }); }
      out[v][pk] = xs; } }
  return { c, out, tally };
}
function reportSyn(rs) {
  for (const kind of ['human', 'monster']) { const parts = rs.filter(r => r.c.kind === kind); if (!parts.length) continue;
    const get = (v, pk) => parts.flatMap(r => r.out[v][pk] || []).sort((a, b) => a.s - b.s), L = parts[0].c.L;
    const tallyOf = v => parts.reduce((t, r) => { const x0 = r.tally[v]; if (!x0) return t; t.n += x0.n; t.diff += x0.diff; for (const [k, x] of Object.entries(x0.sw)) t.sw[k] = (t.sw[k] || 0) + x; return t; }, { n: 0, diff: 0, sw: {} });
    console.log(`\n=== T9 synergy · ${kind} · Lv ${L} · pack Bruiser / Payoff / Marker / Striker (fixed kits) · n=${get('pair', 'h').length} designed squads (rollout ${get('pair', 'ro').length}) · paired`);
    console.log('pack    player  HP lost   w50  spike spk50 | Marker dies first  Marker death rnd | Payoff share of merc dmg | vs heuristic: HP (paired)  w50');
    for (const v of ['pair', 'noMark', 'noPay', 'strong']) for (const pk of ['n', 'h', 'hM', 'hP', 'ro']) { const xs = get(v, pk); if (!xs.length) continue; const hs = get(v, 'h').filter(h => xs.some(x => x.s === h.s));
      console.log(`${v.padEnd(7)} ${pk.padEnd(6)} ${pct(mean(xs.map(x => x.hp))).padStart(6)}   ${pct(mean(xs.map(x => x.w50))).padStart(4)}  ${pct(mean(xs.map(x => x.sp)), 1).padStart(4)}  ${pct(mean(xs.map(x => x.sp50)), 1).padStart(4)} | ${pct(mean(xs.map(x => x.mFirst))).padStart(10)}%       ${f1(mean(xs.map(x => Math.min(x.dM, 21)))).padStart(8)}       | ${pct(mean(xs.map(x => x.pShare))).padStart(10)}%              | ${pk === 'h' ? '' : pds(xs.map(x => x.hp), hs.map(x => x.hp)).padEnd(10)}   ${pk === 'h' ? '' : pds(xs.map(x => x.w50), hs.map(x => x.w50))}`); }
    for (const v of ['pair', 'strong']) { const tally = tallyOf(v), sw = Object.entries(tally.sw).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, x]) => `${k} ${x}`).join(' · ');
      console.log(`rollout (${v}): left the heuristic's pick on ${tally.diff} of ${tally.n} decisions (${pct(tally.diff / Math.max(1, tally.n), 1)}%); switches (heuristic target → rollout target; ab = a non-attack ability): ${sw || '-'}`); }
    const pm = get('pair', 'h'), nm = get('noMark', 'h'), np = get('noPay', 'h');
    const sg = get('strong', 'h');
    console.log(`synergy size (heuristic, paired): pair − noMark HP ${pds(pm.map(x => x.hp), nm.map(x => x.hp))} · pair − noPay HP ${pds(pm.map(x => x.hp), np.map(x => x.hp))} · w50 pair − noMark ${pds(pm.map(x => x.w50), nm.map(x => x.w50))} · strong − noMark HP ${pds(sg.map(x => x.hp), nm.map(x => x.hp))} w50 ${pds(sg.map(x => x.w50), nm.map(x => x.w50))}`);
  }
}

// ---------- parallel driver (each cell its own process so K/ROLES state never leaks)
function runCells(cells, par = +(opt.par || 4)) {
  return new Promise(res => { const out = new Array(cells.length); let next = 0, done = 0;
    const go = () => { if (next >= cells.length) return; const i = next++, p = spawn(process.execPath, ['--max-old-space-size=4096', SELF, 'cell', JSON.stringify(cells[i])]); let buf = '';
      p.stdout.on('data', x => (buf += x)); p.stderr.on('data', x => process.stderr.write(x));
      p.on('close', () => { try { out[i] = JSON.parse(buf.trim().split('\n').at(-1)); } catch (e) { console.error('cell failed', JSON.stringify(cells[i]).slice(0, 200)); out[i] = null; } if (++done === cells.length) res(out.filter(Boolean)); else go(); }); };
    for (let k = 0; k < Math.min(par, cells.length); k++) go(); });
}
const CELLS = { kits: kitsCell, abil: abilCell, packs: packsCell, size: sizeCell, speed: speedCell, syn: synCell };
const chunks = (n, W) => Array.from({ length: W }, (_, j) => [Math.floor((j * n) / W) + 1, Math.floor(((j + 1) * n) / W)]).filter(([a, b]) => b >= a);
const L0 = +(opt.L || 5);
if (cmd === 'cell') { const c = JSON.parse(args[1]); hpM(c.L); console.log(JSON.stringify(CELLS[c.cell](c))); }
else if (cmd === 'kits') { const roles = opt.roles ? opt.roles.split(',') : null;
  reportKits(await runCells(ROLEKINDS.filter(([r]) => !roles || roles.includes(r)).map(([role, kind]) => ({ cell: 'kits', L: L0, role, kind, Kd: +(opt.K || 30), m: +(opt.m || 30) })))); }
else if (cmd === 'abil') { const m = +(opt.m || 60), ids = [-1, ...ALL_AB.map((_, i) => i)], W = 16; reportAbil(await runCells(Array.from({ length: W }, (_, j) => ({ cell: 'abil', L: L0, m, ids: ids.filter((_, i) => i % W === j) })))); }
else if (cmd === 'packs') { const n = +(opt.n || 300), lv = String(opt.lvls || '3,5,8').split(',').map(Number), ablL = +(opt.abl || 5), W = +(opt.W || 8);
  const main = ['rules', 'random', 'dealt', 'dealtN', 'random+dealt'], abl = Object.keys(RULES_ALL).map(k => '-' + k);
  reportPacks(await runCells(lv.flatMap(L => chunks(n, W).map(([s0, s1]) => ({ cell: 'packs', L, s0, s1, arms: L === ablL ? [...main, ...abl] : main }))))); }
else if (cmd === 'size') { const n = +(opt.n || 300), W = +(opt.W || 8); reportSize(await runCells(chunks(n, W).map(([s0, s1]) => ({ cell: 'size', L: L0, s0, s1, arms: Object.keys(SIZE_ARMS) })))); }
else if (cmd === 'speed') { const m = +(opt.n || 300); reportSpeed(await runCells(['Skirmisher', 'Striker'].map(role => ({ cell: 'speed', L: L0, role, m })))); }
else if (cmd === 'syn') { const n = +(opt.n || 300), rn = +(opt.rn || 80), W = +(opt.W || 4); reportSyn(await runCells(['human', 'monster'].flatMap(kind => chunks(n, W).map(([s0, s1]) => ({ cell: 'syn', L: L0, kind, s0, s1, rn }))))); }
else console.log('commands: kits | abil | packs | size | speed | syn   (see the header)');
