// The derivation: every number the game needs, from the tunables (tunables.mjs) and the game's real content (content.mjs).
// Method: docs/design/balance.md section 3 step 3 and balance-numbers.md "Root targets". Nothing here is set by hand: a wrong number
// moves a tunable. derive() returns one object; tables.mjs prints it, balance-apply.mjs writes it into the game.
import { T } from './tunables.mjs';
import { lootModel, lootSum, tierOdds } from './loot.mjs';
import { simulate } from './opening.mjs';

export function lerp(rows, L) {
  const ks = Object.keys(rows).map(Number).sort((a, b) => a - b);
  if (L <= ks[0]) return rows[ks[0]];
  for (let i = 0; i < ks.length - 1; i++) if (L >= ks[i] && L <= ks[i + 1]) return rows[ks[i]] + ((rows[ks[i + 1]] - rows[ks[i]]) * (L - ks[i])) / (ks[i + 1] - ks[i]);
  return rows[ks.at(-1)];
}
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, r3 = x => Math.round(x * 1000) / 1000;
const sum = xs => xs.reduce((a, x) => a + x, 0);
const tierOf = L => T.TIER_START.filter(s => L >= s).length;
const LEVELS = Array.from({ length: T.MAX_LEVEL }, (_, i) => i + 1);
// D-1165 (D-1103 points 661-668): the half-tiers T1, T1.5 ... T4.5, an index 0-7 (the engine's data halfName / tierHalf). Point 662, the
// designer: "now you should classify to T1, T1.5, ..., and propose in the core balancing table where is the T1, T1.5, etc."; Claude's
// proposal, accepted (point 668): TX runs from the tier's start to its middle level (Lv 1-3, 7-9, 12-14, 17-19), TX.5 after the middle to
// the peak (4-6, 10-11, 15-16, 20-21), and each half is priced at its own middle: the mean of its first and last level (Lv 2, 5, 8, 10.5,
// 13, 15.5, 18, 20.5; TIER_START / TIER_MID / TIER_PEAK, no tunable of its own). Point 669 replaced that boundary with the derived one
// (halfModel, below); the middle levels price only the derivation's first pass
/**
 * D-1103 point 1052 (the designer: "smooth out the manpower ladder in prestige. specifically, some tiers now give +2 manpower. all should
 * give +1, if it used to give +2, just space it out instead"); point 1053 ("can you space the +1 manpower more evenly? right now theyre like
 * <gap> then two +1 consecutive"): every rung adds at most 1 manpower, and a rung that added n spreads its n units evenly over the rungs
 * since the last unit placed, the last one on its own rung: never later than before (the limit stays at or over the key table's row). Only
 * where the rungs before are too few (the first rungs) do units run on to the next rungs, one a rung. Rungs: [Prestige held, manpower
 * added]; the prices never move, and the manpower in all is kept.
 */
export function spaceManpower(rungs) {
  const out = rungs.map(([at]) => [at, 0]), EPS = 1e-9;
  let last = -1; // the rung of the last unit placed
  rungs.forEach(([, m], k) => {
    let n = Math.round(m * 1e6) / 1e6;
    if (n <= EPS) return;
    const whole = Math.floor(n + EPS), part = n - whole; // a fractional unit (an older table's 0.4 a rung) stays on its rung
    if (part > EPS) { out[k][1] += part; n = whole; if (!n) return; }
    const room = k - last;
    if (room >= n) for (let i = 1; i <= n; i++) { const at = last + Math.round((i * room) / n); out[at][1] += 1; if (i === n) last = at; }
    else for (let i = 0; i < n; i++) { last += 1; if (last >= out.length) out.push([out.at(-1)[0] + 1, 0]); out[last][1] += 1; }
  });
  return out;
}

export const HALVES = 8;
export const halfName = h => `T${1 + h / 2}`;
export const halfTier = h => Math.floor(h / 2) + 1;
export const tierHalf = (t, upper = false) => 2 * (Math.min(4, Math.max(1, t)) - 1) + (upper ? 1 : 0);
export const halfOf = L => { const t = tierOf(L); return tierHalf(t, L > T.TIER_MID[t - 1]); };
export const halfLevels = h => { const t = halfTier(h); return h % 2 ? [T.TIER_MID[t - 1] + 1, T.TIER_PEAK[t - 1]] : [T.TIER_START[t - 1], T.TIER_MID[t - 1]]; };
export const HALF_MID = Array.from({ length: HALVES }, (_, h) => { const [a, b] = halfLevels(h); return (a + b) / 2; });
// D-1103 point 669 (the designer: "yup", on Claude's proposal: the boundary where the tier's TX purchases run out at the tier's rate, each
// half priced at its own middle): a half lasts as long as its purchases take. In a tier of W weeks, TX takes the share tx / (tx + tx5) of
// them, tx and tx5 its halves' bought purchases over their rates (D.treePerHalf); the boundary is that week, read as a fractional level by
// the paper's cumulative weeks (D.reach). Each half is priced at its middle week. A week reads the key table at a row coordinate: row L
// stands at the middle of its level's weeks (so Lv 10-11, two even levels, have their middle at 10.5 as before), linear between rows (lerp).
// It is circular (the prices move the rates, the rates the boundary): the boundary of the previous pass prices this one (HB), inside
// derive()'s fixed point; the first pass reads the middle levels (HALF_MID). Derived, never a tunable.
let HB = null;
export function halfModel(reach, weeks, countHalf, treePerHalf) {
  const pos = (w, off) => { for (let L = 1; L <= T.MAX_LEVEL; L++) { const a = reach[L - 1], n = weeks[L - 1]; if (n > 1e-12 && w < a + n - 1e-12) return L - off + (w - a) / n; } return T.MAX_LEVEL + (off ? 0 : 1); };
  const rowAt = w => Math.min(T.MAX_LEVEL, Math.max(1, pos(w, 0.5))), levelAt = w => pos(w, 0); // levelAt: Lv L begins at L (its reach)
  const tiers = [1, 2, 3, 4].map(t => { const lv = LEVELS.filter(L => tierOf(L) === t), a = reach[lv[0] - 1], W = sum(lv.map(L => weeks[L - 1])), h = tierHalf(t);
    const tx = (countHalf[h].all * T.BOUGHT) / treePerHalf[h], tx5 = (countHalf[h + 1].all * T.BOUGHT) / treePerHalf[h + 1], share = tx / Math.max(1e-9, tx + tx5), b = a + share * W;
    return { t, start: a, end: a + W, weeks: W, tx, tx5, share, week: b, level: levelAt(b), row: rowAt(b) }; });
  const mid = Array.from({ length: HALVES }, (_, h) => { const x = tiers[halfTier(h) - 1]; return rowAt(h % 2 ? (x.week + x.end) / 2 : (x.start + x.week) / 2); });
  // each level's share of its weeks in its tier's TX (a level with no weeks, Lv 21, is past the boundary)
  const share = LEVELS.map(L => { const x = tiers[tierOf(L) - 1], a = reach[L - 1], n = weeks[L - 1]; return n > 1e-12 ? Math.min(1, Math.max(0, (x.week - a) / n)) : a < x.week - 1e-9 ? 1 : 0; });
  return { tiers, mid, share };
}
/** A level's share of its weeks in its tier's TX half (D-1103 point 669; the previous pass's boundary, HB). */
const txShare = L => (HB ? HB.share[L - 1] : halfOf(L) % 2 ? 0 : 1);

/** D-1057 (the designer: "the graph isnt snaky, just convex (convex is fine)"): whole numbers between a row's anchors with increments that
 *  never shrink inside a span: the span's growth split evenly, the odd units on its last levels (was round(lerp): 20 21 23 24 26). */
export function convexInt(rows, L) {
  const ks = Object.keys(rows).map(Number).sort((a, b) => a - b);
  if (L <= ks[0]) return rows[ks[0]];
  for (let i = 0; i < ks.length - 1; i++) if (L <= ks[i + 1]) {
    const a = rows[ks[i]], b = rows[ks[i + 1]], n = ks[i + 1] - ks[i], tot = b - a, base = Math.floor(tot / n), extra = tot - base * n;
    let v = a; for (let k = 1; k <= L - ks[i]; k++) v += base + (k > n - extra ? 1 : 0);
    return v;
  }
  return rows[ks.at(-1)];
}
// The designer (2026-12-10): "smoothness: this is prioritized over adhereing specifically to the percentages. what we want is the MACRO
// effect of those (ie at level 1, 6, 11, 16, 21), the in between are picked to smoothen these". So every row tunable set at the macro
// levels is read through one smooth curve (a monotone cubic, Fritsch-Carlson: through every knot, no overshoot, its slope continuous at
// the knots), not a straight line a tier whose slope jumps at each peak; Merc WP's curve runs in log space, so its growth a level is smooth.
export function smooth(rows, L, log = false) {
  const xs = Object.keys(rows).map(Number).sort((a, b) => a - b), ys = xs.map(k => (log ? Math.log(rows[k]) : rows[k])), n = xs.length;
  if (L <= xs[0]) return rows[xs[0]];
  if (L >= xs[n - 1]) return rows[xs[n - 1]];
  const d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], q = a * a + b * b; if (q > 9) { const t = 3 / Math.sqrt(q); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; } }
  let k = 0; while (k < n - 2 && L > xs[k + 1]) k++;
  const h = xs[k + 1] - xs[k], t = (L - xs[k]) / h, t2 = t * t, t3 = t2 * t;
  const y = (2 * t3 - 3 * t2 + 1) * ys[k] + (t3 - 2 * t2 + t) * h * m[k] + (-2 * t3 + 3 * t2) * ys[k + 1] + (t3 - t2) * h * m[k + 1];
  return log ? Math.exp(y) : y;
}
/** whole people on the smooth curve (manpower, the walkthrough's Morale workers): rounded, never falling */
export function smoothInt(rows, L) { let v = 0; for (let k = 1; k <= L; k++) v = Math.max(v, Math.round(smooth(rows, k) + 1e-9)); return v; }
/** D-1057: the greatest convex minorant of v[1..] (v[1] = 0, Lv 1), floored, its steps never shrinking (each value lowered only). */
function convexMinorant(v) {
  const pts = v.map((y, L) => [L, y]).slice(1), hull = [];
  for (const p of pts) { while (hull.length >= 2) { const [a, b] = hull.slice(-2); if ((b[1] - a[1]) * (p[0] - a[0]) >= (p[1] - a[1]) * (b[0] - a[0])) hull.pop(); else break; } hull.push(p); }
  const at = L => { for (let i = 0; i < hull.length - 1; i++) if (L <= hull[i + 1][0]) return hull[i][1] + ((hull[i + 1][1] - hull[i][1]) * (L - hull[i][0])) / (hull[i + 1][0] - hull[i][0]); return hull.at(-1)[1]; };
  const f = [0, 0, ...v.slice(2).map((_, i) => Math.floor(at(i + 2) + 1e-9))];
  for (let pass = 0; pass < 50; pass++) { let ok = true; for (let L = 3; L < f.length - 1; L++) if (f[L + 1] - f[L] < f[L] - f[L - 1]) { f[L] = Math.floor((f[L - 1] + f[L + 1]) / 2); ok = false; } if (ok) break; }
  return f;
}
export const BASE = L => 1 + T.INCREMENT * (L - 1);
// Effectiveness on the smooth curve through the macro rows' targets; Merc WP what it gives
export const EFF = L => smooth(T.EFF, L);
export const P = L => BASE(L) * (1 + EFF(L));
// the squad's size reads the row's manpower (R9: easy 2 once it holds SQUAD_MANPOWER)
Object.defineProperty(T, 'manAt', { value: L => smoothInt(T.MANPOWER, L), enumerable: false }); // a helper, not a tunable
// D-1103 point 1189 (the designer: "i think you can increase their shares from 20% to 30%. pls add half of this into the core balancing
// table and make note of it", then "the 15% addition is only added for T4 in the core balancing table -- subtract it from the "repeatable
// upgrade" contribution"): a Prestige building's unique bonus (up to P.prestige.bonusEff Effectiveness) counts half in the split, T4 only,
// ramped as the gold levels row is (none at Lv 16, the whole at Lv 21), and comes out of the Prestige buildings' gold levels, so their
// row's Effectiveness (EFF) holds. Production buildings keep GOLD_LEVELS whole (the bonus is the Prestige buildings' only).
let PBH = 0; // half of P.prestige.bonusEff, set by derive()
export const presBonus = (L, half = PBH) => (smooth(T.GOLD_LEVELS, L) / T.GOLD_LEVELS[T.MAX_LEVEL]) * half;
// its tier steps (D-1179: no building holds a relic, so D-1069's relic slot is gone, R73 retired); no toggles, no gold levels
export const ARSENAL_E = L => 1 + smooth(T.STEPS, L);

// the engine's quest rules the table models (D-1055; read from params.ts by derive(), absent: none): the card's level offset, the fights
// (a loss keeps the gold banked so far)
let QP = null, FIGHTS = null, DEC = null; // DEC: the decay share at a level (E-0380)
// D-1136 (FT-048): a purchase's goods part is paid in its building's line's materials (every one required, an even split), each bought at
// the stall at its own good's tier markup (base/tree.ts stallGold); MKMAT is that markup by purchase half-tier (D-1165) over the tree's purchases, the
// previous pass's mix (the derivation is iterated to a fixed point; the first pass reads the tier's markup)
let MKMAT = null;
// R12 (D-1103 point 982): the share of the Morale staff whose need building has output toggles (the Dormitory, one of the seven), set by derive
let TOGGLED_MORALE = 0;
// E-0382 step 4: the loot engine's expectation (tools/balance/loot.mjs, the engine's own table): LM the model of this pass (built from the
// previous pass's goods values and the fitted ticket weights), BT the build tiers that unlock the captive row (D-1178: the relic row is open from T1)
let LM = null, BT = {}, LGP = 0.8, PREVFIT = null, QG = null, SIM = false; // SIM: the opening simulation runs on the converged pass (D-1144) // QG: each difficulty's gold part (D-1099 point 16), the previous pass's fit
const MED = 'medium';
/** The loot table's unlocks on the paper's timeline: goods of tier T once the source's level is in tier T - 1 (D-1100 point 21: "tier-3
 *  goods wait for T2"; T2 goods from Lv 1, T3 from Lv 7, T4 from Lv 12); captives once the Prison stands: from its build tier (the
 *  walkthrough buys a tier's buildings in it). D-1178: relic tickets from week 1 (no Forge). */
export const lootUnlocks = L => { const t = tierOf(L);
  return { goodsMax: Math.min(4, t + 1), pens: t >= (BT.Prison ?? 2) }; };
/** A loot pull's expectation in WP (gold / 10), or a pull of gold when no model is built yet (the first pass). */
export function lootWp(d, budgetWp, L) {
  if (!LM || budgetWp <= 0) return { gold: Math.max(0, budgetWp), goods: 0, goodsBy: [0, 0, 0, 0], kind: 0, value: Math.max(0, budgetWp), rec: 0, cap: 0, mat: 0, matV: 0, item: 0, itemV: 0, box: 0, boxV: 0, recV: 0, capV: 0, n: 0, mv: 0, boxF: 0, t1: {} };
  const v = lootSum(LM.pull(d, budgetWp * T.WP_TO_GOLD, lootUnlocks(L)), LM.t1Names), g = x => x / T.WP_TO_GOLD;
  return { ...v, gold: g(v.gold), goods: g(v.goods), goodsBy: v.goodsBy.map(g), kind: g(v.kind), value: g(v.value), recV: g(v.recV), capV: g(v.capV), matV: g(v.matV), itemV: g(v.itemV), boxV: g(v.boxV), mv: g(v.mv), t1: Object.fromEntries(Object.entries(v.t1).map(([k, x]) => [k, g(x)])) };
}
/**
 * A quest's budget and pay (D-1055): the card sits at the threat's level + the engine's levelOffset (quest.levelOffset), so its budget =
 * (mercs x merc WP at the card's level + the pack / the Arsenal's E) x the multiplier. The expected pay = budget x payF, payF = odds +
 * (1 - odds) x the share a loss keeps (the fights' gold banked before a wipe, equally likely at each fight, (fights - 1) / (2 x fights)).
 * E-0382 (D-1097 point 14): half the budget is gold, the other half a loot pull at the difficulty's cap and IR (tools/balance/loot.mjs, the
 * engine's own table); a loss keeps the same share of the drops (Claude's: the drops sit on the line's nodes). The pull pays more than
 * its budget in value where a row's price is under 1 (goods 0.8, a lootbox 0.9). The surplus is the whole expected pay in value less the
 * pack it took (D-1058); its gold part is the gold half and the pull's gold; its goods the pull's goods at home value; the rest in kind
 * (tickets, items). `spent` is the squad's own week and the pack.
 */
export function quest(d, L) {
  // D-1105: the squad is the difficulty's (easy 2, medium and harder 3; R9), its pack one item a merc (R42)
  const q = T.QUEST[d], p = P(L), n = T.SQUAD(d, L), off = QP?.levelOffset?.[d] ?? 0, Lc = Math.min(T.MAX_LEVEL, Math.max(1, L + off)), pc = P(Lc);
  const it = sum(q.pack.map(t => T.ITEM_WP[t - 1] * pc)) / ARSENAL_E(Lc), budget = (n * pc + it) * q.mult, oneX = budget / q.mult, spent = n * p + it;
  // D-1129 (E-0410's audit: the fights were read from P.quest.length, gone since E-0387 moved them to P.foes.fights, so every quest had 1 fight
  // and no keep): the engine's fights (easy 1, medium 2, hard 2 or 3 at random, nightmare 3), a loss equally likely at each, so the gold a loss
  // keeps is the mean of (f - 1) / (2f) over the fights dealt (the fights but the last pay their share as won: quest/board.ts fillRewards)
  const fr = QP ? (FIGHTS?.[d] ?? [1, 1]) : [1, 1], fs = Array.from({ length: fr[1] - fr[0] + 1 }, (_, i) => fr[0] + i), lossKeep = QP ? sum(fs.map(f => (f - 1) / (2 * f))) / fs.length : 0, payF = q.odds + (1 - q.odds) * lossKeep;
  const share = T.COIN_SHARE[d], half = budget * share, lt = lootWp(d, budget - half, Lc); // D-1100 (D-1099 point 16): the card pays COIN_SHARE of its budget in gold, the rest goes to the loot engine
  // R64, the drops a loss keeps are what the engine banks. The pull's gold joins the fights' gold (payF). D-1129 (E-0410; was E-0383's one drop
  // on the boss node and the rest before it): every drop sits in the chest after the last fight (R101; fillRewards), so a loss keeps none (the reward check's prize,
  // passed before a loss, is section 6 point 7's open question)
  const dropV = lt.goods + lt.kind, dropF = dropV > 1e-12 ? q.odds : payF;
  // E-0383 (R45, D-1058, D-1100 point 10): the surplus is the whole expected pay over its 1x part (budget / mult: the squad's WP at the card's
  // level and its pack), in whatever form it is paid; the 1x part is the squad's week, which the Core Balancing Table counts in consumption (R1)
  // D-1169 (D-1103 point 675): the reward check's prize is booked at REWARD_CHECK_PASS (the designer's 30%), not as always passed (was
  // section 6 point 7): its expected loss is (1 - pass) x the prize, read as the engine's gold prize, P.quest.prizeGold of the budget (a piece
  // prize is worth up to P.quest.prizeCap; Claude's reading: the gold rule stands for both), on a quest that reaches it (the win odds)
  // as the engine deals it (quest/board.ts fillRewards): the pull's most valuable piece when one fits, else gold; so the loss comes out of
  // the drops (goods and in-kind, by their values) in the share of quests whose pull holds a piece (its expected pieces, at most 1), the
  // rest out of the gold (Claude's reading, point 677's audit: all of it out of the gold had left the in-kind pay whole, slowing T3-T4)
  const prizeLoss = q.odds * (1 - T.REWARD_CHECK_PASS) * (QP?.prizeGold ?? 0.3) * budget;
  const pieceF = dropV > 1e-12 ? Math.min(1, lt.n ?? 0) : 0, lossDrop = Math.min(prizeLoss * pieceF, dropF * dropV), lossGold = prizeLoss - lossDrop;
  const keepDrop = dropF * dropV > 1e-12 ? 1 - lossDrop / (dropF * dropV) : 1;
  const paid = payF * (half + lt.gold) + dropF * dropV - prizeLoss;
  const goldPart = payF * (half + lt.gold) - lossGold - oneX, goldGross = payF * (half + lt.gold) - lossGold - it, goods = dropF * lt.goods * keepDrop, kind = dropF * lt.kind * keepDrop;
  return { d, p, pc, Lc, n, mult: q.mult, it, spent, oneX, budget, odds: q.odds, payF, dropF, lossKeep, loot: lt, paid, prizeLoss,
    win: half + lt.value - oneX, expected: paid - oneX, excess: dropF * dropV * keepDrop + payF * lt.gold - payF * (budget - half) - lossGold, goldPart, goldGross, goods, kind, unknowns: kind, share, coin: (half + lt.gold) / budget,
    rec: dropF * lt.rec, cap: dropF * lt.cap, mat: dropF * lt.mat, box: dropF * lt.box, t1: Object.fromEntries(Object.entries(lt.t1 ?? {}).map(([g, x]) => [g, dropF * x])) };
}
/** R75 (D-1096 point 51: "5* is like a full nightmare gold reward"; D-1099 point 26: "its fine that not even 21 can get 5* materia value"):
 *  a Material's Value bands, the easy quest's whole reward at Lv 1 / 6 / 11 / 16, and 5★ a full nightmare reward at Lv 21, its whole
 *  budget (Claude's reading, E-0383: its gold alone let the mean Lv 21 Material reach 5★ under the Gold tier). */
/** D-1112: the weekly quest's difficulty at a level, its tier's (T1 easy .. T4 nightmare), and a difficulty's injury cap share of a reward. */
export const weeklyDiff = L => Object.keys(T.QUEST)[tierOf(L) - 1];
export const injuryCap = d => T.INJURY_CAP_SHARE * (1 - 1 / T.QUEST[d].mult);
/** D-1112: the star a down deals on a quest of reward `gold`: the highest whose fee fits the difficulty's cap (1★ when none). */
export const dealtStar = (fees, d, gold) => fees.reduce((b, f, i) => (f <= injuryCap(d) * gold ? 1 + i / 2 : b), 1);
export const valueBands = () => { const nm = quest('nightmare', T.MAX_LEVEL); return [...[1, 6, 11, 16].map(L => Math.round(quest('easy', L).budget * T.WP_TO_GOLD)), Math.round(nm.budget * T.WP_TO_GOLD)]; };
/** R9 (D-1105): the row's squad, its weekly quest's. */
export const rowSquad = L => weeklyQuest(L).n;
/** One quest a week: the one with the best expected surplus among those the company can pack for; medium once the walkthrough has bought
 *  the War Room's Medium quests upgrade (WALK_MEDIUM: the board deals no medium card before it, D-0991). */
export const weeklyQuest = L => Object.keys(T.QUEST).filter(d => tierOf(L) >= T.QUEST[d].from && (d !== MED || L >= T.WALK_MEDIUM)).map(d => quest(d, L)).reduce((a, q) => (q.expected > a.expected ? q : a)); // the whole surplus (D-1058)

// ------------------------------------------------------------ 1. the key table
function keyRow(L) {
  const tier = tierOf(L), m = smooth(T.MANPOWER, L), base = BASE(L), eff = EFF(L), p = P(L), tog = smooth(T.TOGGLES, L);
  // whole people. The Morale staff: the odd hires late in a span (D-1049's lag, D-1057). The Prestige staff (E-0383, principle 12: "we use
  // 1, 6, 11, 16, 21 to guide first, THEN smooth it over all the other levels"): set at the jump levels, smoothed linearly between them,
  // so the Prestige held follows the purchases a tier buys and the hold read at the peaks (R40) waits little mid-tier. D-1101 point 5
  // (the designer: "option 1 is fine."): not rounded to whole mercs (an average on paper), so Prestige held climbs evenly level to level
  // and the rungs priced on it pay a rung every RUNG_WEEKS (whole Librarians made it climb in lumps: +38 Lv 8 -> 9, +130 Lv 9 -> 10)
  // R9 (D-1105): the squad column is the weekly quest's squad (all the gold-gaining work): easy 2, medium and harder 3
  // D-1103 point 1348: the row's people are the limit; its free units (FREE, the squad among them by SQUAD_IN_FREE) consume and make nothing;
  // the Morale staff are producers (MORALE_STAFF 0)
  const wq = weeklyQuest(L), squad = wq.n, mStaff = convexInt(T.MORALE_STAFF, L), pStaff = smooth(T.PRESTIGE_STAFF, L),
    free = smooth(T.FREE, L), sqFree = squad * smooth(T.SQUAD_IN_FREE, L), sqWork = squad - sqFree,
    producers = m - free - sqWork - mStaff - pStaff;
  // Morale buildings have no toggles: the row less the toggles' share (R12). The Dormitory's do since D-1103 point 982: its staff (the
  // Morale staff's even share, TOGGLED_MORALE of them) runs at the full row, shows twice its toggles' net (R18) and draws base x tog of goods
  const mEff = eff - tog, dStaff = mStaff * TOGGLED_MORALE, dGoods = dStaff * base * tog;
  const mStaffWp = mStaff * base * (1 + mEff) + 2 * dGoods;        // the staff's service (Morale, at what their buildings show)
  // D-1103 point 1189: the Prestige staff's Effectiveness is the row's whole, its unique bonus's half inside it at T4 (presBonus, out of their
  // gold levels: the same EFF, so p holds)
  const pStaffWp = pStaff * p, pGoods = pStaff * base * tog, pBonus = presBonus(L); // a toggle's goods are its net x W (D-1024), turned into Prestige
  // R1 (the designer: "the production is merc WP all summed up. doesnt matter what the merc does, quest etc."; D-1100 point 10): production
  // is every merc's WP, the squad's included, the Morale staff at the Effectiveness they work at (R12, D-1100 point 19), the Dormitory's
  // at the full row's net (its service less its toggles' goods)
  const production = (m - free - mStaff) * p + mStaff * base * (1 + mEff) + dGoods; // point 1348: the free units make nothing
  // side incomes: SIDE_PEG of the weekly quest's surplus over its 1x part (R45, R46; D-1058): "for now peg side income to be half or a third
  // of quest surplus", "side income should NEVER exceed quest surplus"
  const side = L >= T.WALK_OFFICE ? T.SIDE_PEG * Math.max(0, wq.expected) : 0,
    // E-0382 step 4 (D-1097 point 14, loot.md): the weekly quest pays its surplus over 1x in gold (G, with the side incomes; the 1x part, the
    // squad's week, is consumption, R1), goods at home value (qGot) and things in kind (K: tickets, items). A purchase's goods part
    // (GOODS_SHARE of its price) is paid by the pull's goods first (a good from loot frees that much producer work, R80) and past them
    // (D-1087 point 2: "player buy the missing goods in market") at the stall at the tier's GOODS_MARKUP out of the gold once the Market
    // stands (R25: WALK_MARKET), so the spendable progress S balances when (1 - GOODS_SHARE) S + (GOODS_SHARE S - qGot) x markup = G, i.e.
    // S = (G + qGot x markup) / (1 + GOODS_SHARE (markup - 1)). Before the Market the goods part past the pull's goods is the T1 producers'
    // (the surplus column, the stock carried): the gold pays the gold part, S = G / (1 - GOODS_SHARE). Goods past the goods part are no
    // progress (E-0383: goods cannot be sold; a looted good frees producer work, D-1100 point 11, which is the Morale budget's, not a
    // purchase): they are shown, not counted. Progress = S + K, K the things in kind (tickets, items: purchases paid in kind, R51; R47)
    stall = L >= T.WALK_MARKET, mk = MKMAT ? txShare(L) * MKMAT[tierHalf(tier)] + (1 - txShare(L)) * MKMAT[tierHalf(tier, true)] : T.GOODS_MARKUP[tier - 1], G = wq.goldPart + side, qGot = wq.goods, qMat = qGot * LGP; // D-1165: the markup of the row's half-tiers' materials, by its weeks in each (point 669)
  let S = G / (1 - T.GOODS_SHARE); const K = wq.kind;
  if (stall && T.GOODS_SHARE * S > qGot) S = (G + qGot * mk) / (1 + T.GOODS_SHARE * (mk - 1));
  const progress = S + K, stallGoods = stall ? Math.max(0, T.GOODS_SHARE * S - qGot) : 0, stallOverhead = stallGoods * (mk - 1),
    homeBuild = stall ? 0 : Math.max(0, T.GOODS_SHARE * S - qGot), goodsOver = Math.max(0, qGot - T.GOODS_SHARE * S), per = T.PURCHASES[tier - 1];
  // consumption = production (R3): Morale is the producers' and the squad's WP less the Prestige toggles' goods, and the Morale staff's
  // service; Prestige what its staff and toggles make (R7). R5 (D-1100 point 13, the designer: "it comes from both? 1% from morale 1% frmo
  // prestige???"): the stock's decay, the mean of the goods and perishable rates over the Warehouse's Effectiveness, comes half from Morale
  // and half from Prestige
  const mGoods = (producers + sqWork) * p - pGoods - dGoods; // point 1348: the squad's working share // the Dormitory's toggles' goods come out of the producers' too (point 982)
  const dRate = DEC ? DEC(L) : 0, decay = dRate * production;
  const dP = Math.min(decay / 2, pStaffWp + pGoods), dM = decay - dP; // the Prestige half, never more than Prestige makes (Lv 1 has none)
  const morale = mGoods + mStaffWp - dM, prestige = pStaffWp + pGoods - dP, company = production;
  const needMult = ((T.PROGRESS_SHARE / (1 + T.SIDE_PEG)) * company + wq.oneX) / (wq.odds * wq.oneX);
  return { L, tier, m, mRaw: smooth(T.MANPOWER, L), base, eff, p, tog, gap: L === 1 ? 0 : p - P(L - 1), squad, free, sqFree, sqWork, mStaff, dStaff, dGoods, pStaff, pBonus, producers, mEff, mStaffWp, pStaffWp, pGoods, prestige, prestigeMade: pStaffWp + pGoods, mGoods, mGoodsRow: mGoods, moraleRow: morale, morale, company, production,
    goodsOver, mk, share: morale / company, pShare: prestige / company, decay, dM, dP, dShare: decay / company, sShare: 0, surplus: 0, moraleMerc: morale / m, goodsMerc: (mGoods - dM) / m, staffMerc: mStaffWp / m, wq, side, progress, qMat, qGot, stall, stallGoods, stallOverhead, homeBuild, per, price: progress / per, needMult, inKind: K, spendable: S };
}

// ------------------------------------------------------------ content helpers
/** The derivation, iterated (D-1055): an Unknown's worth is fitted to the prices, and the prices pay from the spendable surplus, which
 *  leaves the Unknown drops out: a few passes reach the fixed point. */
// E-0380 (the designer: "make sure you DERIVE recruit price -- it should be calculated from inn WP"): the Inn turns a Recruiter's work into a
// recruit's star by P.quest.innRows (one row a point of work above 1, rows blended, past the last row the last step repeats, the engine's
// starRow); a recruit (a captive its peer) is worth the work at which the table's mean star is its star, in WP
function innWork(C) {
  const rows = C.P.quest.innRows, per = C.P.quest.innRowPerOutput ?? 1, last = rows.length - 1, stars = [1, 1.5, 2, 2.5, 3, 3.5, 4];
  const rowAt = x => { const y = Math.max(0, x), i = Math.min(last, Math.floor(y)), f = Math.min(last, y) - i, a = rows[i], b2 = rows[Math.min(last, i + 1)];
    const row = a.map((v, k) => v * (1 - f) + (b2[k] ?? 0) * f); if (y <= last) return row;
    const g = row.map((v, k) => Math.max(0, v + (y - last) * (v - rows[last - 1][k]))), t = sum(g); return g.map(v => (v * 100) / t); };
  const mean = x => { const r = rowAt(x); return sum(r.map((v, k) => v * stars[k])) / sum(r); };
  return star => { if (star <= mean(0)) return 1; let lo = 0, hi = 200; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (mean(m) < star) lo = m; else hi = m; } return 1 + lo / per; };
}
export function derive(C) {
  LM = null; PREVFIT = null; QG = null; MKMAT = null; HB = null; PBH = C.P.prestige.bonusEff / 2; BT = Object.fromEntries(C.buildings.map(b => [b.name, b.buildTier ?? 1]));
  LGP = C.loot.rows.find(r => r.row === 'goods')?.price ?? 1;
  // E-0382 step 4: the derivation iterated to a fixed point. The loot model of a pass reads the previous pass's goods values (a good's unit
  // fits a budget and leaves its part unit in gold) and ticket weights (fitted to the counts the rows need, section 6c); the prices read the
  // loot's pay. Cached by its inputs (rounded), so the passes after the fit settles reuse it.
  let D = deriveOnce(C), last = null, weights = Object.fromEntries(C.loot.rows.map(r => [r.row, r.weight]));
  const cache = new Map(), sxs = skillXpScale(C);
  const key = X => [...X.priceWp, ...X.halfWp, ...X.halfB.tiers.map(x => x.week + 1), ...Object.values(X.loot?.questGold ?? {}).flat()], wkey = X => Object.values(X.loot?.game ?? {});
  // round 3 (the audit): the fit converges ON its targets (each count within the 3% deadband), so a fresh apply re-derives what it wrote
  const fitOk = X => !LM || !X.loot || ([['rec', X.loot.target.rec], ['cap', 0.5 * X.loot.game.rec], ['mat', X.loot.target.mat]].every(([k, t]) => Math.abs(X.loot.game[k] - t) <= 0.03 * Math.max(1, t) || (k !== 'mat' && X.loot.weights[k === 'rec' ? 'recruit' : 'captive'] <= X.loot.floor + 1e-12)) && Math.abs(X.loot.boxMax.rate - T.BOX_SHARE) <= 0.03 * T.BOX_SHARE);
  // converged: the prices to 0.1%, the tickets a game loot deals to 1%
  for (let i = 0, lw = null; i < 80 && (last == null || key(D).some((x, k) => Math.abs(x - last[k]) > 1e-3 * Math.abs(x)) || wkey(D).some((x, k) => Math.abs(x - lw[k]) > 1e-2 * Math.abs(x)) || !fitOk(D)); i++) {
    lw = wkey(D);
    // round 3 (the audit): the weights move only once the prices and the coin splits have settled (a fresh apply starts from the written
    // weights, and early passes read the first pass's 0.5 splits), so the fit lands where the last apply left it
    const settled = last != null && QG != null && key(D).every((x, k) => Math.abs(x - last[k]) <= 1e-3 * Math.abs(x));
    last = key(D);
    if (D.lootFit && settled) weights = { ...weights, ...D.lootFit.next };
    if (D.loot?.questGold) QG = D.loot.questGold;
    const byTier = [0, 1, 2, 3, 4].map(t => Object.values(D.goods).filter(g => g.tier === t).map(g => [g.name, Math.round(g.value * T.WP_TO_GOLD * 100) / 100]).sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1)));
    const goodGold = byTier.map(xs => xs.map(x => x[1])), goodNames = byTier.map(xs => xs.map(x => x[0])); // the names: the opening's ledger by good (R80)
    const er = Array.from({ length: T.MAX_LEVEL }, (_, k) => Math.round(quest('easy', k + 1).budget * T.WP_TO_GOLD)); // the written P.loot.easyReward (writes.mjs)
    const ck = JSON.stringify([goodGold, er, sxs, Object.values(weights).map(w => Math.round(w * 1e7) / 1e7)]);
    if (!cache.has(ck)) cache.set(ck, lootModel(C, { easyReward: L => er[Math.max(1, Math.min(T.MAX_LEVEL, Math.round(L))) - 1], goodGold, goodNames, weights, skillXpScale: sxs }));
    LM = cache.get(ck); LM.weights = weights;
    D = deriveOnce(C);
    if (process.env.BAL_DEBUG) console.error(i, D.priceWp.map(x => x.toFixed(3)).join(' '), JSON.stringify(D.lootFit?.next), JSON.stringify(D.loot.game), JSON.stringify(D.loot.target), JSON.stringify(D.loot.ladder));
  }
  // D-1144: the opening simulation reads the converged rows; nothing the passes converge on reads it (the prices, the loot), so it runs once, last
  SIM = true; D = deriveOnce(C); SIM = false;
  D.lootWeights = weights; D.skillXpScale = sxs;
  return D;
}
/** D-1100 point 29 (the designer: "you want to rebalance skil xp so that nightmare gives 4* skill XP instea dof 3.5* skill xp (by rebalance i
 *  mean reduce its contained xp thereforer educing its value)"): each Skill XP form's 4★ item is worth what a nightmare quest's loot part
 *  buys at T4's middle row (Lv 19, R15), the mean loot part before the ±10% variance: its value scale = that loot part / the easy reward at
 *  the 4★ item's level (floored to a ten-thousandth, so the 4★ fits the mean draw), never above D-1097 point 32's x5 ("reduce its contained xp": a form whose
 *  4★ already fit, Random, keeps its x5). Replaces the single x5 (R66). */
export function skillXpScale(C) {
  // E-0383 (the final audit): anchored at nightmare's FIRST level (the T4 start, Lv 17: "nightmare gives 4* skill XP") and its lowest draw,
  // the loot part x (1 - the variance), so every nightmare draw fits a 4★; never above D-1097 point 32's x5
  const q = quest('nightmare', T.TIER_START[3]), part = q.budget * (1 - q.share) * T.WP_TO_GOLD * (1 - C.P.loot.variance);
  return Object.fromEntries(['specific', 'random', 'generic'].map(f => { const lv = C.P.loot.itemLevel[`skillXp:${f}`]?.[4]; return [f, Math.min(5, Math.floor(((Math.floor(part) - 0.5) / Math.round(quest('easy', lv).budget * T.WP_TO_GOLD)) * 1e4) / 1e4)]; })); // the whole-gold value rounds under the draw
}
function deriveOnce(C) {
  { const nb = Object.keys(C.needs).map(n => C.needBuilding?.[n]).filter(Boolean), tg = nb.filter(b => C.buildings.find(x => x.name === b)?.nodes.some(n => n.kind === 'toggle' && !n.item && n.consumes?.[0]));
    TOGGLED_MORALE = nb.length ? tg.length / nb.length : 0; }
  QP = C.P.quest; FIGHTS = C.P.foes?.fights ?? null; // D-1055: the engine's quest rules the table models; D-1129: its fights (P.foes.fights, R88)
  // E-0380: the decay share: the mean of the goods and perishable rates (the designer: "average the
  // perishable/non perishables") over the Warehouse's Effectiveness on the table (from its build tier: the Arsenal's formula, D-1069, plus the
  // Guild Vaults levels the time table counts in T4, T.UNLIMITED_COUNT x perLevel by Lv 21; none before: E 1)
  { const dc = C.P.base.decay, avg = (dc.goods + dc.perishable) / 2, wT = C.P.base.buildTier?.Warehouse ?? 2, /* D-1103 point 1336 (the audit): the engine's Warehouse is tier 1 since point 311, but reading it so moves R124's law values (0.1%): kept at 2 until the designer rules (section 6) */ ds = C.P.base.decaySlow;
    const WAREHOUSE_E = L => (tierOf(L) >= wT ? ARSENAL_E(L) + lerp({ 1: 0, 16: 0, 21: T.UNLIMITED_COUNT * ds.perLevel }, L) : 1);
    DEC = L => avg / WAREHOUSE_E(L); }
  const D = { T, indicators: [], notes: [] };
  const bad = (key, text, fix) => D.indicators.push({ key, text, fix });
  // the level from which the board deals each difficulty (the engine's unlock): easy always; medium, hard and nightmare once their War Room
  // upgrade is bought, at its tier (the walkthrough buys a tier's nodes in it; R44, R61)
  { const wr = C.buildings.find(b => b.name === 'War Room'), at = id => wr?.nodes.find(n => n.id === id)?.tier ?? 1;
    D.boardFrom = { easy: 1, medium: T.TIER_START[at('special:Medium quests') - 1], hard: T.TIER_START[at('special:Hard quests') - 1], nightmare: T.TIER_START[at('special:Nightmare quests') - 1] }; }
  const rows = (D.rows = LEVELS.map(keyRow)), row = L => rows[L - 1];
  D.mid = T.TIER_MID.map(L => row(L));
  D.priceWp = D.mid.map(r => r.price);
  D.priceGold = D.priceWp.map(x => Math.round(x * T.WP_TO_GOLD));
  // the written price a tier: its goods part (GOODS_SHARE of the price, to the half WP) and its gold part (section 9 prints it)
  // the goods part to the tenth WP (D-1055: the half-WP floor made T1's goods part 55% of a 0.9 WP price)
  const split = wp => { const goodsWp = Math.max(0.1, Math.round(wp * T.GOODS_SHARE * 10) / 10); return [goodsWp, Math.max(0, Math.round((wp - goodsWp) * T.WP_TO_GOLD))]; };
  const priceRow = i => split(D.priceWp[i]);
  D.cost = { row: [0, 1, 2, 3].map(priceRow) };
  // D-1165 (D-1103 point 662, the designer: "The GOLD value should also be adjusted"): every upgrade but a worker slot and a tier step is
  // priced at its half-tier's middle week (point 669, below; the first pass HALF_MID), split into goods and gold as a tier's one price is; a fractional row is
  // the paper's interpolation between its two rows (lerp: the mean of their prices). A worker slot keeps its tier's price (D.cost.row,
  // the slots' own ladder, D-1066), a tier step its peak row's (below)
  const atRow = (f, L) => lerp({ [Math.floor(L)]: f(row(Math.floor(L))), [Math.ceil(L)]: f(row(Math.ceil(L))) }, L);
  // D-1103 point 669: each half at its middle week's row (the previous pass's boundary, HB; the first pass the middle levels)
  const HBu = HB; D.halfUsed = HBu;
  D.halfMid = HBu ? HBu.mid : HALF_MID;
  D.halfWp = D.halfMid.map(L => atRow(r => r.price, L));
  D.halfGold = D.halfWp.map(x => Math.round(x * T.WP_TO_GOLD));
  D.cost.half = D.halfWp.map(split);
  // D-1103 point 620 (the designer: "in general, the T1->T2, T2->T3 etc upgrade that gives 10% ef should be priced between the two tier
  // prices" and "it should be the final upgrade purchased for that"; Claude's reading, D-1144, to confirm): a tier step is the key table's
  // price at its tier's peak row (Lv 6 / 11 / 16, the jump level where it is bought, D-1079, principle 12), between the tier middles'; the
  // T4 step (to T5, postgame, R108) at the Lv 21 row. Its goods part is split as a tier's one price is
  D.stepLevels = T.TIER_PEAK.slice(0, 3); D.cost.tierStep = D.stepLevels.map(L => split(row(L).price));
  // D-1066 (the designer: "T1 T1 T1 T2 T2 T3 T3 T4 T4 T5...", "the slot prices should increase each time, so when i say T1 T1 T1, should be
  // like T1 early, T1 mid, T1 late, ..."): an unlimited Job's slot copies cost the key table's price at the step's level: a tier's early,
  // middle and late are its start, middle and peak rows (T1 all three; T2-T4 early and late).
  // T5 to come: the last for every further copy. The price splits into goods and gold as a tier's one price does.
  D.slotCopyLevels = [T.TIER_START[0], T.TIER_MID[0], T.TIER_PEAK[0], ...[1, 2, 3].flatMap(i => [T.TIER_START[i], T.TIER_PEAK[i]])];
  D.slotCopyTiers = D.slotCopyLevels.map(tierOf);
  D.cost.slotCopy = D.slotCopyLevels.map(L => split(row(L).price));
  // D-1103 point 930 (the designer: "in general you should make so dorm prices go progressively up instead of on ladders"), D-1066's way:
  // the Dormitory's (and Prison's) bought room k (0-based; a hold slot of P.base.housing.beds, the first comes with the build) costs the
  // key table's price at the level it is bought, the first row whose manpower passes the beds it adds to (beds x (k + 1)): the rooms the
  // company BUYS are the manpower row's (R121). Past the row's last level, the last for every further room (D-1066). D-1103 point 933: the
  // engine charges the designer's gold (base.housing.gold); these rows give each room's materials their share of it
  { const beds = (D.roomBeds = C.P.base.housing.beds); D.roomLevels = [];
    for (let k = 0; ; k++) { const r = rows.find(x => x.m > beds * (k + 1)); if (!r) break; D.roomLevels.push(r.L); }
    D.cost.room = D.roomLevels.map(L => split(row(L).price)); }
  // the surplus's use (D-1052, D-1053; the designer: "there can still be surplus but it has to be recomputed after the 0.5 change"): the producers
  // pay the purchases' goods part (D-1048 point 5), PURCHASES a week x the written goods part; it is its own column, never a hidden slice
  // D-1054: the quest's pay split. Its 1x part in Morale goods (D-1049); of its surplus over 1x, the share in build materials that pays the
  // purchases' goods part: the written price's goods share x (1 + SIDE_PEG) (the side incomes are gold, so the quest's surplus, 1 / (1 +
  // SIDE_PEG) of the progress, carries all of it); the rest gold. By the tier of the quest's level.
  // the quest's spendable surplus carries the whole goods part: its share = the price's goods share x the progress / the quest's spendable surplus, at the tier's middle row
  // D-1058: an Unknown is a purchase paid in kind (an Unknown is worth one purchase of its tier, the fit's peg): the purchases a week bought from
  // the tree = PURCHASES less the Unknowns' worth / the price, at the tier's middle row
  // D-1165: by half-tier, at the half's middle week's row (its things in kind read there as its price is)
  D.treePerHalf = D.halfMid.map((L, h) => Math.max(0.05, T.PURCHASES[halfTier(h) - 1] - atRow(r => r.wq.unknowns, L) / D.halfWp[h]));
  D.treePerHalf.forEach((x, h) => { if (x <= 0.05 + 1e-9) bad('R51', `${halfName(h)}: the things in kind are worth every purchase of the week`, 'the ticket weights'); });
  for (const r of rows) { const h = tierHalf(r.tier), x = txShare(r.L); r.buyGoods = x * D.treePerHalf[h] * D.cost.half[h][0] + (1 - x) * D.treePerHalf[h + 1] * D.cost.half[h + 1][0]; }
  // the materials: the tree purchases' goods part less the goods drops' slice (goods too), from the gold left after the 1x part (goldPart)
  // E-0380: the card's material slots pay the purchases' goods part: of the card's drop half (budget / 2), the share in named materials =
  // the tree purchases' goods part / the expected drop half, at the tier's middle row (the rest of the slots: Unknowns, then gold)
  // D-1088: a slot's materials take QUEST_DISCOUNT.goods of their worth from the card, so the share that brings the goods part is that x it
  // E-0382 step 4: the pull's goods (home value) pay the purchases' goods part first (keyRow); the gold in a week is the gold half, the
  // pull's gold and the side incomes
  for (const r of rows) { r.questMat = r.qMat; r.questGot = r.qGot; r.goldIn = r.wq.goldPart + r.side; }
  // E-0382 step 4 (relics.md sections 1, 2, 4; D-1099 point 12): the Value star the Effectiveness split's anchor relic holds at a level, and
  // the bonus it adds (x (1 + valueBonus a Value star)). A relic from the weekly quest's pull (its mean value: the budget left it takes),
  // else the ladder's relic (a relic made outside the loot: an easy quest's loot half at the level, outsideValue). D-1178: a relic keeps its
  // ticket's whole value (no Type pick's cut, no Forge upgrades). The Value bands are the written P.relic.valueRows (writes.mjs, the same quest()).
  { const R = C.P.relic, valueRows = D.valueRows = valueBands(); // R75
    D.relicValue = L => { const r = row(L), lt = r.wq.loot, fromLoot = lt.mat > 1e-9;
      const raw = fromLoot ? (lt.matV / lt.mat) * T.WP_TO_GOLD : Math.round(quest('easy', L).budget * T.WP_TO_GOLD * (1 - T.COIN_SHARE.easy)); // outsideValue: the easy card's loot part
      const value = raw, star = Math.max(1, valueRows.filter(x => value >= x).length);
      // D-1103 point 766: the anchor's share is met at the designer's Value star (RELIC_VALUE_STAR, 4★), whatever Value the level's relic holds
      return { L, raw, value, star, bonus: 1, fromLoot }; }; } // D-1238: Value no longer multiplies a relic's effect (it gates the mod types, D-1103 point 994)
  // R11 (D-1134; D-1103 point 1268): the Prestige staff fit the Prestige places a company can fill. The places are the content's (each
  // Prestige building's worker Job places, read from the engine: one each since D-1134), counted for each company by who may take them (a
  // Job's `who`): a merc company fills the places open to mercs (the Colosseum's Gladiator is thralls only), a thrall company those open to
  // thralls (the Guild Hall's Steward is mercs only); the staff fit the smaller. Read from the content, never a count written here (the
  // paper kept "9 places" after D-1134: point 1268). The Morale staff the same, over the need buildings' worker places (one each, D-1103 point 532)
  { const placesFor = (names, who) => sum(C.buildings.filter(b => names(b)).flatMap(b => b.jobs.filter(j => j.kind === 'worker' && (j.who === 'any' || j.who === who)).map(j => j.max ?? 1)));
    const isP = b => b.prestige, isM = b => b.need && !C.dreads[b.need];
    D.prestigePlaces = { buildings: C.buildings.filter(isP).length, merc: placesFor(isP, 'merc'), thrall: placesFor(isP, 'thrall') };
    D.prestigePlaces.room = Math.min(D.prestigePlaces.merc, D.prestigePlaces.thrall);
    D.moralePlaces = Math.min(placesFor(isM, 'merc'), placesFor(isM, 'thrall')); }
  for (const r of rows) {
    if (r.producers < 0) bad('R8', `Lv ${r.L}: the split leaves ${r1(r.producers)} producers`, 'MANPOWER or the staff rows');
    if (r.pStaff > D.prestigePlaces.room + 1e-9) bad('R11', `Lv ${r.L}: ${r1(r.pStaff)} Prestige staff over the ${D.prestigePlaces.room} places a company fills (a merc company ${D.prestigePlaces.merc}, a thrall company ${D.prestigePlaces.thrall}, of ${D.prestigePlaces.buildings} buildings)`, 'PRESTIGE_STAFF');
    if (r.mStaff > D.moralePlaces + 1e-9) bad('R11', `Lv ${r.L}: ${r.mStaff} Morale staff over the ${D.moralePlaces} Morale places in the content`, 'MORALE_STAFF');
  }

  // ---------------------------------------------------------- 2. Morale: the options, the sizes pinned at each tier's peak
  const options = table => { // by tier: the goods items whose own tier is at most T (R123: a lower one raised to T - 1 at most) + the tier's own no-goods rooms
    const items = Object.values(table).flat();
    return [1, 2, 3, 4].map(t => ({ goods: items.filter(i => i.goods.length && i.tier <= t).length, own: items.filter(i => i.goods.length && i.tier === t).length, rooms: items.filter(i => !i.goods.length && i.tier === t).length }));
  };
  // T1 (D-1045; the designer: "the morale share at level 1 and 2 should be more than 100% then. it is compensated by starting goods"): ONE
  // fixed size, a merc with every T1 option on consuming the T1 middle row's Morale WP (the row prices use); consumption rises only with
  // what the player turns on. So T1's full = its options (5 goods + the room) at that size.
  const mo = (D.morale = { options: options(C.needs) });
  mo.t1Made = row(T.TIER_MID[0]).goodsMerc;                                       // the T1 middle row's Morale goods a merc (company less Prestige)
  // The paper walkthrough of T1 (balance.md section 0; the designer: "first 3 mercs at level 1 struggling. Then we build library and mess
  // hall, unlocking level 2 ..."): WALK_ORDER's need buildings one a level (Food with the Library at Lv 1; Clothing last, the company starts
  // with no linen, D-1046; the Common Room's room at Lv 6). Every merc draws the basic needs whose good it has at X1 from week 1 (a ration
  // as its item, no Morale): food, water, wood at Lv 1-2, herbs from Lv 3, linen from Lv 5 (the designer, D-1052).
  mo.served = LEVELS.map(L => Math.min(L, T.WALK_ORDER.length));
  D.leftNeeds = Object.keys(C.needs).filter(n => !T.WALK_ORDER.includes(n)).map(n => `${n} (${C.needs[n].find(i => i.tier === 1)?.goods[0]})`); // the T1 needs the walkthrough leaves (R36)
  // the basic needs whose good the opening holds none of (OPENING_OUT, the designer's rulings: no linen, no herbs) are out, their rations
  // undrawn, until the walkthrough serves them (its building and maker); only an out need with an unmet penalty costs Morale (Clothing)
  mo.outNeeds = LEVELS.map((L, i) => (row(L).tier === 1 ? T.OPENING_OUT.filter(n => !T.WALK_ORDER.slice(0, mo.served[i]).includes(n)) : []));
  mo.out = mo.outNeeds.map(ns => ns.length);
  // D-1052 (designer), D-1053: the T1 item X1 = the T1 middle row's (Lv 3, the designer's anchor) Morale goods a merc / the basic needs DRAWN there on the
  // walkthrough (4: linen is out until Lv 5). The designer, verbatim: "the idea is 1-6 starts with just food, water, wood. then add herbs.
  // then add linen". Dividing by all 5 sized items for needs not yet on and left the T1 rows a surplus the walkthrough never ate.
  const BASIC = C.basicNeeds.length; // the basic needs, a ration each (data BASIC_NEEDS: 5 of the 7 needs; Entertainment and Quarters have none)
  mo.drawnAtMid = BASIC - mo.out[T.TIER_MID[0] - 1];
  // D-1048: an item at spending level t draws X_t, the T1 item scaled by the merc WP at the tiers' middle rows (a merc at a higher level
  // spends more a week, and a higher-tier item never draws less than a lower one): X_t = X1 x P(mid_t) / P(mid_1). The engine reads
  // morale.levelWp[t - 1] as the whole draw at spending level t (not slices). A tier's full set = its options at X_t.
  // D-1103 point 1348 (the designer's target completeness restored, 2026-11-18: "how much of maximum if we do all the previous tier morale
  // stuffs we need to complete to advance to next tier"; 2026-12-10: "Yes wtf the core table is missing morale completeness????"): X1 as
  // above (the T1 walkthrough, 5 of the 7 at its peak, point 607); from T2 a tier's item X_t = (a merc's Morale goods at the tier's peak - every
  // lower tier's items all on at their own sizes) / (COMPLETENESS_t x the tier's own items). Replaces D-1048's X1 x P(mid_t) / P(mid_1), which
  // grew an item with production (0.379 / 1.239 / 2.664 / 5.513) and left 3 / 1.5 / 1.1 new items a merc over T2 / T3 / T4.
  // (point 1348, the designer: "100% only for t1. For the others just put at 90%. So 90% and 75%", "21 is 100% on all"): at tier t's
  // peak each lower tier at T.COMPLETENESS.lower[t - 1] (T1 1, T2-T3 0.9; all 1 at T4), the tier's own at T.COMPLETENESS.own (0.75; T4 1)
  const CP = T.COMPLETENESS;
  mo.sizeBy = (goodsAt, opts, x1) => { const x = [x1];
    for (const t of [2, 3, 4]) { const low = sum([...Array(t - 1).keys()].map(u => CP.lower[t - 1][u] * opts[u].own * x[u]));
      x.push((goodsAt(T.TIER_PEAK[t - 1]) - low) / (CP.own[t - 1] * opts[t - 1].own)); }
    return x; };
  D.needTable = C.needs;
  // point 1348 ("Morale completeness still incorrect. It should have the morale worket share too", "A morale worker effect on morale/terror
  // should be exactly (worker wp) / manpower"): the Morale workers are producers whose goods is Morale, a worker's WP / manpower a head; the
  // walkthrough staffs WALK_MORALE_STAFF of the places (all at Lv 21). One goods size: a merc's Lv 21 Morale less every place's share, over
  // every need item, so Lv 21 holds every item and every worker
  mo.staffN = rows.map(r => smooth(T.WALK_MORALE_STAFF, r.L)); // an average on paper, like the Prestige staff (D-1101 point 5)
  mo.staffShare = rows.map((r, i) => (mo.staffN[i] * r.p) / r.m); // the walkthrough's workers' Morale a head (WP)
  mo.placeShare = rows.map(r => (D.moralePlaces * r.p) / r.m);      // every Morale place staffed
  mo.inc = [1, 2, 3, 4].map(() => (row(T.MAX_LEVEL).goodsMerc - mo.placeShare[T.MAX_LEVEL - 1]) / mo.options[3].goods);
  // D-1103 points 1350, 1354 (the designer: "the DELTA should never decrease"; "morale worker why is this a thing again??? didnt i say morale
  // worker just computed as "goods"????"): a merc's Morale is ONE quantity, its goods a week with the Morale workers counted as goods (a
  // worker's WP / manpower a head, principle 17), and that is the sequence whose step never shrinks. At T1 it runs from Lv 1's T1_GOODS to
  // Lv 6's row (its Morale room), the step linear and its last one Lv 7's; from T2 it is the row's. The walkthrough's workers are
  // WALK_MORALE_STAFF on the smooth curve (none at T1): how much of the goods is workers is the player's pick, never a filler
  if (C.twoT1) { const Xi = mo.inc[0], t1 = LEVELS.filter(L => tierOf(L) === 1), L6 = t1.at(-1), room = L => { const r = row(L); return (r.company - r.prestige - r.decay) / r.m / Xi; };
    const g1 = T.T1_GOODS[1], g6 = room(L6), dLast = row(L6 + 1).goodsMerc / Xi - g6, n = L6 - 1, dFirst = (2 * (g6 - g1)) / n - dLast;
    mo.t1Draw = [g1]; for (let j = 1; j <= n; j++) mo.t1Draw.push(mo.t1Draw.at(-1) + dFirst + ((dLast - dFirst) * (j - 1)) / Math.max(1, n - 1)); }
  // the items on at tier t for a merc's Morale goods g, filled tier by tier: each lower tier's all at its own size first (R36)
  mo.fill = (g, t) => { const n = [0, 0, 0, 0]; let left = g;
    for (let u = 1; u <= t; u++) { const x = Math.max(0, Math.min(u < t ? CP.lower[t - 1][u - 1] * mo.options[u - 1].own : Infinity, left / mo.inc[u - 1])); n[u - 1] = x; left -= x * mo.inc[u - 1]; }
    return n; };
  // a need good's unit (R79, point 980: "need goods keep their consumption units"): one merc-week of its tier's item, the one size (R31)
  mo.unit = mo.inc;
  // a tier's full set (R33): every item to the tier, each at its own size (point 1348: a [+] serving adds its own size again, R123, an extra)
  const fullSet = (opts, inc) => opts.map((o, i) => sum(opts.slice(0, i + 1).map((u, k) => inc[k] * (u.own + u.rooms))));
  mo.max = fullSet(mo.options, mo.inc);
  const X1 = mo.inc[0];
  mo.drawn = LEVELS.map((L, i) => (BASIC - mo.out[i]) * X1);              // a T1 merc's draw a week (items and rations)
  // D-1103 point 1349 (C.twoT1: two T1 items a need): a T1 merc draws T1_GOODS goods, from Lv 3 at most its row's Morale room, Lv 6 its
  // row's, never over the T1 options; each goods is one T1 item on (no rations, no unmet need on the walkthrough: Food is served from Lv 1)
  mo.t1Goods = LEVELS.map((L, i) => (row(L).tier === 1 && C.twoT1 ? mo.t1Draw[i] : 0)); // the goods a T1 merc draws (its items and its workers' worth)
  // R24 (the designer: "it should "break even" by level 3", "if its still shortfall at level 3 we should rduce the goods"): from Lv 3 a T1
  // level draws at most its row's Morale room
  LEVELS.forEach((L, i) => { const r = row(L); if (r.tier === 1 && L >= 3 && C.twoT1 && mo.t1Goods[i] * X1 > (r.company - r.prestige - r.decay) / r.m + 1e-9) bad('R24', `Lv ${L}: the T1 merc draws ${r2(mo.t1Goods[i])} goods, over its row's ${r2((r.company - r.prestige - r.decay) / r.m / X1)}`, 'T1_GOODS'); });
  if (C.twoT1) LEVELS.forEach((L, i) => { if (row(L).tier === 1) { mo.drawn[i] = mo.t1Goods[i] * X1; mo.outNeeds[i] = []; mo.out[i] = 0; } });
  for (const r of rows) if (r.tier === 1) {                                       // the T1 rows: Morale = the walkthrough's draw; the rest is surplus
    r.made = r.morale; r.morale = r.m * mo.drawn[r.L - 1]; r.mGoods = r.morale; r.moraleMerc = r.goodsMerc = mo.drawn[r.L - 1];
    r.share = r.morale / r.company; r.surplus = r.company - r.morale - r.prestige - r.decay; r.sShare = r.surplus / r.company; // E-0380: decay its own share
    r.carry = C.twoT1 ? 0 : r.surplus; }                                      // stock carried (D-1054: the quest pays the goods part): under 0 the opening pays, over 0 into T2 (point 1349: none, T1 draws its row)
  // the home goods = the producers' goods less the Prestige toggles' goods (E-0380: the quest pays no goods, D-1049 gone; the purchases'
  // goods part is the card's material slots and the stall); the home cover is that over the row's Morale goods
  // D-1100 point 10 (R1): the squad's WP is in the Morale budget like a producer's, so the home goods the cover reads are the row's Morale goods
  mo.homeGoods = rows.map(r => Math.max(0, (r.producers + r.sqWork) * r.p - r.pGoods - r.dGoods)); // the toggles' goods out (Prestige, the Dormitory, point 982)
  // T2 on (D-1048, the walkthrough past T1): the company turns on items as its home goods feed them (the T2 walkthrough: the T2 need
  // items, the [+] raising a T1 good to T2), so a merc draws its row's home goods / manpower, never under the T1 basics; the rest of the
  // company's WP (the squad's gold) is the surplus to progress. Gold never buys Morale goods in the row.
  // D-1049 (the designer: "do not decrease morale share i think. quests can also pay in goods yea"): past T1 the row is the key table's
  // (Morale = the producers' goods + the squad's WP + the staff's service): a quest pays its 1x part (the squad's WP and its pack) in
  // goods, so the squad's week feeds the company's consumption; the surplus over 1x is gold. Morale + Prestige = 100%.
  // D-1053 named the purchases' goods part as a surplus here (it had been a hidden slice: the home cover fell to 66% at Lv 7); D-1054 pays it
  // with the quest's materials instead, so past T1 Morale + Prestige = 100%
  for (const r of rows) if (r.tier > 1) {
    r.surplus = 0; r.carry = 0; r.sShare = 0; mo.drawn[r.L - 1] = r.goodsMerc; } // D-1054: the goods part is paid by the quest's materials, so the Morale share is the key table's
  for (const r of rows) if (r.L > 1 && r.moraleMerc < row(r.L - 1).moraleMerc - 1e-9) bad('R35', `Lv ${r.L}: a merc's Morale WP ${r2(r.moraleMerc)} falls under Lv ${r.L - 1}'s`, 'the staff rows');
  // the no-upkeep rooms past T1 give Morale with no draw (a purchase's lasting gain, like a relic): outside the thresholds, slack
  mo.roomsWp = LEVELS.map(L => sum(mo.options.map((o, i) => (i + 1 <= tierOf(L) ? o.rooms * mo.inc[i] : 0)))); // a no-good room's Morale from its tier (none in the content since D-1136)
  mo.cover = rows.map((r, i) => (r.L <= 2 ? 1 : Math.min(1, mo.homeGoods[i] / r.mGoods)));                 // T1 set to 1 by the opening (section 10)
  mo.unmetAt = LEVELS.map((L, i) => sum(mo.outNeeds[i].map(n => T.UNMET_ITEMS[n] ?? 0)) * X1); // the out needs' unmet penalty a merc at L, in WP
  // forLevel[L + 1] = 10 x what a merc at L gets on the walkthrough: staff service + its served items x the home cover, less the unmet
  // Clothing (T1: served items at X1; T2 on: the row's goods a merc), floored so a merc that gets the row reaches it
  mo.gets = rows.map((r, i) => r.staffMerc + (r.tier === 1 ? (C.twoT1 ? mo.t1Goods[i] : mo.served[i]) * X1 : r.goodsMerc) * mo.cover[i] - mo.unmetAt[i]);
  mo.gets.forEach((g, i) => { if (!(g > 0)) bad('R34', `Lv ${i + 1}: a merc on the walkthrough gets ${r2(g * 10)} Morale`, 'WALK_ORDER or UNMET_ITEMS'); });
  mo.forLevel = [0, 0, ...LEVELS.slice(1).map(L => Math.floor(T.POINTS_PER_WP * mo.gets[L - 2] + 1e-9))];
  mo.staffService = rows.map(r => r.staffMerc * T.POINTS_PER_WP);
  // an unmet basic need costs UNMET_ITEMS of a tier-1 item's Morale (D-0546)
  // to the hundredth (D-1053): rounded to the tenth, half of 4.1 became 2.1 and a Depressive merc with Food and Drink got 1.9 against Lv 2's 2
  // (E-0376 round 5's confirming run: seed 3's Librarian sat at Lv 1 to week 10); the thresholds are floored from the same unrounded sizes
  mo.unmet = Object.fromEntries(Object.entries(T.UNMET_ITEMS).map(([k, v]) => [k, r2(v * T.POINTS_PER_WP * X1)]));
  // an old Morale point (traits, a Blessed relic) = half a tier-1 item's Morale: D-0546's unmet Food, two old points, was a tier-1 item
  mo.oldPoint = r2((T.POINTS_PER_WP * X1) / 2);
  // The thrall peg (D-1060): one master to four thralls at equal levels, a thrall works as a merc (the same work formula and Effectiveness),
  // its master's WP is its special need, and its upkeep is a share z of a merc's at the same row: T = z (U + w), U = a merc's Morale draw
  // (its goods and its Morale staff's service, D-1064), w = its wage (a thrall draws none, roster wage(), so all of T is dread goods and service).
  // D-1103 point 1269 (the designer: "so now say that this number "3/4" should instead be DERIVED from this mathing, not fixed. if the facts
  // change (eg we change thrallmaster to support 3 instead of 4) this should be re-derived. 0.7 is fine i think, make thralls very slightly
  // better yea?"): z is DERIVED from company parity. A merc company is the row. A thrall company on the same row: the squad and the masters,
  // (m - squad) / (1 + k h), are mercs; every other place a thrall's (the Morale and Prestige places too; it leaves out the Guild Hall, R11);
  // its goods are (the thrall producers + the squad) x p; it draws the Prestige and Dormitory toggles' goods and the decay as the row does, the
  // masters' Torture Chamber toggle goods (base x tog a master, D-1069), a merc's U less its share of the staff's service, a thrall's z (U + w)
  // less its share; the mercs' wages are gold. The staff's service W splits by weight, a merc 1 and a thrall z (point 1269: "a merc counts as
  // (1), a thrall counts as (3/4)"), and all of W is given out, so the company's draw is mercs U + N z (U + w) - W whatever the split. Parity:
  // the thrall company leaves what the merc company leaves (no goods, m w gold), so
  //   z = [supply - mercs U + W - dM - pGoods - dGoods - masters' toggle goods - mercs w + m w] / [N (U + w)],
  // read at the rows thralls live on, the jump levels from T2 (principle 12: Lv 11 / 16 / 21), the lowest, rounded DOWN to the tenth so a
  // thrall company comes out very slightly ahead. Replaces D-1060's fixed 3/4, whose 4/3 consequence (D-1061) left out the masters' toggle
  // goods and how the service spreads.
  const th = (D.thralls = { options: options(C.dreads) });
  // the wage the engine pays a trait-less merc (roster wage(): round(wagePerW x base WP) gold, wagePerLevel 0), in WP (section 13 writes wagePerW)
  const mid2w = row(T.TIER_MID[1]), wagePerW = r2((T.WAGE_SHARE * mid2w.progress * T.WP_TO_GOLD) / (mid2w.m * mid2w.base));
  const wageWp = L => Math.round(wagePerW * BASE(L)) / T.WP_TO_GOLD;
  th.k = T.THRALLS_PER_MASTER; th.h = C.P.base.thrallHousing; th.mp = 1 + th.k * th.h;
  th.wage = rows.map(r => wageWp(r.L));
  th.U = rows.map(r => r.goodsMerc + r.staffMerc);
  th.tog = rows.map(r => smooth(T.TOGGLES, r.L));
  th.togGoods = rows.map((r, i) => r.base * th.tog[i]); // a master's Torture Chamber toggle goods (D-1069)
  // point 1348: the same free units in both companies (mercs that consume and make nothing), the squad working its share
  th.company = rows.map((r, i) => { const pureFree = r.free - r.sqFree, M = (r.m - r.squad - pureFree) / th.mp, N = th.k * M, mercs = r.squad + M + pureFree, U = th.U[i], w = th.wage[i], W = r.mStaffWp;
    const supply = (N - r.mStaff - r.pStaff + r.sqWork) * r.p, masterGoods = M * th.togGoods[i];
    const parity = (supply - mercs * U + W - r.dM - r.pGoods - r.dGoods - masterGoods - mercs * w + r.m * w) / (N * (U + w));
    return { L: r.L, masters: M, thralls: N, mercs, producers: N - r.mStaff - r.pStaff, supply, masterGoods, parity }; });
  th.parityAt = T.TIER_PEAK.slice(1).map(L => th.company[L - 1].parity);
  // D-1103 point 1337 (the designer: "ok restore is to 0.75"): rounded down to the hundredth, not the tenth (0.7 left a thrall company 1.2-1.5
  // mercs of WP ahead of a merc company on every setting; at the hundredth it is 0.75, Lv 16's parity 0.754 the lowest)
  th.z = Math.floor(Math.min(...th.parityAt) * 100 + 1e-9) / 100;
  if (!(th.z > 0)) bad('R37', `the derived thrall share is ${th.z} (parity ${th.parityAt.map(r3).join(' / ')})`, 'THRALLS_PER_MASTER or the staff rows');
  th.T = rows.map((r, i) => th.z * (th.U[i] + th.wage[i]));
  th.T.forEach((t, i) => { if (i && rows[i].tier === rows[i - 1].tier && t < th.T[i - 1] - 1e-9) bad('R37', `Lv ${i + 1}: a thrall's upkeep ${r2(t)} falls under Lv ${i}'s`, 'the staff rows'); });
  // a thrall's share of the staff's service in the thrall company (the weights; the least a thrall gets, so its dread goods are the most)
  th.service = rows.map((r, i) => th.z * mo.staffShare[i]); // point 1348: the walkthrough's Morale workers, z of a merc's share a thrall (the same fraction of its needs)
  th.goods = rows.map((r, i) => th.T[i] - th.service[i]);
  th.goods.forEach((g, i) => { if (!(g > 0)) bad('R37', `Lv ${i + 1}: a thrall's dread goods (its upkeep less the staff's service) are ${r2(g)} WP`, 'MORALE_STAFF'); });
  th.gets = th.T;
  th.goodsAtPeak = T.TIER_PEAK.map(L => th.goods[L - 1]);
  // Control and Defiance (D-1063). A thrall's Defiance = the key table's Merc WP at its earned level, P(L) (the designer: "thrall's POWER ...
  // is basically the table's merc * effectiveness at that level"). Control = THRALLS_PER_MASTER x the masters' WP at the Torture Chamber's
  // Effectiveness. On the row the Chamber has the row's sources (tier steps, a toggle a tier, relics, gold levels), and its toggles count as
  // every toggled building's output does on paper (the Prestige staff's, keyRow): the master's row WP P(L) plus its toggles' goods, base x
  // the row's toggle net, turned into Control. So a master at the row handles k (1 + E + tog) / (1 + E) thralls of its level with them
  // on, paying base x tog in goods (the toggle's ordinary net gain), and k (1 + E - tog) / (1 + E) with them off.
  th.defiance = rows.map(r => r2(r.p));
  // D-1069: Control counts the Chamber's toggles at their net, as a producer's work counts its own (the work less the goods its toggles
  // draw), so with the Chamber at the row's sources a master makes Control-WP = P(L), the row's Merc WP, and handles k thralls of its level
  // at every row, its toggle goods (base x tog) drawn from the company's goods (the parity above counts them). With its toggles off, it runs
  // at E - tog and handles fewer (shown).
  th.masterControl = rows.map(r => th.k * r.p);
  th.perMaster = rows.map(() => th.k);
  th.perMasterOff = rows.map((r, i) => (th.k * r.base * (1 + r.eff - th.tog[i])) / r.p);
  // R37: the derived share sits at or under every parity read, and within a tenth of the lowest (rounded down, point 1269)
  th.parityAt.forEach((x, k) => { if (th.z > x + 1e-9) bad('R37', `Lv ${T.TIER_PEAK[k + 1]}: the thrall share ${th.z} over its parity ${r3(x)}: a thrall company falls behind`, 'derive.mjs thralls'); });
  if (Math.min(...th.parityAt) - th.z >= 0.01 - 1e-9) bad('R37', `the thrall share ${th.z} is a hundredth or more under the lowest parity ${r3(Math.min(...th.parityAt))}`, 'derive.mjs thralls');
  // D-1103 point 1337: the leeway each game difficulty leaves, in mercs' worth of the row's WP (the designer: "on normal you have 3-5 manpower
  // leeawy at level 21"). The paper is balanced at 100% of the need and dread goods; a difficulty draws P.difficulty.needs of them (points
  // unchanged), so a company keeps (1 - needs) of its goods. A merc company: its mercs' Morale goods (T1: the walkthrough's draw, plus the
  // stock the T1 row carries, R24). A thrall company (from T2, R38's rows): its parity gap at 100% (it leaves (parity - z) N (U + w) over the
  // merc company, R37) plus (1 - needs) of its mercs' Morale goods and its thralls' dread goods. The manpower bonus is not counted.
  th.leeway = Object.entries(C.P.difficulty.needs).map(([name, n]) => ({ name, needs: n, rows: rows.map((r, i) => {
    const c = th.company[i], U = th.U[i], w = th.wage[i];
    const merc = ((1 - n) * r.m * r.goodsMerc + (r.tier === 1 ? r.surplus : 0)) / r.p;
    const thrall = r.tier < 2 ? null : ((c.parity - th.z) * c.thralls * (U + w) + (1 - n) * (c.mercs * r.goodsMerc + c.thralls * th.goods[i])) / r.p;
    return { L: r.L, merc, thrall }; }) }));
  // the dread items: THE MERCS' FORMULA (D-1069, the designer: "shouldnt the formula is exactly the asme with mercs???", "the [+] is
  // UNIVERSAL isnt it for ALL buildings"; D-1065's "fill" sizing came out flat, 0.294 WP at every level, so [+] gave nothing). As mo.inc
  // (D-1048, D-1053): Y1 = a thrall's dread goods at the T1 middle row / the T1 dread items drawn there (all of them: no out need), and
  // Y_t = Y1 x P(mid_t) / P(mid_1); an item draws Y at the level it is raised to ([+]), its own tier's by default
  th.drawnAtMid = th.options[0].goods;
  // point 1348 (the designer: "Thrall dread items at t3 lowe than t2 makes zero sense????? Isnt theyre pegged to mercs??"): the mercs'
  // completeness exactly, T1 included: Y1 = a thrall's dread goods at the T1 peak / the mercs' T1 share there (5 of 7) of its T1 options,
  // then Y_t as X_t. (Y1 from the Lv 3 row over all six T1 options had made T1 dread items small, 0.202 against a merc's 0.379, so T2's
  // took 73% of a thrall's goods at Lv 11, a merc's T2 53%, and T2's 90% then left T3 less: Y 0.202 / 0.363 / 0.292)
  th.t1Share = mo.served[T.TIER_PEAK[0] - 1] / mo.options[0].own;
  // point 1348 (all items one size): a dread item is a thrall's dread goods at Lv 21 over every dread option, so a thrall holds them all at
  // Lv 21 as a merc holds its 67 (pegged: a thrall's goods are about 0.8 of a merc's, over 42 options against 67)
  th.inc = [1, 2, 3, 4].map(() => th.goods[T.MAX_LEVEL - 1] / th.options[3].goods); // a thrall's Lv 21 dread goods (its upkeep less the workers' z share, th.service) over every dread option
  th.max = fullSet(th.options, th.inc); // R123: the dread buildings' servings move a tier later too
  // a thrall's draw against the merc's per-option draw at the peak (a merc's Morale goods there / its options): D-1064 said "about 0.67 / 1.06 / 1.23 / 1.33"
  th.vsMerc = T.TIER_PEAK.map((L, i) => th.inc[i] / (row(L).goodsMerc / (mo.options[i].goods + mo.options[i].rooms)));
  // the room every dread option of the row's tier holds (all on at that tier's size): T at every row of the tier must fit
  th.room = th.max; // point 1348: every dread option to the tier at its own size
  // the room check on the rows thralls live on: the thrall buildings' build tier (T1 since D-1170), but from T2 (below)
  // D-1103 point 1276 (the designer, on section 6 point 40: "eh its fine, T1 usually thrall is very few / non existant"): the room check reads
  // from T2, the first tier a company holds thralls in number
  th.fromTier = Math.max(2, Math.min(4, ...C.buildings.filter(b => b.need && C.dreads[b.need]).map(b => b.buildTier ?? 1)));
  rows.forEach((r, i) => { if (r.tier >= th.fromTier && th.goods[i] > th.room[r.tier - 1] + 1e-9) bad('R38', `Lv ${r.L}: a thrall's dread goods ${r2(th.goods[i])} over its dread items' ${r2(th.room[r.tier - 1])}`, 'the dread sizes'); });
  th.inc.forEach((x, i) => { if (!(x > 0)) bad('R38', `T${i + 1}: a dread item draws ${r3(x)} WP`, 'the dread counts'); });
  // Terror to reach (D-1062, D-1063): Morale's method on what a thrall gets, now its dread goods alone: the greatest convex minorant of
  // 10 x T on the row below, with Morale's three checks below
  th.getsAt = [0, 0, ...LEVELS.slice(1).map(L => T.POINTS_PER_WP * th.gets[L - 2])];
  th.forLevel = convexMinorant(th.getsAt);
  th.cellRelicPerPoint = r2((T.ROOM_RELIC_SHARE * th.forLevel[16]) / T.RELIC_ANCHORS[16].star / D.relicValue(16).bonus); // a cell relic: Morale's room-relic rule on Terror's table
  // a Blessed cell relic's Terror (the designer: "cell relic should be the same effect as merc relic, just replacing morale with terror"):
  // the room relic's rule, an old point = half a tier-1 item, on the tier-1 dread item
  th.oldPoint = r2((T.POINTS_PER_WP * th.inc[0]) / 2);
  // "a worker that alone makes more than its kind's budget is a balancing failure": one staff's service a merc against its need's goods
  for (const r of rows) if (r.mStaff) {
    const one = (r.base * (1 + r.mEff)) / r.m, kind = mo.max[r.tier - 1] / Object.keys(C.needs).length; // the tier's options over the needs (7, D-1136)
    if (one > kind) bad('R12', `Lv ${r.L}: one Morale staff gives ${r2(one)} WP a merc, over its need's goods budget ${r2(kind)}`, 'MORALE_STAFF or MANPOWER');
  }

  // ---------------------------------------------------------- 3. goods: values, unit sizes, recipes
  const G = Object.fromEntries(C.goods.map(g => [g.name, g]));
  // D-1136 (FT-048; D-1103 points 566, 594): a cost is paid in its building's line's materials at its tier (Yard, Works, Halls: data
  // materialLines, the page's DEFAULT.materialLines), every material it lists required, each an even share of its WP; a building's line is
  // data costLine (a cost with no building of its own, the Relic slots research, takes the Halls line). The engine reads the lines from the
  // ledger, so the paper no longer writes them (base.costMaterials is gone); it reads them for the opening and the stall
  const LINES = C.materialLines, HALLS = Object.keys(LINES).find(k => !LINES[k].buildings), lineOf = b => C.costLine?.[b] ?? HALLS;
  // D-1165: by half-tier (the line's `halves`, T1 to T4.5): TX the tier before's goods, TX.5 its own tier's (the T2 step a T1.5 cost)
  const matsAt = (b, h) => LINES[lineOf(b)].halves[Math.min(HALVES - 1, Math.max(0, h))];
  D.lines = LINES;
  const durable = new Set(C.P.base.durableGoods), material = new Set(Object.keys(C.buildMaterials));
  const v0 = {}, walking = new Set();
  // R80 (D-1103 points 972, 973, 977; E-0447): the WP split of a recipe. In standard units (a gathered input 1 WP), a recipe turns a set of
  // its inputs (one standard unit each) into RECIPE_YIELD standard units at 1 WP of work a unit, so a made standard unit is (its dearest
  // recipe's inputs / RECIPE_YIELD + 1 work) x (1 + PRODUCTION_BONUS) (0 since point 972: a good's value is exactly the WP that makes it).
  // The standard unit only carries the split; the unit a player sees is the consumption unit below (R79)
  const std = g => {
    if (v0[g] != null) return v0[g];
    if (walking.has(g)) return 1;
    walking.add(g);
    const recs = (G[g]?.sources ?? []).flatMap(s => s.recipes).filter(r => r.length);
    const v = recs.length ? (Math.max(...recs.map(r => sum(r.map(std)))) / T.RECIPE_YIELD + 1) * (1 + T.PRODUCTION_BONUS) : T.RAW_VALUE[g] ?? 1;
    walking.delete(g);
    return (v0[g] = v);
  };
  const itemTier = {}; // a good's lowest merc need item, else its lowest dread item (its draw a merc-week, shown and checked, R79)
  for (const [tab, isDread] of [[C.needs, false], [C.dreads, true]]) for (const i of Object.values(tab).flat()) for (const g of i.goods) {
    const cur = itemTier[g];
    if (!cur || (cur.dread && !isDread) || (cur.dread === isDread && i.tier < cur.tier)) itemTier[g] = { tier: i.tier, dread: isDread };
  }
  // The goods the producers and the squad make at a row, (producers + squad) x merc WP as R1 counts them (the row's Morale goods and its
  // Prestige toggles' goods; T1 the walkthrough's draw), spread by the walkthrough's composition (R36, R123): a merc keeps what it drew at
  // the tier before's peak at its own sizes and adds the tier's own items, so at tier t the WP on tier-s items is M(peak s) - M(peak s - 1)
  // (M a merc's Morale goods; the T1 share is the basic needs' goods), each tier's share even over that tier's own need options; the
  // Prestige toggles' goods even over the Prestige buildings' toggles open at the tier. Each good is traced up its first source's first
  // recipe with inputs (an input 1 / RECIPE_YIELD standard unit a standard unit made, R80): `at` each building's work (WP), `flow[i][p]` the
  // standard units of input i that making p draws. In standard units, so it does not read the unit sizes (R10's places, R79's main use)
  const needItemsAll = Object.values(C.needs).flat().filter(i => i.goods.length);
  const basics = C.basicNeeds.map(n => C.needs[n].find(i => i.tier === 1).goods[0]);
  const moraleToggles = t => C.buildings.filter(b => Object.values(C.needBuilding ?? {}).includes(b.name)).flatMap(b => b.nodes.filter(n => n.kind === 'toggle' && !n.item && n.consumes?.[0] && n.tier <= t).map(n => n.consumes[0]));
  // the Prestige buildings the row's company staffs: a merc company leaves out a building whose Jobs are thralls only (the Colosseum, R11)
  const prestigeToggles = t => C.buildings.filter(b => b.prestige && b.jobs.some(j => j.who !== 'thrall')).flatMap(b => b.nodes.filter(n => n.kind === 'toggle' && !n.item && n.consumes?.[0] && n.tier <= t).map(n => n.consumes[0]));
  // a good's WP split between its maker's work and each input: on the ¼ target in standard units (written false), or on the recipes as
  // written (R80, R79's one-unit cap in), each traced up its first source's first recipe
  const splitOf = (g, written) => { const src = (G[g]?.sources ?? [])[0]; if (!src) return null; const rec = src.recipes.find(x => x.length) ?? [];
    if (!rec.length) return { b: src.building, own: 1, ins: [] };
    if (!written) { const v = std(g) / (1 + T.PRODUCTION_BONUS); return { b: src.building, own: (v - sum(rec.map(std)) / T.RECIPE_YIELD) / std(g), ins: rec.map(i => [i, std(i) / T.RECIPE_YIELD / std(g)]) }; }
    const me = goods[g], w = me.sources.find(x => x.building === src.building && x.recipe.join('+') === rec.join('+'));
    return { b: src.building, own: w.work / me.value, ins: rec.map(i => [i, (w.inputs[i] * goods[i].value) / me.value]) }; };
  const spreadWp = (at, flow, g, wp, written, depth = 0) => { const sp = splitOf(g, written); if (!sp || depth > 8) return;
    at[sp.b] = (at[sp.b] ?? 0) + wp * sp.own;
    for (const [i, sh] of sp.ins) { if (flow) (flow[i] ??= {})[g] = (flow[i][g] ?? 0) + wp * sh; spreadWp(at, flow, i, wp * sh, written, depth + 1); } };
  const chainAt = (L, written = false) => { const at = {}, flow = {}, r = row(L), t = r.tier, M = x => mo.drawn[x - 1];
    const spread = (g, wp) => spreadWp(at, flow, g, wp, written);
    // D-1103 point 1348: the composition is the completeness's (D.needsOn): tier s's items on at their own size, even over its own options
    // (T1: the basic needs while the walkthrough serves only them, all seven of its goods from T2)
    const on = t === 1 ? [1, 0, 0, 0] : mo.fill(r.goodsMerc - mo.staffShare[L - 1], t), shares = [1, 2, 3, 4].filter(s => s <= t).map(s => ({ s, wp: on[s - 1] * mo.inc[s - 1] }));
    const tot = sum(shares.map(x => x.wp));
    for (const { s, wp } of shares) { const gs = s === 1 && t === 1 ? basics : needItemsAll.filter(i => i.tier === s && i.goods.length).map(i => i.goods[0]);
      for (const g of gs) spread(g, ((r.mGoods - mo.staffN[L - 1] * r.p) * wp) / tot / gs.length); } // point 1348: the Morale workers make no goods
    const pt = prestigeToggles(t); for (const g of pt) spread(g, r.pGoods / pt.length);
    const mt = moraleToggles(t); for (const g of mt) spread(g, r.dGoods / mt.length); // the Dormitory's toggles (point 982)
    return { at, flow }; };
  D.chainAt = chainAt;
  D.spreadWp = spreadWp;
  // R79 (D-1103 points 974, 977, 980): a good's unit. The WP split of every recipe is R80's (a quarter set of inputs per WP of work, or a
  // smaller input share, never a larger one: the designer, point 980, "instead we want the work to be shifted to the new building, e.g.,
  // furniture, it should be "efficient" in that a small piece of wood produces a lot of runiture, but its hidden simply by making 1 piece of
  // furniture worth more?"); the unit only sets how that reads, so it cancels out of every WP and worker count (E-0447 round 2).
  // - A need good (one a need or dread item draws) is pinned at its own tier's consumption unit (mo.unit: one merc-week of its tier's item, the one size, R31); a gathered one is
  //   a T1 unit, X1 (point 977): "at Tier 1, wood consumption per merc is 1 wood per merc per week. Then at Tier 2, we want 1 furniture per
  //   merc per week" (point 974).
  // - Every other good's unit is free inside the window its recipes allow (point 980): (i) every recipe takes at most one unit of each input
  //   a unit made, and (ii) a product's unit is worth at least each input's. It takes its own tier's consumption unit (a gathered good X1)
  //   when that fits, else the window's middle (Claude's, point 980); the free goods are settled together, sweep by sweep, from the pinned
  //   ones; an empty window is reported (R79)
  // Replaces the linen rule's halving and its toggle twin (D-1051)
  const isNeed = g => !!itemTier[g];
  const isMade = g => G[g].sources.some(s => s.recipes.some(r => r.length));
  const unitTier = g => (isMade(g) ? G[g].tier : 1);
  const recipesOf = g => (G[g]?.sources ?? []).flatMap(x => x.recipes.filter(r => r.length));
  const productsOf = {}; for (const g of C.goods) for (const r of recipesOf(g.name)) for (const i of r) (productsOf[i] ??= new Set()).add(g.name);
  const sz = {}, free = C.goods.map(g => g.name).filter(g => !isNeed(g));
  for (const g of C.goods) sz[g.name] = mo.unit[unitTier(g.name) - 1] / std(g.name); // pinned ones final; free ones start at their tier's unit
  // the window, in standard units: (ii) is hard (worth at least its own inputs, at most each product); (i) narrows it where it can (its
  // products take at most one unit of it, it takes at most one of each input); where (i) cannot hold inside (ii), a recipe takes one unit
  // of the input and its maker works the rest (R80: a smaller input share, never a larger one)
  const windowOf = g => { const v0 = std(g), ps = [...(productsOf[g] ?? [])], js = [...new Set(recipesOf(g).flat())];
    const lo2 = Math.max(0, ...js.map(j => (sz[j] * std(j)) / v0)), hi2 = Math.min(Infinity, ...ps.map(p => (sz[p] * std(p)) / v0));
    const lo = Math.max(lo2, ...ps.map(p => sz[p] / T.RECIPE_YIELD)), hi = Math.min(hi2, ...js.map(j => T.RECIPE_YIELD * sz[j]));
    return lo <= hi + 1e-12 ? { lo, hi, lo2, hi2, soft: true } : { lo: lo2, hi: hi2, lo2, hi2, soft: false }; };
  const pick = (g, w) => { const want = mo.unit[unitTier(g) - 1] / std(g);
    if (want >= w.lo - 1e-12 && want <= w.hi + 1e-12) return want;
    return Number.isFinite(w.hi) ? (w.lo + w.hi) / 2 : Math.max(w.lo, want); };
  for (let sweep = 0; sweep < 200; sweep++) { let moved = 0;
    for (const g of free) { const x = pick(g, windowOf(g)); if (Math.abs(x - sz[g]) > 1e-12 * Math.max(1, sz[g])) { moved++; sz[g] = x; } }
    if (!moved) break; }
  const unitOf = {};
  for (const g of C.goods) { const n = g.name;
    if (isNeed(n)) unitOf[n] = { kind: 'need', tier: unitTier(n) };
    else { const w = windowOf(n), want = mo.unit[unitTier(n) - 1] / std(n);
      unitOf[n] = { kind: Math.abs(sz[n] - want) <= 1e-9 * Math.max(1, want) ? 'tier' : 'window', tier: unitTier(n), lo: w.lo * std(n), hi: w.hi * std(n), soft: w.soft };
      if (w.lo2 > w.hi2 + 1e-9) bad('R79', `${n}: no unit is worth at least its inputs and at most its products (${r3(w.lo2 * std(n))} WP over ${r3(w.hi2 * std(n))})`, 'the unit rule'); } }
  D.unitOf = unitOf;
  const goods = (D.goods = {});
  for (const g of C.goods) {
    const it = itemTier[g.name], V0 = std(g.name), budget = it ? (it.dread ? th.inc : mo.inc)[it.tier - 1] : null;
    const exempt = durable.has(g.name) ? 'durable' : material.has(g.name) ? 'build material' : null;
    const size = sz[g.name], value = size * V0;
    goods[g.name] = { name: g.name, tier: g.tier, unitTier: unitTier(g.name), unit: unitOf[g.name], raw: !isMade(g.name), v0: V0, size, value, item: it ?? null, exempt, draw: it ? budget / value : null, sources: [] };
  }
  const r4 = x => Math.round(x * 1e4) / 1e4;
  for (const g of C.goods) for (const s of g.sources) {
    const me = goods[g.name], recs = s.recipes.length ? s.recipes : [[]];
    for (const r of recs) {
      // R80: a unit made takes 1 / RECIPE_YIELD of a standard unit of each input a standard unit (the ¼ target), in the inputs' own units, and
      // never more than one unit (R79 (i), point 980): where two pinned units ask more, the input's share is smaller and the maker works more
      // INPUT_SHARE_OF / INPUT_SHARE_AT (D-1103 point 1352): an input's share scaled, at least INPUT_MIN of a unit a unit made (the designer: "i think 10%
      // is minimum (i.e 0.1 -> 1, cannot go lower)") and at most one unit (R79)
      const inputs = Object.fromEntries(r.map(x => { const q = Math.min(1, me.size / T.RECIPE_YIELD / goods[x].size), f = (T.INPUT_SHARE_OF?.[G[x]?.sources?.[0]?.building] ?? 1) * (T.INPUT_SHARE_AT?.[s.building] ?? 1); // the input's maker's goods (INPUT_SHARE_OF) and this maker's recipes (INPUT_SHARE_AT)
        return [x, r4(f === 1 ? q : Math.min(1, Math.max(Math.min(q, T.INPUT_MIN ?? 0.1), q * f)))]; }));
      // every recipe of a good makes the same value: the work is the rest, a cheaper recipe more (R80)
      const work = r.length ? me.value / (1 + T.PRODUCTION_BONUS) - sum(r.map(x => inputs[x] * goods[x].value)) : me.value;
      me.sources.push({ building: s.building, recipe: r, inputs, work: r4(work), capped: r.filter(x => me.size / T.RECIPE_YIELD / goods[x].size > 1 + 1e-9) });
    }
  }
  // R80's check on the written recipes (rounded as data/balance.json holds them): every recipe of a good makes its value a unit, its inputs
  // at their values plus its work, within the rounding (every recipe equally effective; no bonus), and its work is positive
  for (const g of Object.values(goods)) for (const s of g.sources.filter(x => x.recipe.length)) {
    const made = sum(s.recipe.map(x => s.inputs[x] * goods[x].value)) + s.work;
    if (Math.abs(made - g.value) > 2e-3 * Math.max(1, g.value) || !(s.work > 0)) bad('R80', `${g.name} from ${s.recipe.join(' + ')}: inputs and work make ${r3(made)} WP a unit, not its ${r3(g.value)}`, 'RECIPE_YIELD or PRODUCTION_BONUS'); }
  // R79's checks: a need good's unit is its tier's item size and a merc-week of its item draws over DRAW_MIN units; every recipe takes at
  // most one unit of each input a unit made (i) and its product's unit is worth at least each input's (ii)
  for (const g of Object.values(goods)) {
    if (g.unit.kind === 'need' && Math.abs(g.value - mo.unit[g.unitTier - 1]) > 1e-9) bad('R79', `${g.name}: a unit is ${r3(g.value)} WP, not its tier-${g.unitTier} consumption unit ${r3(mo.unit[g.unitTier - 1])}`, 'the unit rule');
    for (const s of g.sources) for (const x of s.recipe) {
      if (s.inputs[x] > 1 + 1e-4) bad('R79', `${g.name} takes ${s.inputs[x]} ${x} a unit (over one)`, 'the unit rule');
      if (goods[x].value > g.value + 1e-9) bad('R79', `${g.name} (${r3(g.value)} WP a unit) from ${x} worth ${r3(goods[x].value)} a unit`, 'the unit rule'); }
    if (g.item && !(g.draw > T.DRAW_MIN)) bad('R79', `${g.name}: a merc-week of its tier-${g.item.tier} item draws ${r3(g.draw)} units`, 'DRAW_MIN or the unit rule');
  }


  const val = g => goods[g]?.value ?? 1;

  // ---------------------------------------------------------- 4. battle items: a tier's budget in merc WP, pinned at the tier's middle level
  D.items = { tierWp: T.ITEM_WP.map((x, i) => r2(x * P(T.TIER_MID[i]))), list: (C.battleItems ?? []).map(d => ({ id: d.id, name: d.name, tier: d.tier, goods: d.goods })) };
  for (const d of D.items.list) { d.wp = D.items.tierWp[d.tier - 1]; d.units = Object.fromEntries(d.goods.map(g => [g, r2(d.wp / d.goods.length / val(g))])); }

  // ---------------------------------------------------------- 5. the purchases the tree holds, by half-tier (D-1165) and tier
  const starts = new Set(T.START_BUILDINGS), buys = [];
  // a node is bought no earlier than its building stands: counted at its own half or the building's build (its opening tier's TX), the
  // later (E-0378: 22 nodes of T2 / T3 buildings, their Fittings, a T2 tier step, a toggle, were counted as purchases of a tier before their
  // building can be built). D-1165: each purchase's half is the engine's (base/tree.ts nodeHalf, the dump's `half`); a worker place, which
  // keeps its own price ladder (D-1066), counts in its tier's TX half (Claude's: its price row, the tier's middle level, ends TX)
  const bTier = Object.fromEntries(C.buildings.map(b => [b.name, b.buildTier ?? 1]));
  const add = (building, what, half, kind, holds) => { const h = Math.min(HALVES - 1, Math.max(half, tierHalf(bTier[building] ?? 1))); buys.push({ building, what, half: h, tier: halfTier(h), kind, holds }); };
  // the rooms (and cells) at build = Lv 2's manpower, then the designer's price bands (D-1161: "1-10, 11-20, 21-30, 31-40, 41+ instead",
  // "thrall rooms should be the same"); the rooms the company BUYS are the manpower row's, counted in the tier it reaches each count
  // (rooms at the tier peaks), so a T2 week buying room 9 or 10 pays the T1 price the band gives (the paper counts it at T2's, a little dear)
  // the rooms are hold slots of base.housing.beds (D-1200; the audit, 2026-12-09: the paper still counted a one-bed room a manpower unit, so
  // T1-T4 had 6 / 11 / 10 / 8 rooms, not R121's 2 / 4 / 3 / 3 slots, and the weeks ran 3-4% long): the Dormitory's slots bought are R121's
  // (D.roomLevels, the first row whose manpower passes each slot's beds), each in its level's tier
  for (const b of C.buildings) {
    // the research holds the Prestige, the Build takes the price; a building researched at the start (the engine's START_RESEARCH: the
    // Library) holds none, its Build still bought (the audit, 2026-12-09)
    if (!starts.has(b.name)) add(b.name, 'research + build', b.buildHalf ?? tierHalf(b.buildTier), 'build', !(C.startResearch ?? []).includes(b.name) && !b.prestige); // D-1103 point 1289: a Prestige building's research holds none
    for (const n of b.nodes) {
      // a need's (dread's) items and servings are one-time purchases like any other (the designer, 2026-11-19: "the goods should be one
      // time purchases right?"); counted in their own column. They hold Prestige as the engine's nodeCost has it (items yes,
      // servings and the Arsenal's items no: D-0934, D-0978)
      // D-1103 points 974, 981: the Second and Fine servings (levels 2, 3) count at their tier, T3 and T4 (the engine's node tiers); level 4
      // opens with T5 (FT-072), outside the table like special:T5 below
      if (n.id === 'special:portions4') continue;
      if (n.item || /^special:portions\d$/.test(n.id)) { add(b.name, n.label, n.half, 'need', !!n.item && b.holdsPrestige); continue; }
      // D-1128: the T5 upgrade (D-1122, D-1103 point 368: "for POSTGAME buildings", "LOCKED behind blueprints") is no purchase of the
      // table: its blueprint comes only from a faction's 1000 step (the T4 cap, one building a faction; the rest have no source), so it sits
      // outside the table like the ladder's prizes (R41), and its +10% outside the split (R17). Counted, it made T4's 42 copies 42 T4
      // purchases (T4 143 -> 184, its weeks a level 94.9 -> 272)
      if (n.id === 'special:T5') continue;
      // the engine's nodeCost: the Arsenal's items hold none (D-0978), nor the cosmetic Kin notices (D-1068), nor any purchase in a building a
      // company spends on its own people, every Morale and Captives building, the Inn, the Training Ground and the Training Pit (D-1103 point
      // 1267, base/tree.ts holdsNoPrestige, the dump's holdsPrestige); their research still holds (the 'research + build' line above)
      const holds = b.holdsPrestige && b.name !== C.P.items.building && !/^special:(Kin|Sharp|Exact) notice$/.test(n.id);
      if (n.kind === 'room') { if (b.name === 'Dormitory') for (const L of D.roomLevels) add(b.name, n.label, tierHalf(Math.max(tierOf(L), b.buildTier)), 'room', false); else for (let t = 1; t <= 4; t++) add(b.name, n.label, tierHalf(Math.max(t, b.buildTier)), 'room', false); continue; } // every room the manpower row asks; a cell a tier (the thrall company is optional); a room is TX (D-1165)
      if (n.max == null) continue; // an unlimited Job's places: counted from the producers row below (D-1066)
      const copies = n.id === 'special:decay' ? T.UNLIMITED_COUNT : n.max;
      // D-1079: a tier step is bought in the tier before its own (the T2 step by Lv 6), as the engine's nodeCost prices it; D-1165: a T(k-1).5
      // purchase, the half the engine gives it; a capped slot's copy in its copy tier's TX
      for (let k = 0; k < copies; k++) add(b.name, n.label, n.kind === 'slot' ? tierHalf(Math.max(n.copyTiers ? n.copyTiers[Math.min(k, n.copyTiers.length - 1)] : n.tier, b.buildTier)) : n.half, n.kind, holds);
    }
  }
  // the worker places bought (D-1069; the designer's guide, balance.md section 3: "Producers are what the goods need, never what is left
  // over", and "morale i think unlocks worker slots too right, most buildings? and i dont think you have enough manpower to fillt hem all"):
  // at each tier's peak the goods the producers and the squad make, (producers + squad) x merc WP as R1 counts them (the row's Morale goods
  // and its Prestige toggles' goods), are spread by the walkthrough's composition (R36, R123): a merc keeps what it drew at the tier
  // before's peak at its own sizes and adds the tier's own items, so at tier t's peak the WP on tier-s items is M(peak s) - M(peak s - 1)
  // (M a merc's Morale goods; the T1 share is the basic needs' goods), each tier's share even over that tier's own need options; the
  // Prestige toggles' goods even over the Prestige buildings' toggles open at the tier. Each good's work is traced up its first source's
  // recipe to the buildings that make it (its building's work, an input's 1 / RECIPE_YIELD standard unit upstream); a building's
  // producers = its work / the row's merc WP, whole people to the nearest; the places bought = each building's producers past the one its
  // Build includes
  { const workAt = L => chainAt(L, true).at; // the recipes as written (R80)
    D.placesGoods = T.TIER_PEAK.map(L => row(L).mGoods + row(L).pGoods + row(L).dGoods); // R10: the goods the places read: (producers + squad) x merc WP past T1 (R1), the walkthrough's draw at T1
    // the production buildings' own toggles (E-0447 audit 2): a worker at a production building works base x (1 + E + tog) a week (its toggles
    // show twice their net, R18) and draws base x tog of its open toggles' goods (R17's typical building, an even share each), which other
    // buildings make; so a building's places = (its share of the row's goods + the toggle goods traced up to it) / (base x (1 + E + tog)),
    // solved as a fixed point. The squad's share runs toggles like a producer's (R1: its week is hands at the buildings), so the places sum
    // to producers + squad
    const prodToggles = (b, t) => (C.buildings.find(x => x.name === b)?.nodes ?? []).filter(n => n.kind === 'toggle' && !n.item && n.consumes?.[0] && n.tier <= t).map(n => n.consumes[0]);
    const placesOf = (L, given) => { const r = row(L), t = r.tier, at0 = given ?? workAt(L), gross = r.base * (1 + r.eff + r.tog); let w = Object.fromEntries(Object.entries(at0).map(([b, x]) => [b, x / r.p]));
      if (r.tog > 0) for (let k = 0; k < 400; k++) { const at = { ...at0 };
        for (const [b, n] of Object.entries(w)) { const gs = prodToggles(b, t); for (const g of gs) spreadWp(at, null, g, (n * r.base * r.tog) / gs.length, true); }
        const nw = Object.fromEntries(Object.entries(at).map(([b, x]) => [b, x / gross])), d = Math.max(0, ...Object.keys(nw).map(b => Math.abs(nw[b] - (w[b] ?? 0)))); w = nw; if (d < 1e-10) break; }
      return w; };
    D.placesAt = T.TIER_PEAK.map(L => Object.fromEntries(Object.entries(placesOf(L)).map(([b, x]) => [b, Math.round(x * 100) / 100])));
    // D-1103 point 1351 (the designer: "i want to see what the net effect of the workers are at T21 per production building on both thrall
    // company and merc company. T21 means every goods is fulfilled"): the Lv 21 row's workers a production building, for the merc company
    // (placesOf, the row) and for a thrall company on the same row (th.company: the squad, the masters and the free units are mercs, every
    // other place a thrall). The thrall company's goods: each merc every need item at its size, each thrall every dread item at the dread
    // size, the Prestige toggles' goods (its nine Prestige buildings: the Guild Hall is mercs only), the Dormitory's, and the masters'
    // Torture Chamber toggles (base x tog a master, D-1069); traced up the written recipes like the merc company's, the production
    // buildings' own toggles in, at the row's merc WP (a thrall works as a merc, D-1060)
    { const L = T.MAX_LEVEL, r = row(L), t = r.tier, c = th.company[L - 1], written = true, at0 = {};
      const items = tab => Object.values(tab).flat().filter(i => i.goods.length).map(i => i.goods[0]);
      const spreadAll = (gs, wp) => { for (const g of gs) spreadWp(at0, null, g, wp / gs.length, written); };
      const mercItems = items(C.needs), dreadItems = items(C.dreads);
      spreadAll(mercItems, c.mercs * mercItems.length * mo.inc[3]);
      spreadAll(dreadItems, c.thralls * dreadItems.length * th.inc[3]);
      const presT = C.buildings.filter(b => b.prestige && b.jobs.some(j => j.who !== 'merc')).flatMap(b => b.nodes.filter(n => n.kind === 'toggle' && !n.item && n.consumes?.[0] && n.tier <= t).map(n => n.consumes[0]));
      spreadAll(presT, r.pGoods); spreadAll(moraleToggles(t), r.dGoods);
      const tc = C.buildings.find(b => b.name === 'Torture Chamber'); spreadAll((tc?.nodes ?? []).filter(n => n.kind === 'toggle' && n.consumes?.[0] && n.tier <= t).map(n => n.consumes[0]), c.masters * th.togGoods[L - 1]);
      const thrallAt = placesOf(L, at0), mercAt = placesOf(L), rnd = o => Object.fromEntries(Object.entries(o).map(([b, x]) => [b, Math.round(x * 100) / 100]));
      D.workers21 = { L, merc: { at: rnd(mercAt), total: sum(Object.values(mercAt)), have: r.producers + r.sqWork - mo.staffN[L - 1], people: r.m, mercs: r.m, thralls: 0, masters: 0 },
        thrall: { at: rnd(thrallAt), total: sum(Object.values(thrallAt)), have: c.producers + r.sqWork - mo.staffN[L - 1], people: r.m, mercs: c.mercs, thralls: c.thralls, masters: c.masters } }; }
    let had = 0;
    D.placesBought = D.placesAt.map((at, i) => { const want = Math.max(had, sum(Object.values(at).map(x => Math.max(0, Math.round(x) - 1)))), n = want - had; had = want;
      for (let k = 0; k < n; k++) add('Production', 'Worker place', tierHalf(i + 1), 'slot', false); return want; }); }
  add('Research', 'Auto tiles', tierHalf(2, true), 'special', false); // D-1165: everything else is TX.5; D-1179: no Relic slots research
  D.buys = buys;
  // D-1136: the materials a half's purchases pay, each a share of the goods part: a purchase its building's line at its half, a worker place
  // its tier's makers' lines by their producers (D.placesAt), a research node with no building the Halls line; and the stall's markup on them,
  // each material at its own good's tier (base/tree.ts stallGold), the next pass's MKMAT
  D.matMix = Array.from({ length: HALVES }, (_, h) => { const mix = {}, put = (b, w) => { const ms = matsAt(b, h); for (const g of ms) mix[g] = (mix[g] ?? 0) + w / ms.length; };
    const bs = buys.filter(x => x.half === h), t = halfTier(h);
    for (const x of bs) { if (x.building === 'Production') { const at = D.placesAt[t - 1], tot = sum(Object.values(at)) || 1; for (const [b, w] of Object.entries(at)) put(b, w / tot); } else put(x.building, 1); }
    for (const g of Object.keys(mix)) mix[g] /= Math.max(1, bs.length);
    return mix; });
  // D-1144 (the audit), D-1165: the T1 tier steps, the T1.5 purchases priced at the T1 peak row (D.cost.tierStep), and their materials' mix
  { const t1 = buys.filter(x => x.half === 1), st = t1.filter(x => x.kind === 'tier'), mix = {};
    for (const x of st) { const ms = matsAt(x.building, 1); for (const g of ms) mix[g] = (mix[g] ?? 0) + 1 / ms.length / st.length; }
    D.stepT1 = { share: st.length / Math.max(1, t1.length), n: st.length, mix }; }
  D.matMarkup = D.matMix.map(mix => sum(Object.entries(mix).map(([g, w]) => w * T.GOODS_MARKUP[(G[g]?.tier ?? 1) - 1])));
  MKMAT = D.matMarkup;
  const countOf = xs => ({ all: xs.length, holding: xs.filter(x => x.holds).length, need: xs.filter(x => x.kind === 'need').length,
    kinds: Object.fromEntries([...new Set(buys.map(x => x.kind))].map(k => [k, xs.filter(x => x.kind === k).length])) });
  D.countHalf = Array.from({ length: HALVES }, (_, h) => countOf(buys.filter(x => x.half === h)));
  D.count = [1, 2, 3, 4].map(t => countOf(buys.filter(x => x.tier === t)));
  // D-1165: a tier's tree purchases a week, the rate that buys its purchases in the weeks they take at each half's rate (D.treePerHalf):
  // its purchases over the sum of each half's purchases / that half's rate
  D.treePer = [1, 2, 3, 4].map(t => D.count[t - 1].all / Math.max(1e-9, sum([tierHalf(t), tierHalf(t, true)].map(h => D.countHalf[h].all / D.treePerHalf[h]))));

  // ---------------------------------------------------------- 6. time: weeks a level from the purchases a tier opens, spread evenly over its levels
  // The soft cap (designer: "level soft cap should remain 20. 21 is achievable with grind"): a tier's purchases are spread over its
  // levels up to SOFT_CAP; the step from SOFT_CAP to the last level takes GRIND times the soft cap's weeks; the last level has no end.
  const tierLevels = t => LEVELS.filter(L => tierOf(L) === t && L <= T.SOFT_CAP);
  D.pace = LEVELS.map(L => { const t = tierOf(L); return L > T.SOFT_CAP ? 0 : (D.count[t - 1].all * T.BOUGHT) / tierLevels(t).length / D.treePer[t - 1]; }); // D-1058: the tree's purchases at the tree rate
  // D-1079 (the designer: "1->2: one week. 2->3 two weeks. 3->4: four weeks"; was D-1046's two quests for Lv 1, D-1077's 2.5 for Lv 2):
  // a set level lasts LEVEL_WEEKS for the whole company, home workers included; the tier's other levels share the rest of its weeks
  // D-1079: a set level's weeks are the designer's (LEVEL_WEEKS)
  { const t1 = tierLevels(1), set = T.LEVEL_WEEKS;
    const free = t1.filter(L => set[L] == null), rest = (t1.length * D.pace[0] - sum(Object.values(set))) / free.length;
    t1.forEach(L => { D.pace[L - 1] = set[L] ?? rest; }); }
  D.weeks = D.pace.map((w, i) => (i + 1 === T.SOFT_CAP ? w * T.GRIND : w));
  D.reach = LEVELS.map((L, i) => sum(D.weeks.slice(0, i))); // the week a level is reached
  if (process.env.BAL_DEBUG) console.error("weeks", D.weeks.map(x => x.toFixed(2)).join(" "), "treePer", D.treePer.map(x=>x.toFixed(3)).join(" "), "price", D.priceWp.map(x=>x.toFixed(2)).join(" "));
  D.length = sum(D.weeks);
  // D-1103 point 669: this pass's boundary from its weeks and rates (the next pass's prices read it; derive() iterates to the fixed point)
  D.halfB = halfModel(D.reach, D.weeks, D.countHalf, D.treePerHalf);
  // the weeks this pass's prices and walkthroughs split by (the previous pass's boundary; on the first pass this one)
  const HS = HBu ?? D.halfB, inTX = L => D.weeks[L - 1] * HS.share[L - 1];
  D.halfLevels = HS.tiers.flatMap(x => [[T.TIER_START[x.t - 1], x.level], [x.level, Math.min(T.MAX_LEVEL, T.TIER_PEAK[x.t - 1] + 1)]]); // as levels by the cumulative weeks: Lv L begins at L
  const tierWeeks = t => sum(LEVELS.filter(L => tierOf(L) === t).map(L => D.weeks[L - 1]));
  // the recruits a week the rows need (the manpower the tier adds over its weeks; the loot fit of section 6c counts the game's whole)
  D.recruitsWeek = [1, 2, 3, 4].map(t => Math.max(0, row(T.TIER_PEAK[t - 1]).m - (t === 1 ? T.STARTERS : row(T.TIER_PEAK[t - 2]).m)) / Math.max(1e-9, tierWeeks(t)));
  // ---------------------------------------------------------- 6b. the thrall walkthrough (balance.md section 0: the paper walkthrough)
  // What a company that builds the Prison when T2 opens meets, tier by tier, read from the rows (nothing here is written into the game):
  // captives a week = the Unknowns a week x the captive kind's weight share (the pens stand, so the kind is dealt); every captive broken into
  // a thrall at the company's level (an upper bound: the Pit's Obedience lesson may win one over as a merc instead, D-1188); the dread items a thrall needs on to hold the
  // tier's first level and to climb to the next tier (Terror to reach / 10 x the tier's item, the building at the tier's spending level);
  // masters for the thralls at the peak (toggles on, Control / Defiance); and the thralls' net (W - T each, less the masters' own W taken
  // from production and their upkeep) against the company's WP at the peak.
  { const th = D.thralls;
    const tierWeeks = t => sum(LEVELS.filter(L => tierOf(L) === t).map(L => D.weeks[L - 1]));
    let held = 0;
    th.walk = [2, 3, 4].map(t => {
      const L0 = T.TIER_START[t - 1], Lp = T.TIER_PEAK[t - 1], perWeek = sum(LEVELS.filter(L => tierOf(L) === t).map(L => D.weeks[L - 1] * row(L).wq.cap)) / Math.max(1e-9, tierWeeks(t)), arrive = perWeek * tierWeeks(t); // E-0382: the weekly quest's captive tickets
      held += arrive;
      const svc = L => T.POINTS_PER_WP * th.service[L - 1]; // D-1067: the staff's service Terror counts first
      // point 1348: the dread items that give `pts` Terror, filled tier by tier (each lower tier's all at its own size first), the last one whole
      const itemsFor = pts => { let left = Math.max(0, pts) / T.POINTS_PER_WP, n = 0;
        for (let u = 1; u <= t; u++) { const y = th.inc[u - 1], full = u < t ? CP.lower[t - 1][u - 1] * th.options[u - 1].own : Infinity;
          if (left <= full * y + 1e-9) return n + Math.ceil(left / y - 1e-9); n += full; left -= full * y; } return n; };
      const hold = itemsFor(th.forLevel[L0] - svc(L0)), climb = itemsFor(th.forLevel[Math.min(T.MAX_LEVEL, Lp + 1)] - svc(Lp));
      const r = row(Lp), masters = Math.ceil(held / th.perMaster[Lp - 1] - 1e-9), G = th.U[Lp - 1] + th.wage[Lp - 1];
      // against mercs on the same manpower (D-1061's comparison: a thrall takes thrallHousing of the limit, a master 1): the thralls net W - T
      // each, the masters make nothing and eat G and their toggles' goods; the same manpower in mercs nets W - G a point
      const gainAt = n => { const mp = held * th.h + n, net = held * (r.p - th.T[Lp - 1]) - n * G, mercs = mp * (r.p - G); return { mp, net, mercs, gain: net - mercs }; };
      const exact = held / th.perMaster[Lp - 1], { mp, net, mercs } = gainAt(masters), pegGain = gainAt(exact).gain;
      return { t, from: r1(D.reach[L0 - 1]), perWeek: r3(perWeek), every: r1(1 / Math.max(1e-9, perWeek)), arrive: r1(arrive), held: r1(held), hold, climb, options: th.options[t - 1].goods,
        masters, exact: r2(exact), pegGain: r1(pegGain), mp: r1(mp), net: r1(net), mercs: r1(mercs), gain: r1(net - mercs), company: r1(r.company), share: (net - mercs) / r.company, G };
    });
    th.walk.forEach(w => { if (w.climb > w.options) bad('R37', `T${w.t}: a thrall needs ${w.climb} dread items to climb to the next tier, over the ${w.options} options`, 'the dread sizes'); }); }
  const onTime = (f, t) => { // a row's column read at a week: linear between the weeks the levels are reached
    const pts = LEVELS.map(L => [D.reach[L - 1], f(row(L))]);
    for (let i = 0; i < pts.length - 1; i++) if (t <= pts[i + 1][0]) return pts[i][1] + ((pts[i + 1][1] - pts[i][1]) * Math.max(0, t - pts[i][0])) / (pts[i + 1][0] - pts[i][0]);
    const [a, b] = [pts.at(-2), pts.at(-1)];
    return b[1] + ((b[1] - a[1]) / (b[0] - a[0])) * (t - b[0]);
  };

  // ---------------------------------------------------------- 7. XP: a merc levels at the pace of the purchases
  // XP to next = weeks at the level x the XP a HOME WORKER earns a week: the workers are the company (the squad's quest XP levels it faster,
  // and Morale holds it to the same levels). moved, write phase: it was the company's average with the weekly quest's XP in it, so at
  // Lv 1 (a squad of 1 in 3, medium quests still locked) the workers took 8 weeks over a level the table gives 5
  const xpWeek = L => T.WORK_XP * (1 + T.WORK_XP_PER_LEVEL * (L - 1));
  D.xpToNext = [0, ...LEVELS.slice(0, -1).map(L => Math.round(D.weeks[L - 1] * xpWeek(L)))]; // Lv 1-3: LEVEL_WEEKS of a home worker's XP (D-1079)
  // a quest's XP = a home worker's week at the quest's level x its multiplier over the easy one's (D-1048): a Lv 1 quester reaches Lv 2
  // after LEVEL_WEEKS[1] easy quests (D-1079: one)
  D.questXp = Object.fromEntries(Object.entries(T.QUEST).map(([d, q]) => [d, r1((T.WORK_XP * q.mult) / T.QUEST.easy.mult)]));
  D.questXpPerLevel = T.WORK_XP_PER_LEVEL;
  // D-1049: a quest pays its 1x part (the squad's WP and its pack: 'spent') in goods, the surplus in gold: of the expected pay (odds x
  // budget = odds x mult x spent), the goods share is 1 / (odds x mult)
  // D-1055: of the expected pay (budget x payF: the odds and what a loss keeps), the 1x part (budget / mult): 1 / (mult x payF)
  D.skillXpToNext = [0, ...LEVELS.slice(0, -1).map(L => Math.round(D.weeks[L - 1] * T.SKILL_XP_WORK))];

  // ---------------------------------------------------------- 8. Prestige: held = the company's Prestige WP; one price a tier; the rungs
  const pr = (D.prestige = { perW: T.POINTS_PER_WP });
  pr.held = rows.map(r => r.prestige * T.POINTS_PER_WP);
  pr.atPeak = T.TIER_PEAK.map(L => pr.held[L - 1]);
  pr.delta = pr.atPeak.map((x, i) => x - (i ? pr.atPeak[i - 1] : 0));
  // R40 (the designer: "for determining prestige cost, yea use the level 6, 11, 16, and 21 prestiges." / "and divide into the buildings
  // etc."; D-1100 point 16: "we use 1, 6, 11, 16, 21 to guide first, THEN smooth it over all the other levels"): the Prestige a purchase of
  // a tier holds = the Prestige held at the tier's peak (the jump level), less what the lower tiers' purchases hold, over the holding
  // purchases the tier buys (the tree's purchases a week x the holding share x the tier's weeks). Replaces pass 1's "what the tier's
  // tightest level can hold" (Claude's, never ruled).
  // D-1103 point 1310 (the designer: "it feels 1 is too low for T1. 8 and 20 feels about right", then "yes." to 2 / 7 / 20 / 45): a T1
  // purchase holds at least 2 (its raw 1.95 rounded down to 1 halved it); the tiers above re-derive from what T1 then holds
  const holdOf = (i, x) => Math.max(i === 0 ? 2 : 1, Math.floor(x));
  pr.purchaseRaw = []; pr.tight = [];
  for (let i = 0, lower = 0; i < 4; i++) {
    const Lp = T.TIER_PEAK[i], rate = (D.treePer[i] * D.count[i].holding) / D.count[i].all, wk = sum(LEVELS.filter(L => tierOf(L) === i + 1).map(L => D.weeks[L - 1]));
    const x = (pr.held[Math.min(Lp, T.MAX_LEVEL - 1)] - lower) / Math.max(1e-9, rate * wk); // held at the end of the peak (pr.held[L] is row L + 1)
    pr.purchaseRaw.push(x); pr.tight.push(Lp);
    lower += holdOf(i, x) * rate * wk;
  }
  pr.purchase = pr.purchaseRaw.map((x, i) => holdOf(i, x)); // whole Prestige (rounded down, so the held at the peak covers the tier's holds); 1 the least (D-1061), T1 at least 2 (point 1310)
  pr.purchase.forEach((x, i) => { if (pr.purchaseRaw[i] < 0.5) bad('R40', `a T${i + 1} purchase would hold ${r2(pr.purchaseRaw[i])} Prestige`, 'PRESTIGE_STAFF or BOUGHT'); });
  pr.purchase.forEach((x, i) => { if (i && x <= pr.purchase[i - 1]) bad('R40', `a T${i + 1} purchase holds ${x} Prestige, not more than a T${i} one`, 'PRESTIGE_STAFF'); });
  // D-1103 point 1279: the Port's bonus reads the gold earned over the game, 90% at X = the gold the table's company takes in by Lv 21 (the
  // quest's gold and the side incomes, a week of each level's row x its weeks), to the hundred
  pr.bonusGold = Math.round(sum(rows.filter(r => r.L < T.MAX_LEVEL).map(r => D.weeks[r.L - 1] * r.goldIn * T.WP_TO_GOLD)) / 100) * 100;
  pr.buildingMax = Math.round(T.POINTS_PER_WP * BASE(T.MAX_LEVEL) * (1 + EFF(T.MAX_LEVEL) + smooth(T.TOGGLES, T.MAX_LEVEL)));
  pr.rungs = [];
  { // the ladder (D-1103 point 1358 below; the held read as D-1101 points 1 and 5 had it)
    // D-1101 points 1 and 5: the held read at a week, linear in weeks between the levels' reach (the rows' Prestige staff smoothed, keyRow)
    const levelAt = t => LEVELS.filter(L => D.reach[L - 1] <= t + 1e-9).at(-1);
    const heldAt = t => onTime(r => r.prestige * T.POINTS_PER_WP, t);
    const grid = [...new Set([...D.reach, ...Array.from({ length: Math.ceil(D.reach[T.MAX_LEVEL - 1] * 20) }, (_, i) => i / 20)])].sort((a, b) => a - b);
    const payWeek = at => grid.find(t => heldAt(t) + 1e-9 >= at) ?? D.reach[T.MAX_LEVEL - 1];
    // D-1081: the limit the rungs give: the company's row, or MANPOWER_LIMIT early where that is higher (the carrot ahead of the company);
    // D-1144 (D-1103 point 611): the company's row + MANPOWER_LIMIT_OVER ("subsequent ones just +1 to everything")
    // D-1161 (the designer: "the above table should finish as 36."): Lv 21's limit is MANPOWER_LIMIT_TOP, the last tier's levels smoothed
    // from Lv 16's limit to it (principle 12: the jump levels guide, then smooth), whole, never under the row + MANPOWER_LIMIT_OVER
    const limRow = L => Math.max(Math.round(row(L).m) + T.MANPOWER_LIMIT_OVER, /* point 1350: the row's manpower is an average on paper (the smooth curve); the limit is whole */ convexInt(T.MANPOWER_LIMIT, Math.min(L, Math.max(...Object.keys(T.MANPOWER_LIMIT).map(Number)))));
    const L4 = T.TIER_PEAK[2];
    const limM = L => (L <= L4 ? limRow(L) : Math.max(limRow(L), Math.round(lerp({ [L4]: limRow(L4), [T.MAX_LEVEL]: T.MANPOWER_LIMIT_TOP }, L))));
    pr.limitRow = LEVELS.map(limM);
    const cap = limM(T.MAX_LEVEL), end = D.reach[T.MAX_LEVEL - 1], base = limM(1);
    // D-1103 point 1358 (the designer: "make prestige rederived from manpower limit: there should be a RUNG for every manpower limit
    // increase, then you add few things between manpower limit changes as sub rewards. the big rewards should all coincide with manpower
    // changes"; "prestige rungs should be DERIVED from the core balancing table, not the other way around"; "the rewards should be spread
    // nicely so when someone reads the reward, the points between is spaced well (i.e., the delta never decreases)"; "PUT each level
    // increase by the core balancing table as a prestige tier"). A MAIN rung at each +1 of the limit, at the Prestige held the week the
    // table's manpower (the rows' m + MANPOWER_LIMIT_OVER, linear in weeks between the levels' reach; past the T3 peak the lift to
    // MANPOWER_LIMIT_TOP) reaches the step less a half (where the whole limit steps up); the prices taken to their greatest convex minorant
    // from the start (0 Prestige at the starting limit), so the gaps between main rungs never shrink. Between two main rungs SUB_RUNGS sub
    // rungs, evenly spaced (Claude's: the same count in every span keeps every gap of the whole ladder from shrinking; a varying count
    // cannot, as a span's gaps are its main gap / (count + 1)). After the last main rung, sub rungs at the last gap on to the Prestige held
    // at the last level's reach, then a closing row that adds nothing (the engine repeats the last row's step and manpower for ever).
    const mc = L => (L <= L4 ? row(L).m + T.MANPOWER_LIMIT_OVER : Math.max(row(L).m + T.MANPOWER_LIMIT_OVER, lerp({ [L4]: limRow(L4), [T.MAX_LEVEL]: T.MANPOWER_LIMIT_TOP }, L)));
    const mAt = t => { const i = LEVELS.findIndex(L => D.reach[L - 1] > t + 1e-9); if (i < 0) return mc(T.MAX_LEVEL); if (i === 0) return mc(1);
      const a = D.reach[i - 1], b = D.reach[i]; return mc(i) + ((mc(i + 1) - mc(i)) * (t - a)) / (b - a); };
    const raw = [[base, 0]];
    for (let k = base + 1; k <= cap; k++) { const t = grid.find(x => mAt(x) + 1e-9 >= k - 0.5) ?? end; raw.push([k, heldAt(t)]); }
    const hull = []; // the lower convex hull of (manpower, Prestige)
    for (const p of raw) { while (hull.length >= 2) { const [a, b] = hull.slice(-2); if ((b[1] - a[1]) * (p[0] - a[0]) >= (p[1] - a[1]) * (b[0] - a[0])) hull.pop(); else break; } hull.push(p); }
    const hullAt = k => { const i = hull.findIndex(p => p[0] >= k); const [a, b] = [hull[i - 1] ?? hull[0], hull[i]]; return b[0] === a[0] ? b[1] : a[1] + ((b[1] - a[1]) * (k - a[0])) / (b[0] - a[0]); };
    // every rung's exact price: the mains on the hull, SUB_RUNGS evenly between, the tail at the last gap to the held at the last reach
    // D-1103 point 1362: the first recruit (the 4★ bait, firstStar) is its own rung, paid in RECRUIT_WEEKS: the span holding the Prestige held
    // midway takes one more sub rung, the recruit the one nearest that Prestige
    const recHeld = heldAt((T.RECRUIT_WEEKS[0] + T.RECRUIT_WEEKS[1]) / 2);
    const exact = [], isMain = []; let recruitK = -1;
    for (let k = base + 1; k <= cap; k++) {
      const p0 = k === base + 1 ? null : hullAt(k - 1), p1 = hullAt(k), rec = p0 != null && p0 < recHeld && recHeld <= p1, n = T.SUB_RUNGS + (rec ? 1 : 0);
      if (p0 != null) for (let j = 1; j <= n; j++) { const x = p0 + ((p1 - p0) * j) / (n + 1); if (rec && (recruitK < 0 || Math.abs(x - recHeld) < Math.abs(exact[recruitK] - recHeld))) recruitK = exact.length; exact.push(x); isMain.push(false); }
      exact.push(p1); isMain.push(true);
    }
    // D-1103 point 1365 (the designer: "move the +1 manpower limit to 18 from 12. the first one is wonky its fine"): the first +1 is on the
    // first recruit's rung (one main rung, its prize the recruit), and the rung it leaves is a sub rung
    if (recruitK > 0 && isMain[0]) { isMain[0] = false; isMain[recruitK] = true; }
    const tableMains = isMain.filter(Boolean).length;
    // D-1103 point 1360 (the designer: "there is another +1 manpower and another +1 manpower for total 40. its reserved for T5. can you just
    // put it on some future prestige (thats not attainable yet, its fine), e.g., around 4800 and 6000"): main rungs past the table at
    // MANPOWER_BEYOND, each span with as many sub rungs (up to SUB_RUNGS) as keep its gaps at or over the last one
    for (const b of T.MANPOWER_BEYOND) {
      const p0 = exact.at(-1), g = exact.at(-1) - exact.at(-2), n = Math.max(0, Math.min(T.SUB_RUNGS, Math.floor((b - p0) / g + 1e-9) - 1));
      for (let j = 1; j <= n; j++) { exact.push(p0 + ((b - p0) * j) / (n + 1)); isMain.push(false); }
      exact.push(b); isMain.push(true);
    }
    // whole Prestige: each gap the exact one rounded against the whole price before it, never under the gap before (R41: no gap shrinks)
    const ats = []; let gap = 0;
    exact.forEach((x, j) => { if (!j) { ats.push(Math.max(1, Math.round(x))); return; } const prev = ats[j - 1]; gap = Math.max(gap, Math.round(x) - prev, 1); ats.push(prev + gap); }); // the first rung's own price is no gap
    pr.rungPay = ats.map(payWeek);
    pr.gaps = pr.rungPay.slice(1).map((w, k) => w - pr.rungPay[k]);
    pr.rungs = ats.map((at, j) => [at, isMain[j] ? 1 : 0]); // the limit after the beyond rungs: cap + MANPOWER_BEYOND.length
    pr.rungs.push([ats.at(-1) + gap, 0]);
    pr.mainRungs = pr.rungs.map((r, k) => k).filter(k => isMain[k]); pr.tableMains = pr.mainRungs.slice(0, tableMains);
    pr.recruitRung = recruitK;
    if (recruitK < 0 || pr.rungPay[recruitK] < T.RECRUIT_WEEKS[0] - 1e-9 || pr.rungPay[recruitK] > T.RECRUIT_WEEKS[1] + 1e-9) bad('R41', `the first recruit's rung (${recruitK}) is paid in week ${r1(pr.rungPay[recruitK] ?? -1)}, not ${T.RECRUIT_WEEKS.join('-')}`, 'RECRUIT_WEEKS');
    pr.mainRaw = raw.slice(1).map(([k, h]) => ({ k, held: r1(h), at: pr.rungs[pr.tableMains[k - base - 1]][0] }));
    { const g = pr.rungs.slice(1).map(([a], k) => a - pr.rungs[k][0]); g.forEach((x, k) => { if (k && x < g[k - 1] && k < g.length - 1) bad('R41', `rung ${k + 1}'s gap ${x} is under rung ${k}'s ${g[k - 1]}`, 'SUB_RUNGS'); }); }
    // the standings (D-0629's names; D-1103 point 1358: "the prestige name changes should happen like 12 times, e.g., first at level 4, then
    // 6, 8 10, 12, 14, 16, 17, 18, 19, 20, 21"): each change on the first main rung the paper pays at or after that level's reach (a big
    // moment with the manpower); a level past the last main rung (Lv 21: the limit tops out at Lv 20) on the last main rung
    // P.prestige.standings counts rungs PAID (base/ladder.ts standingAt), so a change on rung k reads k + 1
    // D-1103 point 1364 (the designer: "no it SHOULD give a new title is what im saying"): the first recruit's rung gives a title too
    pr.standingRungs = [0, pr.recruitRung + 1, ...T.STANDING_LEVELS.map(L => { const k = pr.tableMains.find(k => pr.rungPay[k] + 1e-9 >= D.reach[L - 1]); return (k ?? pr.tableMains.at(-1)) + 1; })];
    // D-1103 point 895 (the designer: "use the core balancing table to find the step points"): the Entrance's art tier steps at the rung due
    // when the table reaches T2, T3 and T4 (their first rows), T4's half boundary (HS) and the cap (Lv 21): the first rung priced at or over
    // the Prestige held there (the engine's entranceTier: a step once more rungs are paid than its index). Derived since the audit
    // (2026-12-09): it was hand-set [16, 51, 116, 169, 250] against a 318-rung ladder, and its last two never paid on the 160-rung one
    { const heldAtL = L => lerp({ [Math.floor(L)]: pr.held[Math.floor(L) - 1], [Math.ceil(L)]: pr.held[Math.ceil(L) - 1] }, L);
      pr.entranceRungs = [T.TIER_START[1], T.TIER_START[2], T.TIER_START[3], HS.tiers[3].level, T.MAX_LEVEL].map(L => { const h = heldAtL(L), k = pr.rungs.findIndex(([at]) => at + 1e-9 >= h); return k < 0 ? pr.rungs.length - 1 : k; }); }
    // the walkthrough's manpower limit at each level's reach (the rungs paid by then), against the row
    pr.limitAt = LEVELS.map(L => limM(1) + sum(pr.rungs.filter((r, k) => (pr.rungPay[k] ?? Infinity) <= D.reach[L - 1] + 1e-9).map(r => r[1])));
    // D-1103 point 1365 (the designer: "move the +1 manpower limit to 18 from 12. the first one is wonky its fine"): the first +1 waits for
    // the recruit's rung, so a level reached before it is paid may sit one under its row
    const late = k => pr.recruitRung > 0 && (pr.rungs[0]?.[1] ?? 0) === 0 && (pr.rungPay[pr.recruitRung] ?? Infinity) > D.reach[k] + 1e-9 ? 1 : 0;
    pr.limitAt.forEach((x, i) => { if (x + late(i) + 1e-9 < Math.round(rows[i].m)) bad('R41', `Lv ${i + 1}: the rungs paid by its reach give ${x} manpower, the row ${rows[i].m}`, 'RUNG_WEEKS'); });
  }
  pr.manpowerBase = Math.max(T.MANPOWER[1], T.MANPOWER_LIMIT[1] ?? 0); // D-1081: the starting limit

  // ---------------------------------------------------------- 9. prices: one a half-tier (goods included), by kind (D-1165)
  // the materials a purchase of each half pays by line: its goods part over the line's half's materials, in units of each
  D.cost.materials = Array.from({ length: HALVES }, (_, h) => Object.entries(LINES).map(([line, l]) => ({ line, mats: l.halves[h].map(g => ({ good: g, units: r2(D.cost.half[h][0] / l.halves[h].length / val(g)) })) })));
  D.goldLevel = { first: D.priceGold[3], growth: T.GOLD_LEVEL_GROWTH, prestige: pr.purchase[3], prestigeStep: Math.round(pr.purchase[3] / 2), threeCost: Math.round(D.priceGold[3] * (1 + T.GOLD_LEVEL_GROWTH + T.GOLD_LEVEL_GROWTH ** 2)) };

  // ---------------------------------------------------------- 10. the opening (R24-R26, R80): the T1 ledger by good, the Lv 1-2 shortfall
  // (designer: "the level 1/2 part should be smoothed out by starting stock/gold"). A physical ledger of what a company that plays the table
  // holds: each good's draw against its makers' work and the goods the quest's pull deals of it (each looted good as itself, R80, D-1100
  // point 11), the purchases' goods part in wood (past the pull's goods bought at the stall once the Market stands, as the row has it, D-1087
  // point 2, R25); gold against the purchases' gold part and the wages. The squad's week counts as goods one for one every week, as the
  // Core Balancing Table counts it in production (R1): its WP is hands on the makers, split by need like the producers' (the quest's 1x
  // part), and the quest's surplus over 1x is progress every week (its gold on the gold ledger). The gold-to-goods question is not modelled
  // (D-1100 point 23, the designer: "DO NOT FACTOR THIS IN ... player has agency so if theyre short on goods theyll just not go on quests"):
  // no stall purchase of Morale goods, no markup, no week at home
  // the ledger's goods (D-1136): each basic need's ration good (data BASIC_NEEDS, its tier-1 good) and the building materials T1's
  // purchases pay (D-1165: the T1 and T1.5 rows of every line: wood; clay, stone, hides), each its own good; NEED_GOOD read from the content
  const NEED_GOOD = (D.needGood = Object.fromEntries(C.basicNeeds.map(n => [n, C.needs[n].find(i => i.tier === 1).goods[0]])));
  const MATS1 = [...new Set(Object.values(LINES).flatMap(l => [...l.halves[0], ...l.halves[1]]))];
  // the materials a T1 week's purchases pay (D-1136): before the stall stands (WALK_MARKET, R25) the walkthrough's own buys, its plan's
  // buildings by name (the Library, each served need's building and maker, the Contracts Office, the Market: builds and yields, T1
  // purchases, so wood, D-1165), each its line's T1 materials; from the stall the tree's purchases' mix by half (D.matMix), at the T1 markup
  const startGoods = new Set(C.buildings.find(b => b.name === T.WALK_MAKERS.start)?.baseGoods ?? []), NEED_OF_GOOD = Object.fromEntries(Object.entries(NEED_GOOD).map(([n, g]) => [g, n]));
  // a maker on the start building that is not its Build good is a yield bought with its need (the Work Yard's water with the Tavern, D-1136)
  // or as a material's maker (WALK_MATERIALS: the Work Yard's clay at Lv 1); each a purchase on the start building's line
  const isBld = b => C.buildings.some(x => x.name === b);
  const walkBuys = L => ['Library', ...T.WALK_ORDER.slice(0, mo.served[L - 1]).flatMap(n => [C.needBuilding[n], T.WALK_MAKERS[n] === T.WALK_MAKERS.start ? (startGoods.has(NEED_GOOD[n]) ? null : T.WALK_MAKERS.start) : T.WALK_MAKERS[n]]),
    ...Object.values(T.WALK_MATERIALS).filter(m => L >= m.at).map(m => m.maker), ...(L >= T.WALK_OFFICE ? ['Contracts Office'] : []), ...(L >= T.WALK_MARKET - 1 ? ['Market'] : [])].filter(b => b && isBld(b));
  const mixOf = bs => { const m = {}; for (const b of bs) { const ms = matsAt(b, 0); for (const g of ms) m[g] = (m[g] ?? 0) + 1 / ms.length / bs.length; } return m; };
  const ration = (D.ledgerGoods = [...new Set([...Object.values(NEED_GOOD), ...MATS1])]);
  // a good is made on the walkthrough once its need is served (its maker and its yield bought with the need building, WALK_MAKERS), or as the
  // start maker's own Build good (the Work Yard's wood from week 1), or as a material its maker makes (WALK_MATERIALS: clay from Lv 1); the
  // materials with no maker (stone) come from the stock and the stall
  const madeOn = (g, i) => startGoods.has(g) || T.WALK_ORDER.slice(0, mo.served[i]).includes(NEED_OF_GOOD[g]) || i + 1 >= (T.WALK_MATERIALS[g]?.at ?? Infinity);
  const makerOf = g => (NEED_OF_GOOD[g] ? T.WALK_MAKERS[NEED_OF_GOOD[g]] : T.WALK_MATERIALS[g]?.maker);
  const openLibrarian = L => Math.max(0, 1 - row(L).pStaff); // the Librarian the game opens with (the opening's A at the Library)
  // the T1 purchase as written (section 9's price row, D-1053; D-1165: the T1 half's): its goods part in wood, its gold part in gold, its rate a week
  const buyGoods = D.treePerHalf[0] * D.cost.half[0][0], buyGold = (D.treePerHalf[0] * D.cost.half[0][1]) / T.WP_TO_GOLD;
  const t1 = LEVELS.filter(L => tierOf(L) === 1), mk1 = T.GOODS_MARKUP[0];
  // D-1165 (D-1103 point 661: "the T2 means its purchase at initial T2"): the T1 levels' purchases by half. Lv 1-3 (TX) buy T1 purchases,
  // Lv 4-6 (TX.5) the T1 ones still left, then T1.5's, each level at its half's rate (D.treePerHalf), out of the half's purchases bought
  // by the peak (BOUGHT of its count); before the stall the walkthrough buys its named purchases (walkBuys: builds and yields, T1) when they
  // are more than the rate (D-1139: the water and clay yields are purchases now). A T1.5 purchase is a tier step at the T1.5 tree's share
  // (D.stepT1), at the T1 peak row's price (D.cost.tierStep[0]); each half's goods part pays its half's materials (D.matMix)
  D.t1Plan = (() => { const pool = [0, 1].map(h => D.countHalf[h].all * T.BOUGHT), s1 = D.stepT1.share, out = {};
    const one = [D.cost.half[0], D.cost.half[1].map((x, k) => (1 - s1) * x + s1 * D.cost.tierStep[0][k])]; // [goods WP, gold] a purchase of T1 / T1.5
    // D-1103 point 669: a level's TX weeks buy T1 purchases at the T1 rate, its TX.5 weeks the T1 ones left then T1.5's at the T1.5 rate
    for (const L of t1) { const wTX = inTX(L), w5 = D.weeks[L - 1] - wTX, h = HS.share[L - 1] < 0.5 ? 1 : 0, named = walkBuys(L).length - (L > 1 ? walkBuys(L - 1).length : 0);
      const rTX = wTX * D.treePerHalf[0], r5 = w5 * D.treePerHalf[1], rate = rTX + r5, by = [0, 0];
      let left = L < T.WALK_MARKET ? Math.max(rTX, named - r5) : rTX; const wantTX = left;
      { const n = Math.min(left, pool[0]); by[0] += n; pool[0] -= n; left -= n; }
      let left5 = r5; for (const x of [0, 1]) { const n = Math.min(left5, pool[x]); by[x] += n; pool[x] -= n; left5 -= n; }
      left += left5; const want = wantTX + r5;
      const goods = by[0] * one[0][0] + by[1] * one[1][0], mix = {};
      const m0 = L < T.WALK_MARKET ? mixOf(walkBuys(L)) : D.matMix[0], m1 = D.matMix[1];
      for (const [m, n] of [[m0, by[0] * one[0][0]], [m1, by[1] * one[1][0]]]) for (const [g, sh] of Object.entries(m)) mix[g] = (mix[g] ?? 0) + (sh * n) / Math.max(1e-9, goods);
      out[L] = { L, half: h, wTX, rate, want, by, idle: left, left: [...pool], goods, gold: by[0] * one[0][1] + by[1] * one[1][1], mix,
        hold: by[0] * D.countHalf[0].holding / Math.max(1, D.countHalf[0].all) + by[1] * D.countHalf[1].holding / Math.max(1, D.countHalf[1].all) }; }
    return out; })();
  const buysAt = L => D.t1Plan[L].by[0] + D.t1Plan[L].by[1];
  const buyGoodsAt = L => D.t1Plan[L].goods / D.weeks[L - 1], buyGoldAt = L => D.t1Plan[L].gold / D.weeks[L - 1] / T.WP_TO_GOLD;
  const mixAt = L => D.t1Plan[L].mix;
  D.walkMix = t1 => mixAt(t1);
  // D-1050, D-1053: the goods by maker. Each basic need's good is made only once its maker stands (the walkthrough's plan, WALK_MAKERS: the
  // Work Yard from the start, each need's maker with its need building in WALK_ORDER). The producers (the Librarian the game opens with off
  // Lv 1's) work the standing makers in proportion to each good's draw net of the pull's goods of it (a sensible player staffs what runs
  // short; "the producers shift", D-1100 point 11), a good with no opening stock first.
  // D-1055: a made good's maker needs its inputs (the Tailor's linen takes the Farm's flax): this ledger counts the input's hands with the
  // maker's (WALK_MAKERS' Clothing is the Tailor with the Farm's flax), so a hand on the chain makes 1 WP of it: a good's value is the WP
  // that makes it (R80, PRODUCTION_BONUS 0 since D-1103 point 972; was 1.05 WP a hand on a made good); a gathered good 1 WP a hand
  const perHand = g => (goods[g] && !goods[g].raw ? 1 + T.PRODUCTION_BONUS : 1);
  const wagesWp = r => (r.m * Math.round(wagePerW * r.base)) / T.WP_TO_GOLD;
  const opening = t1.map(L => { const r = row(L), w = D.weeks[L - 1], i = L - 1;
    const drawn = Object.keys(NEED_GOOD).filter(n => !mo.outNeeds[i].includes(n));
    const standing = new Set([T.WALK_MAKERS.start, ...T.WALK_ORDER.slice(0, mo.served[i]).map(n => T.WALK_MAKERS[n]).filter(Boolean)]);
    const hands = (r.producers - openLibrarian(L) + r.squad) * r.p - r.pGoods - r.dGoods, need = {}, pull = {}; // the producers and the squad (its 1x part as goods, R1)
    for (const n of drawn) need[NEED_GOOD[n]] = r.m * X1;
    const mix1 = mixAt(L);
    for (const g of MATS1) need[g] = (need[g] ?? 0) + buyGoodsAt(L) * (mix1[g] ?? 0); // D-1136: the purchases' goods part in its lines' T1 materials (wood, clay, stone), drawn as a purchase is made
    // R80: the pull's goods of each kind (won or banked, R64). The stall (D-1087 point 2: "player buy the missing goods in market"; from
    // WALK_MARKET, R25): the row's stall buys (the purchases' goods part past the pull's goods, keyRow), first the materials no standing maker
    // makes (D-1136: clay and stone; the walkthrough builds no clay yield and no Mine) for their draw past the pull's of them, the rest wood;
    // more where those gaps are larger
    for (const g of ration) pull[g] = r.wq.t1?.[g] ?? 0;
    const unmade = MATS1.filter(g => !madeOn(g, i) || !standing.has(makerOf(g))), gap = g => (r.stall ? Math.max(0, (need[g] ?? 0) - pull[g]) : 0);
    const gaps = sum(unmade.map(gap)), stallWood = Math.max(0, r.stallGoods - gaps);
    for (const g of unmade) pull[g] += gap(g);
    for (const g of MATS1.filter(x => !unmade.includes(x))) pull[g] += stallWood * (mix1[g] ?? 0) / Math.max(1e-9, sum(MATS1.filter(x => !unmade.includes(x)).map(x => mix1[x] ?? 0)));
    const stallBuy = gaps + (MATS1.some(x => !unmade.includes(x)) ? stallWood : 0);
    const looted = Object.fromEntries(ration.map(g => [g, r.wq.t1?.[g] ?? 0])), stallBy = Object.fromEntries(ration.map(g => [g, pull[g] - looted[g]]));
    const staffed = [...drawn.filter(n => standing.has(T.WALK_MAKERS[n]) && madeOn(NEED_GOOD[n], i)).map(n => NEED_GOOD[n]), ...MATS1.filter(g => !NEED_OF_GOOD[g] && madeOn(g, i) && standing.has(makerOf(g)))];
    const alloc = (h, from, need) => { const made = {}, net = {}, want = g => Math.max(0, need[g] - from[g]);
      // a good the opening holds none of (OPENING_OUT: herbs, linen, D-1046) is staffed first once its maker stands: it has no stock to draw on
      const first = staffed.filter(g => T.OPENING_OUT.some(n => NEED_GOOD[n] === g)), rest = staffed.filter(g => !first.includes(g));
      let left = h; for (const g of first) { made[g] = Math.min(want(g), left); left -= made[g]; }
      const wantRest = sum(rest.map(want));
      for (const g of rest) made[g] = wantRest > 0 ? (left * want(g)) / wantRest : 0;
      for (const g of ration) { made[g] = (made[g] ?? 0) * perHand(g); net[g] = made[g] + from[g] - (need[g] ?? 0); } // a made good (linen) counts its inputs' hands too (D-1055)
      return { made, net }; };
    const { made: madeBy, net: netBy } = alloc(hands, pull, need), fromQuest = looted;
    // the gold a week: the quest's surplus gold over its 1x part (the 1x part is the squad's goods above: counted once, R83) and the side
    // incomes, less the purchases' gold part, the row's stall wood at the markup (D-1087 point 2) and the wages (D-1045's opening pays the
    // early rows' wages too). A week's spending comes before its pay (a purchase is made in the week, the quest pays at its end)
    const spend = buyGoldAt(L) + stallBuy * r.mk + wagesWp(r), goldIn = r.wq.goldPart + r.side - spend;
    return { L, w, made: sum(Object.values(madeBy)), hands, quest: sum(Object.values(fromQuest)), need, pull, fromQuest, madeBy, netBy, standing: [...standing], stallBuy, stallBy, unmade,
      spend, goldIn, short: sum(ration.map(g => Math.max(0, -netBy[g]))) }; });
  // D-1054 (E-0376 round 5's final run: the water and wood ran out in week 3 and Morale fell under Lv 2's support): the level ledger
  // averages a producer over the makers; the game has WHOLE producers, one maker each a week, and a researched maker stands from week 2
  // (research needs the Prestige the Library's Librarian holds at the end of week 1). The weekly ledger: each week every producer works the
  // standing maker whose goods hold the fewest weeks of their net draw (a sensible player), the Work Yard's work split over water and wood
  // by draw (the squad's members among them, its 1x part as goods); the pull's goods arrive as on the level ledger. Each good's opening is
  // the lowest point of either ledger.
  const tEnd = Math.ceil(D.reach[T.TIER_START[1] - 1] - 1e-9);
  const makerGoods = mk => [...Object.keys(NEED_GOOD).filter(n => T.WALK_MAKERS[n] === mk).map(n => NEED_GOOD[n]), ...Object.entries(T.WALK_MATERIALS).filter(([, m]) => m.maker === mk).map(([g]) => g)];
  // D-1128 (principle 5: D-1126's seed 7 emptied in its first winter; the ledger had no calendar): the engine's calendar (P.calendar,
  // calendar.ts): in a halt week (winter, game weeks 9-11, 21-23, ...) the halt buildings make none of their Food-group goods (haltsGood: the
  // Farm's vegetables; the Hunter's Lodge's herbs and the Farm's flax go on). The forecast names the halt forecastWeeks ahead ("stock Food
  // now"), so a sensible player counts a good the coming halt stops as holding the halt's weeks of draw fewer, and stocks it first
  const cal = C.P.calendar, FOOD = new Set(C.foodGoods ?? []);
  const isHalt = w => { let y = ((((w - 1 + cal.startAt - 1) % cal.yearWeeks) + cal.yearWeeks) % cal.yearWeeks) + 1; for (const s of cal.seasons) { if (y <= s.weeks) return s.halt; y -= s.weeks; } return cal.seasons.at(-1).halt; };
  const halts = (mk, g) => cal.haltBuildings.includes(mk) && FOOD.has(g);
  const haltAhead = w => { if (isHalt(w)) return 0; for (let d = 1; d <= cal.forecastWeeks; d++) if (isHalt(w + d)) { let n = 0; while (isHalt(w + d + n)) n++; return n; } return 0; }; // the coming halt's weeks, once forecast
  D.haltWeeks = Array.from({ length: tEnd }, (_, wk) => isHalt(wk + 1));
  // D-1128 (D-1125, R105): the base's biome makes one gatherer's goods x(1 + bonus) and another's x(1 - penalty); the base's cell is random,
  // so the opening holds each good's lowest point on every land biome a base can settle on (`bio`: a maker's goods multiplier; none is Plains)
  const BIOS = [{}, ...(C.biomes ?? []).filter(b => b.up).map(b => ({ [b.up]: 1 + C.P.worldMap.bonus, [b.down]: 1 - C.P.worldMap.penalty }))];
  const runWeekly = (st0, gold0, bio = {}) => { const st = { ...st0 }, lo = Object.fromEntries(ration.map(g => [g, Math.min(0, st0[g])])), out = []; let gold = gold0, goldLo = gold0;
    for (let wk = 0; wk < tEnd; wk++) {
      const L = Math.min(t1.at(-1), LEVELS.filter(x => D.reach[x - 1] <= wk + 1e-9).at(-1)), o = opening[L - 1], r = row(L), n0 = Math.floor(r.producers - openLibrarian(L) + 1e-9) + r.squad; // whole hands, never more than the row's company (D-1101: the Prestige staff are fractional; a part-Librarian is a Librarian, not a hand)
      const standing = o.standing.filter(mk => mk === T.WALK_MAKERS.start || wk >= 1), drawnG = Object.keys(o.need);
      const gw = wk + 1, ahead = haltAhead(gw), goodsOf = mk => makerGoods(mk).filter(g => drawnG.includes(g) && madeOn(g, L - 1) && (wk >= 1 || startGoods.has(g)) && !(isHalt(gw) && halts(mk, g))); // a yield bought in week 1 makes from week 2 // D-1128: a halted good is made by none; D-1136: a good once its yield stands
      const week = (n, from, need) => { const work = {}, net = g => (need[g] ?? 0) - (from[g] ?? 0);
        for (let k = 0; k < n; k++) { // each hand to the standing maker whose drawn goods hold the fewest weeks of net draw (plus the work already sent there; a good the opening holds none of, herbs and linen, first until its week is covered; D-1128: less the coming halt's weeks of a good it stops)
          // the work already sent there at the base's biome (R105: a sensible player sees what a hand makes there)
          const score = mk => { const wk = (work[mk] ?? 0) * (bio[mk] ?? 1); return Math.min(...goodsOf(mk).map(g => (T.OPENING_OUT.some(x => NEED_GOOD[x] === g) && st[g] + wk < net(g) ? -1e9 : (st[g] + wk - (halts(mk, g) ? ahead * net(g) : 0)) / Math.max(1e-9, net(g)))), Infinity); };
          const pick = standing.filter(mk => goodsOf(mk).length).sort((a, b) => score(a) - score(b) || (work[a] ?? 0) - (work[b] ?? 0))[0];
          if (pick) work[pick] = (work[pick] ?? 0) + r.p;
        }
        const made = {};
        for (const [mk, w] of Object.entries(work)) { const gs = goodsOf(mk), tot = sum(gs.map(g => Math.max(1e-9, net(g)))); for (const g of gs) made[g] = (made[g] ?? 0) + (w * Math.max(1e-9, net(g)) * perHand(g) * (bio[mk] ?? 1)) / tot; }
        const end = Object.fromEntries(ration.map(g => [g, st[g] + (made[g] ?? 0) + (from[g] ?? 0) - (need[g] ?? 0)]));
        return { work, made, end }; };
      const x = week(n0, o.pull, o.need);
      for (const g of ration) { st[g] = x.end[g]; lo[g] = Math.min(lo[g], st[g]); }
      goldLo = Math.min(goldLo, gold - o.spend); gold += o.goldIn;
      out.push({ week: wk + 1, L, work: { ...x.work }, made: x.made, stock: { ...st }, gold });
    }
    return { weeks: out, lo, goldLo, gold }; };
  const runLevels = (st0, gold0) => { const st = { ...st0 }, lo = Object.fromEntries(ration.map(g => [g, Math.min(0, st0[g])])), out = []; let gold = gold0, goldLo = gold0;
    for (const o of opening) { const start = { ...st }, g0 = gold;
      for (const g of ration) { st[g] += o.w * (o.netBy[g] ?? 0); lo[g] = Math.min(lo[g], st[g]); }
      goldLo = Math.min(goldLo, g0 - o.spend); // the level's first week's spending before its pay
      gold += o.w * o.goldIn; goldLo = Math.min(goldLo, gold, g0 + Math.min(0, o.w * o.goldIn));
      out.push({ L: o.L, start, end: { ...st }, goldStart: g0, gold }); }
    return { levels: out, lo, goldLo, gold }; };
  const zero = Object.fromEntries(ration.map(g => [g, 0]));
  // every biome's run; the lowest point of each good over them (`lo`), the Plains run for the rest (its weeks, gold)
  const runBases = (st0, gold0) => { const runs = BIOS.map(b => runWeekly(st0, gold0, b)); return { ...runs[0], lo: Object.fromEntries(ration.map(g => [g, Math.min(...runs.map(x => x.lo[g]))])), byBiome: runs.map(x => x.lo) }; };
  const wk0 = runBases(zero, 0), lv0 = runLevels(zero, 0);
  D.winter = { bases: ['Plains', ...(C.biomes ?? []).filter(b => b.up).map(b => `${b.name} (${b.up} +, ${b.down} -)`)], lows: wk0.byBiome.map(lo => Object.fromEntries(ration.map(g => [g, -lo[g]]))) };
  const byGood = Object.fromEntries(ration.map(g => [g, T.OPENING_OUT.some(x => NEED_GOOD[x] === g) ? 0 : Math.max(-lv0.lo[g], -wk0.lo[g])]));
  D.weeklyLow = Object.fromEntries(ration.map(g => [g, -wk0.lo[g]]));
  for (const n of T.OPENING_OUT) if (D.weeklyLow[NEED_GOOD[n]] > 0.05) bad('R25', `${NEED_GOOD[n]} runs ${r2(D.weeklyLow[NEED_GOOD[n]])} short on the weekly ledger with no opening stock (D-1046)`, 'WALK_ORDER or WALK_MAKERS');
  // the stock as written: each good's lowest point rounded up (D-1055); wood at least START_WOOD (R26, D-1100 point 5)
  const stockUnits = Object.fromEntries(ration.map(g => [g, Math.ceil((byGood[g] / val(g)) * 100 - 1e-9) / 100]));
  D.stockLowUnits = { ...stockUnits }; // the lowest points before START_WOOD (R26 reads the derived wood)
  // START_WOOD is the designer's 10 wood at 1 WP a wood (D-1100 point 5): 10 WP, in today's wood units (R79: a T1 unit is X1)
  D.startWood = Math.ceil((T.START_WOOD / val('wood')) * 100 - 1e-9) / 100;
  stockUnits.wood = Math.max(D.startWood, stockUnits.wood);
  // the weekly ledger's producers follow the stock (a sensible player staffs what runs short), so a run from the written stock can dip where
  // the run from none did not: each good is raised by its dip until neither ledger dips (a fixed point; the stock as written, R24)
  let stockWp0 = Object.fromEntries(ration.map(g => [g, stockUnits[g] * val(g)])), wk1 = runBases(stockWp0, 0), lv1 = runLevels(stockWp0, 0);
  const raised = {}; // R26: a good the fixed point raised over its lowest point (wood past START_WOOD where a run from 10 dips)
  for (let k = 0; k < 20 && ration.some(g => !T.OPENING_OUT.some(x => NEED_GOOD[x] === g) && Math.min(wk1.lo[g], lv1.lo[g]) < -1e-6); k++) {
    for (const g of ration) if (!T.OPENING_OUT.some(x => NEED_GOOD[x] === g)) { const dip = -Math.min(0, wk1.lo[g], lv1.lo[g]); if (dip > 0) raised[g] = true; if (dip > 0) stockUnits[g] = Math.ceil(((stockWp0[g] + dip) / val(g)) * 100 - 1e-9) / 100; }
    stockWp0 = Object.fromEntries(ration.map(g => [g, stockUnits[g] * val(g)])); wk1 = runBases(stockWp0, 0); lv1 = runLevels(stockWp0, 0);
  }
  // gold: the lowest point of either ledger run from the written stock (it never goes under 0), to the 5 gold
  const startGold = Math.ceil((-Math.min(0, wk1.goldLo, lv1.goldLo) * T.WP_TO_GOLD) / 5) * 5;
  D.weekly = wk1.weeks.map(w => ({ ...w, gold: w.gold + startGold / T.WP_TO_GOLD }));
  D.ledgerCheck = { stockLo: Math.min(...ration.map(g => Math.min(wk1.lo[g], lv1.lo[g]))), goldLo: Math.min(wk1.goldLo, lv1.goldLo) * T.WP_TO_GOLD + startGold}; // R24: from the written opening no good under 0, gold never under 0
  // the per-good ledger: each good's stock at each T1 level's start and end, from the written opening; the stall's buys
  opening.forEach((o, i) => { const l = lv1.levels[i]; o.stockStart = l.start; o.stockEnd = l.end; o.gold = l.gold - l.goldStart; });
  const woodWp = stockWp0.wood, goodsWp = sum(Object.values(stockWp0)) - woodWp;
  D.walkMakers = opening.map(o => o.standing); D.walkHands = opening.map(o => o.hands); D.walkQuest = opening.map(o => o.quest);
  // the gold left at the T1 peak is not idle: T2's price is pinned at its middle row, so its early levels need it (the T2 walkthrough).
  // So no separate tier-upgrade sink (the designer's "gold isnks" idea, D-1046 point 2b): on paper T1's late gold is T2's early gold
  const leftT1 = startGold + lv1.gold * T.WP_TO_GOLD;
  // the Prestige held at the T1 peak over what T1's purchases hold is NOT a sink: it is the headroom T2's price counts on, and held drives
  // the rungs (manpower); reported, not spent
  const presLeft = row(t1.at(-1) + 1).prestige * T.POINTS_PER_WP - sum(t1.map(L => D.t1Plan[L].hold)) * pr.purchase[0]; // D-1165: the T1 levels' holding purchases by half
  D.carry = { goldT1: leftT1, presT1: presLeft };
  D.start = { goldWp: startGold / T.WP_TO_GOLD, woodWp, goodsWp, derivedWood: byGood.wood, openLibrarian: openLibrarian(1), gold: startGold, shortLevels: opening.filter(o => o.short > 1e-9).map(o => o.L), buyGoods, buyGold,
    stock: stockUnits, lows: byGood, raised };
  for (const r of rows) if (r.tier === 1) mo.cover[r.L - 1] = 1;
  // D-1055: the T1 leftover (the surplus column at Lv 4-6: the goods the level ledger holds at the T1 peak) has a consumer: the company over
  // T2 draws it, the same share a merc-week on top of its row's goods at every T2 level (D-1103 point 1348: was all at Lv 7, so a merc drew
  // 4.93 WP there and 4.19 at Lv 8, the designer: "Tf is that negative on level 8???")
  const L7 = T.TIER_START[1], T2L = LEVELS.filter(L => tierOf(L) === 2);
  D.carryGoods = C.twoT1 ? 0 : sum(Object.values(NEED_GOOD).map(g => Math.max(0, opening.at(-1).stockEnd[g] ?? 0))); // the Morale goods (the materials left are the next purchases'; point 1349: T1 draws its row, nothing carried)
  D.carryDraw = D.carryGoods / sum(T2L.map(L => D.weeks[L - 1] * row(L).m));
  for (const L of T2L) mo.drawn[L - 1] += D.carryDraw;
  mo.gets = rows.map((r, i) => r.staffMerc + (r.tier === 1 ? (C.twoT1 ? mo.t1Goods[i] : mo.served[i]) * X1 : r.goodsMerc + (r.tier === 2 ? D.carryDraw : 0)) * mo.cover[i] - mo.unmetAt[i]);
  // point 1348: the items a merc has on at each level (R36): T1 the basic needs served; from T2 its Morale goods filled tier by tier, each
  // lower tier's items (all of T1's seven) first at their own sizes, the rest on its own tier's items
  D.needsOn = rows.map((r, i) => (r.tier === 1 ? [C.twoT1 ? mo.t1Goods[i] : mo.served[i], 0, 0, 0] : mo.fill(mo.drawn[i] - mo.staffShare[i], r.tier))); // the goods part (the workers' share apart)
  D.completeness = D.needsOn.map((n, i) => (sum(n) * mo.inc[0] + mo.staffShare[i]) / (mo.options[rows[i].tier - 1].goods * mo.inc[0] + mo.placeShare[i])); // goods and workers in WP, of every item open to the row's tier and every place
  // R35 (point 1348): a merc's Morale goods and the Morale it gets never fall from one level to the next
  for (const r of rows) if (r.L > 1) { const i = r.L - 1;
    if (mo.drawn[i] < mo.drawn[i - 1] - 1e-9) bad('R35', `Lv ${r.L}: a merc draws ${r2(mo.drawn[i])} WP of Morale goods, under Lv ${r.L - 1}'s ${r2(mo.drawn[i - 1])}`, 'the carry or the staff rows');
    if (mo.gets[i] < mo.gets[i - 1] - 1e-9) bad('R35', `Lv ${r.L}: a merc gets ${r2(mo.gets[i] * T.POINTS_PER_WP)} Morale, under Lv ${r.L - 1}'s ${r2(mo.gets[i - 1] * T.POINTS_PER_WP)}`, 'the carry or the staff rows'); }
  // D-1057 (the designer, verbatim: "pls smoothen the table though, for example, the morale to reach isnt smooth, e.g., 17 -> 24 is 7, then
  // 24 -> 29 back to 5. worst offerender is 60 -> 65 -> 90. 60 -> 70 -> 90 would be much beter because the graph isnt snaky, just convex
  // (convex is fine)."): the Morale to reach L = the greatest convex minorant of what a merc on the row below gets (10 x gets(L - 1), with
  // Lv 1 at 0), floored, its increments never shrinking: every threshold stays reachable (under what the walkthrough's merc gets) and the
  // steps only grow. gets itself snakes where whole staff are hired (a Morale or Prestige staff takes a producer's place) and where T1's
  // need buildings land a level apart (herbs at Lv 3, linen at Lv 5).
  // D-1144: the opening simulation's arguments (tools/balance/opening.mjs); it runs on the written thresholds below and checks them (R118)
  // D-1165: the T1 and T1.5 prices, rates, mixes and purchases bought by the peak (Lv 1-3 buy T1 purchases, Lv 4-6 T1.5's and the T1 ones left)
  const linenSrc = goods.linen.sources.find(x => x.building === 'Tailor' && x.recipe.join() === 'flax') ?? goods.linen.sources[0];
  const simBase = () => ({ linen: { perHand: goods.linen.value / linenSrc.work, flax: 1 - linenSrc.work / goods.linen.value }, C, row, X1, rungs: pr.rungs, manpowerBase: pr.manpowerBase, priceT1: D.cost.half[0], priceT15: D.cost.half[1], weeksAt: L => Math.round(D.weeks[L - 1] * 100) / 100,
    treePer: D.treePerHalf[0], treePer15: D.treePerHalf[1], held1: pr.purchase[0], holdShare: [0, 1].map(h => D.countHalf[h].holding / Math.max(1, D.countHalf[h].all)), t1Bound: HS.tiers[0].level, pools: [0, 1].map(h => D.countHalf[h].all * T.BOUGHT), stepT1: D.stepT1, stepPrice: D.cost.tierStep[0], mixT1: D.matMix[0], mixT15: D.matMix[1], val, needGood: NEED_GOOD, needBuilding: C.needBuilding, matsAt, wagePerW, roomCost: D.cost.room, endWeek: Math.ceil(D.reach[T.TIER_START[1] - 1] + 1e-9) + 8,
    lowUntil: Math.ceil(D.reach[T.TIER_START[1] - 1] - 1e-9), t1End: Math.ceil(D.reach[T.TIER_START[1] - 1] - 1e-9) }); // T1's lows: the goods' until the Market stands, the gold's over T1 with the stall as the cushion (opening.mjs, D-1103 point 625)
  mo.getsAt = [0, 0, ...LEVELS.slice(1).map(L => T.POINTS_PER_WP * mo.gets[L - 2])];
  // D-1132 (D-1103 point 504, the designer: "its fine. if neede you can give 1-2 morale leeways to the leveling requirements"): the
  // leeway. The walkthrough's merc sits within a Morale of most thresholds (the hull touches them), so one everyday moodlet against it
  // (Beside a rival, P.moodlets.kinds.rival: its points x pointShare x the Morale its level needs, rounded, at least 1: the engine's
  // pointsMorale) held it a level. So the level asks what the merc on the row below gets less that moodlet's Morale at its level, at most
  // the designer's LEEWAY_MAX; read on the hull without it (no loop), checked on the written table (R34). D-1133 (D-1103 point 516: "rival
  // should cost fixed moral at 1 i think"): the kind's fixed Morale where it has one (P.moodlets.kinds.rival.morale, the engine's
  // moodletMoraleOf), at every level
  { const MD = C.P.moodlets, rv = MD.kinds.rival, pts = Math.abs(rv.points), raw = convexMinorant(mo.getsAt);
    mo.moodletAt = (f, L) => (rv.morale != null ? Math.abs(rv.morale) : Math.max(1, Math.round(pts * MD.pointShare * (f[Math.max(0, Math.min(f.length - 1, L))] ?? 0))));
    mo.leeway = mo.getsAt.map((_, L) => (L < 2 ? 0 : Math.min(T.LEEWAY_MAX, mo.moodletAt(raw, L - 1))));
    mo.rawForLevel = raw; }
  // point 1350 (the designer: "yes lets keep 10/14", point 607's 5/7 of T1): T2's first level asks at most T1_ASK T1 goods' Morale; the
  // hull then lowers the thresholds around it, their steps still never shrinking
  mo.forLevel = convexMinorant(mo.getsAt.map((g, L) => Math.max(0, Math.min(g - mo.leeway[L], C.twoT1 && L === T.TIER_START[1] ? T.POINTS_PER_WP * X1 * T.T1_ASK : Infinity))));
  // ROOM_RELIC_SHARE of Lv 16's Morale for its anchor relic (the first room relic in the anchors), read from the table as WRITTEN (E-0378 audit:
  // it read the pre-hull table, 112 at Lv 16 against the 107 written, so the room and cell relics did not mirror)
  mo.roomRelicPerPoint = r2((T.ROOM_RELIC_SHARE * mo.forLevel[16]) / T.RELIC_ANCHORS[16].star / D.relicValue(16).bonus); // the average score (0-5): a matching anchor relic scores its star; its Value bonus in the share (E-0382)
  mo.forLevel.forEach((x, L) => { if (L >= 2 && x > mo.getsAt[L] + 1e-9) bad('R34', `Lv ${L} asks ${x} Morale, over the ${r1(mo.getsAt[L])} a merc gets on the row below`, 'the hull'); });
  mo.forLevel.forEach((x, L) => { if (L > 2 && L < mo.forLevel.length - 1 && mo.forLevel[L + 1] - x < x - mo.forLevel[L - 1]) bad('R34', `Lv ${L}: the step to Lv ${L + 1} shrinks`, 'the hull'); });
  mo.forLevel.forEach((x, L) => { if (L > 2 && x <= mo.forLevel[L - 1]) bad('R34', `Lv ${L} asks ${x} Morale, not more than Lv ${L - 1}'s ${mo.forLevel[L - 1]}`, 'WALK_ORDER or the staff rows'); });
  // D-1132: on the table as written, the walkthrough's merc with one everyday moodlet against it (up to LEEWAY_MAX of it) still reaches each level
  mo.forLevel.forEach((x, L) => { if (L >= 2 && mo.getsAt[L] - Math.min(T.LEEWAY_MAX, mo.moodletAt(mo.forLevel, L - 1)) + 1e-9 < x) bad('R34', `Lv ${L}: one everyday moodlet (${mo.moodletAt(mo.forLevel, L - 1)} Morale at Lv ${L - 1}) holds the walkthrough's merc (${r1(mo.getsAt[L])} against ${x})`, 'LEEWAY_MAX'); });
  // D-1144 (D-1103 point 612: "you should have a "simulation" of what the first few weeks look like"): the opening simulation, T1 week by
  // week from the engine's rules (tools/balance/opening.mjs). It sets the written opening: each good's lowest point and the gold's over
  // every biome (R24-R26, R104, R105), a fixed point from the written stock (the decay and the hands follow the stock)
  if (SIM) { const simArgs = { ...simBase(), forLevel: mo.forLevel, };
    const runAll = (stock0, gold0) => BIOS.map(b => simulate({ ...simArgs, stock0, gold0, bio: b }));
    const OUT = new Set([...T.OPENING_OUT.map(n => NEED_GOOD[n]), 'flax']); // flax: the Farm's yield's own input to linen, never a starting good
    D.simZeroArgs = { ...simArgs, stock0: {}, gold0: 0, bio: {} };
    let runs = runAll({}, 0); const goodsL = Object.keys(runs[0].lo).filter(g => g !== 'gold');
    const zeroRuns = runs; // D-1103 point 1336 (the audit): each biome's lowest point from no stock, the winter block's and R105's (was overwritten below with the dips left from the written opening, always 0)
    const units = Object.fromEntries(goodsL.map(g => [g, OUT.has(g) ? 0 : Math.ceil((Math.max(...runs.map(r => -r.lo[g])) / val(g)) * 100 - 1e-9) / 100]));
    const lowUnits = { ...units }; units.wood = Math.max(D.startWood, units.wood ?? 0);
    let g0 = Math.ceil(-Math.min(...runs.map(r => r.lo.gold)) / 5) * 5;
    for (let k = 0; k < 60; k++) { runs = runAll(Object.fromEntries(goodsL.map(g => [g, units[g] * val(g)])), g0);
      let ok = true; for (const g of goodsL) if (!OUT.has(g)) { const dip = -Math.min(0, ...runs.map(r => r.lo[g])); if (dip > 1e-6) { units[g] = Math.ceil(((units[g] * val(g) + dip) / val(g)) * 100 - 1e-9) / 100; ok = false; } }
      const gd = -Math.min(0, ...runs.map(r => r.lo.gold)); if (gd > 1e-6) { g0 += Math.ceil(gd / 5) * 5; ok = false; } if (ok) break; }
    const sim = (D.sim = { ...runs[0], byBiome: runs.map(r => r.lo), stock: units, lowUnits, gold: g0 });
    // the same plan with the reward check at the engine's odds (section 6 point 7), from the written opening: its gold
    { const od = simulate({ ...simArgs, stock0: Object.fromEntries(goodsL.map(g => [g, units[g] * val(g)])), gold0: g0, atOdds: true }), at = w => od.weeks.find(x => x.week === w);
      sim.odds = { low: Math.min(...od.weeks.filter(w => w.week <= simArgs.t1End).map(w => w.gold)), end: at(simArgs.t1End)?.gold ?? null, passed: at(simArgs.t1End) ? runs[0].weeks.find(x => x.week === simArgs.t1End).gold : null }; }
    D.start.raised = Object.fromEntries(goodsL.map(g => [g, units[g] > (lowUnits[g] ?? 0) + 1e-9 && !(g === 'wood' && units[g] === D.startWood)])); // R26 on the simulation (the audit)
    // the written opening (start.stock: the goods the engine starts with; flax, a Farm yield's own good, is not one) and the T1 ledgers' checks read the simulation
    const written = Object.fromEntries(Object.entries(units).filter(([g]) => D.ledgerGoods.includes(g)));
    for (const g of D.ledgerGoods) if (written[g] == null) written[g] = 0;
    D.start = { ...D.start, stock: written, gold: g0, goldWp: g0 / T.WP_TO_GOLD, woodWp: written.wood * val('wood'), goodsWp: sum(Object.entries(written).filter(([g]) => g !== 'wood').map(([g, n]) => n * val(g))), derivedWood: (lowUnits.wood ?? 0) * val('wood'), lows: Object.fromEntries(goodsL.map(g => [g, (lowUnits[g] ?? 0) * val(g)])) };
    D.weekly = sim.weeks.map(w => ({ week: w.week, L: w.L, work: w.work, made: w.made, stock: Object.fromEntries(D.ledgerGoods.map(g => [g, w.stock[g] ?? 0])), gold: w.gold / T.WP_TO_GOLD }));
    D.haltWeeks = sim.weeks.map(w => w.halt);
    D.winter = { ...D.winter, lows: zeroRuns.map(r => Object.fromEntries(D.ledgerGoods.map(g => [g, Math.max(0, -(r.lo[g] ?? 0))]))) };
    D.ledgerCheck = { stockLo: Math.min(...runs.flatMap(r => goodsL.filter(g => !OUT.has(g)).map(g => r.lo[g]))), goldLo: Math.min(...runs.map(r => r.lo.gold)) }; }
  // Terror's table, Morale's three checks (D-1062)
  { const tf = th.forLevel, ga = th.getsAt;
    tf.forEach((x, L) => { if (L >= 2 && x > ga[L] + 1e-9) bad('R38', `Lv ${L} asks ${x} Terror, over the ${r1(ga[L])} a thrall gets on the row below`, 'the hull'); });
    tf.forEach((x, L) => { if (L > 2 && L < tf.length - 1 && tf[L + 1] - x < x - tf[L - 1]) bad('R38', `Lv ${L}: the step to Lv ${L + 1} shrinks`, 'the hull'); });
    tf.forEach((x, L) => { if (L > 2 && x <= tf[L - 1]) bad('R38', `Lv ${L} asks ${x} Terror, not more than Lv ${L - 1}'s ${tf[L - 1]}`, 'the thrall peg'); }); }
  // fed: a merc that eats a fifth of its Food (Drink) item is fed: one basic need of the Lv 1 row's five (the designer's "0.2 per goods").
  // The T1 rows' home cover is 53-70%, so a company playing the table is never short; one well under it is.
  mo.fedShare = r2(1 / BASIC);

  // the paper walkthrough of T1 (balance.md section 0): what a company that plays the table has and gets at each level, and the old numbers' stall
  const qXp = L => D.questXp[L === 1 ? 'easy' : weeklyQuest(L).d] * (1 + D.questXpPerLevel * (L - 1));
  let bought = 0, gold = D.start.gold, stockWp = goodsWp + woodWp;
  // R40: a holding purchase is bought once the Prestige held covers it (the engine's gate); what the held cannot cover yet waits and is
  // bought as the Prestige comes (the tier's hold is read at its peak, the jump level, so the early levels of a tier wait; D-1100 point 16)
  const pg = { inUse: 0, wait: 0 }, presStep = (want, held) => { const tot = want + pg.wait, add = Math.min(tot, Math.max(0, held - pg.inUse)); pg.inUse += add; pg.wait = tot - add; return { inUse: pg.inUse, wait: pg.wait }; };
  D.walk = LEVELS.filter(L => tierOf(L) === 1).map(L => {
    const r = row(L), w = D.weeks[L - 1], scribe = r.pStaff + openLibrarian(L), buys = buysAt(L);
    const drawMerc = mo.drawn[L - 1], made = opening[L - 1].made, short = opening[L - 1].short;
    const out = { L, week: D.reach[L - 1], weeks: w, m: r.m, squad: r.squad, scribe, producers: r.producers - openLibrarian(L), served: mo.served[L - 1], out: mo.out[L - 1], outNeeds: mo.outNeeds[L - 1], unmet: T.POINTS_PER_WP * mo.unmetAt[L - 1], buys, boughtBefore: bought,
      made, drawMerc, itemWp: X1, noLinen: T.POINTS_PER_WP * ((mo.served[L - 1] - (mo.outNeeds[L - 1].includes('Clothing') ? 0 : 1)) * X1 * mo.cover[L - 1] - T.UNMET_ITEMS.Clothing * X1), gets: T.POINTS_PER_WP * mo.gets[L - 1], next: mo.forLevel[L + 1], cover: mo.cover[L - 1],
      held: row(L + 1).prestige * T.POINTS_PER_WP, ...presStep(D.t1Plan[L].hold * pr.purchase[0], row(L + 1).prestige * T.POINTS_PER_WP), goldStart: gold, stockStart: stockWp, short,
      xpNext: D.xpToNext[L], questXp: qXp(L), homeXp: xpWeek(L), limit: pr.limitAt[L - 1],
      // E-0376 round 5 (D-1053): a merc with a gloomy trait (1 or 2 old points; 22% of rolled mercs) gets less than the walkthrough's
      // merc, so it reaches the next level only once the next need building is bought early (a sensible player's answer to a held bar)
      gloomy: [1, 2].map(k => T.POINTS_PER_WP * (mo.gets[L - 1] + (mo.served[L - 1] < T.WALK_ORDER.length ? X1 : 0)) - k * T.TRAIT_SHARE * mo.forLevel[L + 1]), // D-1054: a trait is a share of the next level's Morale
      gloomyBare: [1, 2].map(k => T.POINTS_PER_WP * mo.gets[L - 1] - k * T.TRAIT_SHARE * mo.forLevel[L + 1]) };
    const o = opening[L - 1]; bought += buys; gold += o.gold * T.WP_TO_GOLD; stockWp = sum(Object.values(o.stockEnd));
    out.goldEnd = gold; out.stockEnd = stockWp; out.ledger = { need: o.need, made: o.madeBy, quest: o.fromQuest, pull: o.pull, stall: o.stallBy, start: o.stockStart, end: o.stockEnd };
    return out; });
  // the old numbers (pass 1's first write): every tier-1 item drew the peak's 1.2 WP from Lv 1, a ration 0.025 on top, Lv 2 asked 10 Morale;
  // the game's Lv 1: a quester, a Librarian and one producer of 3, the 15 vegetables' bridge
  { const item = 1.2, m = 3, made = 1, draw = m * item, bridge = 15, weeksFull = bridge / (draw - made), after = (made / draw) * item * T.POINTS_PER_WP;
    D.walkOld = { item, m, made, draw, bridge, weeksFull, full: item * T.POINTS_PER_WP, after, need: 10, xpWeeks: 74 / T.WORK_XP }; }

  // the paper walkthrough of T2 (Lv 7-11; the designer: "once i start reaching T2 im going to spend lots of weeks trying to unlock things",
  // "getting more manpower"): a level at a time, from the row. The company buys PURCHASES[1] a week (the T2 need items, the [+] raising T1
  // goods to T2, toggles, tier upgrades, the rest spread as the tree holds them); it turns on items as its home goods feed them (a merc
  // draws the row's home goods / manpower: the T1 basics at X1, then T2 items or raised T1 goods at X2 each); a rung every RUNG_WEEKS
  // brings the manpower. Gold: the progress less the purchases' gold part; Prestige held against in use. The T2 -> T3 tier upgrades of its
  // producers are T2's gold and Prestige sink, as T1's.
  // The paper walkthrough past T1 (D-1048, D-1049; the designer: "go ahead and balance the rest of the game and tiers then"): a tier at a
  // time from its rows. The company buys PURCHASES[t] a week at the tier's price (need items, the [+] raising lower goods, toggles, tier
  // steps, relic slots, spread as the tree holds them: D.count's kinds / the tier's levels); purchases wait on gold when the progress is
  // short (the price is pinned at the tier's middle) and catch up later, so gold is spent as it comes and carries into the next tier's
  // first buys. A merc draws its row's goods (the producers' and the quest's 1x part in goods); a rung every RUNG_WEEKS brings manpower.
  // D-1165 (D-1103 point 661: "the T2 means its purchase at initial T2", "the "1.5" means its intended to be purchased closer to after you
  // are settled at that tier"): a TX level (the tier's start to its middle) buys the tier's TX purchases, a TX.5 level the TX ones left and
  // then its TX.5 ones, each at its half's price, at its half's rate (D.treePerHalf), out of the half's purchases bought by the peak
  // (BOUGHT of its count). A level whose half has no purchase left buys none (idle: its gold carries); a purchase the gold cannot pay waits
  // (the backlog)
  D.walks = {};
  { let gold = D.walk.at(-1).goldEnd, rungAt = Math.ceil(D.reach[T.TIER_START[1] - 1] / T.RUNG_WEEKS);
    for (const t of [2, 3, 4]) {
      const lv = LEVELS.filter(L => tierOf(L) === t), Xt = mo.inc[t - 1], hX = tierHalf(t), pool = { [hX]: D.countHalf[hX].all * T.BOUGHT, [hX + 1]: D.countHalf[hX + 1].all * T.BOUGHT };
      // D-1103 point 669: each level's weeks split at the boundary: its TX weeks buy TX purchases at the TX rate, its TX.5 weeks the TX ones left
      // then TX.5's at the TX.5 rate; the gold comes in evenly over the level's weeks; a purchase the gold cannot pay waits (the backlog)
      const hw = [sum(lv.map(L => inTX(L))), sum(lv.map(L => D.weeks[L - 1] - inTX(L)))], perL = (k, wTX, w5) => wTX * (D.countHalf[hX].kinds[k] ?? 0) / Math.max(1e-9, hw[0]) + w5 * (D.countHalf[hX + 1].kinds[k] ?? 0) / Math.max(1e-9, hw[1]);
      let backlog = 0; const seg = { pile: null, income5: 0, cost5: null };
      D.walks[t] = lv.map(L => {
        const r = row(L), w = D.weeks[L - 1], wTX = inTX(L), w5 = w - wTX, draw = mo.drawn[L - 1];
        const rungs = Math.floor((D.reach[L - 1] + w) / T.RUNG_WEEKS) - rungAt; rungAt += rungs;
        // the gold in less the stall's goods for the purchases' goods part past the pull's goods, at the markup (D-1087 point 2; E-0383: as the T1 ledger pays it)
        const goldStart = gold, perWeek = (r.goldIn - r.stallGoods * r.mk) * T.WP_TO_GOLD;
        let planned = 0, buys = 0, hold = 0, idle = 0; const by = { [hX]: 0, [hX + 1]: 0 };
        for (const [h, ws] of [[hX, wTX], [hX + 1, w5]]) { if (ws <= 1e-12) continue;
          if (h === hX + 1 && seg.pile == null) { seg.pile = gold; seg.cost5 = pool[hX] * D.cost.half[hX][1] + pool[hX + 1] * D.cost.half[hX + 1][1]; } // the boundary: the TX weeks' gold left, the TX.5 weeks' bill
          gold += ws * perWeek; if (h === hX + 1) seg.income5 += ws * perWeek;
          const p = ws * D.treePerHalf[h], halves = h === hX ? [hX] : [hX, hX + 1], open = sum(halves.map(x => pool[x])), want = Math.min(p + backlog, open);
          planned += p; idle += p + backlog - want;
          let left = want;
          for (const x of halves) { const gp = D.cost.half[x][1], n = Math.min(left, pool[x], Math.max(0, gold / gp)); by[x] += n; gold -= n * gp; pool[x] -= n; left -= n; buys += n; hold += (n * D.countHalf[x].holding) / Math.max(1, D.countHalf[x].all); }
          backlog = left; }
        const h = HS.share[L - 1] < 0.5 ? hX + 1 : hX; // the half that holds most of its weeks (a level with none, Lv 21: past the boundary)
        const heldEnd = (L < T.MAX_LEVEL ? row(L + 1) : r).prestige * T.POINTS_PER_WP, ps = presStep(hold * pr.purchase[t - 1], heldEnd);
        return { L, half: h, wTX, week: D.reach[L - 1], weeks: w, m: r.m, mNext: L < T.MAX_LEVEL ? row(L + 1).m : r.m, rungs, squad: r.squad, mStaff: r.mStaff, pStaff: r.pStaff, producers: r.producers,
          planned, buys, by, backlog, idle, poolLeft: { ...pool }, needs: perL('need', wTX, w5), toggles: perL('toggle', wTX, w5), tiers: perL('tier', wTX, w5), relics: perL('relic', wTX, w5), itemsOn: D.needsOn[L - 1][t - 1], draw, Xt,
          eff: { target: r.eff, steps: smooth(T.STEPS, L), toggles: smooth(T.TOGGLES, L), relics: smooth(T.RELICS, L), gold: smooth(T.GOLD_LEVELS, L), presBonus: presBonus(L), presGold: smooth(T.GOLD_LEVELS, L) - presBonus(L) }, // D-1103 point 1189: a Prestige building's gold levels less its bonus
          gets: T.POINTS_PER_WP * mo.gets[L - 1], next: mo.forLevel[L + 1] ?? null, goldStart, goldEnd: gold,
          held: heldEnd, inUse: ps.inUse, wait: ps.wait, share: r.share, pShare: r.pShare, sShare: r.sShare, limit: pr.limitAt[L - 1] }; });
      // D-1165: the halves' gold, shown (not a rule): the gold left at the boundary, the gold the TX.5 weeks have (that and their own income),
      // and what the purchases left at the boundary cost in gold if bought as the gold allows; the weeks a half's rate finds nothing to buy
      const W = D.walks[t];
      D.walkHalves = D.walkHalves ?? {};
      D.walkHalves[t] = { pile: seg.pile ?? gold, income: seg.income5, have: (seg.pile ?? gold) + seg.income5, cost: seg.cost5 ?? 0, short: Math.max(0, (seg.cost5 ?? 0) - (seg.pile ?? gold) - seg.income5),
        idle: sum(W.map(w => w.idle)), idleWeeks: sum(W.map(w => (w.planned > 1e-9 ? (w.weeks * w.idle) / w.planned : 0))), leftAtPeak: W.at(-1).poolLeft[hX] + W.at(-1).poolLeft[hX + 1], goldAtPeak: W.at(-1).goldEnd,
        backlogAtPeak: W.at(-1).backlog };
    }
    D.walk2 = D.walks[2]; }
  // R40's check: in use never over held (the gate), and at each tier's peak (the jump level the hold is read at) the waiting purchases are
  // bought: at most one purchase's Prestige still waits
  for (const w of [...D.walk, ...D.walks[2], ...D.walks[3], ...D.walks[4]]) {
    if (w.inUse > w.held + 1e-6) bad('R40', `Lv ${w.L}: Prestige in use ${Math.round(w.inUse)} over held ${Math.round(w.held)} on the walkthrough`, 'the Prestige a purchase holds');
    if (T.TIER_PEAK.includes(w.L) && w.wait > pr.purchase[tierOf(w.L) - 1] + 1e-6) bad('R40', `Lv ${w.L} (T${tierOf(w.L)}'s peak): ${Math.round(w.wait)} Prestige of purchases still wait for the Prestige held`, 'the Prestige a purchase holds (the peaks, R40)'); }
  pr.waitMax = [1, 2, 3, 4].map(t => Math.max(0, ...[...D.walk, ...D.walks[2], ...D.walks[3], ...D.walks[4]].filter(w => tierOf(w.L) === t).map(w => w.wait / pr.purchase[t - 1]))); // the most purchases waiting on Prestige in a tier

  // ---------------------------------------------------------- 11. the Contracts Office, from the peg (pinned at each tier's middle level)
  D.supplyMult = [...T.SUPPLY_MULT]; // D-1103 point 1497: pinned (D-1085's halfway between value and the old 1.5 / 2 / 3 / 4 stall)
  D.office = D.mid.map((r, i) => {
    const S = r.side / T.OFFERS[i], bundle = S / (D.supplyMult[i] - 1); // a good of the office's own tier
    return { tier: i + 1, L: r.L, side: r.side, offers: T.OFFERS[i], S, supplyWp: [r1(bundle * (1 - T.SUPPLY_SPREAD)), r1(bundle * (1 + T.SUPPLY_SPREAD))], loanFeeMult: r2((r.p + S) / r.base), buyerMult: r2(1 + S / D.priceWp[i]), targetEff: r3(r.eff) }; // D-1103 point 1014: no officeW (the office has no toggles)
  });

  // S an offer at every level (the engine reads it at the board's threat level, D-1035): the peg on the weekly quest's surplus, whether or not
  // the walkthrough has bought the office by then (D-1053: the row's side column is 0 before WALK_OFFICE, which made a Lv 1 offer pay its floor only)
  D.surplusWp = rows.map(r => r1((T.SIDE_PEG * Math.max(0, r.wq.expected)) / T.OFFERS[r.tier - 1]));
  for (const r of rows) if (r.side > Math.max(0, r.wq.expected) + 1e-9) bad('R46', `Lv ${r.L}: side incomes ${r2(r.side)} WP over the quest's spendable surplus ${r2(r.wq.expected)}`, 'SIDE_PEG');
  // D-1103 point 1355 (the designer: "everything that matters should go rom the core balancing table. its a TABLE not a curve. pls put the
  // table in game"): every level's row is written, so the game reads the table and draws no line between the macro rows
  D.effTarget = LEVELS.map(L => [L, r4(EFF(L))]);
  D.stepTarget = LEVELS.map(L => [L, r4(smooth(T.STEPS, L))]); // D-1103 point 1014

  // ---------------------------------------------------------- 12. Effectiveness sources
  const ef = (D.eff = { tierStep: T.STEPS[6], toggleNet: T.TOGGLE_NET, toggleShown: T.TOGGLE_SHOWN, goldLevelPct: T.GOLD_LEVEL_PCT, bonusEff: C.P.prestige.bonusEff, bonusHalf: PBH });
  // D-1103 point 1189: a Prestige building's split beside it: its gold levels less presBonus, the unique bonus's half (bonus) in their place
  ef.split = T.TIER_PEAK.map(L => ({ L, target: EFF(L), steps: smooth(T.STEPS, L), toggles: smooth(T.TOGGLES, L), relics: smooth(T.RELICS, L), gold: smooth(T.GOLD_LEVELS, L), presGold: smooth(T.GOLD_LEVELS, L) - presBonus(L), bonus: presBonus(L) }));
  for (const s of ef.split) if (Math.abs(s.steps + s.toggles + s.relics + s.gold - s.target) > 1e-9) bad('R17', `Lv ${s.L}: the sources sum to ${Math.round((s.steps + s.toggles + s.relics + s.gold) * 100)}%, the target is ${Math.round(s.target * 100)}%`, 'the split rows');
  for (const s of ef.split) if (Math.abs(s.steps + s.toggles + s.relics + s.presGold + s.bonus - s.target) > 1e-9 || s.presGold < -1e-9) bad('R17', `Lv ${s.L}: a Prestige building's sources sum to ${Math.round((s.steps + s.toggles + s.relics + s.presGold + s.bonus) * 100)}% (gold levels ${Math.round(s.presGold * 100)}%), the target is ${Math.round(s.target * 100)}%`, 'GOLD_LEVELS, P.prestige.bonusEff');
  // D-1046 (the designer: "in level 11 relic share 5* its like 1 star relic. 20% is like TWO three star relics, one in the building, one in
  // the merc, each contributing 10%. same with 45%."): each anchor's relics' share / its relics is one relic's Effectiveness at its star;
  // the star table is the quadratic through the three anchors (1★ 5%, 3★ 10%, 5★ 22.5%), every star giving something. The room relic
  // gives its merc the same at the same star: its working levels a star = a 3★ relic's share x base WP at Lv 16 / 3.
  // D-1179, D-1103 point 711: no building holds a relic; one relic on its unit carries the anchor's whole share (RELIC_ANCHORS n 1, was
  // building + room at n 2), so a staffed building's Effectiveness through its workers is as before; staffless buildings lose theirs
  ef.relic = Object.keys(T.RELIC_ANCHORS).map(Number).map(L => ({ L, ...T.RELIC_ANCHORS[L], each: smooth(T.RELIC_SHARE, L) / T.RELIC_ANCHORS[L].n }));
  { const [p1, p2, p3] = ef.relic, A = [[1, p1.star, p1.star ** 2], [1, p2.star, p2.star ** 2], [1, p3.star, p3.star ** 2]], y = [p1, p2, p3].map(a => a.each / D.relicValue(a.L).bonus); // E-0382: the anchor's whole effect is its share, the Value bonus in it
    const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    const d = det(A), coef = [0, 1, 2].map(k => det(A.map((row, i) => row.map((v, j) => (j === k ? y[i] : v)))) / d);
    ef.relicByStar = [1, 2, 3, 4, 5].map(st => r3(coef[0] + coef[1] * st + coef[2] * st * st));
    ef.relicByStar.forEach((x, i) => { if (!(x > 0) || (i && x < ef.relicByStar[i - 1])) bad('R72', `a ${i + 1}★ relic gives ${Math.round(x * 100)}%`, 'RELIC_ANCHORS'); });
    // a working level is INCREMENT WP (D-1059: the 1.0 increment's conversion gave a 3★ room relic 5% at Lv 16, not its anchor's 10%)
    const mid = ef.relic[1]; ef.roomSkillTenths = Math.round((10 * mid.each * BASE(mid.L)) / (mid.star * T.INCREMENT));
    // the engine (roster roomSkillTenths) gives the star table's share x the merc's base WP / INCREMENT working levels at its level: the
    // building relic's share at every level (D-1059)
    // D-1061: in WP, ÷ (1 + E) at the row (the working levels are multiplied by the building's Effectiveness): room = building relic's WP
    ef.roomAt = ef.relic.map(a => { const E = EFF(a.L), lv = Math.round((10 * ef.relicByStar[a.star - 1] * BASE(a.L)) / (T.INCREMENT * (1 + E))) / 10; return { L: a.L, star: a.star, room: (lv * T.INCREMENT * (1 + E)) / BASE(a.L), building: ef.relicByStar[a.star - 1] }; }); }
  // D-1062: a Combat or Magic quality is not multiplied by building Effectiveness: the star's share of the merc's damage on the level table
  // the combat-odds targets are tuned on (fight.table: a battle skill's working level x mercDps ratio, 1.2): ln(1 + share) / ln(1.2) levels
  { const t = C.P.fight.table, g = t[1].mercDps / t[0].mercDps; ef.roomCombat = ef.relicByStar.map(x => Math.round((10 * Math.log(1 + x)) / Math.log(g)) / 10); ef.fightStep = r2(g); }
  ef.relicsFrom = tierOf(Number(Object.keys(T.RELICS).find(L => T.RELICS[L] > 0))); // the tier whose row first needs the relics' share (D-1179: no slot opens; the Reliquary opens the Relic menu at T1)
  // every output toggle in the tree: what one worker's building draws a week at each step, at that step's tier's middle level. A step is
  // a tier (T2 / T3 / T4: net 25 / 37.5 / 50%, D-1238); a toggle starts at its own tier's step and is raised a tier with the building's supplies upgrade
  ef.toggles = C.buildings.flatMap(b => b.nodes.filter(n => n.kind === 'toggle' && !n.item).map(n => {
    const W = L => BASE(L), g = n.consumes[0]; // D-1103 point 1014: only buildings with workers have toggles (one worker's base work)
    return { building: b.name, name: n.label, tier: n.tier, good: g, goodTier: goods[g]?.tier, W: W(T.TIER_MID[n.tier - 1]), units: [2, 3, 4].map(step => (step >= n.tier ? r2((T.TOGGLE_NET[step - 2] * W(T.TIER_MID[step - 1])) / val(g)) : null)) };
  }));
  for (const t of ef.toggles) for (const u of t.units.filter(x => x != null)) if (!(u >= T.TOGGLE_MIN && u <= 60)) bad('R18', `${t.building}'s ${t.name} draws ${u} ${t.good} a week on one worker`, `${t.good}'s unit (R79)`); // every step (D-1103 point 977: was the first step's only)

  // ---------------------------------------------------------- 13. what else reads a point of work or an old Morale point
  const mid2 = row(T.TIER_MID[1]);
  // D-1113: geometric from 1★ INJURY_FIRST to 5★ the weekly quest's cap at MAX_LEVEL (floored: that quest deals 5★), one ratio a half star
  const injuryTop = Math.floor(injuryCap(weeklyDiff(T.MAX_LEVEL)) * quest(weeklyDiff(T.MAX_LEVEL), T.MAX_LEVEL).budget * T.WP_TO_GOLD);
  const injuryFees = Array.from({ length: 9 }, (_, i) => (i === 8 ? injuryTop : Math.floor(T.INJURY_FIRST * (injuryTop / T.INJURY_FIRST) ** (i / 8))));
  D.misc = {
    wagePerW, // section 2 (the thrall peg reads the wage): WAGE_SHARE of progress at the T2 middle level
    // training is progression: a Trainer's week buys what a purchase buys. A T2 tier step on a one-worker building pays back in
    // price / (step x base WP) weeks; a skill level (+1 base WP at the row's Effectiveness) is worth that many weeks of its gain
    trainPayback: D.priceWp[1] / (T.STEPS[6] * mid2.base), // D-1055: a skill level is +INCREMENT base WP (was +1 under the 1.0 increment)
    trainXpPerWp: r1(D.skillXpToNext[mid2.L] / ((D.priceWp[1] / (T.STEPS[6] * mid2.base)) * T.INCREMENT * (1 + mid2.eff))), traineeXp: r1(D.xpToNext[mid2.L] / ((D.priceWp[1] / (T.STEPS[6] * mid2.base)) * T.INCREMENT * (1 + mid2.eff))),
    // D-1112, D-1113: an injury's fee by star, geometric from 1★ INJURY_FIRST to 5★ the weekly quest's injury cap (INJURY_CAP_SHARE x
    // (1 - 1/mult) of its whole reward) at MAX_LEVEL, the weekly quest being its tier's difficulty (T1 easy .. T4 nightmare). `bill`: one down's fee (R95: a balanced quest
    // costs about one) as a share of the weekly quest's reward and of its won profit, Lv 1 to 21 (inside the quest's pay, as before)
    injuryFee: injuryFees,
    injuryBill: LEVELS.map(L => { const d = weeklyDiff(L), q = quest(d, L), gold = q.budget * T.WP_TO_GOLD, star = dealtStar(injuryFees, d, gold), fee = injuryFees[(star - 1) * 2]; return { L, d, star, fee, reward: Math.round(gold), ofReward: fee / gold, ofProfit: fee / (q.win * T.WP_TO_GOLD) }; }),
    innRowPerOutput: 1, // the designer (D-0668): "1star should be gone by wp 4, 1.5 by wp 8": one row a point of work (D-1057)
    forgeNeed: (() => { const lo = BASE(3), hi = BASE(15) * (1 + 3 * T.OLD_FORGE_MODS.tierStep + 3 * T.OLD_FORGE_MODS.upgrade); return [0, 1, 2, 3, 4].map(i => r1(lo * (hi / lo) ** (i / 4))); })(), // its own written method: 1★ a skill-3 Forger in a bare Forge, 5★ a skill-15 one with every step and upgrade
    // D-1103 point 1380 (BT-026; D-0521: "the sizes are the balancer's"): the world level after k rungs paid is the table's level where the
    // paper pays rung k (its week on the level reach, between two levels by the week), so the board follows the table however the rungs
    // are spaced (the old even spread, (MAX_LEVEL - 1) / rungs a rung, lagged mid-game once the rungs followed the manpower steps); a rung
    // the table never pays (T5's beyond rungs) reads MAX_LEVEL
    worldByRung: pr.rungs.map((_, k) => { const w = pr.rungPay[k]; if (w == null || !(w < D.reach[T.MAX_LEVEL - 1])) return T.MAX_LEVEL;
      const i = Math.max(0, D.reach.findLastIndex(x => x <= w + 1e-9)); return r2(Math.min(T.MAX_LEVEL, i + 1 + (w - D.reach[i]) / ((D.reach[i + 1] ?? Infinity) - D.reach[i]))); }),
    traitScale: mo.oldPoint,
  };
  // E-0380: from Lv 3: the Lv 1-2 rows' wages are paid by the opening's gold (counted on its gold ledger, the starting gold its lowest point;
  // D-1045: the opening pays the Lv 1-2 rows), not by progress
  for (const r of rows) { const wages = (r.m * Math.round(D.misc.wagePerW * r.base)) / T.WP_TO_GOLD; r.wages = wages; if (r.L > 2 && wages > 0 && wages > 0.2 * r.progress) bad('R55', `Lv ${r.L}: wages ${r1(wages)} WP a week are ${Math.round((100 * wages) / r.progress)}% of progress`, 'WAGE_SHARE'); }
  // Tiles (D-1066, the designer: "for tile i suggest non exponential / derived price, just a base plus linear increase, basically formality
  // price. othewrise it RESTRICTS playstyle that wants to hyper focus on a certain gods"; "but shouldn't be too cheap either"): a building's
  // bought tile k costs base + step x k gold. The base = a tile's own week of work at Lv 1 (1 base WP, WP_TO_GOLD gold); the step
  // TILE_STEP_GOLD (Claude's). Shown: what a building holding the whole company's producers pays for its tiles at each tier's peak (the
  // hyper-focused case), against that tier's one price.
  D.tile = { base: T.WP_TO_GOLD * BASE(1), step: T.TILE_STEP_GOLD };
  D.tile.focus = T.TIER_PEAK.map((L, i) => { const r = row(L), n = Math.max(0, Math.ceil(r.producers * BASE(L) - 1e-9) - C.P.base.tile.start), last = D.tile.base + D.tile.step * Math.max(0, n - 1);
    return { L, tiles: n, last, total: n * D.tile.base + D.tile.step * (n * (n - 1)) / 2, purchases: (n * D.tile.base + D.tile.step * (n * (n - 1)) / 2) / D.priceGold[i] }; });

  // ---------------------------------------------------------- 15. loot (E-0382 step 4; loot.md, D-1097 to D-1099)
  const lo = (D.loot = {});
  const weeksAt = L => D.weeks[L - 1], tierWk = t => sum(LEVELS.filter(L => tierOf(L) === t).map(weeksAt));
  // the office's loot a week (loot.md "Other sources"): a Supply pays COIN_SHARE.easy of its price in gold and the rest as an easy pull (D-1100); its price is its
  // bundle (S / (m - 1), section 11) x m = S x m / (m - 1); the tier's offers split evenly over its kinds (contracts.kindWeights 1 : 1)
  lo.office = rows.map(r => { const bt = C.P.contracts.byTier[r.tier - 1], kinds = bt.kinds, kw = C.P.contracts.kindWeights ?? {};
    const share = kinds.includes('supply') ? (kw.supply ?? 1) / sum(kinds.map(k => kw[k] ?? 1)) : 0, m = D.supplyMult[(bt.goodTier ?? r.tier) - 1];
    const S = r.side / T.OFFERS[r.tier - 1], price = S > 0 ? (S * m) / (m - 1) : 0, n = r.side > 0 ? T.OFFERS[r.tier - 1] * share : 0;
    return { n, price, v: lootWp('easy', price * (1 - T.COIN_SHARE.easy), r.L) }; }); // D-1100: a request pays easy's gold share, the rest to the loot engine
  // the tickets a week from loot at each level: the weekly quest's pull (won or banked: payF) + the office's Supplies' pulls
  lo.week = rows.map((r, i) => { const o = lo.office[i]; return { rec: r.wq.rec + o.n * o.v.rec, cap: r.wq.cap + o.n * o.v.cap, mat: r.wq.mat + o.n * o.v.mat, box: r.wq.box + o.n * o.v.box }; });
  lo.game = Object.fromEntries(['rec', 'cap', 'mat', 'box'].map(k => [k, sum(rows.map((r, i) => weeksAt(r.L) * lo.week[i][k]))]));
  lo.matByTier = [1, 2, 3, 4].map(t => sum(rows.filter(r => r.tier === t).map(r => weeksAt(r.L) * lo.week[r.L - 1].mat)));
  // the ladder's tickets (base/ladder.ts rung(): rung 0 a recruit, every cycle's prize relic / captive / recruit; the first two unit
  // tickets recruits; a captive a recruit while no pens stand; D-1178: the first relic prize a finished relic, the later ones relic
  // tickets, the `mat` count), paid on the paper's rung weeks
  { const Lad = C.P.prestige.ladder, end = D.reach[T.MAX_LEVEL - 1];
    // D-1103 point 1358: the prizes on the main rungs (each +1 of the limit), rung 0 the first; the n-th prize after it prizes[n % 3]
    // D-1103 point 1362: rung 0 is a main rung like the rest; the first recruit is its own rung (pr.recruitRung), counted as the first unit ticket
    const main = k => (pr.rungs[k]?.[1] ?? 0) > 0, before = k => pr.rungs.slice(0, k).filter((r, j) => main(j) && j !== pr.recruitRung).length; // point 1365: the recruit's rung, a main rung, deals none of the cycle
    const lvAt = t => LEVELS.filter(L => D.reach[L - 1] <= t + 1e-9).at(-1);
    // D-1099 points 23, 25: past the first recruitTickets unit tickets a recruit prize is a lootbox worth a week of progress where it lands
    // (the row's progress x WP_TO_GOLD at the level the paper reaches the rung), its star by that level's tier row (1★ Lv 1, 2★ 6, 3★ 11, 4★ 16, 5★ 21)
    const starAt = L => [1, 6, 11, 16, 21].filter(x => L >= x).length, weekWorth = L => Math.round(row(L).progress * T.WP_TO_GOLD);
    lo.prizeBoxes = [];
    let firstRelic = true; lo.ladder = { rec: 0, cap: 0, mat: 0, relic: 0, box: 0, byTier: [1, 2, 3, 4].map(() => ({ rec: 0, cap: 0, mat: 0, relic: 0, box: 0 })) };
    pr.rungPay.forEach((wk, k) => { if (wk > end + 1e-9) return; const un = lootUnlocks(lvAt(wk)), t = tierOf(lvAt(wk));
      let kind = null;
      if (k === pr.recruitRung) kind = 'rec';
      else if (main(k)) { const n = before(k), dealt = Lad.prizes[n % Lad.prizes.length], tickets = 1 + Array.from({ length: n }, (_, i) => Lad.prizes[i % Lad.prizes.length]).filter(x => x !== 'relic').length;
        kind = dealt === 'relic' ? 'mat' : /* D-1103 point 1168: every relic prize a relic Unknown */ tickets < Lad.recruitTickets || (dealt === 'captive' && !un.pens) ? 'rec' : dealt === 'captive' ? 'cap' : 'box';
        if (kind === 'box') { const L = lvAt(wk); lo.prizeBoxes.push([k, starAt(L), weekWorth(L)]); }
        if (dealt === 'relic') firstRelic = false; }
      if (kind) { lo.ladder[kind]++; lo.ladder.byTier[t - 1][kind]++; } });
    // D-1103 point 333 (R87): the consumable rungs' rewards are a fixed table, written by E-0406 rewards.mts (P.prestige.ladder.rewards)
    // D-1103 point 1149 (the designer: "prestige ladder should give more lootboes instead of gneric rewards"): the table's Skill XP rungs
    // are lootboxes, each its star by the level the paper reaches that rung (the prize boxes' rule); E-0406 xpboxes.mts reads this list
    lo.rungStar = pr.rungPay.map(wk => starAt(lvAt(Math.min(wk, end))));
  }
  // the targets a game (D-1098 point 37, D-1099 points 9 and 11):
  // - recruits: the manpower the rows add over the game (the Lv 21 row less the starters) x RECRUIT_FACTOR (2.5, D-1169) less the ladder's
  //   recruits (the Inn is a choice the walkthrough does not staff: a Recruiter's week bought instead of a producer's);
  // - captives: half the recruits (D-1099 point 11, the designer: "lets put captive tickets per game to be half of mercs for now"), read on
  //   the loot's recruits (the ladder's own captive prizes are its outside bonus);
  // - relics (D-1178: the relic tickets, the `mat` count; D-1179): one relic a unit, not a slot: the mercs on the manpower row (the row holds
  //   no thralls: they hold one from the Reliquary's tier 2, outside the row as the thrall option is), RELICS_PER_MERC (1.5, D-1103 point
  //   1073) relics a merc, each refilled at every anchor's
  //   higher star (RELIC_ANCHORS: 1★ T2, 3★ T3, 5★ T4), from T1, less the Reliquary's tickets and the ladder's relic tickets, each tier.
  //   The Reliquary's (Claude's reading of "less the Reliquary's"): one Relic Hunter every week (the auto-player staffs it, D-1179; its hand is
  //   off the row, as the captive route's Trafficker), its ticket's star by the Inn's rule (R70: IR = k x the row's base WP x its whole
  //   Effectiveness, toggles on) on the loot table's relic row; a ticket fills a unit's refill only at the anchor's star or above (the
  //   anchor's own count reads its star), so its tickets a tier = its weeks there x the odds of that star or above
  lo.relicsAt = [1, 2, 3, 4].map(t => { const Lp = T.TIER_PEAK[t - 1], a = T.RELIC_ANCHORS[Lp]; return a ? T.RELICS_PER_MERC * row(Lp).m : 0; }); // point 1073
  { const relRow = C.loot.rows.find(r => r.row === 'relic'), cells = relRow ? Object.keys(relRow.cells).map(Number).sort((a, b) => a - b) : [];
    const starAt = t => { if (!cells.length) return 1; const c = t < cells[0] ? cells[0] : t > cells.at(-1) ? cells.at(-1) : cells.filter(x => x <= t).at(-1); const o = relRow.cells[c]?.[0]; return o && o.star != null ? o.star : 1; };
    const mE = L => 1 + EFF(L) + (T.TOGGLE_SHOWN - 1) * smooth(T.TOGGLES, L), k = r3(T.INN_IR_TOP / (BASE(T.MAX_LEVEL) * mE(T.MAX_LEVEL)));
    const atLeast = (L, star) => tierOdds(C.P.loot.base.map(x => x / 100), 12, k * BASE(L) * mE(L)).reduce((a, p, tt) => a + (p > 0 && starAt(tt) >= star ? p : 0), 0);
    lo.reliquary = [0, 0, 0, 0]; void atLeast; } // D-1236: the Reliquary deals no relic ticket (no Artisan, no weekly relic)
  const fT = 1; // D-1178: relic tickets deal from T1
  // D-1169 (D-1103 point 676, the designer: "loot tables (eg the one used for quests) should give more recruits" ... "factor is like 2-3"): the
  // manpower the rows add x RECRUIT_FACTOR (the losses and the choice: a merc who dies or leaves, a recruit that does not fit); the captives
  // stay half the manpower's own count (D-1099 point 11), not the factored one (Claude's reading)
  const grow = Math.max(0, row(T.MAX_LEVEL).m - T.STARTERS);
  lo.target = { rec: Math.max(0, grow * T.RECRUIT_FACTOR - lo.ladder.rec) };
  lo.target.cap = 0.5 * Math.max(0, grow - lo.ladder.rec);
  lo.target.mat = sum([1, 2, 3, 4].filter(t => t >= fT).map(t => Math.max(0, lo.relicsAt[t - 1] - lo.ladder.byTier[t - 1].mat))); // D-1103 point 710: the Reliquary sits outside the count, as the Inn (R69); each tier floored at 0
  // the captive weight fits the ruling's ratio on the recruits loot deals (at the box floor both rows are drawn only in boxes, where their
  // weights' ratio splits the tickets)
  // the fit: each weight x target / count (the count is about its row's share at the rarities it competes at), iterated with the passes
  const W0 = LM?.weights ?? Object.fromEntries(C.loot.rows.map(r => [r.row, r.weight]));
  // R61 (D-1100 point 14, the designer: "boxs should appear as reward like 10% of the time or less"): the box row's weight is fitted so no
  // difficulty deals a box in more than BOX_SHARE of its quests (a won card's pull) at any level the board deals it, nor a Supply in more
  // than that of its pulls
  // Every level the board deals a difficulty (from the engine's unlock, D.boardFrom: its War Room upgrade's tier, bought in that tier), not
  // only where the walkthrough plays it. A rarity whose only fitting thing is a box rolls down (D-1100 point 28), so no box is forced
  lo.boxAt = Object.keys(T.QUEST).flatMap(d => LEVELS.filter(L => L >= D.boardFrom[d]).map(L => { const lt = quest(d, L).loot; return { d, L, rate: lt.box, forced: lt.boxF ?? 0 }; }));
  lo.boxAt.push(...lo.office.map((o, i) => ({ d: 'supply', L: i + 1, rate: o.n > 0 ? o.v.box : 0, forced: o.n > 0 ? o.v.boxF ?? 0 : 0 })));
  lo.boxMax = lo.boxAt.filter(x => x.forced < T.BOX_SHARE).reduce((a, x) => (x.rate > a.rate ? x : a), { rate: 0, forced: 0 });
  // the weight that brings the highest of the cases a weight can bring under BOX_SHARE to it (the chosen part scales with the weight)
  lo.boxMax.scale = (T.BOX_SHARE - lo.boxMax.forced) / Math.max(1e-9, lo.boxMax.rate - lo.boxMax.forced);
  lo.boxOver = lo.boxAt.filter(x => x.rate > T.BOX_SHARE * 1.03);
  lo.next = { recruit: W0.recruit * (lo.target.rec / Math.max(1e-9, lo.game.rec)) , captive: W0.captive * (lo.target.cap / Math.max(1e-9, lo.game.cap)), relic: W0.relic * (lo.target.mat / Math.max(1e-9, lo.game.mat)), box: W0.box * lo.boxMax.scale };
  // a weight's floor: a ten-thousandth of a plain row's (1). Inside a lootbox (no gold, no box) the rows above Uncommon+ are only tickets, the
  // relic and items, so where no item fits a ticket is drawn whatever its weight: the box contents alone deal a count no weight lowers
  lo.floor = 1e-4;
  for (const k of Object.keys(lo.next)) lo.next[k] = Math.max(k === 'captive' ? 1e-7 : lo.floor, Math.round(lo.next[k] * 1e7) / 1e7);
  // at the floor: the weight fell by a quarter and its count by under 2% (the box contents' count): straight to the floor
  if (PREVFIT) for (const [k, kk] of [['rec', 'recruit'], ['cap', 'captive'], ['mat', 'relic']]) if (kk !== 'captive' && lo.game[k] > lo.target[k] && W0[kk] < 0.75 * PREVFIT.w[kk] && lo.game[k] > 0.98 * PREVFIT.game[k]) { lo.next[kk] = lo.floor; if (kk === 'recruit') lo.next.captive = Math.max(1e-7, lo.next.captive * (lo.floor / W0.recruit)); }
  PREVFIT = { w: W0, game: lo.game };
  if (!LM) lo.next = { recruit: W0.recruit, captive: W0.captive, relic: W0.relic, box: W0.box }; // the first pass has no model: no counts yet
  if (LM && Math.abs(lo.boxMax.rate - T.BOX_SHARE) <= 0.03 * T.BOX_SHARE) lo.next.box = W0.box; // the deadband (as the tickets')
  // round 3 (the audit): a deadband, so a fresh apply re-derives the weights it wrote: a count within 3% of its target keeps its weight (the written weights carry 3 figures)
  if (LM) for (const [k, kk] of [['rec', 'recruit'], ['cap', 'captive'], ['mat', 'relic']]) { const tg = lo.target[k]; /* D-1169: the captives' own target (half the manpower's count), not half the factored recruits */ if (Math.abs(lo.game[k] - tg) <= 0.03 * Math.max(1e-9, tg)) lo.next[kk] = W0[kk]; }
  D.lootFit = { next: lo.next };
  { const tot = lo.game.rec + lo.game.cap + lo.game.mat; D.unknownKinds = { recruit: r2((100 * lo.game.rec) / tot), captive: r2((100 * lo.game.cap) / tot), relic: r2((100 * lo.game.mat) / tot) }; } // the kinds' shares of the tickets loot deals a game (relics.ts drawKind)
  lo.weights = W0;
  lo.atFloor = [];
  lo.capOf = lo.target.cap; // D-1169: the captive fit's own target, half the manpower the rows add (not the factored recruits)
  if (LM) for (const [k, kk] of [['rec', 'recruit'], ['cap', 'captive'], ['mat', 'relic']]) if (Math.abs(lo.game[k] - (k === 'cap' ? lo.capOf : lo.target[k])) > 0.05 * Math.max(1, lo.target[k])) {
    if (W0[kk] <= 1e-3 && lo.game[k] > (k === 'cap' ? lo.capOf : lo.target[k])) lo.atFloor.push({ kind: kk, game: lo.game[k], target: lo.target[k] });
    else bad('R63', `${kk} tickets a game from loot ${r1(lo.game[k])}, the rows need ${r1(lo.target[k])}`, 'the ticket weights (the fit)'); }
  // the loot's place in the key table (balance.md section 0's last rule): a quest reward, inside the quest's budget; its goods at home value
  // pay the purchases' goods part first (keyRow), the gold half and the pull's gold the gold part; tickets and items progress in kind
  lo.rows = rows.map(r => ({ L: r.L, d: r.wq.d, half: r.wq.budget * (1 - r.wq.share), coin: r.wq.coin, loot: r.wq.loot, payF: r.wq.payF, gold: r.wq.goldPart, goods: r.wq.goods, kind: r.wq.kind, goodsPart: T.GOODS_SHARE * r.spendable, stall: r.stallGoods, morale: r.mGoods }));
  // the box rungs (D-1099 point 4): a box of each star at the key table's star row (Lv 1 / 6 / 11 / 16 / 21, D-1097 point 20's tier rows),
  // after the last rung the paper pays by that level's reach; worth one purchase of the level's tier (the ladder's prize peg: a ticket's
  // and a relic's worth, balance-numbers.md "Derived"), so a bonus the size of one of that stage's buys
  lo.boxes = [1, 2, 3, 4, 5].map(star => { const L = [1, 6, 11, 16, 21][star - 1], wk = D.reach[L - 1];
    const after = Math.max(0, pr.rungPay.filter(w => w <= wk + 1e-9).length - 1);
    // D-1101 (a fresh audit: the box placed midway between two rungs paid a level late, the 1★ at Lv 3, the 2★ at Lv 7): its Prestige is
    // the held at its level's reach, so it pays the week that level is reached (at least 1: the first Prestige made, so the 1★ box is won in play, not at setup)
    const at = Math.max(1, Math.floor(pr.held[L - 1] + 1e-9));
    return { after, at, star, worth: Math.round(row(L).progress * T.WP_TO_GOLD), L, week: wk }; }); // D-1099 point 23: a week of progress where it lands
  // the Broker's Hall (captives.md section 4): a request's budget = the ask's training WP x the multiplier x (1 + the row's E: the engine's
  // rowPay, the Hall upgraded on schedule); its bonus over the captive's full price (mult - 1) x the ask's WP a week of its Trainers' work
  // D-1103 point 1014: the Hall has no toggles, so no W of its own (was lo.broker, its toggles' W by tier)
  // the captive request's budget (captives.md section 4, D-1096 section 30): an easy ask of two lessons to L (Obedience and one skill), each
  // XP(L) = w(L) x 10 x (WP(L) - WP(1)) (the skill XP table, w(L) 2 / 3 / 4 weeks at Lv 1 / 11 / 21), so its training WP = 2 XP(L) / 10 at
  // 10 XP a WP; budget = that x 1.75 x (1 + the Hall's E, the row's target); the bonus over the captive's price (mult - 1) x the ask;
  // its weeks the lessons back to back below Lv 11, side by side from Lv 11 (two Trainers). The pillar's place: a Trainer-week's surplus
  // against a quester-week's (the weekly quest's expected surplus / its squad), the squad column's "about the same per WP" (captives.md)
  // round 3 (the audit): one lesson's weeks are the engine's lessonWeeksAt (P.training.lessonWeeks: 1 + 0.05 a level below Lv 11, 3 + 0.1 a
  // level from it), XP(L) = round(w(L) x xpPerWp x (WP(L) - WP(1))) as skillXpTo; the ask's weeks askWeeks (back to back below Lv 11)
  // D-1264: a request's multiplier on its ask's work: the quest's of its difficulty (P.quest.mult) x (1 - the risk at its level's tier, P.broker.risk)
  const reqMult = (d, L) => (C.P.quest.mult[d] ?? 1) * (1 - ((C.P.broker?.risk ?? [])[T.TIER_START.filter(x => L >= x).length - 1] ?? 0));
  const LW = C.P.training.lessonWeeks, wAt = L => (L < LW.at ? LW.low + LW.lowPerLevel * (L - 1) : LW.high + LW.highPerLevel * (L - LW.at)), xpPer = C.P.training.xpPerWp ?? 10;
  lo.requests = [6, 11, 16, 21].map(L => { const w = wAt(L), xp = Math.round(w * xpPer * (P(L) - P(1))), askWp = (2 * xp) / xpPer, m = reqMult('easy', L), r = row(L);
    // the Pit's Trainers: its second place opens at T3 (the ledger's "slot 2 at T3"; the engine's askWeeks), so one at Lv 11 (D-1103 point 1271)
    const two = L >= T.TIER_START[2], budget = askWp * m, // D-1264: the XP table holds the row's Effectiveness; the Hall on schedule adds none
      weeks = two ? w : 2 * w, trainers = two ? 2 : 1, bonus = budget - askWp;
    return { L, xp, askWp, budget, gold: budget * T.WP_TO_GOLD, weeks, trainers, perTrainerWeek: bonus / (weeks * trainers), perQuester: r.wq.expected / r.squad }; });
  // the Inn's and the Captive Market's ticket IR (D-1099 points 13 to 15): IR = k x the staff's base WP x the whole Effectiveness (D-1101
  // point 6); k so a one-worker building at the Lv 21 row (base WP BASE(21), its whole Effectiveness with its toggles on) gives INN_IR_TOP
  // R70 (D-1100 point 12, the designer: "(3) fix it."): the engine reads the building's whole Effectiveness, its toggles on at what they show
  // (TOGGLE_SHOWN x their net, D-1024; roster ticketIr reads buildingEff), so the Lv 21 row's building runs at EFF + (TOGGLE_SHOWN - 1) x the
  // toggles' net; k gives INN_IR_TOP there (0.26 had assumed no toggles)
  // D-1101 point 6 (the designer: "inn: rarity use the whole eff ofc????"): E is the whole Effectiveness (1 at 100%), not its bonus
  // D-1103 point 1069 (the designer: "inn and captive market: toggles on these buildings doesnt work, remove them"): neither building has
  // toggles, so its whole Effectiveness is 1 + EFF(L)
  { const mE = L => 1 + EFF(L);
    lo.ticketIrPerWp = r3(T.INN_IR_TOP / (BASE(T.MAX_LEVEL) * mE(T.MAX_LEVEL)));
    lo.innIr = [1, 6, 11, 16, 21].map(L => ({ L, b: BASE(L), E: mE(L), ir: lo.ticketIrPerWp * BASE(L) * mE(L) })); }
  // D-1173 (D-1103 points 680, 685-686): the captive route, a company that quests not at all, earns ROUTE_SHARE of the weekly quest's surplus
  // (the designer: "it should earn slightly less, because theres less risk in this route"), so the request multipliers are derived, not set.
  // The walk at each tier's middle row L, the board's top difficulty there (T2 medium, T3 hard, T4 nightmare: the Hall's Medium, Hard and
  // Nightmare Requests): the Captive Market staffed every week (its ticket a captive, its star at the building's IR, roster
  // buildingTicketOdds), every captive trained to its star cap or L (the designer: "finding 2-3* captives then just train them to max then
  // sell"; "the high skill ones are either jackpots you use as thralls or sell for high"), the Pit's Trainers (one, two from T3) taking the
  // best first, a request at least its lessons' weeks (a lesson a Trainer at a time, a week at least: medium's three lessons three weeks with
  // one Trainer); the surplus = the training WP x (mult x (1 + the Hall's E) - 1) less the Trafficker's
  // week. mult solves surplus = ROUTE_SHARE x the quest's
  { const capRow = C.loot.rows.find(r => r.row === 'captive'), cells = capRow ? Object.keys(capRow.cells).map(Number).sort((a, b) => a - b) : [];
    const starAt = t => { if (!cells.length) return 1; const c = t < cells[0] ? cells[0] : t > cells.at(-1) ? cells.at(-1) : cells.filter(x => x <= t).at(-1); const o = capRow.cells[c]?.[0]; return o && o.star != null ? o.star : 1; };
    const SC = C.P.roster.starCap, capOf = st => (st >= 5 ? T.MAX_LEVEL : Math.max(SC.floor, Math.round(SC.perStar * st + SC.plus)));
    const xpTo = l => (l <= 1 ? 0 : Math.round(wAt(l) * xpPer * (P(l) - P(1)))), second = C.P.broker?.secondSkill ?? 2 / 3;
    const askWp = (a, d) => { const two = Math.max(1, Math.round(second * a)); return (2 * xpTo(a) + (d !== 'easy' ? xpTo(two) : 0) + (d === 'nightmare' ? xpTo(a) : 0)) / xpPer; };
    const mE = L => 1 + EFF(L); // D-1103 point 1069: the Captive Market has no toggles (its whole Effectiveness, as the Inn's above)
    lo.route = [2, 3, 4].map(t => {
      const L = T.TIER_MID[t - 1], r = row(L), d = ['medium', 'hard', 'nightmare'][t - 2], n = t >= 3 ? 2 : 1, pit = n * r.p;
      const ir = lo.ticketIrPerWp * BASE(L) * mE(L), odds = tierOdds(C.P.loot.base.map(x => x / 100), 12, ir), byStar = new Map();
      odds.forEach((p, tt) => { if (p > 0) { const st = starAt(tt); byStar.set(st, (byStar.get(st) ?? 0) + p); } });
      let room = 1, W = 0, used = 0; const taken = [];
      for (const [st, q] of [...byStar.entries()].sort((a, b) => b[0] - a[0])) { const a = Math.min(capOf(st), L), wp = askWp(a, d), lessons = { easy: 2, medium: 3, hard: 3, nightmare: 4 }[d], wk = Math.max(Math.ceil(lessons / n), wp / pit), k = Math.min(q, room / wk);
        if (k <= 0) continue; room -= k * wk; W += k * wp; used += k; taken.push({ star: st, a, q: r3(q), per: r3(k), wp: r1(wp) }); }
      const target = T.ROUTE_SHARE * r.wq.expected, E = r.eff, mult = (target + r.p + W) / W;
      const at = m => (m - 1) * W - r.p; // D-1264: the work W (its WP at the row's Merc WP) x the request's multiplier, the Hall on schedule
      const now = reqMult(d, L); // D-1264: the pay as built (D-1173's solved mult kept as the reading it gave)
      return { t, L, d, trainers: n, ir: r2(ir), W: r2(W), captives: r3(used), pitUsed: r3(1 - room), quest: r1(r.wq.expected), target: r1(target), mult: Math.round(mult * 100) / 100, now: Math.round(now * 100) / 100, atNow: r1(at(now)), share: r2(at(now) / r.wq.expected), taken }; });
    // the designer's multipliers stay (their ratios are the difficulties' order); the route's factor scales every request's budget, read on
    // the Hall's hardest open difficulty (Medium, Hard, Nightmare Requests: the tiers' tops), so a harder request always pays more
    }
  // D-1100 (the designer, verbatim: "the quest reward (and likely every other reward, eg reqeuest reward) should all be: "70% is gold, then 30%
  // is GIVEN to the loot engine" for easy, 60 50 40 for other difficulties"; "loot engine is correct that it should put ALL of its budget to
  // use. the FAULT is in the quest"): the card's gold part is COIN_SHARE itself, the designer's; the pull's own gold comes on top
  lo.questGold = { ...T.COIN_SHARE }; lo.coin = {};
  for (const d of Object.keys(T.QUEST)) lo.coin[d] = LEVELS.filter(L => row(L).wq.d === d).map(L => ({ L, coin: row(L).wq.coin })); // information: the card's gold and the pull's
  // round 3 (the audit): the relic supply (D-1178: relic tickets from T1) against the units' relics by tier (loot + the ladder's relics + the
  // Reliquary's at the anchor's star, D-1179, against one relic a merc at the anchor's star)
  lo.matSupply = [1, 2, 3, 4].map(t => ({ t, got: lo.matByTier[t - 1] + lo.ladder.byTier[t - 1].mat, ladder: lo.ladder.byTier[t - 1].mat + lo.ladder.byTier[t - 1].relic, reliquary: lo.reliquary[t - 1], need: lo.relicsAt[t - 1] }));
  lo.matNotes = []; // D-1099 point 24 (the designer: "material scarcty is fine"): one relic weight; the tiers' gaps are information, not an indicator
  for (const x of lo.matSupply) { const got = lo.matByTier[x.t - 1] + x.ladder; if (x.need > 0 && Math.abs(got - x.need) > 0.1 * x.need) lo.matNotes.push( `T${x.t}: ${r1(got)} relics come (loot ${r1(lo.matByTier[x.t - 1])} + the ladder ${x.ladder}; the Reliquary's ${r1(x.reliquary)} at the anchor's star or above sit outside, D-1103 point 710) against the ${r1(x.need)} the anchors give the mercs (one each, D-1179; accepted, D-1099 point 24)`); }
  // a reroll's gold: the formality price (D-1066's tile base: a Lv 1 merc's week, 1 base WP x WP_TO_GOLD)
  lo.reroll = T.WP_TO_GOLD * BASE(1);

  // ---------------------------------------------------------- 13b. factions (D-1122, D-1124; docs/design/factions.artifact.html "The math"; D-1132)
  // A favour point is a good worth favourWp (0.5 WP, D-1103 point 377), so an Embassy tile makes 1 / favourWp a WP (point 379: no penalty).
  // The designer (point 370): "for the embassy worker we want exactly 1.0": one Embassy worker at a value step's jump row (Lv 11 / 16 / 21,
  // point 366: "thresholds are the usual, at T11 (T2 price), T16 (T3 price), T21 (T4 price)") holds the step; the free lane's upkeep is FREE
  // of a worker at its step's row (point 382: "adjust the table so its like 1.1"). The Embassy has a toggle a tier like every production
  // building (D-1103 points 500, 503: Guest Linens, Travelling Cloaks, Jewelled Gifts; 506; D-1132), so its worker runs the full row: the row's
  // Merc WP, base x (1 + the row's Effectiveness), the toggles' share in (R1, R16-R18). D-1128 had read it toggle-less (the row less the
  // toggles' share, R12's reading); the toggles undo that reading
  { const F = C.P.factions, FREE = 0.1, embWp = L => P(L);
    const value = F.value.map(v => ({ step: v.step, wp: r2(embWp(v.level)), difficulty: v.difficulty, level: v.level }));
    const free = F.free.map(v => ({ step: v.step, L: v.level, upkeep: FREE * embWp(v.level) }));
    // D-1103 point 1239: the decay is one curve of favour (straight lines between points, held past the last): at each value step (40 / 160
    // / 640) the value lane's WP + the free lane's upkeep at the highest free step reached, over favourWp, whole favour (point 1231); 20 (none; D-1103 point 1248: "20 should be the new threshold for decays,
    // no decay at 20 or lower", was 10) and 1000 (100) the designer's ("your proposal is ok but for 1000 should be 100"; "we want decay rate at 40 to be maintained"). The gift
    // lane fills by the decay's worth less that upkeep (factions/index.ts giftRate), so the two match at every favour
    const upkeepAt = step => free.filter(x => x.step <= step).at(-1)?.upkeep ?? 0;
    // D-1103 point 1252 (the designer: "make it so favour decay also at like -1 or -2 per week at 40 ... up until 40, the only route is gift
    // route which takes very little"; "pls figure out the math properly"): below the first value step only the free lane runs, so the decay
    // there is the free lane's upkeep at its first step over favourWp, whole favour (0.385 / 0.5 = 0.77: 1), flat from the floor (20, none at
    // or below it, point 1248) to 40, where the value lane opens and the decay steps up to its own point (19)
    const freeDecay = Math.round(free[0].upkeep / F.favourWp + 1e-9);
    const curve = [[free[0].step, freeDecay], [value[0].step, freeDecay], ...value.map(v => [v.step, Math.round((v.wp + upkeepAt(v.step)) / F.favourWp + 1e-9)]), [1000, 100]];
    const along = fav => { if (fav <= curve[0][0] + 1e-9) return 0; const i = curve.findLastIndex(p => p[0] <= fav + 1e-9); if (i >= curve.length - 1) return curve.at(-1)[1];
      const [x0, y0] = curve[i], [x1, y1] = curve[i + 1]; return y0 + ((y1 - y0) * (fav - x0)) / (x1 - x0); }; // a point's own step holds at its favour (40 reads 19)
    const decay = F.ladder.map(along); // the curve read at each ladder step (the table)
    const workers = F.ladder.map((step, i) => { const L = [...value, ...free.map(f => ({ step: f.step, level: f.L }))].filter(x => x.step <= step).reduce((a, x) => Math.max(a, x.level), 0);
      return L ? (decay[i] * F.favourWp) / embWp(Math.max(L, T.TIER_PEAK[1])) : 0; }); // the Embassy's workers at the step's highest row (it stands from T2)
    // quest favour (D-1103 point 402): free on a win, outside the budget: a quest bonus.quest of its budget (bonus.weird with a weird mod, half
    // the faction quests carry one: the mean), a request bonus.request of its surplus S; one faction's share of the faction deals at the cap
    const B = C.P.factionDeals, wMean = (1 - B.weirdChance) * B.bonus.quest + B.weirdChance * B.bonus.weird;
    const atRow = [11, 16, 21].map((L, i) => { const d = ['medium', 'hard', 'nightmare'][i], q = quest(d, L), S = D.surplusWp?.[L - 1] ?? 0, n = C.factionCount ?? 9; // the engine's factions (9)
      const perWeek = (B.perWeek / n) * (B.questShare * wMean * q.budget + (1 - B.questShare) * B.bonus.request * S);
      return { L, d, budget: q.budget, quest: B.bonus.quest * q.budget, weird: B.bonus.weird * q.budget, request: B.bonus.request * S, perWeek, freeUpkeep: FREE * embWp(L) }; });
    D.factions = { ladder: F.ladder, curve, embWp: [6, 11, 16, 21].map(L => ({ L, base: BASE(L), eff: EFF(L), tog: row(L).tog, wp: embWp(L) })), value, free, decay, workers, pull: value.map(v => v.wp * F.valueWeeks), atRow, wMean, free0: FREE }; }

  // ---------------------------------------------------------- 13c. events (D-1126, D-1127; docs/design/events.artifact.html; D-1129)
  // Pen and paper on the engine's own director (events/director.ts) and its rows (C.events): the pools' weights and gates (P.events), the
  // pacing (D-1153, D-1103 point 635: one roll a week from FIRST_EVENT_WEEK, no event on NO_EVENT_SHARE of the weeks, else one side by
  // P.events.sides among the open ones, the bad side shut by its 2-week spacing; no calm, D-1131), the
  // threats' clocks (P.threats), the moments (P.moments) and the moodlets (P.moodlets). Events sit outside the table (R83: an event's goods
  // are no consumption); this block says what they cost or give a tier's week, read at the tier's middle row (principle 12).
  { const E = C.P.events, TH = C.P.threats, MO = C.P.moments, MK = C.P.moodlets.kinds, PS = C.P.moodlets.pointShare, EV = C.events ?? [], FO = C.P.foes;
    const fl = D.morale.forLevel, lvlAt = w => { let L = 1; for (let i = 1; i < T.MAX_LEVEL; i++) if (D.reach[i] <= w + 1e-9) L = i + 1; return L; };
    const starOf = (k, good) => Math.max(0, ...EV.filter(e => e.key === k && e.good === good).map(e => e.star));
    // R110 (1) the director's star scheme, D-0406's own numbers on the Event list's stars: a type's weight x STEP a star (1★ 8 -> 2★ 3: 3/8),
    // a family anchored at its plain row (production at 1★ 8, the free tickets at 2★ 3.5); a type's gate +GATE weeks a star from the two gates
    // with a star (the 2★ strong output at week 10, the 2½★ Blood Moon at 15: 10 weeks a star). Dread Fog's 20 is D-0406's own, off its 2★
    const W0 = E.weights, STEP = W0.bad.outputStrong / W0.bad.outputMild, s2 = starOf('outputStrong', false), s25 = starOf('bloodMoon', false);
    const GATE = (E.minWeek.bad.bloodMoon - E.minWeek.bad.outputStrong) / (s25 - s2), gateAt = st => E.minWeek.bad.outputStrong + GATE * (st - s2);
    const wAt = (base, from, st) => Math.round(base * STEP ** (st - from) * 1000) / 1000;
    const scheme = {
      bad: { outputHuge: wAt(W0.bad.outputMild, 1, starOf('outputHuge', false)), outputDisaster: wAt(W0.bad.outputMild, 1, starOf('outputDisaster', false)) },
      good: { outputHuge: wAt(W0.good.outputMild, 1, starOf('outputHuge', true)), freeTicketRare: wAt(W0.good.freeTicket, starOf('freeTicket', true), starOf('freeTicketRare', true)), freeTicketTop: wAt(W0.good.freeTicket, starOf('freeTicket', true), starOf('freeTicketTop', true)) },
      gate: { bad: { outputHuge: gateAt(starOf('outputHuge', false)), outputDisaster: gateAt(starOf('outputDisaster', false)) }, good: { outputHuge: gateAt(starOf('outputHuge', true)), refugees: gateAt(starOf('refugees', true)) } },
    };
    // R111 the one roll (D-1153, D-1103 point 635: "yes one random event a week AT MOST. sometimes can be no events too (liek 20% of the time
    // or something?) -- also events should only start from like week 10."): from FIRST_EVENT_WEEK a week deals an event at e = 1 -
    // NO_EVENT_SHARE, its side picked by P.events.sides (D-0406's roll chances bad 0.3 and good 0.45, D-1127's mood 0.2, in their ratio)
    // among the open sides. The bad side is open on a week whose last one dealt no bad event (the 2-week spacing), so on an open week bad
    // comes at pb = e sb / (sb + sg + sm), and the week after one is shut: bad events come at pb / (1 + pb) a week (open weeks 1 / (1 + pb)).
    // On an open week good comes at e sg / (sb + sg + sm), on a shut one at e sg / (sg + sm); mood likewise
    const FIRST = T.FIRST_EVENT_WEEK, eShare = 1 - T.NO_EVENT_SHARE, SD = E.sides, S3 = SD.bad + SD.good + SD.mood, S2 = SD.good + SD.mood;
    const pb = (eShare * SD.bad) / S3;
    const chain = () => { const open = 1 / (1 + pb), shut = pb / (1 + pb);
      return { bad: open * pb, good: open * (eShare * SD.good) / S3 + shut * (eShare * SD.good) / S2, mood: open * (eShare * SD.mood) / S3 + shut * (eShare * SD.mood) / S2 }; };
    // R112: the escape attempt "1 every 24 weeks, can be less", sharing the bad pool (D-1103 point 487): it is w / W of the bad events, W = W0 +
    // w the bad pool's weights (no "none" entry: the none is the roll's NO_EVENT_SHARE), so it comes at pb / (1 + pb) x w / (W0 + w) a week.
    // Solved for 1 in ESCAPE_WEEKS: w = r W0 / (1 - r), r = (1 + pb) / (ESCAPE_WEEKS pb). The escape's own 4-week target rule only makes it
    // rarer ("can be less"). D-1129's 6.26 was the two rolls' (c = 0.3 and none weight 2: ((1 + c) W0 + n) / (c ESCAPE_WEEKS - (1 + c))).
    // W0 counts Market Closed at its share of the year outside the halt weeks (it never lands in one, D-1126)
    const ESCAPE_WEEKS = T.ESCAPE_WEEKS;
    const halt = C.P.calendar.seasons.filter(x => x.halt).reduce((a, x) => a + x.weeks, 0) / C.P.calendar.yearWeeks;
    const badW = { ...W0.bad, ...scheme.bad }, W0b = sum(Object.entries(badW).filter(([k]) => k !== 'escape' && k !== 'moodBad').map(([k, w]) => (k === 'marketBad' ? w * (1 - halt) : w)));
    const escR = (1 + pb) / (ESCAPE_WEEKS * pb), escapeW = Math.round(((escR * W0b) / (1 - escR)) * 100) / 100;
    badW.escape = escapeW;
    const goodW = { ...W0.good, ...scheme.good }, gateW = { bad: { ...E.minWeek.bad, ...scheme.gate.bad }, good: { ...E.minWeek.good, ...scheme.gate.good } };
    // R113: a faction in debt raids "on average maybe one raid every 18 weeks" (point 487): a chance p a week, none while its own card stands
    // (P.threats.raidWeeks, the week dealt counted), so the mean gap is 1 / p + (raidWeeks - 1) for a card left to its deadline: p = 1 / (18 - 3)
    const DEBT_WEEKS = T.DEBT_RAID_WEEKS, debtChance = 1 / (DEBT_WEEKS - (TH.raidWeeks - 1));
    // the pools a week: the types past their gates, the escape once captives are held (the Prison's tier), the rarer tickets at their Prestige
    // tier (the world level from the rungs paid: P.quest.worldByRung, point 1380), Market Closed never in a halt week (3 of 12)
    const rungFor = tier => { if (T.TIER_START[tier - 1] <= C.P.quest.worldBase) return 0; const k = D.misc.worldByRung.findIndex(x => Math.round(x) >= T.TIER_START[tier - 1]); return k < 0 ? 2000 : k + 1; }; // point 1380: the engine's worldFromRungs
    const tierWeek = t => (rungFor(t) ? D.prestige.rungPay[rungFor(t) - 1] ?? Infinity : 0);
    const pool = (week, good) => { const W = good ? goodW : badW, G = good ? gateW.good : gateW.bad, out = {};
      for (const [k, w] of Object.entries(W)) { if (k === 'moodBad' || k === 'moodGood' || week < (G[k] ?? 0)) continue;
        if (k === 'escape' && tierOf(lvlAt(week)) < (BT.Prison ?? 2)) continue;
        const tk = EV.find(e => e.key === k && e.tier)?.tier; if (tk && week < tierWeek(tk)) continue;
        out[k] = k === 'marketBad' ? w * (1 - halt) : w; }
      return out; };
    // the director's weeks (exact, R111's closed form above, not a run): the same every week from FIRST_EVENT_WEEK, the pools' gates moving
    // only which types the bad and good events are (D-1131, D-1103 point 502: D-0406's calm after a hard week removed)
    const weeklyD = t => Object.keys(T.QUEST)[t - 1];
    const span = t => [t === 1 ? FIRST : Math.ceil(D.reach[T.TIER_START[t - 1] - 1]), t === 4 ? Math.ceil(D.reach[T.MAX_LEVEL - 1]) : Math.ceil(D.reach[T.TIER_START[t] - 1]) - 1];
    const rates = t => { const [w0, w1] = span(t), acc = { bad: 0, good: 0, byBad: {}, byGood: {}, weeks: w1 - w0 + 1 }, cache = new Map();
      for (let wk = w0; wk <= w1; wk++) { const pb = pool(wk, false), pg = pool(wk, true), key = JSON.stringify([pb, pg]);
        if (!cache.has(key)) cache.set(key, chain()); const r = cache.get(key), Wb = sum(Object.values(pb)), Wg = sum(Object.values(pg));
        acc.bad += r.bad; acc.good += r.good;
        for (const [k, w] of Object.entries(pb)) acc.byBad[k] = (acc.byBad[k] ?? 0) + (r.bad * w) / Wb;
        for (const [k, w] of Object.entries(pg)) acc.byGood[k] = (acc.byGood[k] ?? 0) + (r.good * w) / Wg; }
      const N = acc.weeks; acc.bad /= N; acc.good /= N; for (const o of [acc.byBad, acc.byGood]) for (const k of Object.keys(o)) o[k] /= N;
      return acc; };
    // T1's stages: the pool as its gates open (weeks 10-14, 15-19, 20 to Lv 7; nothing random before FIRST_EVENT_WEEK, D-1153)
    const stages = [[FIRST, 14], [15, 19], [20, span(1)[1]]].map(([a, b]) => { const pb = pool(a, false), pg = pool(a, true), r = chain();
      return { from: a, to: b, bad: r.bad, good: r.good, scary: sum(Object.entries(pb).filter(([k]) => starOf(k, false) >= 3).map(([, w]) => w)) / sum(Object.values(pb)) }; });

    // R111 what an event does to a week, in WP, at the tier's middle row. A production event bends one built, staffed production building (its
    // target by fit): the row's producers' WP over the buildings the tier stands (T1 the walkthrough's makers at Lv 3, then the places R10 buys by
    // the tier's peak, a whole worker or more); a need event one serving need's week (the row's Morale goods over the needs drawn: T1 the
    // walkthrough's, then the six); Market Closed nothing (forecast a week ahead: the stall's buys come a week early); a quest danger the week's
    // quest surplus (the table's squad below edgeMargin of the danger's card skips it and works at home, R1) or its extra pay; a regional
    // one only when no card of the weekly difficulty lies outside its region (one region of six a card); Windfall Cart 1-2 x the row's Merc WP
    // (D-1131, point 505: the engine reads base WP x (1 + the row's Effectiveness) at the board's world level, the squad's level on paper); a free ticket its loot value (P.loot.ticketValue; a Material
    // also its outside value, R76) at the hardest open difficulty's odds (+1 / +2 for the rarer ones), Refugees 2-3 at easy's
    const ticketV = star => C.P.loot.ticketValue.base + C.P.loot.ticketValue.perStar * (star - 1);
    const meanStar = d => { const row = C.loot.rows.find(r => r.row === 'recruit'), cells = Object.keys(row.cells).map(Number).sort((a, b) => a - b), o = C.loot.odds[d];
      return sum(o.map((p, tier) => { const cc = tier < cells[0] ? cells[0] : cells.filter(x => x <= tier).at(-1); return p * (row.cells[cc]?.[0]?.star ?? 1); })); };
    const DIFFS = Object.keys(T.QUEST), REGIONS = 6;
    const ticketWp = (t, step, L) => { const d = DIFFS[Math.min(3, t - 1 + step)], u = ticketV(meanStar(d)) / T.WP_TO_GOLD, mat = u + (C.P.loot.easyReward[L - 1] * (1 - T.COIN_SHARE.easy)) / T.WP_TO_GOLD; return (2 * u + mat) / 3; };
    const nBuild = t => (t === 1 ? (D.walkMakers[T.TIER_MID[0] - 1] ?? []).length : Object.values(D.placesAt[t - 1]).filter(x => Math.round(x) >= 1).length);
    const nNeeds = t => (t === 1 ? D.walk[T.TIER_MID[0] - 1].drawMerc / D.walk[T.TIER_MID[0] - 1].itemWp : Object.keys(C.needs).length);
    const sameD = t => (t === 1 ? 3 : t === 2 ? 2 : 1); // the board's cards at the weekly difficulty (quest/board.ts weeklyDiffs: easy 3, medium 2, hard 1, the nightmare 1)
    const dangerPower = { built: f => 1 / (1 + f) ** 2, budget: f => 1 / (1 + f) }; // R101: the outcome rests on HP x damage; the budget is the foes' HP (R95)
    const effect = t => { const L = T.TIER_MID[t - 1], r = row(L), wq = r.wq, bWp = (r.producers * r.p) / nBuild(t), needWp = r.mGoods / nNeeds(t);
      const lower = t > 1 ? quest(DIFFS[t - 2], L) : null, drop = wq.expected - Math.max(0, lower?.expected ?? 0), noOut = (1 / REGIONS) ** sameD(t), anyIn = 1 - (1 - 1 / REGIONS) ** sameD(t);
      const goldIn = wq.payF * (wq.budget * wq.share + wq.loot.gold), cart = ((E.windfallMercs[0] + E.windfallMercs[1]) / 2) * r.p;
      const danger = (foes, rewards) => (dangerPower.budget(foes) >= FO.edgeMargin ? rewards * wq.paid : -wq.expected);
      // the escape: the unit's price (a captive's worth at the captive tickets' star there) against the card (the top open difficulty held to medium, at the world level)
      const ed = DIFFS[Math.min(1, t - 1)], eq = quest(ed, L), U = ticketV(meanStar(weeklyD(t))) / T.WP_TO_GOLD, escape = -Math.min(U, Math.max(0, wq.expected - eq.expected) + (1 - eq.odds) * U);
      return { L, bWp, needWp, nB: nBuild(t), nN: nNeeds(t), goldIn, cart,
        bad: { outputMild: -E.mild * bWp, outputStrong: -E.strong * bWp, outputHuge: -E.huge * bWp, outputDisaster: -E.huge * bWp * E.disasterWeeks, needDrain: -(E.drainMult - 1) * needWp, marketBad: 0,
          regionBad: -noOut * drop, bloodMoon: danger(E.bloodMoon, E.bloodMoon), dreadFog: E.dreadFogHp >= FO.edgeMargin ? E.dreadFogRewards * wq.paid : -wq.expected, escape },
        good: { outputMild: E.mild * bWp, outputStrong: E.strong * bWp, outputHuge: E.huge * bWp, needFree: needWp, regionBoon: anyIn * E.regionGold * wq.payF * wq.budget * wq.share, freeGoods: cart,
          freeTicket: ticketWp(t, 0, L), freeTicketRare: ticketWp(t, E.ticketSteps.rare, L), freeTicketTop: ticketWp(t, E.ticketSteps.top, L), refugees: ((E.refugees[0] + E.refugees[1]) / 2) * ticketV(meanStar('easy')) / T.WP_TO_GOLD } }; };
    const tiers = [1, 2, 3, 4].map(t => { const ef = effect(t), r = row(ef.L), R = rates(t);
        const badWp = sum(Object.entries(R.byBad).map(([k, x]) => x * (ef.bad[k] ?? 0))), goodWp = sum(Object.entries(R.byGood).map(([k, x]) => x * (ef.good[k] ?? 0)));
        const scaryBad = sum(Object.entries(R.byBad).filter(([k]) => starOf(k, false) >= 3).map(([, x]) => x)), scaryGood = sum(Object.entries(R.byGood).filter(([k]) => starOf(k, true) >= 3).map(([, x]) => x));
        const dir = { bad: R.bad, good: R.good, byBad: R.byBad, byGood: R.byGood, badWp, goodWp, net: badWp + goodWp, ofCompany: (badWp + goodWp) / r.company, ofProgress: (badWp + goodWp) / r.progress, scaryBad, scaryGood };
      return { t, ...ef, company: r.company, progress: r.progress, dir }; });

    // R114 raids: the board's top open difficulty (the nightmare aside) at the world level (the squad's level on paper; D-1131, D-1103 point
    // 501: point 486's level above dropped), paid at it: the table's squad is the card's balanced squad (x 1 the threat, over edgeMargin, R100
    // step 5), so it wins at the difficulty's odds and a win costs the balanced quest's one down, its fee inside the table's pay (R95). Left or lost the raiders take RAID_TAKE (2) x the card's value (D-1153, D-1103 point 638; was point 486's 2-3x). In the engine
    // the take never goes past the gold held, and a short company is Raided at -20 (D-1166, D-1103 point 670, reversing point 515's debt); the
    // paper takes no more than the gold held too (D-1103 point 1276, the designer: "yes it should only count gold company has"): T1's purse
    // from the weekly ledger, from T2 the week's gold coming in (the table's company spends its gold on purchases as it comes); a short
    // company's mercs are Raided at raidedShort (R115). The clock is point 1257's 15-21 weeks (P.threats.raidEvery; was point 515's 10-14)
    // E-0410: a condition that strengthens every fight also wears the squad more in the normal fights, and that wear moves into the boss's edge
    // state (R101's S ÷ S′, the closed form linear in the state): a threat x f on every fight is x f x S(s) ÷ S(f s) at the boss, S = Σ (n - j + 1) h_j
    // over the plain line's state (fight/edge.ts state: each normal fight deals its share x N to the front, the survivors heal 15%)
    const edgeSt = (N, fights, share, start = 1) => { let h = Array(N).fill(start); for (let k = 0; k < fights - 1; k++) { let dmg = share * N, i = 0;
      while (dmg > 1e-12 && i < h.length) { const tk = Math.min(dmg, h[i]); h[i] -= tk; dmg -= tk; i++; } h = h.filter(x => x > 1e-12).map(x => Math.min(1, x + C.P.fight.healAfterFight)); } return h; };
    const Ssum = h => h.reduce((a, x, j) => a + (h.length - j) * x, 0), N3 = 3, sF = FO.fightShare;
    const onAll = (f, fights, N = N3) => { const a = edgeSt(N, fights, sF), b = edgeSt(N, fights, sF * f); return b.length < N ? Infinity : f * Ssum(a) / Ssum(b); }; // Infinity: a merc falls before the boss
    // D-1153 (D-1103 point 637: "raids should only start at certain prestige" / "that roughly correspond to level 6 mercs"): the clock opens
    // once the Prestige held reaches the table's at Lv 6, the T1 peak (principle 12: a jump level), rounded down so the table's company at
    // Lv 6 meets it; it opens the week Lv 6 is reached. The table's company holds no debt, so the debt route (any favour below 0) is off
    const raidFromHeld = Math.floor(D.prestige.held[T.TIER_PEAK[0] - 1] + 1e-9);
    const first = { level: T.TIER_PEAK[0], held: raidFromHeld, week: Math.ceil(D.reach[T.TIER_PEAK[0] - 1] - 1e-9) }, takeMean = T.RAID_TAKE, every = (TH.raidEvery[0] + TH.raidEvery[1]) / 2;
    const raids = [1, 2, 3, 4].map(t => { const due = first.week + TH.raidWeeks - 1, L = t === 1 ? Math.max(T.TIER_MID[0], lvlAt(due)) : T.TIER_MID[t - 1], d = ['easy', 'medium', 'hard', 'hard'][t - 1];
      const rq = quest(d, L), V = rq.budget * rq.share + rq.loot.value, wq = row(L).wq, goldIn = wq.payF * (wq.budget * wq.share + wq.loot.gold);
      // T1's purse at the landing is the weekly ledger's end of the deadline week less that week's side incomes (the contracts resolve after the
      // raid), its quest gold already in it
      const win = rq.odds;
      const held = t === 1 ? Math.max(0, (D.weekly[due - 1]?.gold ?? 0) - row(L).side) : 0;
      const purse = t === 1 ? held : goldIn, short = takeMean * V > purse + 1e-9;
      const takeLeft = Math.min(takeMean * V, purse), keep = rq.lossKeep * rq.budget * rq.share, takeLost = Math.min(takeMean * V, purse);
      // the downs past the balanced quest's one (R95; its fee inside the table's pay): a win none, a loss the rest of the squad, each at the fee its
      // reward deals (D-1112: the highest star whose fee is at most the cap's share of the reward)
      const fees = D.misc.injuryFee, fee = fees[(dealtStar(fees, d, V * T.WP_TO_GOLD) - 1) * 2] / T.WP_TO_GOLD, n3 = T.SQUAD(d, L);
      const leave = wq.expected - takeLeft, answer = win * (V - rq.oneX) + (1 - win) * (keep - rq.oneX - takeLost - (n3 - 1) * fee), best = Math.max(leave, answer);
      return { t, L, d, V, take: takeMean * V, purse, short, held, goldIn: t === 1 ? 0 : goldIn, takeLeft, takeLost, keep, n3, win, leave, answer, fee, choice: answer > leave ? 'answer' : 'leave', cost: wq.expected - best, perWeek: (wq.expected - best) / every, ofCompany: (wq.expected - best) / every / row(L).company, ofProgress: (wq.expected - best) / every / row(L).progress, weekly: wq.expected }; });
    // R115 the moodlets in Morale (point 444: a point 1% of the Morale to reach the merc's level, rounded, at least 1; a moodlet fades evenly):
    // each week's Morale, its sum, a point's share of the level's step, and the weeks it holds a merc at the walkthrough's margin (what it gets
    // less what its next level needs)
    const margin = L => { const w = tierOf(L) === 1 ? D.walk[L - 1] : D.walks[tierOf(L)].find(x => x.L === L); return w && w.next != null ? w.gets - w.next : null; };
    const mor = (pts, L) => (Math.abs(pts) < 1e-9 ? 0 : Math.sign(pts) * Math.max(1, Math.round(Math.abs(pts) * PS * fl[L])));
    const moodlet = (kind, L, k = MK[kind]) => { const wk = Math.max(1, k.weeks), rowsM = Array.from({ length: wk }, (_, i) => mor((k.points * (wk - i)) / wk, L)), mg = margin(L);
      return { kind, L, points: k.points, weeks: k.weeks, morale: rowsM, total: sum(rowsM), full: fl[L], step: (fl[L + 1] ?? fl[L]) - fl[L], ofStep: Math.abs(rowsM[0]) / Math.max(1e-9, (fl[L + 1] ?? fl[L]) - fl[L]), perLevel: ((fl[L + 1] ?? fl[L]) - fl[L]) / (PS * fl[L]), margin: mg, held: mg == null ? null : rowsM.filter(x => Math.abs(x) > mg + 1e-9).length }; };
    const mids = T.TIER_MID.map((L, i) => (i === 0 ? Math.max(L, raids[0].L) : L));
    const raided = mids.map(L => moodlet('raided', L));
    // D-1166: a company short of the take is Raided at P.threats.raidedShort (its mercs' moodlet, the same weeks)
    const raidedShort = mids.map(L => moodlet('raidedShort', L, { ...MK.raided, points: TH.raidedShort ?? 2 * MK.raided.points }));
    // R116 company mood (the director's third roll, P.events.mood: 1 in 5, good or bad evenly) and the solo
    // moments (P.moments: 1 in 3 a week, one merc it fits, evenly among the moments that fit it). Point-weeks a merc: a moodlet of p points over
    // n weeks gives p (n + 1) / 2 (fading); a mood event is everyone's (+-3, 1 week) or one race's or gender's (+-5, 2 weeks)
    const ptw = kind => { const k = MK[kind]; return k.weeks > 0 ? (k.points * (k.weeks + 1)) / 2 : k.points; };
    const MOODS = EV.filter(e => e.mood), seasonFit = s => (s === 'spring' ? 3 / 12 : s === 'notWinter' ? 1 - halt : 1);
    const RACE = 1 / 3, GENDER = 1 / 2; // the share of the company one race present / one gender is (Claude's reading: three peoples, two genders)
    const moodSide = good => { const xs = MOODS.filter(e => e.good === good), fits = xs.map(e => seasonFit(e.mood.season));
      return sum(xs.map((e, i) => fits[i] * ptw(e.mood.moodlet) * (e.mood.who === 'all' ? 1 : e.mood.who === 'race' ? RACE : GENDER))) / sum(fits); };
    const mood = { chance: chain().mood, good: moodSide(true), bad: moodSide(false), perMerc: chain().mood * (E.mood.goodShare * moodSide(true) + (1 - E.mood.goodShare) * moodSide(false)) };
    const SOLO_FITS = { 'kin and an origin faction': ['letter', 'badNews', 'newsHome'], 'kin only': ['letter', 'badNews'], 'an origin faction only': ['newsHome'], 'an origin faction at war, with kin': ['letter', 'badNews', 'newsHome', 'worried'] };
    const WORRIED_WEEKS = 5; // a conflict's 8-12 weeks, Worried given at a random week of it: about 5 left (Claude's reading)
    const soloPtw = k => (k === 'worried' ? MK.worried.points * WORRIED_WEEKS : ptw(k));
    const solo = Object.entries(SOLO_FITS).map(([who, ks]) => ({ who, ptw: sum(ks.map(soloPtw)) / ks.length }));
    const swings = mids.map(L => ({ L, three: mor(3, L), five: mor(5, L), full: fl[L], step: (fl[L + 1] ?? fl[L]) - fl[L] }));
    // R117 the quest dangers' "rewards by the same share" (point 478, the Events page: "the balance pass checks it on paper"): the threat a
    // danger adds against its pay, on R101's HP x damage. A condition's "foes +x" is the fight's budget +x, its HP (R95: the budget is the foes'
    // HP; R101's hazards the same), so its rewards +x keep the pay a budget (R96); Dread Fog's start at a share s of HP is the edge's state x s
    // (the closed form linear in it, R101), so x 1 / s the threat and 1 / s - 1 the rewards
    // by the quest's fights (1: easy; 2-3 the squad of 3, the normal fights' extra wear in the boss's state, onAll): exact on one fight, short of
    // the threat on more (section 6 point 19). Dread Fog: the state from a share s of HP (each normal fight's s off the front): S(1) ÷ S(s start)
    const fog = fights => { const a = edgeSt(N3, fights, sF), b = edgeSt(N3, fights, sF, E.dreadFogHp); return fights === 1 ? 1 / E.dreadFogHp : b.length < N3 ? Infinity : Ssum(a) / Ssum(b); };
    const dangers = [['Blood Moon', E.bloodMoon, E.bloodMoon], ['a regional danger', E.regionFoes, E.regionFoes]].map(([name, f, rw]) => ({ name, threat: 1 + f, byFights: [1, 2, 3].map(k => onAll(1 + f, k)), pay: 1 + rw }))
      .concat([{ name: 'Dread Fog', threat: 1 / E.dreadFogHp, byFights: [1, 2, 3].map(fog), pay: 1 + E.dreadFogRewards }]);
    D.events = { halt, STEP, GATE, scheme, escapeW, escapeWas: W0.bad.escape, dreadFogRewards: Math.round((1 / E.dreadFogHp - 1) * 1000) / 1000, debtChance, DEBT_WEEKS, ESCAPE_WEEKS, badW, goodW, gateW, stages, tiers, raids, first, raidFromHeld, W0b, takeMean, every, raided, raidedShort, mood, solo, swings, dangers, RACE, GENDER, WORRIED_WEEKS,
      tierWeek: [2, 3].map(tierWeek), escapeAt: tiers.map(x => x.dir.byBad.escape ?? 0),
      escapeOld: (pb / (1 + pb)) * (W0.bad.escape / (W0b + W0.bad.escape)), pb, eShare, FIRST, rate: chain(), debtGapBuilt: 1 / TH.debtChance + (TH.raidWeeks - 1) }; }

  // ---------------------------------------------------------- 14. left open (a rule, not a number)
  const capStar = L => Math.max(1, Math.min(5, Math.ceil((2 * (L - C.P.roster.starCap.plus)) / C.P.roster.starCap.perStar) / 2)); // the lowest star whose cap holds Lv L (5★ has none); D-1103 point 1596
  D.open = [
    `The T1 walkthrough's ledger and the opening simulation are rebuilt later (D-1103 point 1355, the designer: "walkthrough is going to be rebuilt pls just rmb"; deferred 2026-12-10 to save tokens): their flags (R25's rations, R47's T1 gold, R118) wait for it.`,
    ...(D.loot.matNotes ?? []),
    ...(D.loot.atFloor ?? []).map(x => `The ${x.kind} ticket row's weight is under a thousandth of a plain row's (its tickets come almost only from lootboxes) and loot still deals ${r1(x.game)} ${x.kind} tickets a game against the ${r1(x.target)} the rows need: a lootbox's contents have no gold or box row, so above Uncommon+ a ticket is drawn wherever no item fits, whatever its weight (${r1(x.game - x.target)} over, a rule of the box, not a number).`),
    `The star cap (D-1103 point 1596: a skill slows hard past ${C.P.roster.starCap.perStar} levels a star + ${C.P.roster.starCap.plus}; was 4 a star + 1) holds a Job skill under the merc's level for low-star workers: skill = level needs ${r1(capStar(11))}★ at Lv 11, ${r1(capStar(16))}★ at Lv 16, ${r1(capStar(21))}★ at Lv 21. By design (D-1100 point 7): 4★ workers carry the table to Lv 16-18, and 5★ workers for Lv 18-21 are the endgame's find.`,
    ...(sum(mo.options.map(o => o.rooms)) ? [`The no-upkeep rooms give their tier's item Morale with no WP drawn (${Math.round((100 * sum(mo.options.map((o, i) => o.rooms * mo.inc[i]))) / mo.max[3])}% of the full Morale): a purchase's lasting gain, like a relic's Morale.`] : []),
    `Quarters' per-merc picks (D-1103 point 540: "optional extras"; ${C.quarters?.picks ?? 2} a tier at T2-T4 from pools of ${Object.values(C.quarters?.pools ?? {}).map(p => p.length).join(' / ')}) sit outside the options and the walkthrough, so every threshold is reached without them; a merc's pick drawn is Morale over its row, like a room relic's.`,
    `A Prestige building's unique bonus (up to ${Math.round(C.P.prestige.bonusEff * 100)}% Effectiveness, D-1103 points 1188, 1189) is half in the table: +${Math.round(PBH * 100)}% at T4 only (none at Lv 16, the whole at Lv 21, as the gold levels), taken out of the Prestige buildings' gold levels (${Math.round(T.GOLD_LEVELS[T.MAX_LEVEL] * 100)}% -> ${Math.round((T.GOLD_LEVELS[T.MAX_LEVEL] - PBH) * 100)}% at Lv ${T.MAX_LEVEL}), so their Effectiveness row holds; its other half, and a relic's star in Prestige, sit outside the table, as the ladder's prizes do.`,
  ];
  HB = D.halfB; // D-1103 point 669: the next pass prices at this boundary
  return D;
}
