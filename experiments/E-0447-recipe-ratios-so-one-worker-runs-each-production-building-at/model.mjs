// The paper model of the workers each production building needs (pen and paper: reads the repo's derivation and content, runs
// nothing of the game). Shared by calc.mjs (the tables and the page) and the experiments in it.
import { loadContent } from '../../tools/balance/content.mjs';
import { derive } from '../../tools/balance/derive.mjs';
import { T } from '../../tools/balance/tunables.mjs';

export const C = loadContent();
export const D = derive(C);
export { T };
export const BONUS = T.PRODUCTION_BONUS;
export const ANCHORS = [11, 16, 21];
const sum = xs => xs.reduce((a, x) => a + x, 0);

// the 16 goods-making production buildings (the Embassy is a production building that makes favour, not goods: outside)
export const PROD = C.buildings.filter(b => b.production && b.name !== 'Embassy').map(b => b.name);
export const PRESTIGE = C.buildings.filter(b => b.prestige).map(b => b.name);
export const G = Object.fromEntries(C.goods.map(g => [g.name, g]));
export const tierOf = L => (L <= 6 ? 1 : L <= 11 ? 2 : L <= 16 ? 3 : 4);
export const toggles = name => C.buildings.find(b => b.name === name).nodes.filter(n => n.kind === 'toggle' && !n.item && n.consumes?.[0]);

/** A recipe book. Each good: its value a unit and, per source recipe, `inputs` (units of each input a unit made) and `work` (WP of
 *  the maker's work a unit). `book(yieldOf, bonus)` builds it in STANDARD units (round 1): a recipe turns one standard unit of each
 *  input into `yieldOf(...)` units (today 1); R80: a made good's value = (its dearest recipe's inputs a unit + 1 work) x (1 + bonus);
 *  every other recipe makes the same value with more work (work = value / (1 + bonus) - inputs a unit). */
export function book(yieldOf = () => 1, bonus = BONUS) {
  const v = {}, walking = new Set();
  const recsOf = g => (G[g]?.sources ?? []).flatMap(s => s.recipes.filter(r => r.length).map(r => ({ building: s.building, recipe: r })));
  const val = g => {
    if (v[g] != null) return v[g];
    if (walking.has(g)) return 1;
    walking.add(g);
    const rs = recsOf(g);
    const x = rs.length ? (Math.max(...rs.map(r => { const I = sum(r.recipe.map(val)); return I / yieldOf(g, r.recipe, I, r.building); })) + 1) * (1 + bonus) : (T.RAW_VALUE[g] ?? 1);
    walking.delete(g);
    return (v[g] = x);
  };
  const out = {};
  for (const g of C.goods) {
    const V = val(g.name), sources = [];
    for (const s of g.sources) for (const r of (s.recipes.length ? s.recipes : [[]])) {
      if (!r.length) { sources.push({ building: s.building, recipe: [], yield: 1, inPerUnit: 0, inputs: {}, work: V }); continue; }
      const I = sum(r.map(val)), y = yieldOf(g.name, r, I, s.building);
      sources.push({ building: s.building, recipe: r, yield: y, inPerUnit: I / y, inputs: Object.fromEntries(r.map(x => [x, 1 / y])), work: V / (1 + bonus) - I / y });
    }
    out[g.name] = { name: g.name, tier: g.tier, value: V, sources };
  }
  return out;
}
/** The same book with each good's unit made `size(g)` standard units: a unit's inputs and work scale with its size and the
 *  inputs' own sizes (q' = q x s_g / s_i, w' = w x s_g, V' = V x s_g). The WP shares of every step are untouched. */
export function rescale(B, size) {
  const out = {};
  for (const [g, x] of Object.entries(B)) { const s = size(g);
    out[g] = { ...x, value: x.value * s, size: s, sources: x.sources.map(src => ({ ...src, inputs: Object.fromEntries(Object.entries(src.inputs).map(([i, q]) => [i, (q * s) / size(i)])), work: src.work * s })) }; }
  return out;
}
/** A book written per unit by a rule: `rule(good)` gives { work, sets } a unit (sets: units of each input a unit takes), value =
 *  inputs + work (no bonus) at the dearest recipe; a cheaper recipe of the same good takes more work (R80). */
export function bookPerUnit(rule) {
  const v = {}, walking = new Set();
  const recsOf = g => (G[g]?.sources ?? []).flatMap(s => s.recipes.filter(r => r.length).map(r => ({ building: s.building, recipe: r })));
  const val = g => {
    if (v[g] != null) return v[g];
    if (walking.has(g)) return 1;
    walking.add(g);
    const rs = recsOf(g), ru = rule(g);
    const x = rs.length ? Math.max(...rs.map(r => ru.sets * sum(r.recipe.map(val)))) + ru.work : (T.RAW_VALUE[g] ?? 1);
    walking.delete(g);
    return (v[g] = x);
  };
  const out = {};
  for (const g of C.goods) {
    const V = val(g.name), ru = rule(g.name), sources = [];
    for (const s of g.sources) for (const r of (s.recipes.length ? s.recipes : [[]])) {
      if (!r.length) { sources.push({ building: s.building, recipe: [], inputs: {}, work: V }); continue; }
      sources.push({ building: s.building, recipe: r, inputs: Object.fromEntries(r.map(x => [x, ru.sets])), work: V - ru.sets * sum(r.map(val)) });
    }
    out[g.name] = { name: g.name, tier: g.tier, value: V, sources };
  }
  return out;
}

/** Spread `units` of good g down its chain: the first source, its first recipe with inputs (as derive.mjs's places do), adding
 *  each building's work; an input's units are the recipe's inputs a unit times the units made. */
export const srcOf = (B, g) => { const gd = B[g], first = gd.sources[0].building; return gd.sources.find(s => s.building === first && s.recipe.length) ?? gd.sources[0]; };
function spreadInto(B, at, g, units, depth = 0, split = null) {
  const gd = B[g]; if (!gd || depth > 10) return;
  const src = srcOf(B, g);
  at[src.building] = (at[src.building] ?? 0) + units * src.work;
  if (split) { const k = depth ? 'input' : 'final'; split[k][src.building] = (split[k][src.building] ?? 0) + units * src.work; }
  for (const i of src.recipe) spreadInto(B, at, i, units * src.inputs[i], depth + 1, split);
}
/** The work at each building (WP) to make `wp` WP of good g (split: the work on the final good vs on its inputs, by building). */
export function chainWork(B, g, wp, split = null) { const at = {}; spreadInto(B, at, g, wp / B[g].value, 0, split); return at; }

/** The weekly demand and the workers each production building needs at anchor L, with recipe book B.
 *  opts.spread: 'paper' (the row's Morale goods even over every need option to the tier, as derive.mjs's places) or 'top' (over the
 *  tier's own options only). Returns per building: direct work (Morale goods + Prestige toggles' goods, chain included), the toggle
 *  goods it makes for the production buildings' own toggles, the workers it needs, and the totals. */
export function workers(B, L, opts = {}) {
  const r = D.rows[L - 1], t = tierOf(L), base = r.base, net = t >= 2 ? T.TOGGLE_NET[t - 2] : 0;
  const gross = base * (1 + r.eff + r.tog); // a producer's work out with its toggles on: shown = 2 x net (R18); net = r.p
  const add = (at, w, k = 1) => { for (const [b, x] of Object.entries(w)) at[b] = (at[b] ?? 0) + x * k; };
  const morale = {}, prestige = {}, outside = {}, split = { final: {}, input: {} };
  // 0. (opts.company === 'thrall', 2026-12-08, the designer: "workers estimates for a merc company and thrall company"; Claude's reading):
  // the row's manpower is the squad (mercs) and masters with their thralls on the paper's peg, every master THRALLS_PER_MASTER (k) thralls
  // of h manpower each (D-1060), so masters = (m - squad) / (1 + k h); every place but the squad's and the masters' is a thrall's. A merc
  // eats the row's Morale goods a merc (mGoods / m), a thrall its dread goods (D.thralls.goods, D-1063), and the masters' Torture Chamber
  // toggles draw base x net each (D-1069)
  // opts.thrallShare f (the mixed spot check, point 1269): f of the non-squad manpower in masters with their thralls, the rest merc workers;
  // company 'thrall' is f = 1
  const th = D.thralls, f = opts.company === 'thrall' ? 1 : (opts.thrallShare ?? 0), thrall = f > 0;
  const masters = (f * (r.m - r.squad)) / (1 + th.k * th.h), thralls = masters * th.k, mercs = r.m - th.h * thralls;
  // 1. the Morale goods: the row's mGoods (a merc's share of it each) spread evenly over the need options (R10's method; derive.mjs workAt)
  const needOpts = Object.values(C.needs).flat().filter(i => i.goods.length && (opts.spread === 'top' ? i.tier === t || (t === 1 && i.tier === 1) : i.tier <= t));
  // opts.z (D-1103 point 1269): the thrall's upkeep share, with the Morale staff's service split by weight (a merc 1, a thrall z: W / (mercs +
  // z thralls) a merc, z W / (...) a thrall); without it, the paper today (z = THRALL_UPKEEP_SHARE, a thrall's dread goods D.thralls.goods)
  const U = r.mGoods / r.m + r.mStaffWp / r.m, wage = th.wage[L - 1], wt = mercs + (opts.z ?? 0) * thralls;
  const mercGoods = thrall && opts.z != null ? U - r.mStaffWp / wt : r.mGoods / r.m, dread = thrall && opts.z != null ? opts.z * (U + wage) - (opts.z * r.mStaffWp) / wt : th.goods[L - 1];
  if (thrall) { const dreadOpts = Object.values(C.dreads).flat().filter(i => i.goods.length && i.tier <= t);
    for (const i of dreadOpts) add(morale, chainWork(B, i.goods[0], thralls * dread / dreadOpts.length, split));
    for (const n of toggles('Torture Chamber').filter(n => n.tier <= t)) add(outside, chainWork(B, n.consumes[0], masters * base * net, split)); }
  for (const i of needOpts) add(morale, chainWork(B, i.goods[0], mercGoods * mercs / needOpts.length, split));
  // 2. the Prestige toggles' goods (pGoods = pStaff x base x tog, R7): the staff spread evenly over the company's Prestige buildings, one
  // place each (D-1134; was a 9th at the Colosseum at Lv 21, a second Gladiator place that does not exist: the designer's "CRITICLA MISTAKE",
  // 2026-12-08). A merc company leaves out the Colosseum, a thrall company the Guild Hall (the caller drops it from PRESTIGE)
  const staffAt = () => r.pStaff / PRESTIGE.length;
  for (const b of PRESTIGE) for (const n of toggles(b).filter(n => n.tier <= t)) add(prestige, chainWork(B, n.consumes[0], staffAt(b) * base * net, split));
  // 2b. (opts.outside) the toggles of the buildings outside the rows (War Room, Contracts Office, Inn, Reliquary, Training Ground, Embassy;
  // with opts.captives the Torture Chamber, Captive Market, Broker's Hall and Training Pit too), every one on
  if (opts.outside) for (const o of outsideToggles(L).filter(o => (opts.captives || !CAPTIVE.has(o.building)) && !(thrall && o.building === 'Torture Chamber'))) for (const g of o.goods) add(outside, chainWork(B, g, o.W * net, split));
  // 3. the production buildings' own toggles: a worker at Y draws net x base of each active toggle's good; that good's chain lands on X
  const A = {}; // A[Y][X]: work at X a worker at Y causes
  const Asplit = {};
  for (const y of PROD) { A[y] = {}; Asplit[y] = { final: {}, input: {} }; for (const n of toggles(y).filter(n => n.tier <= t)) add(A[y], chainWork(B, n.consumes[0], base * net, Asplit[y])); }
  const direct = {}; add(direct, morale); add(direct, prestige); add(direct, outside);
  // solve n_X x gross = direct_X + sum_Y n_Y A[Y][X] (fixed point; the toggles' goods are a few tenths of the work, so it converges)
  let n = Object.fromEntries(PROD.map(b => [b, (direct[b] ?? 0) / gross]));
  for (let k = 0; k < 200; k++) {
    const nx = {};
    for (const x of PROD) nx[x] = ((direct[x] ?? 0) + sum(PROD.map(y => n[y] * (A[y][x] ?? 0)))) / gross;
    n = nx;
  }
  const togAt = Object.fromEntries(PROD.map(x => [x, sum(PROD.map(y => n[y] * (A[y][x] ?? 0)))]));
  for (const y of PROD) for (const k of ['final', 'input']) add(split[k], Asplit[y][k], n[y]);
  const rows = PROD.map(b => ({ building: b, morale: morale[b] ?? 0, prestige: prestige[b] ?? 0, outside: outside[b] ?? 0, toggles: togAt[b], demand: (direct[b] ?? 0) + togAt[b], workers: n[b],
    final: split.final[b] ?? 0, input: split.input[b] ?? 0 }));
  return { L, t, base, net, gross, p: r.p, eff: r.eff, tog: r.tog, mGoods: r.mGoods, pGoods: r.pGoods, producers: r.producers, squad: r.squad, pStaff: r.pStaff, m: r.m,
    rows, total: sum(rows.map(x => x.workers)), demandWp: sum(rows.map(x => x.demand)), options: needOpts.length, mercs, masters, thralls,
    // the home producers the company has: the row's for mercs; for thralls, the thralls less the Morale and Prestige places they fill
    producersHave: mercs - r.squad - masters + thralls - r.mStaff - r.pStaff, mercGoods, dread: thrall ? dread : 0 };
}

/** The toggles of buildings outside the Core Balancing Table's rows (quest and other buildings, the captive ones), all on: the
 *  goods WP a week they draw at L (one worker's base WP each; the War Room the squad's, the Contracts Office its office W). */
export const CAPTIVE = new Set(['Torture Chamber', 'Captive Market', "Broker's Hall", 'Training Pit']);
export function outsideToggles(L) {
  const r = D.rows[L - 1], t = tierOf(L), net = t >= 2 ? T.TOGGLE_NET[t - 2] : 0;
  const skip = new Set([...PROD, ...PRESTIGE]);
  return C.buildings.filter(b => !skip.has(b.name) && toggles(b.name).length).map(b => {
    const W = b.name === 'War Room' ? r.squad * r.base : b.name === 'Contracts Office' ? D.office[t - 1].officeW : r.base;
    const act = toggles(b.name).filter(n => n.tier <= t);
    return { building: b.name, W, wp: act.length * net * W, goods: act.map(n => n.consumes[0]) };
  });
}

/** A book whose value a unit is fixed by a rule (`valueOf(good)`: option D, a made good's value by its tier), each recipe taking
 *  `frac` of its input set a unit; the maker's work is the rest (value - inputs a unit), so a cheaper recipe takes more work (R80). */
export function bookFixed(valueOf, frac) {
  const made = g => G[g].sources.some(s => s.recipes.some(r => r.length));
  const V = g => (made(g) ? valueOf(g) : (T.RAW_VALUE[g] ?? 1));
  const out = {};
  for (const g of C.goods) {
    const v = V(g.name), sources = [];
    for (const s of g.sources) for (const r of (s.recipes.length ? s.recipes : [[]])) {
      if (!r.length) { sources.push({ building: s.building, recipe: [], inputs: {}, work: v }); continue; }
      sources.push({ building: s.building, recipe: r, inputs: Object.fromEntries(r.map(x => [x, frac])), work: v - frac * r.reduce((a, x) => a + V(x), 0) });
    }
    out[g.name] = { name: g.name, tier: g.tier, value: v, sources };
  }
  return out;
}

/** A book with goods moved to another building (`moves`: { good: building }): every source of the good at its first building
 *  is made at the new one instead (same recipe, same shares). */
export function moved(B, moves) {
  const out = {};
  for (const [g, x] of Object.entries(B)) { const to = moves[g]; if (!to) { out[g] = x; continue; }
    const from = x.sources[0].building; out[g] = { ...x, sources: x.sources.map(s => (s.building === from ? { ...s, building: to } : s)) }; }
  return out;
}
