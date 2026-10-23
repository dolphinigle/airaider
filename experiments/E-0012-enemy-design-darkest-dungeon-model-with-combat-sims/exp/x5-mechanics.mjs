// E-0012 X5/X9 helpers (throwaway design tool; imports the sim, changes no shared file).
//   hpM(L)            foe HP on the merc's REAL hit (x123's M′ fix, not yet in levelTable): K.hp × M′(L)/M(L)
//   FEATS, squadsFor  squad kits (reach / healer / control / stun / tank) and designed squads built WITH or WITHOUT one kit (pool of 20 recruits)
//   hide(pol, keep)   telegraph rules as information: the policy decides with foe intents it is not shown hidden (the fight itself is unchanged)
//   plus              an intent-aware heuristic: reads SHOWN big intents and answers them (stun or kill the user, shield/heal/guard the target)
//   armFoes           boss arms beyond enemies.mjs MECHS (frame variants)
import * as E from '../sim/engine.mjs';
import * as S from '../sim/statuses.mjs';
import { heuristic, score } from '../sim/policy.mjs';
import { mercAt, teamScore } from '../sim/mercs.mjs';
import { K, setK, M, mercHP } from '../sim/enemies.mjs';

// ---------- M′(L): best equipped attack's coins × heads × STR × power × hits × 1.1^mods (x123-calibration.mjs Mprime, same 300 recruits)
const MP = {};
export function Mprime(L) {
  if (MP[L] == null) { let m = 0; for (let s = 1; s <= 300; s++) { const d = mercAt(s * 7 + 1000, L), u = E.mercUnit(d), p = Math.max(.05, Math.min(.95, .5 + .005 * (d.attrs.LUK - 10))), inc = 1 + .01 * (d.attrs.STR - 10);
    m += Math.max(0, ...u.abilities.filter(E.isAttack).map(a => u.coins[a.name] * p * inc * (a.power || 0) * (a.hits || 1) * (a.mods ? 1.1 ** a.mods : 1))); } MP[L] = m / 300; }
  return MP[L];
}
export const hpM = L => setK({ hp: 2.5 * Mprime(L) / M(L) });

// ---------- kits a squad brings (per merc, from the rank it stands in)
const eqC = new WeakMap(), eq = d => { if (!eqC.has(d)) eqC.set(d, E.equip(d)); return eqC.get(d); };
const from = (a, r) => !a.from || a.from.includes(r);
const hostile = (a, k) => a.target?.side === 'foe' && (a.statuses || []).some(s => s.k === k && s.to !== 'self');
const TANK = new Set(['Taunting', 'Braced', 'Riposte']);
export const FEATS = {
  reach: (d, r) => eq(d).some(a => from(a, r) && E.isAttack(a) && (!a.target.ranks || a.target.ranks.some(x => x >= 3))),   // hits foe ranks 3-4
  healer: (d, r) => eq(d).some(a => from(a, r) && a.heal && a.target?.side === 'ally'),
  control: (d, r) => eq(d).some(a => from(a, r) && (hostile(a, 'Stun') || (a.target?.side === 'foe' && (a.special?.push || a.special?.pull)))),   // stun or displace
  stun: (d, r) => eq(d).some(a => from(a, r) && hostile(a, 'Stun')),
  tank: (d, r) => r <= 2 && eq(d).some(a => from(a, r) && ([...(a.statuses || []), ...(a.self || [])].some(s => TANK.has(s.k) && (s.to === 'self' || a.target?.side === 'self'))
    || (a.statuses || []).some(s => s.k === 'Guarded') || (a.shield && a.target?.side === 'self') || a.special?.shieldSelf)),
};
export const kitOf = ds => Object.fromEntries(Object.keys(FEATS).map(k => [k, ds.some((d, i) => FEATS[k](d, i + 1))]));
const PERMS = (() => { const out = [], go = (a, rest) => { if (!rest.length) out.push(a); rest.forEach((x, i) => go([...a, x], rest.filter((_, j) => j !== i))); }; go([], [0, 1, 2, 3]); return out; })();
// best designed squad (teamScore) from 20 recruits (seeds seed*100+1..20, a superset of squad()'s 12) for 'base' and each '+kit' / '-kit'; null if no legal squad
export function squadsFor(seed, L, keys = ['reach', 'healer', 'control', 'tank', 'stun']) {
  const pool = Array.from({ length: 20 }, (_, i) => mercAt(seed * 100 + i + 1, L));
  const ft = pool.map(d => [0, 1, 2, 3, 4].map(r => r && keys.map(k => FEATS[k](d, r))));
  const best = { base: [-Infinity, null] }; for (const k of keys) { best['+' + k] = [-Infinity, null]; best['-' + k] = [-Infinity, null]; }
  const n = pool.length;
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) for (let e = c + 1; e < n; e++) { const set = [a, b, c, e];
    for (const p of PERMS) { const o = p.map(i => set[i]), v = teamScore(o.map(i => pool[i]));
      if (v > best.base[0]) best.base = [v, o];
      keys.forEach((k, j) => { const has = o.some((m, i) => ft[m][i + 1][j]), key = (has ? '+' : '-') + k; if (v > best[key][0]) best[key] = [v, o]; }); } }
  return Object.fromEntries(Object.entries(best).map(([k, [, o]]) => [k, o && o.map(i => pool[i])]));
}

// ---------- telegraph as information. keep(f, foe, intent) → shown? Hidden intents are nulled while the policy thinks, then restored.
// The rollout player's clones then simulate the hidden foe as unknown (it re-picks), which is what a player who wasn't told would assume.
export const isBig = (f, x, it) => { const ab = it.ab, mhp = E.line(f, 'm').reduce((s, u) => s + u.maxHp, 0) / Math.max(1, E.line(f, 'm').length);
  return ab.skill === 'Boss' || ab.skill === 'Mod' || (ab.dmg || 0) * (ab.hits || 1) >= (ab.target?.area === 'all' ? 0.2 : 0.3) * mhp; };
export const SHOW = { none: () => false, big: isBig, all: () => true };
export function hide(pol, keep) {
  return (f, u) => { const saved = []; for (const x of f.units) if (!x.merc && !x.out && x.intent && !keep(f, x, x.intent)) { saved.push([x, x.intent]); x.intent = null; }
    try { return pol(f, u); } finally { for (const [x, it] of saved) x.intent = it; } };
}

// ---------- plus: the heuristic, plus answers to SHOWN big intents (only when one is shown; else exactly the heuristic)
function threats(f) {   // shown big intents of foes still to act this round → [{ x, it, per: Map(mercId → expected damage) }]
  const out = [];
  for (const x of f.units) { if (x.merc || x.out || !x.intent || !f.queue.includes(x.id) || !isBig(f, x, x.intent)) continue; const ab = x.intent.ab, per = new Map();
    const ts = ab.target?.area === 'all' ? E.targetSets(f, x, ab)[0]?.ids || [] : x.intent.main != null ? [x.intent.main] : [];
    for (const id of ts) { const t = f.units[id]; if (t && !t.out && t.merc) per.set(id, E.expectedDamage(f, x, ab, t)); }
    if (per.size) out.push({ x, it: x.intent, per }); }
  return out;
}
const ehp = t => t.hp + t.shield;
const landChance = (f, t, k) => Math.max(0, f.P.statusBaseChance - ((t.resists?.[k] ?? t.resist ?? 0) + (k === 'Stun' && S.has(t, 'StunResist') ? f.P.stunResist : 0)));
export function plus(f, u) {
  const th = threats(f); if (!th.length) return heuristic(f, u);
  const acts = E.legalActions(f, u); let best = acts[0], bv = -Infinity;
  for (const a of acts) {
    let v = score(f, u, a);
    if (a.kind === 'ab') { const ab = a.ab, ids = a.ts.ids.map(i => f.units[i]);
      for (const { x, per } of th) { const tot = [...per.entries()].reduce((s, [id, d]) => s + d * (d >= ehp(f.units[id]) ? 2 : 1), 0);
        if (ids.includes(x)) {   // answer 1: stop the user (kill it, or stun it before it acts)
          if (E.isAttack(ab) && E.expectedDamage(f, u, ab, x) >= ehp(x) * 0.95) v += tot;
          if (hostile(ab, 'Stun')) v += tot * landChance(f, x, 'Stun') * (x.d.role === 'Boss' ? 1 - K.bossStunConvert : 1); }
        for (const t of ids) { if (!t.merc || !per.has(t.id)) continue; const d = per.get(t.id), over = d - ehp(t) + 1;   // answer 2: make the target survive it
          const gain = (ab.heal ? E.expHeads(f, u, u.coins[ab.name] || 0) * ab.heal * f.P.hit : 0) + (ab.shield ? E.expHeads(f, u, u.coins[ab.name] || 0) * ab.shield * f.P.hit : 0);
          if (gain && over > 0) v += 6 * Math.min(1, gain / over);
          if ((ab.statuses || []).some(s => s.k === 'Guarded') && t !== u && x.intent?.ab.target?.area !== 'all') v += d * (over > 0 ? 1 : 0.4);
          if (t === u && (ab.statuses || []).concat(ab.self || []).some(s => s.k === 'Braced')) v += d * 0.25 * (over > 0 ? 2 : 1); }
        if (x.intent?.main != null && x.intent.main !== u.id && (ab.statuses || []).concat(ab.self || []).some(s => s.k === 'Taunting') && x.intent.ab.target?.area !== 'all') {   // answer 3: take it on the tank
          const d = per.get(x.intent.main) || 0; if (u.hp > d * 1.2) v += d * (d >= ehp(f.units[x.intent.main]) ? 1.2 : 0.5); } } }
    if (v > bv) { bv = v; best = a; }
  }
  return best;
}

// ---------- boss arms beyond MECHS: frame variants (applied to a built boss fight's foe list)
//   super1x: the super frame with ONE action a round at double hit size (same damage per round as 2 actions; tests "pressure from extra actions, not a bigger hit")
//   hostage-safe: the hostage boss, but a held merc is out of the fight, not punished: no crush damage, single-target attacks skip it (Hidden while held)
//   core-noregrow: the protected core without regrowing walls (K override around the fight)
const heldOf = (f, u) => (u.hostage != null ? f.units[u.hostage] : null);
const safeHooks = { pre: ({ f, u }) => { const m = heldOf(f, u); if (m && !m.out) { u.tmpSh = 1; m.sh0 = m.shield; m.shield += 999; } },
  post: ({ f, u }) => { const m = heldOf(f, u); if (u.tmpSh) { for (const x of f.units) if (x.merc && x.sh0 != null) { x.shield = Math.min(x.sh0, x.shield); x.sh0 = null; } u.tmpSh = 0; } if (m && !m.out && m.held) S.add(f, m, { k: 'Hidden', n: 2, pot: 99 }); } };
export const ARM_X = {
  'hostage-safe': { mech: 'hostage', apply: foes => foes.map(d => (d.role !== 'Boss' ? d : { ...d, mods: [{ name: 'safe-pre', hooks: { onRoundStart: [safeHooks.pre] } }, ...d.mods, { name: 'safe-post', hooks: { onRoundStart: [safeHooks.post], onHit: [safeHooks.post] } }] })) },
  'core-noregrow': { mech: 'core', K: { wallEvery: 99 }, apply: foes => foes },
  super1x: { mech: 'super', apply: foes => foes.map(d => (d.role !== 'Boss' ? d : { ...d, actions: 1, abilities: d.abilities.map(a => (a.dmg && a.name !== 'Flail' ? { ...a, dmg: a.dmg * 2 } : a)) })) },
};
