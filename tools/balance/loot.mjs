// The loot engine's expectation on paper (E-0382 step 4; design/loot.md "The pull"; D-1097, D-1098, D-1099). It reads the SAME table the
// engine draws from (P.loot.rows, parsed by engine/loot/table.ts through tree-dump.mts) and computes, exactly up to a quadrature of the
// ±10% variance and a log grid of the budget left, what a pull of a budget pays: gold, goods by tier, recruit / captive / relic tickets,
// items, lootboxes and their contents. No Monte Carlo: a DP over (the non-gold draws made, the budget left).
//
// The pull, as engine/loot/index.ts: each draw multiplies the budget left by 1 ± variance (uniform), is Gold with the source's chance (the
// budget left in gold, the pull ends; D-1100 point 28), else rolls a rarity tier (the difficulty's odds), rolls down a tier while nothing
// but a box fits (below Common: Gold), picks a row among those that give something that fits (by weight)
// and an option of its cell (equally likely). Gold, goods, a relic ticket and a lootbox take all the budget left and end the pull; a
// unit ticket or an item takes its value and the pull goes on; the `draws`-th non-gold draw ends it, the rest in gold.

// the vector a pull pays, in gold of value (counts are expected numbers)
// n: the drops a pull leaves on the board (a goods drop, a ticket, an item, a box: each one node's drop); mv: the value of the drops in a pull
// that leaves two or more (E-0383, R64: the engine puts one drop on the boss node, banked only on a win, the others on the nodes before it);
// t1..: the tier-1 goods by name (the opening's ledger credits each looted good as itself, R80, D-1100 point 11), in goods value
export const K = { gold: 0, g1: 1, g2: 2, g3: 3, g4: 4, rec: 5, recV: 6, cap: 7, capV: 8, mat: 9, matV: 10, item: 11, itemV: 12, box: 13, boxV: 14, n: 15, mv: 16, boxF: 17, t1: 18 };
// the tier-1 goods tracked by name: every one the model's goods list holds (D-1136: 31 tier-1 goods; was up to eight)
let T1N = 8, NK = 18 + T1N;
const zero = () => new Array(NK).fill(0);
const addTo = (a, b, w) => { for (let i = 0; i < NK; i++) a[i] += w * (b[i] ?? 0); };
const sum = xs => xs.reduce((a, x) => a + x, 0);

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
  const itemStars = it => { if (it.kind === 'heal') return C.P.roster.injuryFee.map((_, i) => 1 + i / 2); const row = PL.itemLevel[it.form ? `${it.kind}:${it.form}` : it.kind]; if (!row) return [1]; const ks = Object.keys(row).map(Number), out = []; for (let x = Math.min(...ks); x <= Math.max(...ks) + 1e-9; x += 0.5) out.push(x); return out; };
  // the engine's itemValue (loot/table.ts): a Skill XP item x its form's scale (D-1100 point 29: the paper's derived scale, o.skillXpScale, else
  // the written P.loot.skillXpScale); a 1★ Random or Specific one x skillXpOneStar (D-1100 point 25)
  const sxs = o.skillXpScale ?? PL.skillXpScale ?? {};
  // D-1112: a healing potion's value is its star's injury fee (P.roster.injuryFee, 1★ to 5★ in half stars)
  const itemValue = it => (it.kind === 'heal' ? C.P.roster.injuryFee[Math.round(((it.star ?? 1) - 1) * 2)] : it.kind === 'skillXp' ? Math.round(o.easyReward(itemLevel(it)) * (sxs[it.form] ?? 5) * ((it.form === 'random' || it.form === 'specific') && (it.star ?? 1) === 1 ? PL.skillXpOneStar ?? 1 : 1)) : o.easyReward(itemLevel(it)));
  const ticketValue = star => Math.round(PL.ticketValue.base + PL.ticketValue.perStar * (star - 1));
  const goodsGold = o.goodGold; // [tier] -> sorted gold values of the tier's goods
  const t1Names = o.goodNames?.[1] ?? []; // the tier-1 goods' names, in goodGold[1]'s order (each tracked at K.t1 + its index)
  T1N = Math.max(8, t1Names.length); NK = 18 + T1N;
  // each row's cells as options with their cost: 'all' (takes the budget left) or a fixed cost; a budget-star item its stars' costs
  const rows = C.loot.rows.map(r => ({ row: r.row, price: r.price, weight: o.weights[r.row] ?? r.weight, unlock: r.unlock,
    cells: Object.fromEntries(Object.entries(r.cells).map(([t, xs]) => [t, xs.map(x => {
      if (x.thing === 'gold' || x.thing === 'relic' || x.thing === 'box') return { ...x, all: true }; // D-1178: the relic ticket (was the Material's), the K.mat count
      if (x.thing === 'goods') return { ...x, all: true, gs: goodsGold[x.goodsTier] ?? [] };
      if (x.thing === 'recruit' || x.thing === 'captive') return { ...x, cost: ticketValue(x.star) * r.price };
      if (x.budgetStar) return { ...x, costs: itemStars(x.item).map(st => itemValue({ ...x.item, star: st }) * r.price) };
      return { ...x, cost: itemValue(x.item) * r.price };
    })])) }));
  const fits = (x, B) => (x.all ? B >= 1 : x.costs ? x.costs[0] <= B : x.cost <= B); // goods: checked in draw() on the row's price
  const unlocked = (p, r, x) => (r.unlock === 'goods' ? x.thing !== 'goods' || x.goodsTier <= p.goodsMax : r.unlock === 'prison' ? p.pens : true); // D-1178: the relic row is 'always'
  // Gauss-Legendre (3 points, below) over the uniform ±variance
  const GL = [[-0.7745966692, 0.5555555556], [0, 0.8888888889], [0.7745966692, 0.5555555556]].map(([x, w]) => [1 + vari * x, w / 2]); // Gauss-Legendre (3 points) over the uniform ±variance
  const GN = 110, GMAX = 2e7, lg = Math.log(GMAX) / (GN - 1), grid = Array.from({ length: GN }, (_, i) => Math.exp(i * lg));
  const profiles = new Map();
  /** A source's profile: its odds, inside a box or not, the unlocks (goodsMax: the highest goods tier that drops; pens). */
  function profile(key, odds, inBox, un, gc = 0) {
    const k = `${key}|${inBox}|${un.goodsMax}|${un.pens}|${gc}`;
    if (profiles.has(k)) return profiles.get(k);
    const p = { goodsMax: un.goodsMax, pens: un.pens, odds, inBox, gc, V: [], key: k }; // gc: the Gold chance a draw (D-1100 point 28) // only the unlocks from `un` (a box is made from its parent profile)
    profiles.set(k, p);
    p.rows = rows.filter(r => !(inBox && r.row === 'box')); // D-1099 point 20: a box's contents can be gold; never a box inside a box
    return p;
  }
  // E-0383 (R61, D-1100 point 14: "an easy box stays Common or Uncommon"): a box a pull deals draws its contents at its source's odds (the
  // engine's openBox with the source's odds); a ladder box (no source difficulty) at the base odds at its star's increased rarity
  const boxOdds = {}, boxOf = p => profile(`box:${p.key}`, p.odds, true, p, p.gc),
    ladderBox = (un, star) => profile(`ladder${star}`, boxOdds[star] ??= tierOdds(PL.base.map(x => x / 100), PL.boxCap, Math.pow(1 + PL.boxTopIr, (Math.max(1, star) - 1) / 4) - 1), true, un);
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
    // D-1100 point 28 (the engine's loot()): the Gold tier, below Common: with the source's chance the draw is Gold, the budget left in
    // gold, and the pull ends; else a rarity from the odds
    out[K.gold] += p.gc * B;
    for (let t = 0; t < 13; t++) {
      const pt = (1 - p.gc) * (p.odds[t] ?? 0); if (!pt) continue;
      let cands = [];
      for (let tt = t; tt >= 0; tt--) { cands = [];
        for (const r of p.rows) { const xs = (r.cells[tt] ?? []).filter(x => unlocked(p, r, x) && (x.thing === 'goods' ? x.gs.length && x.gs[0] * r.price <= B : fits(x, B))); if (xs.length) cands.push({ r, xs, tt }); }
        if (cands.length && !(cands.length === 1 && cands[0].r.row === 'box')) break; // a rarity with only a box rolls down too (never a forced box)
        cands = []; }
      if (!cands.length) { out[K.gold] += pt * B; continue; } // below Common: Gold, the rest in gold
      const sw = cands.reduce((a, c) => a + c.r.weight, 0);
      if (cands.length === 1 && cands[0].r.row === 'box') out[K.boxF] += pt; // (never: a box-only rarity rolls down)
      for (const c of cands) for (const x of c.xs) {
        const q = (pt * c.r.weight) / sw / c.xs.length;
        apply(p, n, B, c.r, x, q, out);
      }
    }
    return out;
  }
  function cont(p, n1, rest, q, out) { if (n1 >= draws) out[K.gold] += q * rest; else addTo(out, V(p, n1, rest), q); }
  // a drop that ends the pull: one more on the board; in a pull of two or more when a drop came before it (n >= 1)
  function drop(n, q, v, out) { out[K.n] += q; if (n >= 1) out[K.mv] += q * v; }
  // a drop the pull goes on after: in a pull of two or more if one came before it, else if the rest of the pull leaves one more
  function contDrop(p, n, rest, q, v, out) {
    out[K.n] += q;
    if (n + 1 >= draws) { out[K.gold] += q * rest; if (n >= 1) out[K.mv] += q * v; return; }
    const c = V(p, n + 1, rest); addTo(out, c, q);
    out[K.mv] += q * v * (n >= 1 ? 1 : Math.min(1, c[K.n]));
  }
  function apply(p, n, B, r, x, q, out) {
    switch (x.thing) {
      case 'gold': out[K.gold] += q * B; return;
      case 'goods': { const ix = x.gs.map((g, i) => [g, i]).filter(([g]) => g * r.price <= B);
        for (const [g, i] of ix) { const per = g * r.price, qty = Math.floor(B / per), w = q / ix.length; out[K.g1 + x.goodsTier - 1] += w * qty * g; if (x.goodsTier === 1 && i < T1N && t1Names[i]) out[K.t1 + i] += w * qty * g; out[K.gold] += w * (B - qty * per); }
        drop(n, q, sum(ix.map(([g]) => Math.floor(B / (g * r.price)) * g)) / Math.max(1, ix.length), out); return; }
      case 'recruit': case 'captive': { const kc = x.thing === 'recruit' ? K.rec : K.cap; out[kc] += q; out[kc + 1] += q * x.cost; contDrop(p, n, B - x.cost, q, x.cost, out); return; }
      case 'item': { const c = x.costs ? x.costs.filter(y => y <= B).at(-1) : x.cost; out[K.item] += q; out[K.itemV] += q * (c / r.price); contDrop(p, n, B - c, q, c / r.price, out); return; }
      case 'relic': out[K.mat] += q; out[K.matV] += q * (B / r.price); drop(n, q, B / r.price, out); return;
      case 'box': { const worth = B / r.price; out[K.box] += q; out[K.boxV] += q * worth; const c = V(boxOf(p), 0, worth); c[K.n] = 0; c[K.mv] = 0; c[K.boxF] = 0; addTo(out, c, q); drop(n, q, worth, out); return; } // the box is one drop; its contents' own count is not the board's
    }
  }
  /** The expected pay of a pull of `budget` gold under a difficulty's cap and IR (requests read their difficulty's, the office easy's). */
  const qOdds = d => C.loot.odds[d] ?? C.loot.odds.easy; // D-1100: a difficulty's odds table, the engine's own (difficultyOdds, dumped)
  const gold = d => PL.goldChance?.[d] ?? PL.goldChance?.easy ?? 0; // D-1100 point 28: the source difficulty's Gold chance
  const pull = (d, budget, un) => V(profile(d, qOdds(d), false, un, gold(d)), 0, budget);
  const box = (star, worth, un) => V(ladderBox({ ...un }, star), 0, worth);
  return { pull, box, tierOdds: qOdds, ticketValue, t1Names, itemValue, itemStars };
}
/** A pull's vector in words: its value received (gold of value) and its parts. */
export function lootSum(v, t1Names = []) {
  const goods = v[K.g1] + v[K.g2] + v[K.g3] + v[K.g4], kind = v[K.recV] + v[K.capV] + v[K.matV] + v[K.itemV];
  const t1 = Object.fromEntries(t1Names.map((g, i) => [g, v[K.t1 + i]]));
  return { gold: v[K.gold], goods, goodsBy: [v[K.g1], v[K.g2], v[K.g3], v[K.g4]], kind, value: v[K.gold] + goods + kind, rec: v[K.rec], recV: v[K.recV], cap: v[K.cap], capV: v[K.capV], mat: v[K.mat], matV: v[K.matV], item: v[K.item], itemV: v[K.itemV], box: v[K.box], boxV: v[K.boxV], n: v[K.n], mv: v[K.mv], boxF: v[K.boxF], t1 };
}
