// E-0012 sim: the effects list (E-0007 brainstorm.md + baseline NEW_STATUSES) as a table + helpers. Numbers live in P.st.
// unit: what the count counts. rounds tick at the holder's turn start; the others are spent when used.
// neg: a negative status (cleansed by cures; merc→foe needs a landing roll). dot: damage type of a damage-over-time.
export const ST = {
  Bleed: { neg: 1, unit: 'rounds', dot: 'Physical' }, Poison: { neg: 1, unit: 'rounds', dot: 'Chaos' }, Burn: { neg: 1, unit: 'rounds', dot: 'Fire' },
  Shocked: { neg: 1, unit: 'hits' }, Chilled: { neg: 1, unit: 'rounds' }, Stun: { neg: 1, unit: 'turns' },
  Mark: { neg: 1, unit: 'rounds' }, Sundered: { neg: 1, unit: 'rounds' }, Exposed: { neg: 1, unit: 'rounds' },
  Weakened: { neg: 1, unit: 'rounds' }, Slowed: { neg: 1, unit: 'rounds' }, Blinded: { neg: 1, unit: 'flips' },
  Staggered: { neg: 1, unit: 'rounds' }, Grappled: { neg: 1, unit: 'rounds' },
  Haste: { unit: 'rounds' }, Emboldened: { unit: 'attacks' }, Blessed: { unit: 'flips' }, Riposte: { unit: 'charges' },
  Regen: { unit: 'rounds', hot: 1 }, Braced: { unit: 'rounds' }, Taunting: { unit: 'rounds' }, Guarded: { unit: 'rounds' },
  Guarding: { unit: 'rounds' }, Raging: { unit: 'rounds' }, Keen: { unit: 'attacks' }, Empowered: { unit: 'actions' },
  Hidden: { unit: 'rounds' }, Leech: { unit: 'rounds' }, Steeled: { unit: 'rounds' }, StunResist: { unit: 'rounds' },
  Resolved: { unit: 'fight' }, Breakdown: { unit: 'fight' },
  // added with the full ability conversion (abilities.mjs)
  Frostguard: { unit: 'rounds' },   // Chilling Ice Shield: a foe that damages you is Chilled (landing roll as the holder's debuff)
  Vengeful: { unit: 'rounds' },     // Grow Angry When Hit: each hit you take adds an Emboldened attack (max 3)
  Lingering: { unit: 'actions' },   // Lengthen Next Statuses: your next action's statuses get +1 count
  Echo: { unit: 'actions' },        // Repeat Next Action: your next ability fires twice (the repeat costs nothing)
};
export const isNeg = k => !!ST[k]?.neg;
export const get = (u, k) => u.st.find(s => s.k === k);
export const has = (u, k) => u.st.some(s => s.k === k);
export const pot = (u, k) => { let m = 0; for (const s of u.st) if (s.k === k && s.pot > m) m = s.pot; return m; };
export const negCount = u => u.st.reduce((c, s) => c + (isNeg(s.k) ? 1 : 0), 0);

// add a status. spec = { k, n, pot, then, src, coins, keep }. DoTs stack as separate instances; the rest refresh (max n, max pot).
export function add(f, u, spec) {
  const d = f.P.st[spec.k] || {}, s = { k: spec.k, n: spec.n ?? d.n ?? 1, pot: spec.pot ?? d.pot ?? 0 };
  if (spec.then) s.then = spec.then; if (spec.src != null) s.src = spec.src; if (spec.coins) s.coins = spec.coins; if (spec.skill) s.skill = spec.skill;
  if (spec.less != null || d.less != null) s.less = spec.less ?? d.less;
  if (!ST[s.k]) (f.warn ||= new Set()).add('unknown status ' + s.k);
  const cur = !ST[s.k]?.dot && get(u, s.k), fresh = f.acting === u.id;   // gained during the holder's own turn: it skips this turn's tick
  if (cur) { cur.n = Math.max(cur.n, s.n); cur.pot = Math.max(cur.pot, s.pot); if (s.src != null) cur.src = s.src; if (s.coins) cur.coins = s.coins; if (s.skill) cur.skill = s.skill; if (s.then) cur.then = s.then; if (fresh) cur.fresh = true; return cur; }
  if (fresh) s.fresh = true; u.st.push(s); return s;
}
// remove one instance (or all of k); fires `then` only when it ran out (expired = true)
export function drop(f, u, s, expired) {
  const i = u.st.indexOf(s); if (i < 0) return; u.st.splice(i, 1);
  if (expired && s.then) for (const t of s.then) add(f, u, t);
}
export const dropAll = (f, u, k) => { for (const s of u.st.filter(s => s.k === k)) drop(f, u, s, false); };
// spend one count of k (hits/attacks/flips/actions/charges/turns)
export function spend(f, u, k) { const s = get(u, k); if (!s) return; if (--s.n <= 0) drop(f, u, s, true); }
// round tick at the END of the holder's turn, once per round (its last turn of the round), so 'N rounds' = the holder's next N turns
// and a buff it gives itself still covers its next action. A status gained during this very turn skips this tick (fresh).
// DoTs and Regen tick (damage and count) at the holder's turn start in the engine, once per round.
export function tickRounds(f, u) {
  for (const s of [...u.st]) if (ST[s.k]?.unit === 'rounds' && !ST[s.k].dot && !ST[s.k].hot && !s.fresh) { if (--s.n <= 0) drop(f, u, s, true); }
}
export const clearFresh = u => { for (const s of u.st) delete s.fresh; };

// --- the numbers statuses feed into the pipeline
export const speedShift = u => (has(u, 'Staggered') ? -100 : 0) + pot(u, 'Haste') - pot(u, 'Slowed') - pot(u, 'Chilled');
export function dealMult(f, u) { // more/less on damage dealt
  let m = (1 + pot(u, 'Emboldened')) * (1 + pot(u, 'Raging')) * (1 - pot(u, 'Weakened'));
  if (has(u, 'Resolved')) m *= 1 + f.P.resolvedMore;
  const c = get(u, 'Chilled'); if (c) m *= 1 - (c.less || 0);
  if (!u.merc) { if (has(u, 'Blinded')) m *= 1 - f.P.foeBlind; if (has(u, 'Blessed')) m *= 1 + f.P.foeBlind; }
  return m;
}
// round 3 (R6): 'takes more' statuses are offensive (applied before the cap), Braced is the target's defense (after the cap)
export const takenMore = u => (1 + pot(u, 'Exposed')) * (1 + pot(u, 'Mark')) * (1 + pot(u, 'Staggered')) * (1 + pot(u, 'Shocked'));
export const takenLess = u => 1 - pot(u, 'Braced');
export const takenMult = u => takenMore(u) * takenLess(u);
export const defOf = (u, type) => (u.def[type] || 0) - (type === 'Physical' ? pot(u, 'Sundered') : 0);
export const headsShift = u => pot(u, 'Blessed') - pot(u, 'Blinded');
export const short = s => s.k + (s.pot && s.pot >= 1 && !/Slowed|Haste|Chilled/.test(s.k) ? ' ' + s.pot : '') + (s.n && ST[s.k]?.unit !== 'fight' ? '×' + s.n : '');
