// The derivation: every number the game needs, from the tunables (tunables.mjs) and the game's real content (content.mjs).
// Method: docs/design/balance.md section 3 step 3 and balance-numbers.md "Root targets". Nothing here is set by hand: a wrong number
// moves a tunable. derive() returns one object; tables.mjs prints it, balance-apply.mjs writes it into the game.
import { T } from './tunables.mjs';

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

export const BASE = L => 1 + T.INCREMENT * (L - 1);
export const EFF = L => lerp(T.EFF, L);
export const P = L => BASE(L) * (1 + EFF(L));
const ARSENAL_E = L => 1 + lerp(T.STEPS, L); // its tier steps, one a tier like any building

/** A quest's budget and surplus: (mercs x merc WP at the threat's level + the balanced pack's items / the Arsenal's E) x the multiplier. */
export function quest(d, L) {
  const q = T.QUEST[d], p = P(L), n = T.SQUAD(L), it = sum(q.pack.map(t => T.ITEM_WP[t - 1] * p)) / ARSENAL_E(L), spent = n * p + it, budget = spent * q.mult;
  return { d, p, n, mult: q.mult, it, spent, budget, odds: q.odds, win: budget - spent, expected: q.odds * budget - spent };
}
/** One quest a week: the one with the best expected surplus among those the company can pack for. */
export const weeklyQuest = L => Object.keys(T.QUEST).filter(d => tierOf(L) >= T.QUEST[d].from).map(d => quest(d, L)).reduce((a, q) => (q.expected > a.expected ? q : a));

// ------------------------------------------------------------ 1. the key table
function keyRow(L) {
  const tier = tierOf(L), m = Math.round(lerp(T.MANPOWER, L)), base = BASE(L), eff = EFF(L), p = P(L), tog = lerp(T.TOGGLES, L);
  const squad = T.SQUAD(L), mStaff = Math.round(lerp(T.MORALE_STAFF, L)), pStaff = lerp(T.PRESTIGE_STAFF, L), producers = m - squad - mStaff - pStaff;
  const mEff = eff - tog, mStaffWp = mStaff * base * (1 + mEff);   // Morale buildings have no toggles: the row less the toggles' share
  const pStaffWp = pStaff * p, pGoods = pStaff * base * tog;        // a toggle's goods are its net x W (D-1024), turned into Prestige
  const prestige = pStaffWp + pGoods;
  const wq = weeklyQuest(L), side = T.SIDE_PEG * wq.expected, progress = wq.expected + side, per = T.PURCHASES[tier - 1];
  // Gold turns into goods only at the Market, at its tier's markup k (D-1025). moved, step 1 playable check (E-0376): the squad's quest WP
  // was counted as Morale goods one for one, and the purchases' goods part (GOODS_SHARE of the progress) as paid in gold one for one; a
  // T1 company has neither (a Lv 1-3 game stalled with its Scribe's and its quester's Morale unmade). Now: the producers' goods pay the
  // purchases' goods part, and the gold left past the purchases' gold part (the squad's WP back, and the goods part's gold) buys goods
  // at k. markup = what the stall keeps; at k = 1 this is the old row. Morale + Prestige + markup = the company's WP: the row still sums.
  const k = T.GOODS_MARKUP[tier - 1], goodsPart = progress * T.GOODS_SHARE;
  const mGoods = producers * p - pGoods + squad * p / k - goodsPart * (1 - 1 / k);
  const markup = (squad * p + goodsPart) * (1 - 1 / k);
  const morale = mGoods + mStaffWp, company = morale + prestige + markup;
  const needMult = ((T.PROGRESS_SHARE / (1 + T.SIDE_PEG)) * company + wq.spent) / (wq.odds * wq.spent);
  return { L, tier, m, mRaw: lerp(T.MANPOWER, L), base, eff, p, gap: L === 1 ? 0 : p - P(L - 1), squad, mStaff, pStaff, producers, mEff, mStaffWp, pStaffWp, pGoods, prestige, mGoods, morale, markup, company,
    share: morale / company, moraleMerc: morale / m, goodsMerc: mGoods / m, staffMerc: mStaffWp / m, wq, side, progress, per, price: progress / per, needMult };
}

// ------------------------------------------------------------ content helpers
export function derive(C) {
  const D = { T, indicators: [], notes: [] };
  const bad = (key, text, fix) => D.indicators.push({ key, text, fix });
  const rows = (D.rows = LEVELS.map(keyRow)), row = L => rows[L - 1];
  D.mid = T.TIER_MID.map(L => row(L));
  D.priceWp = D.mid.map(r => r.price);
  D.priceGold = D.priceWp.map(x => Math.round(x * T.WP_TO_GOLD));
  for (const r of rows) {
    if (r.producers < 0) bad('split', `Lv ${r.L}: the split leaves ${r1(r.producers)} producers`, 'MANPOWER or the staff rows');
    if (r.pStaff > 9 + 1e-9) bad('places', `Lv ${r.L}: ${r1(r.pStaff)} Prestige staff over the 9 places`, 'PRESTIGE_STAFF');
    if (r.L > 1 && r.moraleMerc <= row(r.L - 1).moraleMerc) bad('morale', `Lv ${r.L}: a merc's Morale WP ${r2(r.moraleMerc)} does not rise over Lv ${r.L - 1}'s`, 'the staff rows');
  }

  // ---------------------------------------------------------- 2. Morale: the options, the sizes pinned at each tier's peak
  const options = table => { // by tier: the goods items whose own tier is at most T (each can be raised to T) + the tier's own no-goods rooms
    const items = Object.values(table).flat();
    return [1, 2, 3, 4].map(t => ({ goods: items.filter(i => i.goods.length && i.tier <= t).length, own: items.filter(i => i.goods.length && i.tier === t).length, rooms: items.filter(i => !i.goods.length && i.tier === t).length }));
  };
  const sizes = (opts, goodsAtPeak) => { // max(T) from the peak rows: the goods a merc needs at the peak = max(T-1) + MORALE_PEAK x the tier's own
    const max = [], inc = [];
    opts.forEach((o, i) => { const prev = i ? max[i - 1] : 0; max.push(prev + (goodsAtPeak[i] - prev) / T.MORALE_PEAK); inc.push((max[i] - prev) / (o.goods + o.rooms)); });
    return { max, inc };
  };
  const mo = (D.morale = { options: options(C.needs) });
  Object.assign(mo, sizes(mo.options, T.TIER_PEAK.map(L => row(L).goodsMerc)));
  mo.inc.forEach((x, i) => { if (!(x > 0)) bad('morale', `T${i + 1}: the peak's goods (${r2(row(T.TIER_PEAK[i]).goodsMerc)} WP a merc) do not pass the lower tiers' maximum, so the tier's items would draw nothing`, 'MORALE_PEAK or the staff rows'); });
  // the Morale a level needs: a merc at L consumes the level below's row (designer: "player consuption will be at the level one below it")
  // x MORALE_EFFICIENCY (step 1 playable check, E-0376): the row's Morale WP a merc is a whole company at full efficiency, so a need of
  // exactly that left a level reachable only by a perfect week (a recruit at Lv 1, a gloomy trait, an idle place froze every bar)
  mo.forLevel = [0, 0, ...LEVELS.slice(1).map(L => Math.round(T.POINTS_PER_WP * T.MORALE_EFFICIENCY * row(L - 1).moraleMerc))];
  mo.staffService = rows.map(r => r.staffMerc * T.POINTS_PER_WP);
  mo.rationWp = T.RATION_WP;                                                        // a ration is a token draw outside the table (the Lv 1 row's 1 WP is all Morale)
  mo.unmet = Object.fromEntries(Object.entries(T.UNMET_ITEMS).map(([k, v]) => [k, Math.round(v * T.POINTS_PER_WP * mo.inc[0])]));
  mo.oldPoint = Math.round(mo.forLevel[11] / (C.P.morale.forLevel[11] > 60 ? mo.forLevel[11] : 23));  // an old Morale point in today's (the scale's change at Lv 11, where 23 old points stood); 1 once applied
  mo.oldPoint = Math.round(mo.forLevel[11] / 23);
  mo.roomRelicPerPoint = r2((T.ROOM_RELIC_SHARE * mo.forLevel[11]) / T.RELIC_STAR[11]);
  // thralls, pegged: a thrall's Terror WP = a merc's Morale WP at its level; a quarter of a Thrall master's week (at the Morale buildings' Effectiveness) is part of it
  const th = (D.thralls = { options: options(C.dreads) });
  th.masterShare = T.TIER_PEAK.map(L => (BASE(L) * (1 + row(L).mEff)) / T.THRALLS_PER_MASTER);
  th.goodsAtPeak = T.TIER_PEAK.map((L, i) => row(L).moraleMerc - th.masterShare[i]);
  Object.assign(th, sizes(th.options, th.goodsAtPeak));
  th.inc.forEach((x, i) => { if (!(x > 0)) bad('thralls', `T${i + 1}: a thrall's goods at the peak do not pass the lower tiers' maximum`, 'THRALLS_PER_MASTER'); });
  // "a worker that alone makes more than its kind's budget is a balancing failure": one staff's service a merc against its need's goods
  for (const r of rows) if (r.mStaff) {
    const one = (r.base * (1 + r.mEff)) / r.m, kind = mo.max[r.tier - 1] / 6;
    if (one > kind) bad('staff', `Lv ${r.L}: one Morale staff gives ${r2(one)} WP a merc, over its need's goods budget ${r2(kind)}`, 'MORALE_STAFF or MANPOWER');
  }

  // ---------------------------------------------------------- 3. goods: values, unit sizes, recipes
  const G = Object.fromEntries(C.goods.map(g => [g.name, g]));
  // the materials a tier's price is paid in: the goods the ledger's build-materials guide lists one tier below (tier 1 and 2: the tier-1 material)
  D.costMaterials = [1, 2, 3, 4].map(t => Object.keys(C.buildMaterials).filter(g => C.buildMaterials[g] === Math.max(1, t - 1)));
  const durable = new Set(C.P.base.durableGoods), material = new Set(Object.keys(C.buildMaterials));
  const v0 = {}, walking = new Set();
  const std = g => { // the standard unit: a gathered unit is its work; a made unit (inputs + 1 work) x (1 + bonus) at its dearest recipe
    if (v0[g] != null) return v0[g];
    if (walking.has(g)) return 1;
    walking.add(g);
    const recs = (G[g]?.sources ?? []).flatMap(s => s.recipes).filter(r => r.length);
    const v = recs.length ? (Math.max(...recs.map(r => sum(r.map(std)))) + 1) * (1 + T.PRODUCTION_BONUS) : T.RAW_VALUE[g] ?? 1;
    walking.delete(g);
    return (v0[g] = v);
  };
  const itemTier = {}; // the tier whose item sizes a good's unit: its lowest merc need item, else its lowest dread item
  for (const [tab, isDread] of [[C.needs, false], [C.dreads, true]]) for (const i of Object.values(tab).flat()) for (const g of i.goods) {
    const cur = itemTier[g];
    if (!cur || (cur.dread && !isDread) || (cur.dread === isDread && i.tier < cur.tier)) itemTier[g] = { tier: i.tier, dread: isDread };
  }
  const goods = (D.goods = {});
  for (const g of C.goods) {
    const it = itemTier[g.name], V0 = std(g.name), budget = it ? (it.dread ? th.inc : mo.inc)[it.tier - 1] : null;
    const exempt = durable.has(g.name) ? 'durable' : material.has(g.name) ? 'build material' : null;
    let size = 1;
    if (T.SIZE_OVERRIDE[g.name]) size = T.SIZE_OVERRIDE[g.name];
    else if (it && !exempt) while (budget / (size * V0) <= T.DRAW_MIN && size > 1 / 4096) size /= 2; // the linen rule
    goods[g.name] = { name: g.name, tier: g.tier, raw: !g.sources.some(s => s.recipes.some(r => r.length)), v0: V0, size, value: size * V0, item: it ?? null, exempt, draw: it ? budget / (size * V0) : null, sources: [] };
  }
  for (const g of C.goods) for (const s of g.sources) {
    const me = goods[g.name], recs = s.recipes.length ? s.recipes : [[]];
    for (const r of recs) {
      const inputs = Object.fromEntries(r.map(x => [x, r3(me.size / goods[x].size)]));                                  // one standard unit of each input a standard unit made
      const work = r.length ? me.size * (me.v0 / (1 + T.PRODUCTION_BONUS) - sum(r.map(x => goods[x].v0))) : me.value;  // every recipe turns inputs + work into the same value: a cheaper one takes more work
      me.sources.push({ building: s.building, recipe: r, inputs, work: r3(work) });
      if (work < me.size - 1e-9 && r.length) bad('recipe', `${g.name} from ${r.join(' + ')}: ${r3(work)} WP of work a unit, under one standard unit's`, 'PRODUCTION_BONUS');
    }
  }
  for (const g of Object.values(goods)) if (g.item && !g.exempt && !(g.draw > T.DRAW_MIN && g.draw <= Math.max(2 * T.DRAW_MIN, 1.5))) bad('draw', `${g.name}: a merc-week of its tier-${g.item.tier} item draws ${r3(g.draw)} units`, 'DRAW_MIN or SIZE_OVERRIDE');
  const val = g => goods[g]?.value ?? 1;

  // ---------------------------------------------------------- 4. battle items: a tier's budget in merc WP, pinned at the tier's middle level
  D.items = { tierWp: T.ITEM_WP.map((x, i) => r2(x * P(T.TIER_MID[i]))), list: (C.battleItems ?? []).map(d => ({ id: d.id, name: d.name, tier: d.tier, goods: d.goods })) };
  for (const d of D.items.list) { d.wp = D.items.tierWp[d.tier - 1]; d.units = Object.fromEntries(d.goods.map(g => [g, r2(d.wp / d.goods.length / val(g))])); }

  // ---------------------------------------------------------- 5. the purchases the tree holds, by tier
  const starts = new Set(T.START_BUILDINGS), buys = [];
  const add = (building, what, tier, kind, holds) => buys.push({ building, what, tier: Math.max(1, Math.min(4, tier)), kind, holds });
  const roomCaps = [row(2).m, ...T.TIER_PEAK.map(L => row(L).m)]; // rooms at build = Lv 2's manpower, then each tier's peak
  D.roomCaps = roomCaps;
  for (const b of C.buildings) {
    if (!starts.has(b.name)) add(b.name, 'research + build', b.buildTier, 'build', true); // the research holds the Prestige, the Build takes the price
    for (const n of b.nodes) {
      // a need's (dread's) items and servings are one-time purchases like any other (the designer, 2026-11-19: "the goods should be one
      // time purchases right?"); counted in their own column. They hold Prestige as the engine's nodeCost has it (items yes,
      // servings and the Arsenal's items no: D-0934, D-0978)
      if (n.item || /^special:portions\d$/.test(n.id)) { add(b.name, n.label, n.tier, 'need', !!n.item); continue; }
      const holds = b.name !== C.P.items.building; // the Arsenal's items hold none (D-0978)
      if (n.kind === 'room') { for (let t = 1; t <= 4; t++) for (let k = 0; k < roomCaps[t] - roomCaps[t - 1]; k++) if (b.name === 'Dormitory' || k < 1) add(b.name, n.label, Math.max(t, b.buildTier), 'room', false); continue; } // every room the manpower row asks; a cell a tier (the thrall company is optional)
      if (n.max == null) { for (let k = 0; k < T.UNLIMITED_COUNT; k++) add(b.name, `${n.label} ${k + 2}`, Math.max(k + 1, b.buildTier), 'slot', false); continue; } // an unlimited slot holds no Prestige (D-0455)
      const copies = n.id === 'special:decay' ? T.UNLIMITED_COUNT : n.max;
      for (let k = 0; k < copies; k++) add(b.name, n.label, Math.max(n.copyTiers ? n.copyTiers[Math.min(k, n.copyTiers.length - 1)] : n.tier, n.kind === 'slot' ? b.buildTier : 0), n.kind, holds);
    }
  }
  add('Research', 'Relic slots', 2, 'special', true); add('Research', 'Auto tiles', 2, 'special', false);
  D.buys = buys;
  D.count = [1, 2, 3, 4].map(t => ({ all: buys.filter(x => x.tier === t).length, holding: buys.filter(x => x.tier === t && x.holds).length, need: buys.filter(x => x.tier === t && x.kind === 'need').length,
    kinds: Object.fromEntries([...new Set(buys.map(x => x.kind))].map(k => [k, buys.filter(x => x.tier === t && x.kind === k).length])) }));

  // ---------------------------------------------------------- 6. time: weeks a level from the purchases a tier opens, spread evenly over its levels
  // The soft cap (designer: "level soft cap should remain 20. 21 is achievable with grind"): a tier's purchases are spread over its
  // levels up to SOFT_CAP; the step from SOFT_CAP to the last level takes GRIND times the soft cap's weeks; the last level has no end.
  const tierLevels = t => LEVELS.filter(L => tierOf(L) === t && L <= T.SOFT_CAP);
  D.pace = LEVELS.map(L => { const t = tierOf(L); return L > T.SOFT_CAP ? 0 : (D.count[t - 1].all * T.BOUGHT) / tierLevels(t).length / T.PURCHASES[t - 1]; });
  D.weeks = D.pace.map((w, i) => (i + 1 === T.SOFT_CAP ? w * T.GRIND : w));
  D.reach = LEVELS.map((L, i) => sum(D.weeks.slice(0, i))); // the week a level is reached
  D.length = sum(D.weeks);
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
  D.xpToNext = [0, ...LEVELS.slice(0, -1).map(L => Math.round(D.weeks[L - 1] * xpWeek(L)))];
  D.skillXpToNext = [0, ...LEVELS.slice(0, -1).map(L => Math.round(D.weeks[L - 1] * T.SKILL_XP_WORK))];

  // ---------------------------------------------------------- 8. Prestige: held = the company's Prestige WP; one price a tier; the rungs
  const pr = (D.prestige = { perW: T.POINTS_PER_WP });
  pr.held = rows.map(r => r.prestige * T.POINTS_PER_WP);
  pr.atPeak = T.TIER_PEAK.map(L => pr.held[L - 1]);
  pr.delta = pr.atPeak.map((x, i) => x - (i ? pr.atPeak[i - 1] : 0));
  // One Prestige price a tier, at what the TIGHTEST level of the tier can hold (an unlock its level cannot afford is an indicator):
  // the tier's Prestige-holding purchases are bought evenly over its levels (as the weeks are), and at the end of each level the
  // Prestige held then, less what the lower tiers' purchases hold, must cover those bought so far. moved, write phase: it was the
  // tier's whole gain / its purchases, which the early levels of a tier could not hold (Prestige grows late in a tier, purchases
  // evenly): the first games stood at 4 purchases and 14 Prestige for 15 weeks.
  pr.purchaseRaw = []; pr.tight = [];
  for (let i = 0, lower = 0; i < 4; i++) {
    const lv = tierLevels(i + 1), n = D.count[i].holding * T.BOUGHT;
    const per = lv.map((L, k) => ({ L, x: (pr.held[Math.min(L, T.MAX_LEVEL - 1)] - lower) / ((n * (k + 1)) / lv.length) })); // held at the next level's start (pr.held[L] is row L + 1)
    const t = per.reduce((a, b) => (b.x < a.x ? b : a));
    pr.purchaseRaw.push(t.x); pr.tight.push(t.L);
    lower += Math.max(1, Math.floor(t.x)) * n;
  }
  pr.purchase = pr.purchaseRaw.map(x => Math.max(1, Math.floor(x)));
  pr.purchase.forEach((x, i) => { if (i && x <= pr.purchase[i - 1]) bad('prestige', `a T${i + 1} purchase holds ${x} Prestige, not more than a T${i} one`, 'PRESTIGE_STAFF'); });
  pr.buildingMax = Math.round(T.POINTS_PER_WP * BASE(T.MAX_LEVEL) * (1 + EFF(T.MAX_LEVEL) + lerp(T.TOGGLES, T.MAX_LEVEL)));
  pr.rungs = [];
  { // a rung every RUNG_WEEKS on the table's timeline, to the week the last level is reached; the engine repeats the last row for ever,
    // so the table ends on a row that adds no manpower (the limit stops at the last row's manpower)
    const cap = T.MANPOWER[T.MAX_LEVEL], end = D.reach[T.MAX_LEVEL - 1];
    let lastAt = 0, lastM = T.MANPOWER[1], step = 1;
    for (let k = 0; T.RUNG_WEEKS * (k + 1) <= end; k++) {
      const t = T.RUNG_WEEKS * (k + 1), at = Math.max(lastAt + 1, Math.round(onTime(r => r.prestige * T.POINTS_PER_WP, t))), add = r2(Math.min(cap, onTime(r => r.mRaw, t)) - lastM);
      pr.rungs.push([at, add]); step = at - lastAt; lastAt = at; lastM = r2(lastM + add);
    }
    if (cap - lastM > 0.005) { pr.rungs.push([lastAt + step, r2(cap - lastM)]); lastAt += step; }
    pr.rungs.push([lastAt + step, 0]);
  }
  pr.manpowerBase = T.MANPOWER[1];

  // ---------------------------------------------------------- 9. prices: one a tier (goods included), by kind
  const priceRow = i => { const wp = D.priceWp[i], goodsWp = Math.max(0.5, Math.round(wp * T.GOODS_SHARE * 2) / 2); return [goodsWp, Math.max(0, Math.round((wp - goodsWp) * T.WP_TO_GOLD))]; };
  D.cost = { row: [0, 1, 2, 3].map(priceRow) };
  D.cost.materials = D.costMaterials.map((ms, i) => ms.map(g => ({ good: g, units: r1(D.cost.row[i][0] / val(g)) })));
  const producersMid = row(T.TIER_MID[0]).producers;
  D.tileGold = Math.max(1, Math.round(D.priceGold[0] / producersMid)); // the tiles a level asks (one a producer: base WP rises 1 a level, a tile takes 1 WP) together cost one T1 purchase at the T1 middle; each next x the engine's growth
  D.goldLevel = { first: D.priceGold[3], growth: T.GOLD_LEVEL_GROWTH, prestige: pr.purchase[3], prestigeStep: Math.round(pr.purchase[3] / 2), threeCost: Math.round(D.priceGold[3] * (1 + T.GOLD_LEVEL_GROWTH + T.GOLD_LEVEL_GROWTH ** 2)) };

  // ---------------------------------------------------------- 10. the opening: the Lv 1-2 shortfall and the rations
  const shortWp = sum([1, 2].map(L => D.weeks[L - 1] * Math.max(0, D.priceWp[0] * T.PURCHASES[0] - row(L).progress)));
  // the opening stock: the rations of Lv 1 and Lv 2's weeks in each ration good, and the Lv 1 Morale bridge in the first need building's
  // good (the Mess Hall's vegetables): at Lv 1 a merc's whole week goes to the Morale that reaches Lv 2, and the first item draws more
  // than a Lv 1 company makes. The bridge = the item for the company (the Lv 1 and Lv 2 rows' mean manpower) over Lv 1's weeks, less
  // what the Lv 1 row's producers make (designer: "the level 1/2 part should be smoothed out by starting stock/gold")
  const moraleWp = (((row(1).m + row(2).m) / 2) * mo.inc[0] - row(1).producers * P(1)) * D.weeks[0], ration = ['vegetables', 'water', 'wood', 'herbs', 'linen'], rationEach = row(2).m * mo.rationWp * (D.weeks[0] + D.weeks[1]); // the rations of Lv 2's company over the weeks of Lv 1 and Lv 2
  // the first winter (step 1 playable check, E-0376): the halt stops the Farm for 3 weeks and a merc leaves after 3 weeks short of Food,
  // while a T1 company cannot bank food (the Mess Hall serves the whole stock each week: its item draws more than a T1 company makes).
  // One fed week in the halt breaks the streak: the opening gold carries one Food bundle at the winter stall (the T1 bundle x vegetables'
  // stall price x the winter price), for the player to keep for the halt (the rule is the designer's: E-0376's question)
  const winterGold = C.P.roster.marketStandingQty[0] * val('vegetables') * T.GOODS_MARKUP[0] * T.WP_TO_GOLD * C.P.calendar.winterFoodMult;
  D.start = { shortWp, moraleWp, rationEach, winterGold, gold: Math.round((shortWp * (1 - T.GOODS_SHARE) * T.WP_TO_GOLD + winterGold) / 5) * 5,
    stock: Object.fromEntries(ration.map(g => [g, r1((rationEach + (g === 'vegetables' ? moraleWp : 0) + (g === 'wood' ? shortWp * T.GOODS_SHARE : 0)) / val(g))])) };
  mo.fedShare = r2(mo.rationWp / mo.inc[0]); // a merc is fed when it eats a ration's worth of its Food (Drink) item, so a need building never starves a merc its ration fed

  // ---------------------------------------------------------- 11. the Contracts Office, from the peg (pinned at each tier's middle level)
  D.office = D.mid.map((r, i) => {
    const S = r.side / T.OFFERS[i], bundle = S / (T.SUPPLY_MULT - 1);
    return { tier: i + 1, L: r.L, side: r.side, offers: T.OFFERS[i], S, supplyWp: [r1(bundle * (1 - T.SUPPLY_SPREAD)), r1(bundle * (1 + T.SUPPLY_SPREAD))], loanFeeMult: r2((r.p + S) / r.base), buyerMult: r2(1 + S / D.priceWp[i]), targetEff: r3(r.eff), officeW: r1(r.side / (1 + r.eff)) };
  });

  D.surplusWp = rows.map(r => r1(r.side / T.OFFERS[r.tier - 1])); // S an offer at every level (the engine reads it at the board's threat level, D-1035)
  D.effTarget = Object.keys(T.EFF).map(Number).sort((a, b) => a - b).map(L => [L, T.EFF[L]]);

  // ---------------------------------------------------------- 12. Effectiveness sources
  const ef = (D.eff = { tierStep: T.STEPS[6], toggleNet: T.TOGGLE_NET, toggleShown: T.TOGGLE_SHOWN, goldLevelPct: T.GOLD_LEVEL_PCT });
  ef.split = T.TIER_PEAK.map(L => ({ L, target: EFF(L), steps: lerp(T.STEPS, L), toggles: lerp(T.TOGGLES, L), relics: lerp(T.RELICS, L), gold: lerp(T.GOLD_LEVELS, L) }));
  for (const s of ef.split) if (Math.abs(s.steps + s.toggles + s.relics + s.gold - s.target) > 1e-9) bad('split', `Lv ${s.L}: the sources sum to ${Math.round((s.steps + s.toggles + s.relics + s.gold) * 100)}%, the target is ${Math.round(s.target * 100)}%`, 'the split rows');
  ef.relic = Object.keys(T.RELIC_STAR).map(Number).map(L => { const star = T.RELIC_STAR[L], room = ((T.ROOM_SKILL_PER_STAR * star) / BASE(L)) * T.ROOM_RELIC_HOLDERS[L]; return { L, star, room, building: lerp(T.RELICS, L) - room }; });
  { // the building relic's curve coef x score^power through its share at each peak (least squares in logs; a matched relic's score is about its star)
    const xs = ef.relic.map(r => Math.log(r.star)), ys = ef.relic.map(r => Math.log(r.building)), mx = sum(xs) / xs.length, my = sum(ys) / ys.length;
    ef.relicPower = r1(sum(xs.map((x, i) => (x - mx) * (ys[i] - my))) / sum(xs.map(x => (x - mx) ** 2)));
    ef.relicCoef = Number(Math.exp(my - ef.relicPower * mx).toPrecision(2));
    for (const r of ef.relic) { r.fit = ef.relicCoef * r.star ** ef.relicPower; if (Math.abs(r.fit - r.building) > Math.max(0.01, 0.35 * r.building)) bad('relic', `Lv ${r.L}: the curve gives a ${r.star}★ building relic ${Math.round(r.fit * 100)}%, its share is ${Math.round(r.building * 100)}%`, 'RELIC_STAR or ROOM_RELIC_HOLDERS'); }
  }
  ef.relicSlotsOpen = tierOf(Number(Object.keys(T.RELICS).find(L => T.RELICS[L] > 0))); // the tier whose row first needs the relics' share
  // every output toggle in the tree: what one worker's building draws a week at each step, at that step's tier's middle level. A step is
  // a tier (T2 / T3 / T4: net 25 / 35 / 45%); a toggle starts at its own tier's step and is raised a tier with the building's supplies upgrade
  ef.toggles = C.buildings.flatMap(b => b.nodes.filter(n => n.kind === 'toggle' && !n.item).map(n => {
    const W = L => (b.name === 'Contracts Office' ? D.office[tierOf(L) - 1].officeW : b.name === 'War Room' ? T.SQUAD(L) * BASE(L) : BASE(L)), g = n.consumes[0];
    return { building: b.name, name: n.label, tier: n.tier, good: g, goodTier: goods[g]?.tier, W: W(T.TIER_MID[n.tier - 1]), units: [2, 3, 4].map(step => (step >= n.tier ? r2((T.TOGGLE_NET[step - 2] * W(T.TIER_MID[step - 1])) / val(g)) : null)) };
  }));
  for (const t of ef.toggles) { const u = t.units.find(x => x != null); if (!(u >= 0.2 && u <= 60)) bad('toggle', `${t.building}'s ${t.name} draws ${u} ${t.good} a week on one worker`, `${t.good}'s unit size`); }

  // ---------------------------------------------------------- 13. what else reads a point of work or an old Morale point
  const mid2 = row(T.TIER_MID[1]);
  D.misc = {
    wagePerW: r2((T.WAGE_SHARE * mid2.progress * T.WP_TO_GOLD) / (mid2.m * mid2.base)),
    // training is progression: a Trainer's week buys what a purchase buys. A T2 tier step on a one-worker building pays back in
    // price / (step x base WP) weeks; a skill level (+1 base WP at the row's Effectiveness) is worth that many weeks of its gain
    trainPayback: D.priceWp[1] / (T.STEPS[6] * mid2.base),
    trainXpPerWp: r1(D.skillXpToNext[mid2.L] / ((D.priceWp[1] / (T.STEPS[6] * mid2.base)) * (1 + mid2.eff))), traineeXp: r1(D.xpToNext[mid2.L] / ((D.priceWp[1] / (T.STEPS[6] * mid2.base)) * (1 + mid2.eff))),
    healFee: { base: 0, perLevel: r1(T.HEAL_WEEKS * (1 + mid2.eff) * T.WP_TO_GOLD) }, // an injury's treatment: this share of a merc's week at the T2 middle level's Effectiveness, by level
    innRowPerOutput: T.OLD_WP_PER_LEVEL,
    forgeNeed: (() => { const lo = BASE(3), hi = BASE(15) * (1 + 3 * (C.P.forge.tierStepMod ?? 0.05) + 3 * C.P.forge.upgradeMod); return [0, 1, 2, 3, 4].map(i => r1(lo * (hi / lo) ** (i / 4))); })(), // its own written method: 1★ a skill-3 Forger in a bare Forge, 5★ a skill-15 one with every step and upgrade
    bonusK: { Library: Math.round(pr.held[11]), Garden: Math.round(row(12).producers * row(12).p) }, // the stat about Lv 12: Prestige in use, goods made a week
    worldPerRung: r3((T.MAX_LEVEL - 1) / pr.rungs.length),
    traitScale: mo.oldPoint,
  };
  for (const r of rows) { const wages = (r.m * Math.round(D.misc.wagePerW * r.base)) / T.WP_TO_GOLD; r.wages = wages; if (wages > 0.2 * r.progress) bad('wages', `Lv ${r.L}: wages ${r1(wages)} WP a week are ${Math.round((100 * wages) / r.progress)}% of progress`, 'WAGE_SHARE'); }
  { // an Unknown's worth: one purchase of its tier for the star expected there (T1 1★, T2 3★, T3 4★, T4 5★) at the tier's middle level;
    // base x step^(half stars over 1★) x (1 + 15% a level), least squares in logs
    const pts = T.UNKNOWN_STAR.map((star, i) => [2 * (star - 1), Math.log(D.priceGold[i] / (1 + T.UNKNOWN_PER_LEVEL * (T.TIER_MID[i] - 1)))]), n = pts.length;
    const mx = sum(pts.map(p => p[0])) / n, my = sum(pts.map(p => p[1])) / n, slope = sum(pts.map(p => (p[0] - mx) * (p[1] - my))) / sum(pts.map(p => (p[0] - mx) ** 2));
    D.unknown = { base: r1(Math.exp(my - slope * mx)), perHalfStar: r2(Math.exp(slope)), perLevel: T.UNKNOWN_PER_LEVEL };
    D.unknown.at = (star, L) => D.unknown.base * D.unknown.perHalfStar ** (2 * (star - 1)) * (1 + T.UNKNOWN_PER_LEVEL * (L - 1));
    T.UNKNOWN_STAR.forEach((star, i) => { const got = D.unknown.at(star, T.TIER_MID[i]) / D.priceGold[i]; if (got > 2 || got < 0.5) bad('unknown', `a ${star}★ Unknown at Lv ${T.TIER_MID[i]} is worth ${r1(got)} T${i + 1} purchases`, 'UNKNOWN_STAR'); });
  }
  // the tiles a level asks against a purchase (a producer's base WP rises 1 a level; tile k of a one-worker building is bought about Lv k + 3)
  D.tiles = T.TIER_MID.map((L, i) => { const k = Math.max(0, L - C.P.base.tile.start - 1), one = D.tileGold * C.P.base.tile.growth ** k; return { L, tile: Math.round(one), level: Math.round(one * row(L).producers), purchases: (one * row(L).producers) / D.priceGold[i] }; });
  for (const t of D.tiles) if (t.purchases > 2.5) bad('tiles', `Lv ${t.L}: the tiles a level asks cost ${r1(t.purchases)} purchases`, 'the tile growth');

  // ---------------------------------------------------------- 14. left open (a rule, not a number)
  const capStar = L => (L - 1) / C.P.roster.starCap.perStar;
  D.open = [
    `The star cap (D-0298: a skill stops at ${C.P.roster.starCap.perStar} levels a star + ${C.P.roster.starCap.plus}) holds a Job skill under the merc's level for low-star workers: skill = level needs ${r1(capStar(11))}★ at Lv 11, ${r1(capStar(16))}★ at Lv 16, ${r1(capStar(21))}★ at Lv 21. The table's base WP assumes skill = level; the simulation step measures the gap.`,
    `The four no-upkeep Entertainment rooms (Common Room, Den, Brawling Cage, Theatre) give their tier's item Morale with no WP drawn (${Math.round((100 * sum(mo.options.map((o, i) => o.rooms * mo.inc[i]))) / mo.max[3])}% of the full Morale): a purchase's lasting gain, like a relic's Morale.`,
    'A Prestige building\'s unique bonus (up to 20% of a maxed building) and a relic\'s star in Prestige sit outside the table, as the ladder\'s prizes do.',
  ];
  return D;
}
