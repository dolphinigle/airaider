// E-0012 player proxies. A policy is (f, merc) → action from legalActions(f, merc).
//   naive: the first usable 0-cd attack on the front-most foe; steps toward a rank where one works.
//   heuristic: scores every legal action (kills, focus fire, heals under P.healAt, shields/guards on threatened allies, debuffs on threats, buffs before burst, cures, scarce uses saved).
//   rollout: a skilled player: top-N heuristic candidates, K rollouts each of the rest of the fight (heuristic, P.rolloutDepth rounds), best mean outcome.
// Round 2: every policy plays the same P.support rule (a game rule, not skill): quick actions and rider cards are legal actions for all of them.
//   heuristic also reads mechanic state: every shown intent (single AND area, a boss's second action) and countdowns due next round feed 'incoming';
//   it pre-heals / pre-shields / guards the merc a shown hit would drop, and kills or stuns (interrupts) the user of a shown big move. With nothing shown it plays as before.
import * as E from './engine.mjs';
import * as S from './statuses.mjs';

const isAtk = E.isAttack;
const frontMost = (f, acts) => acts.reduce((a, b) => (E.rankOf(f, f.units[b.ts.main ?? b.ts.ids[0]]) < E.rankOf(f, f.units[a.ts.main ?? a.ts.ids[0]]) ? b : a));
function stepToward(f, u, acts) {
  const r = E.rankOf(f, u), want = u.abilities.filter(isAtk).flatMap(a => a.from || []);
  const fwd = want.some(x => x < r), mv = acts.find(a => a.kind === 'move' && a.dir === (fwd ? 1 : -1));
  return mv || acts.find(a => a.kind === 'pass');
}
// naive under the support rules, a simple fixed habit: 'quick' → the first quick card (equip order, first target) whenever the squad's quick is free;
// 'rider'/'hybrid' → its first ready rider card (any cd) on the front-most foe and the first ally set, else its first 0-cd attack.
export function naive(f, u) {
  const acts = E.legalActions(f, u), q = acts.find(a => a.quick); if (q) return q;
  for (const ab of u.abilities) { if (!ab.allies) continue; const a = acts.filter(x => x.kind === 'ab' && x.ab === ab && !x.quick); if (a.length) return frontMost(f, a); }
  for (const ab of u.abilities) { if (!isAtk(ab) || ab.cd) continue; const a = acts.filter(x => x.kind === 'ab' && x.ab === ab && !x.quick); if (a.length) return frontMost(f, a); }
  return stepToward(f, u, acts);
}

// ---------- heuristic
const fit = (u, r) => u.abilities.filter(a => !a.from || a.from.includes(r)).length;
function moveDelta(f, u, d) { // ability fit gained by u minus fit lost by the ally it swaps with
  const L = E.line(f, u.side), i = L.indexOf(u), j = d > 0 ? i - 1 : i + 1, o = L[j]; if (!o) return 0;
  const r = E.rankOf(f, u), ro = E.rankOf(f, o), nr = d > 0 ? ro : r + o.size;
  return fit(u, nr) - fit(u, r) - (fit(o, ro) - fit(o, d > 0 ? ro + u.size : r));
}
const ehp = t => t.hp + t.shield;
function context(f, u) { // per-decision cache: threats, incoming damage per merc
  const foes = E.line(f, E.other(u.side)), allies = E.line(f, u.side), c = { foes, allies, inc: new Map() };
  c.threat = t => (S.has(t, 'Stun') ? 0.3 : 1) * t.threat * S.dealMult(f, t);
  const tot = foes.reduce((s, x) => s + c.threat(x), 0) || 1; c.avgThreat = tot / Math.max(1, foes.length);
  const taunt = allies.find(x => S.has(x, 'Taunting'));
  // shown intents still to come this round (a boss's 2nd included; single and area), and countdowns due next round (weight 0.7)
  c.now = new Map(); c.next = new Map(); c.single = new Map(); c.big = [];   // big: [{ x, tot }] users of a shown big move this round
  if (u.merc && !f.P.readMech) { for (const x of foes) if (x.intent?.main != null && f.units[x.intent.main]?.merc) { const t = f.units[x.intent.main]; c.now.set(t.id, (c.now.get(t.id) || 0) + (x.intent.ab.dmg || 0)); } }   // round-1 reading: first intent, single target, raw dmg
  else if (u.merc) for (const x of foes) {
    for (const it of [x.intent, x.intent2]) { if (!it) continue; const tg = intentTargets(f, x, it.ab, it.main); let tot = 0;
      for (const [t, sh] of tg) { const d = E.expectedDamage(f, x, it.ab, t, sh, undefined, true); c.now.set(t.id, (c.now.get(t.id) || 0) + d); tot += d * (d >= ehp(t) ? 2 : 1);
        if ((it.ab.target?.area || 'one') === 'one') c.single.set(t.id, (c.single.get(t.id) || 0) + d); }
      if (E.isBigIntent(f, x, it)) c.big.push({ x, tot }); }
    if (x.countdown?.in === 1) for (const [t, sh] of intentTargets(f, x, x.countdown.ab, null)) c.next.set(t.id, (c.next.get(t.id) || 0) + E.expectedDamage(f, x, x.countdown.ab, t, sh, undefined, true));
  }
  c.danger = t => (c.now.get(t.id) || 0) + 0.7 * (c.next.get(t.id) || 0);
  // incoming per merc: a flat guess for foes whose move is unknown + the shown moves' real damage (a shown move REPLACES the guess for that foe: no double count)
  const guess = f.P.readMech && u.merc ? foes.filter(x => !x.intent).reduce((s, x) => s + c.threat(x), 0) : tot;
  for (const a of allies) {
    let w = E.rankOf(f, a) <= 2 ? 1.3 : 0.7; if (taunt) w = a === taunt ? 2.5 : 0.4; if (S.has(a, 'Hidden')) w *= 0.3;
    c.inc.set(a.id, (guess / Math.max(1, allies.length)) * w * S.takenMult(a) + c.danger(a) * (f.P.readMech ? 1 : 1.2));
  }
  c.best = Math.max(1, ...u.abilities.filter(isAtk).map(ab => { const t = foes[0]; return t ? E.expectedDamage(f, u, ab, t) : 0; }));
  c.team = allies.reduce((s, a) => s + (a.merc ? Math.max(0, ...a.abilities.filter(isAtk).map(ab => foes[0] ? E.expectedDamage(f, a, ab, foes[0]) : 0)) : 0), 0);
  return c;
}
// the mercs a shown foe move would hit, with shares: [[unit, share]] (area: everyone in its reach; single: its chosen target)
function intentTargets(f, x, ab, main) {
  const area = ab.target?.area || 'one';
  if (area === 'one') { const t = main != null ? f.units[main] : null; return t && !t.out && t.merc ? [[t, 1]] : []; }
  const tss = E.targetSets(f, x, ab), ts = tss.find(s => s.main === main) || tss[0]; if (!ts) return [];
  return ts.ids.map((id, i) => [f.units[id], ts.shares?.[i] ?? 1]).filter(([t]) => t && !t.out && t.merc);
}
const landP = (f, u, t, k, ab) => E.landChance(f, u, t, k, ab);   // per P.landRule (engine)
function statusValue(f, u, t, s, ab, c) {
  const k = s.k, hostile = t.side !== u.side, P = f.P, d = P.st[k] || {}, n = s.n ?? d.n ?? 1;
  const pt = (s.pot ?? d.pot ?? 0) * (s.str ? P.strength[s.str] : 1), thr = hostile ? c.threat(t) : 0, lp = hostile && S.isNeg(k) ? landP(f, u, t, k, ab) : 1;
  const cur = S.get(t, k), fresh = cur && !S.ST[k]?.dot ? Math.max(0, 1 - cur.n / Math.max(1, n)) : 1; // refreshing a live status is worth less
  let v = 0;
  switch (k) {
    case 'Bleed': case 'Poison': case 'Burn': { const per = s.pot ?? (u.merc ? P.dotShare * E.expHeads(f, u, u.coins[ab.name] || 0) * P.hit : 1) * (s.str ? P.strength[s.str] : 1); v = Math.min(per * n, ehp(t)) * 0.8; break; }
    case 'Stun': v = S.has(t, 'Stun') ? 0 : thr * 1.3; break;
    case 'Weakened': v = thr * pt * Math.min(n, 2) * 1.2; break;
    case 'Mark': case 'Exposed': case 'Shocked': v = c.team * pt * Math.min(n, 2) * 0.5 * (t.hp / t.maxHp > 0.2 ? 1 : 0.2); break;
    case 'Sundered': v = (t.def?.Physical > 0 ? c.team * Math.min(pt, t.def.Physical + 0.1) * 1.5 : c.team * pt * 0.3) * Math.min(n, 2) * 0.5; break;
    case 'Slowed': case 'Chilled': case 'Blinded': v = thr * 0.25; break;
    case 'Grappled': v = thr * 0.1; break;
    case 'Taunting': { if (t !== u || u.hp / u.maxHp < 0.45) { v = -2; break; } let o = 0; for (const a of c.allies) if (a !== u) o += (c.inc.get(a.id) || 0) * (1.5 - a.hp / a.maxHp); v = o * 0.35; break; }
    case 'Guarded': { const g = t.hp / t.maxHp; v = t === u || u.hp / u.maxHp < 0.4 ? 0 : (c.inc.get(t.id) || 0) * (g < 0.5 ? 1.2 : 0.4) * Math.min(n, 2) * 0.6; break; }
    case 'Braced': v = (c.inc.get(t.id) || 0) * pt * Math.min(n, 2); break;
    case 'Emboldened': case 'Raging': case 'Empowered': v = (t === u ? c.best : c.best * 0.8) * pt * (k === 'Raging' ? Math.min(n, 2) : 1); break;
    case 'Keen': v = c.best * Math.min(1, pt) * 0.8; break;
    case 'Blessed': v = c.best * pt * n * 1.2; break;
    case 'Haste': v = 1; break;
    case 'Riposte': v = (c.inc.get(t.id) || 0) > 0 ? 2 * n : 0; break;
    case 'Regen': { const per = s.pot ?? (u.merc ? P.regenShare * E.expHeads(f, u, u.coins[ab.name] || 0) * P.hit : 1); v = Math.min(per * n, t.maxHp - t.hp) * 0.7; break; }
    case 'Hidden': { v = (c.inc.get(t.id) || 0) * 0.7; // plus the ambush payoff of its own abilities that hit harder from hiding
      for (const a of t.abilities || []) if (a.special?.hidden?.power && t.merc) v = Math.max(v, v + (a.special.hidden.power - (a.power || 0)) * E.expHeads(f, t, t.coins[a.name] || 0) * P.hit * 0.8); break; }
    case 'Steeled': v = 1; break;
    case 'Leech': v = c.best * pt * 2; break;
    case 'Frostguard': v = (c.inc.get(t.id) || 0) * 0.3 * Math.min(n, 2); break;          // attackers get Chilled
    case 'Vengeful': v = (c.inc.get(t.id) || 0) > 0 ? c.best * P.st.Emboldened.pot * Math.min(2, (c.inc.get(t.id) || 0) / 4) : 0; break;
    case 'Lingering': v = 1; break;
    case 'Echo': v = c.best * 0.9; break;                                                       // the next action again, free
    default: v = hostile ? -1 : 0.5; // self-debuffs (Exposed, Staggered on self) handled by sign below
  }
  if (!hostile && S.isNeg(k)) v = -Math.abs(v || 2); // a debuff on yourself is a cost
  return v * lp * fresh;
}
export function score(f, u, a, c = context(f, u)) {
  if (a.kind === 'pass') return -1;
  if (a.kind === 'move') { // worth a turn only when nothing is usable from here; then toward the ranks your abilities want
    if (u.abilities.some(ab => E.usable(f, u, ab) && E.targetSets(f, u, ab).length)) return -0.5;
    return 1 + moveDelta(f, u, a.dir); }
  const ab = a.ab, sp = ab.special || {}, P = f.P; let v = 0;
  const ids = a.ts.ids.map(i => f.units[i]);
  if (isAtk(ab)) ids.forEach((t, i) => {
    if (t.side === u.side) return; const E1 = E.expectedDamage(f, u, ab, t, a.ts.shares?.[i] ?? 1), h = ehp(t), eff = Math.min(E1, h), w = 0.5 + 0.5 * c.threat(t) / c.avgThreat;
    v += eff * w * (1 + 0.4 * (1 - t.hp / t.maxHp));
    if (!t.corpse && (E1 >= h * 0.95 || (sp.executeBelow && (t.hp - E1) / t.maxHp < sp.executeBelow))) v += 4 + c.threat(t) * 2;   // clearing a corpse is no kill
  });
  if (ab.heal) for (const t of ids) { const miss = t.maxHp - t.hp, amt = Math.min(miss, u.merc ? E.expHeads(f, u, u.coins[ab.name]) * ab.heal * P.hit : ab.heal); v += amt * (t.dd ? 4 : t.hp / t.maxHp < P.healAt ? 2.2 : 0.4); }
  if (ab.shield) for (const t of ids) { const amt = Math.min(t.maxHp - t.shield, u.merc ? E.expHeads(f, u, u.coins[ab.name]) * ab.shield * P.hit : ab.shield); v += Math.min(amt, (c.inc.get(t.id) || 0) * 1.5) * (t.hp / t.maxHp < 0.5 ? 1.4 : 0.8) * (t.shield > 0 ? 0.5 : 1); }
  for (const s of ab.statuses || []) for (const t of s.to === 'self' ? [u] : s.to === 'main' ? [f.units[a.ts.main]] : ids) v += statusValue(f, u, t, s, ab, c);
  for (const s of ab.self || []) v += statusValue(f, u, u, s, ab, c);
  if (sp.shieldSelf) v += Math.min(E.expHeads(f, u, u.coins[ab.name] || 0) * sp.shieldSelf * P.hit, (c.inc.get(u.id) || 0) * 1.5) * 0.8;
  if (sp.cleanse) for (const t of ids) v += t.st.reduce((s, x) => s + (S.isNeg(x.k) ? (S.ST[x.k].dot ? x.pot * x.n : x.k === 'Stun' ? 6 : 2) : 0), 0);
  if (sp.burst) for (const t of ids) v += t.st.filter(x => x.k === sp.burst).reduce((s, x) => s + x.pot * x.n, 0) * (t.side === u.side ? 0.7 : 1);
  if (ab.stressHeal) for (const t of ids) v += Math.min(ab.stressHeal, t.stress || 0) * 0.15;
  const eh = u.merc ? E.expHeads(f, u, u.coins[ab.name] || 0) * P.hit : 1;                  // one 100% unit for this ability's heals/shields
  if (sp.cashIn) { let n = 0; for (const t of ids) { const ins = t.st.filter(x => (sp.cashIn.k === 'debuff' ? S.isNeg(x.k) : x.k === sp.cashIn.k)), k = sp.cashIn.count === 'n' ? ins.reduce((a, x) => a + x.n, 0) : ins.length;
      n += k; if (sp.cashIn.heal) v += Math.min(t.maxHp - t.hp, eh * sp.cashIn.heal * k) * (t.hp / t.maxHp < P.healAt ? 2.2 : 0.5) - (sp.cashIn.k === 'debuff' ? 0 : k * 0.5); }
    if (sp.cashIn.shieldSelf) v += Math.min(eh * sp.cashIn.shieldSelf * n, (c.inc.get(u.id) || 0) * 1.5) * 0.8 - n * 0.8; }   // loses the Chilled it cashes in
  if (sp.hurtAlly) for (const t of ids) if (t.side === u.side) v -= eh * sp.hurtAlly * (t.hp / t.maxHp < 0.3 ? 3 : 1);
  if (sp.spread) { const m = f.units[a.ts.main], L = m && E.line(f, m.side), i = L ? L.indexOf(m) : -1; if (m && S.has(m, sp.spread)) v += [L[i - 1], L[i + 1]].filter(Boolean).length * c.team * P.st.Shocked.pot * 0.5; }
  if (sp.onStatus) { const m = f.units[a.ts.main]; if (m && S.has(m, sp.onStatus.k)) for (const s of sp.onStatus.statuses || []) v += statusValue(f, u, m, s, ab, c); }
  if (sp.allyCooldowns) for (const t of ids) v += Object.values(t.cd || {}).reduce((a, x) => a + Math.min(x, -sp.allyCooldowns), 0) * 1.5;
  if (sp.guardShield) v += eh * sp.guardShield * 0.8;
  for (const k of sp.endSelf || []) if (S.has(u, k)) v -= c.best * (S.pot(u, k) || 0.3);
  if (sp.extraTurn) for (const t of ids) if (t !== u && t.merc) v += Math.max(0, ...t.abilities.filter(isAtk).map(x => c.foes[0] ? E.expectedDamage(f, t, x, c.foes[0]) : 0));
  if (sp.move) v += moveDelta(f, u, sp.move === 'either' || sp.move === 'any' ? 1 : sp.move) * 1.5;
  if (ab.stressCost) v -= ab.stressCost * 0.25 * (u.stress > 70 ? 3 : 1);
  if (ab.hpCost) v -= ab.hpCost * u.maxHp * (u.hp / u.maxHp < 0.4 ? 2 : 0.6);
  if (ab.allies && a.ts.ally) v += score(f, u, { kind: 'ab', ab: ab.allies, ts: a.ts.ally }, c);   // a rider's support part
  if (P.readMech && (c.big?.length || c.now?.size || c.next?.size)) v += answers(f, u, ab, ids, c);
  if (ab.usesQuest != null) v -= 4; else if (ab.usesBattle != null) v -= 1; // spend scarce uses only when it matters
  if (ab.cd) v -= 0.5;
  return v;
}
// answers to shown moves (x5 'plus', extended to area intents, both boss actions and countdowns): make the merc it would drop survive; stop the user
function answers(f, u, ab, ids, c) {
  let v = 0; const eh = u.merc ? E.expHeads(f, u, u.coins[ab.name] || 0) * f.P.hit : 0, sts = [...(ab.statuses || []), ...(ab.self || [])];
  for (const { x, tot } of c.big) if (ids.includes(x)) {   // stop the user: kill it, or stun it (a landed stun interrupts the shown big move)
    if (isAtk(ab) && E.expectedDamage(f, u, ab, x) >= ehp(x) * 0.95) v += tot;
    if ((ab.statuses || []).some(s => s.k === 'Stun' && s.to !== 'self')) v += tot * landP(f, u, x, 'Stun', ab); }
  for (const t of ids) { if (!t.merc || t.side !== u.side) continue; const d = c.danger(t); if (!d) continue; const over = d - ehp(t) + 1;
    const gain = (ab.heal ? eh * ab.heal * (1 + S.pot(u, 'Empowered')) : 0) + (ab.shield ? eh * ab.shield : 0);
    if (gain && over > 0) v += 6 * Math.min(1, gain / over);                          // pre-heal / pre-shield the merc it would drop
    const sd = c.single.get(t.id) || 0;
    if (sd && t !== u && sts.some(s => s.k === 'Guarded')) v += sd * (sd - ehp(t) + 1 > 0 ? 1 : 0.4);   // guard takes single hits only (P.guardAoE off)
    if (t === u && sts.some(s => s.k === 'Braced')) v += d * 0.25 * (over > 0 ? 2 : 1); }
  if (sts.some(s => s.k === 'Taunting')) for (const t of c.allies) { if (t === u) continue; const sd = c.single.get(t.id) || 0; if (sd && u.hp > sd * 1.2) v += sd * (sd >= ehp(t) ? 1.2 : 0.5); }
  return v;
}
// quick actions (P.support quick/quickTank) cost no main action: the heuristic takes the best one whose value is positive (a card's cd is no cost here), else the main action
export function heuristic(f, u) {
  const acts = E.legalActions(f, u), c = context(f, u); let best = acts[0], bv = -Infinity, bq = null, qv = 0;
  for (const a of acts) { const v = score(f, u, a, c); if (a.quick) { const w = v + (a.ab.cd ? 0.5 : 0); if (w > qv) { qv = w; bq = a; } continue; } if (v > bv) { bv = v; best = a; } }
  return bq || best;
}

// ---------- rollout
function value(g) { // win, then team HP; unfinished positions in between
  const s = E.summary(g);
  if (g.result === 'win') return 2 + s.hpFrac - 0.1 * s.downed;
  if (g.result === 'loss' || g.result === 'cap') return 0.3 * (1 - s.foeHpFrac);
  return 0.5 + 0.5 * s.hpFrac + 0.5 * (1 - s.foeHpFrac) - 0.1 * s.downed;
}
// Paired rollouts against the heuristic's top pick (same seeds): switch only when the mean gain beats its standard error × P.rolloutZ,
// else noise (winner's curse over N noisy means) makes the "skilled" player worse than the heuristic it rolls out with.
export function makeRollout(opt = {}) {
  return function rollout(f, u) {
    const P = f.P, K = opt.K ?? P.rolloutK, N = opt.topN ?? P.rolloutTopN, D = opt.depth ?? P.rolloutDepth, Z = opt.z ?? P.rolloutZ;
    const h = heuristic(f, u); if (h.quick) return h;   // quick actions are the heuristic's call; rollouts choose the main action
    const acts = E.legalActions(f, u).filter(a => !a.quick), c = context(f, u);
    const cand = acts.map(a => [a, score(f, u, a, c)]).sort((a, b) => b[1] - a[1]).slice(0, N).map(x => x[0]);
    if (cand.length === 1) return cand[0];
    const play = a => { const out = []; for (let k = 0; k < K; k++) {
      const g = E.clone(f); g.rs = (f.rs ^ Math.imul(k + 1, 0x9e3779b9)) | 0; g.stopRound = g.round + D;
      E.act(g, g.units[u.id], a); let v; while ((v = E.advance(g))) E.act(g, v, heuristic(g, v)); out.push(value(g)); } return out; };
    const base = play(cand[0]); let best = cand[0], bt = 0;
    for (const a of cand.slice(1)) {
      const v = play(a), d = v.map((x, k) => x - base[k]), m = d.reduce((s, x) => s + x, 0) / K;
      const se = Math.sqrt(d.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, K - 1) / K) || 1e-9;
      if (m > 0 && m / se > Z && m / se > bt) { bt = m / se; best = a; }
    }
    return best;
  };
}
export const rollout = makeRollout();
export const POLICIES = { naive, heuristic, rollout };
