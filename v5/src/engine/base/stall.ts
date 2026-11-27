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
import { activeNodes } from './rules';
import { MARKET, STALL_FAMILIES, STALL_NODE, familyGoods, goodFamily, stallFree, stallGold, stallLabel } from './tree';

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
