// engine/base/stall: the Market's stall (D-1138, FT-049; the designer, D-1103 point 585: "no longer has purchasing limit, can buy as many
// as you want and no goods restriction: each upgrade unlocks more goods to buy, now that markets can only be used to purchase goods").
// The stall sells goods only, in any amount, at a good's stall price: its value x its tier's P.quest.goodsMarkup (D-1025), food x
// P.calendar.winterFoodMult in a halt week (D-0426). What it sells is the goods of its open families (base/tree.ts STALL_FAMILIES): building
// the Market opens T1 Food and Drink and T1 Materials; each other family's tier opens with its upgrade on the Market's research tree
// ("Stall: Cloth and Remedies, T1"), bought at that tier like any node. Nothing here draws from s.rng: the stall is read from the state.
// Choice ids (the market screen): w<n> buys one unit of the n-th open good; any amount is the `buyGoods` command (outside the choices,
// as a make-until target: the web's amount box, the text UI's `buy <good> <n>`).

import type { GameEvent, GameState } from '../types';
import { GOODS } from '../data';
import { marketMult } from '../calendar';
import { marketClosed } from '../events/read';
import { tally } from '../util';
import { activeNodes, materialUnits, prestigeCovers, prestigeFree } from './rules';
import { MARKET, STALL_FAMILIES, STALL_NODE, familyGoods, goodFamily, goodValue, stallFree, stallGold, stallLabel, type Cost } from './tree';

/** One family's goods of one tier on the stall: open or not, and the upgrade that opens it (null: it comes with the Market). */
export interface StallFamilyView { family: string; icon: string; tier: number; goods: string[]; open: boolean; node: string | null; label: string | null }

/** A family tier is open: the Market stands and it came with it, or its upgrade is bought and lit (a dark tier step's upgrades are off). */
export function familyOpen(s: GameState, family: string, tier: number): boolean {
  const b = s.base.buildings[MARKET];
  if (!b) return false;
  return stallFree(family, tier) || (activeNodes(s, b)[STALL_NODE(family, tier)] ?? 0) > 0;
}
/** Every family tier that has goods, in family then tier order, for both UIs' stall lists. */
export function stallFamilies(s: GameState): StallFamilyView[] {
  const out: StallFamilyView[] = [];
  for (const f of STALL_FAMILIES) for (let t = 1; t <= 4; t++) {
    const goods = familyGoods(f.name, t);
    if (!goods.length) continue;
    const free = stallFree(f.name, t);
    out.push({ family: f.name, icon: f.icon, tier: t, goods, open: familyOpen(s, f.name, t), node: free ? null : STALL_NODE(f.name, t), label: free ? null : stallLabel(f.name, t) });
  }
  return out;
}
/** The stall sells now: the Market stands and no Market Closed condition holds. */
export const stallSelling = (s: GameState): boolean => !!s.base.buildings[MARKET] && !marketClosed(s);
/** The goods the stall sells now, in family then tier order (none while it is not selling). */
export const stallGoods = (s: GameState): string[] => (stallSelling(s) ? stallFamilies(s).filter(f => f.open).flatMap(f => f.goods) : []);
/** A good is on the stall now. */
export const onStall = (s: GameState, good: string): boolean => {
  const f = goodFamily(good), t = GOODS[good]?.tier;
  return !!f && !!t && stallSelling(s) && familyOpen(s, f, t);
};
/** One unit's stall price now, in gold (fractional): the tier's markup, the winter's x2 on food in a halt week. */
export const stallUnit = (s: GameState, good: string): number => stallGold(good) * marketMult(s, good);
/** What `qty` units cost now, rounded to whole gold. */
export const stallCost = (s: GameState, good: string, qty: number): number => Math.round(qty * stallUnit(s, good));
/** Why `qty` units of a good cannot be bought now (null: they can). Loop.md checklist 16: gold >= 0 and >= the price. */
export function buyWhy(s: GameState, good: string, qty: number): string | null {
  if (!s.base.buildings[MARKET]) return 'no Market built';
  if (marketClosed(s)) return 'the Market is closed this week';
  if (!onStall(s, good)) return goodFamily(good) ? `${good} is not on the stall yet (${stallLabel(goodFamily(good)!, GOODS[good]?.tier ?? 1)})` : `the stall never sells ${good}`;
  if (!Number.isInteger(qty) || qty < 1) return 'buy a whole number of units, 1 or more';
  if (s.gold < 0) return 'in debt';
  if (s.gold < stallCost(s, good, qty)) return 'not enough gold';
  return null;
}
/** Buy `qty` units of a good at the stall. False (and nothing changes) when it cannot. */
export function buyGoods(s: GameState, good: string, qty: number, ev: GameEvent[]): boolean {
  if (buyWhy(s, good, qty)) return false;
  const price = stallCost(s, good, qty);
  s.gold -= price;
  s.stock[good] = (s.stock[good] ?? 0) + qty;
  tally(s, 'buy');
  ev.push({ t: 'market', text: `Bought ${qty} ${good} for ${price} gold (gold ${s.gold}).` });
  return true;
}

/** D-1157: one good a stall top-up buys: the units the purchase lacks and their price. */
export interface TopUpGood { good: string; units: number; gold: number }
/** D-1157: what a stall top-up buys (every missing good) and its gold in all. */
export interface StallTopUp { goods: TopUpGood[]; gold: number }
/**
 * D-1157 (D-1103 point 643: "ONCE the market is build, add a qol where i you missing rss AND the rss is sold in market, for the
 * resarch button add a button of "purchase and ugprade""): the goods a cost lacks, bought at the stall, or null when it does not
 * apply: the stall is not selling, the cost lacks nothing in goods, it is short of Prestige, a missing good is off the stall's open
 * shelves, or the gold does not cover the cost's gold and the stall's price on top. Each good's units are exactly what shortOf finds
 * missing (a material's even share of the WP, D-1136; the seed's units, D-1103 point 617), at the stall's price now (stallUnit),
 * rounded up to whole gold so no shortfall comes free. The player's choice, never an auto-buy (point 617).
 */
export function stallTopUp(s: GameState, c: Cost): StallTopUp | null {
  if (!stallSelling(s) || s.gold < 0 || !prestigeCovers(c.prestige, prestigeFree(s))) return null;
  const lack = new Map<string, number>();
  const want = (good: string, units: number): void => { const m = units - (s.stock[good] ?? 0); if (m * goodValue(good) > 1e-9) lack.set(good, Math.max(lack.get(good) ?? 0, m)); };
  for (const { good, units } of materialUnits(c.materials, c.wp)) want(good, units);
  if (c.seed) want(c.seed.good, c.seed.units);
  if (!lack.size) return null;
  const goods: TopUpGood[] = [];
  for (const [good, units] of lack) {
    if (!onStall(s, good)) return null;
    goods.push({ good, units, gold: Math.ceil(units * stallUnit(s, good) - 1e-9) });
  }
  const gold = goods.reduce((a, x) => a + x.gold, 0);
  return c.gold + gold <= s.gold ? { goods, gold } : null;
}
/** D-1157: a top-up's goods in words: "1.4 stone", "1.4 stone and 0.6 wood" (a sliver under 0.1 to two places). */
export const topUpGoodsText = (t: StallTopUp): string => {
  const u = (x: number): number => (x < 0.1 ? Math.ceil(x * 100) / 100 : Math.round(x * 10) / 10);
  const xs = t.goods.map(x => `${u(x.units)} ${x.good}`);
  return xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}` : xs[0] ?? '';
};
/** D-1157: buy a top-up's goods at the stall (the caller checked it with stallTopUp), its one market event naming what it is for. */
export function buyTopUp(s: GameState, t: StallTopUp, forWhat: string, ev: GameEvent[]): void {
  for (const x of t.goods) { s.gold -= x.gold; s.stock[x.good] = (s.stock[x.good] ?? 0) + x.units; tally(s, 'buy'); }
  ev.push({ t: 'market', text: `Bought ${topUpGoodsText(t)} at the stall (${t.gold} g) for ${forWhat}.` });
}
