// The loot engine's expectation on paper (E-0382 step 4; design/loot.md "The pull"; D-1097, D-1098, D-1099). It reads the SAME table the
// engine draws from (P.loot.rows, parsed by engine/loot/table.ts through tree-dump.mts) and computes, exactly up to a quadrature of the
// ±10% variance and a log grid of the budget left, what a pull of a budget pays: gold, goods by tier, recruit / captive / Material tickets,
// items, lootboxes and their contents. No Monte Carlo: a DP over (the non-gold draws made, the budget left).
//
// The pull, as engine/loot/index.ts: each draw multiplies the budget left by 1 ± variance (uniform), rolls a rarity tier (the odds under
// the cap and increased rarity), rolls down a tier while nothing fits, picks a row among those that give something that fits (by weight)
// and an option of its cell (equally likely). Gold, goods, a Material ticket and a lootbox take all the budget left and end the pull; a
// unit ticket or an item takes its value and the pull goes on; the `draws`-th non-gold draw ends it, the rest in gold.

// the vector a pull pays, in gold of value (counts are expected numbers)
export const K = { gold: 0, g1: 1, g2: 2, g3: 3, g4: 4, rec: 5, recV: 6, cap: 7, capV: 8, mat: 9, matV: 10, item: 11, itemV: 12, box: 13, boxV: 14 };
const NK = 15;
const zero = () => [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; // a literal (typed arrays allocate slowly)
const addTo = (a, b, w) => { for (let i = 0; i < NK; i++) a[i] += w * b[i]; };

/** engine/loot/table.ts tierOdds, ported: the base odds capped, then increased rarity on the six words, pool-adjacent averaging. */
export function tierOdds(base, cap, ir) {
  const WORDS = [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10, 11, 12]], top = Math.max(0, Math.min(12, cap));
  const words = WORDS.map(ts => ts.filter(t => t <= top)).filter(ts => ts.length);
  const raw = words.map(ts => ts.reduce((a, t) => a + (base[t] ?? 0), 0)), total = raw.reduce((a, x) => a + x, 0) || 1;
  const w = raw.map((x, i) => (i === 0 ? 0 : (x / total) * (1 + ir)));
  w[0] = 1 - w.slice(1).reduce((a, x) => a + x, 0);
  const pools = [];
  for (const x of w) { pools.push({ sum: x, n: 1 }); while (pools.length > 1 && pools.at(-2).sum / pools.at(-2).n < pools.at(-1).sum / pools.at(-1).n) { const b = pools.pop(); pools.at(-1).sum += b.sum; pools.at(-1).n += b.n; } }
  const wordP = pools.flatMap(p => Array(p.n).fill(p.sum / p.n)), out = Array(13).fill(0);
  words.forEach((ts, i) => { const s = ts.reduce((a, t) => a + (base[t] ?? 0), 0) || 1; for (const t of ts) out[t] = (wordP[i] * (base[t] ?? 0)) / s; });
  return out;
}

/**
 * The model. `C` the dumped content (C.loot.rows parsed, C.P.loot); `o.easyReward(L)` the paper's easy quest reward in gold at a level
 * (an item's value, D-1097 point 8); `o.goodGold` each good's home value in gold by tier; `o.weights` the row weights to use (the fit).
 */
export function lootModel(C, o) {
  const PL = C.P.loot, draws = PL.draws, vari = PL.variance;
  const itemLevel = it => { const row = PL.itemLevel[it.form ? `${it.kind}:${it.form}` : it.kind]; if (!row) return 1;
    const ks = Object.keys(row).map(Number).sort((a, b) => a - b), st = it.star ?? ks[0];
    if (row[st] != null) return row[st];
    const at = x => row[Math.max(ks[0], Math.min(ks.at(-1), x))] ?? row[ks.reduce((b, k) => (Math.abs(k - x) < Math.abs(b - x) ? k : b), ks[0])];
    return Math.round((at(Math.floor(st)) + at(Math.ceil(st))) / 2); };
  const itemStars = it => { const row = PL.itemLevel[it.form ? `${it.kind}:${it.form}` : it.kind]; if (!row) return [1]; const ks = Object.keys(row).map(Number), out = []; for (let x = Math.min(...ks); x <= Math.max(...ks) + 1e-9; x += 0.5) out.push(x); return out; };
  const itemValue = it => o.easyReward(itemLevel(it)) * (it.kind === 'skillXp' ? PL.skillXpMult : 1);
  const ticketValue = star => Math.round(PL.ticketValue.base + PL.ticketValue.perStar * (star - 1));
  const goodsGold = o.goodGold; // [tier] -> sorted gold values of the tier's goods
  // each row's cells as options with their cost: 'all' (takes the budget left) or a fixed cost; a budget-star item its stars' costs
  const rows = C.loot.rows.map(r => ({ row: r.row, price: r.price, weight: o.weights[r.row] ?? r.weight, unlock: r.unlock,
    cells: Object.fromEntries(Object.entries(r.cells).map(([t, xs]) => [t, xs.map(x => {
      if (x.thing === 'gold' || x.thing === 'material' || x.thing === 'box') return { ...x, all: true };
      if (x.thing === 'goods') return { ...x, all: true, gs: goodsGold[x.goodsTier] ?? [] };
      if (x.thing === 'recruit' || x.thing === 'captive') return { ...x, cost: ticketValue(x.star) * r.price };
      if (x.budgetStar) return { ...x, costs: itemStars(x.item).map(st => itemValue({ ...x.item, star: st }) * r.price) };
      return { ...x, cost: itemValue(x.item) * r.price };
    })])) }));
  const fits = (x, B) => (x.all ? B >= 1 : x.costs ? x.costs[0] <= B : x.cost <= B); // goods: checked in draw() on the row's price
  const unlocked = (p, r, x) => (r.unlock === 'goods' ? x.thing !== 'goods' || x.goodsTier <= p.goodsMax : r.unlock === 'prison' ? p.pens : r.unlock === 'forge' ? p.forge : true);
  // Gauss-Legendre (3 points, below) over the uniform ±variance
  const GL = [[-0.7745966692, 0.5555555556], [0, 0.8888888889], [0.7745966692, 0.5555555556]].map(([x, w]) => [1 + vari * x, w / 2]); // Gauss-Legendre (3 points) over the uniform ±variance
  const GN = 110, GMAX = 2e7, lg = Math.log(GMAX) / (GN - 1), grid = Array.from({ length: GN }, (_, i) => Math.exp(i * lg));
  const profiles = new Map();
  /** A source's profile: its odds, inside a box or not, the unlocks (goodsMax: the highest goods tier that drops; pens; forge). */
  function profile(key, odds, inBox, un) {
    const k = `${key}|${inBox}|${un.goodsMax}|${un.pens}|${un.forge}`;
    if (profiles.has(k)) return profiles.get(k);
    const p = { goodsMax: un.goodsMax, pens: un.pens, forge: un.forge, odds, inBox, V: [], key: k }; // only the unlocks from `un` (a box is made from its parent profile)
    profiles.set(k, p);
    p.rows = rows.filter(r => !(inBox && r.row === 'box')); // D-1099 point 20: a box's contents can be gold; never a box inside a box
    return p;
  }
  const boxOdds = {}, boxOf = (p, star) => profile(`box${star}`, boxOdds[star] ??= tierOdds(PL.base.map(x => x / 100), PL.boxCap, Math.pow(1 + PL.boxTopIr, (Math.max(1, star) - 1) / 4) - 1), true, p);
  const interp = (arr, B) => { // arr: vectors on the grid; linear in log B; past the top, scaled with B
    if (B >= GMAX) { const v = zero(); addTo(v, arr[GN - 1], B / GMAX); return v; }
    const x = Math.log(Math.max(1, B)) / lg, i = Math.min(GN - 2, Math.floor(x)), f = x - i, v = zero(); addTo(v, arr[i], 1 - f); addTo(v, arr[i + 1], f); return v; };
  // V(n, B): the expected pay of the pull's rest with n non-gold draws made and B gold of budget left, before the draw's variance
  function V(p, n, B) {
    if (B < 1) { const v = zero(); v[K.gold] = B; return v; }
    if (n > 0 || p.inBox) { if (!p.V[n]) p.V[n] = grid.map(b => Vx(p, n, b)); return interp(p.V[n], B); } // a box's contents gridded too (they are read at every box draw)
    return Vx(p, n, B);
  }
  function Vx(p, n, B) { const v = zero(); for (const [m, w] of GL) addTo(v, draw(p, n, B * m), w); return v; }
  function draw(p, n, B) {
    const out = zero();
    for (let t = 0; t < 13; t++) {
      const pt = p.odds[t]; if (!pt) continue;
      let cands = [];
      for (let tt = t; tt >= 0 && !cands.length; tt--) for (const r of p.rows) {
        const xs = (r.cells[tt] ?? []).filter(x => unlocked(p, r, x) && (x.thing === 'goods' ? x.gs.length && x.gs[0] * r.price <= B : fits(x, B)));
        if (xs.length) cands.push({ r, xs, tt });
      }
      if (!cands.length) { out[K.gold] += pt * B; continue; } // nothing fits even at Common: the rest is gold
      const sw = cands.reduce((a, c) => a + c.r.weight, 0);
      for (const c of cands) for (const x of c.xs) {
        const q = (pt * c.r.weight) / sw / c.xs.length;
        apply(p, n, B, c.r, x, q, out);
      }
    }
    return out;
  }
  function cont(p, n1, rest, q, out) { if (n1 >= draws) out[K.gold] += q * rest; else addTo(out, V(p, n1, rest), q); }
  function apply(p, n, B, r, x, q, out) {
    switch (x.thing) {
      case 'gold': out[K.gold] += q * B; return;
      case 'goods': { const gs = x.gs.filter(g => g * r.price <= B);
        for (const g of gs) { const per = g * r.price, qty = Math.floor(B / per), w = q / gs.length; out[K.g1 + x.goodsTier - 1] += w * qty * g; out[K.gold] += w * (B - qty * per); } return; }
      case 'recruit': case 'captive': { const kc = x.thing === 'recruit' ? K.rec : K.cap; out[kc] += q; out[kc + 1] += q * x.cost; cont(p, n + 1, B - x.cost, q, out); return; }
      case 'item': { const c = x.costs ? x.costs.filter(y => y <= B).at(-1) : x.cost; out[K.item] += q; out[K.itemV] += q * (c / r.price); cont(p, n + 1, B - c, q, out); return; }
      case 'material': out[K.mat] += q; out[K.matV] += q * (B / r.price); return;
      case 'box': { const worth = B / r.price; out[K.box] += q; out[K.boxV] += q * worth; addTo(out, V(boxOf(p, x.star), 0, worth), q); return; }
    }
  }
  /** The expected pay of a pull of `budget` gold under a difficulty's cap and IR (requests read their difficulty's, the office easy's). */
  const pull = (d, budget, un) => V(profile(d, tierOdds(PL.base.map(x => x / 100), PL.cap[d] ?? PL.cap.easy, PL.ir[d] ?? 0), false, un), 0, budget);
  const box = (star, worth, un) => V(boxOf({ ...un }, star), 0, worth);
  return { pull, box, tierOdds: (d) => tierOdds(PL.base.map(x => x / 100), PL.cap[d] ?? PL.cap.easy, PL.ir[d] ?? 0), ticketValue };
}
/** A pull's vector in words: its value received (gold of value) and its parts. */
export function lootSum(v) {
  const goods = v[K.g1] + v[K.g2] + v[K.g3] + v[K.g4], kind = v[K.recV] + v[K.capV] + v[K.matV] + v[K.itemV];
  return { gold: v[K.gold], goods, goodsBy: [v[K.g1], v[K.g2], v[K.g3], v[K.g4]], kind, value: v[K.gold] + goods + kind, rec: v[K.rec], recV: v[K.recV], cap: v[K.cap], capV: v[K.capV], mat: v[K.mat], matV: v[K.matV], item: v[K.item], itemV: v[K.itemV], box: v[K.box], boxV: v[K.boxV] };
}
