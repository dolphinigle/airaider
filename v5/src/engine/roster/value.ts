// engine/roster/value: a relic's and a Material's value, its Value star, its price and Craftsmanship (design/relics.md sections 1 to 5;
// D-1096). Pure: P only, no state, so the slot score (roster/index), the Forge (forge.ts), the requests and the screens share one rule.

import { P } from '../params';
import { easyReward, unitTicketValue } from '../loot/table';
import type { Quality } from '../types';

/**
 * relics.md section 1 (D-1096 points 2, 45, 51): the Value star a value shows: the highest star whose row (P.relic.valueRows: the easy
 * quest's whole reward at Lv 1, 6, 11, 16, and a nightmare quest's gold at Lv 21) the value reaches; 1★ at least. Whole stars (Claude's).
 */
export function valueStar(value: number): number {
  const rows = P.relic.valueRows;
  let star = 1;
  for (let k = 2; k <= rows.length; k++) if (value >= rows[k - 1]!) star = k;
  return star;
}
/** The value at a Value star's row (the least value that shows that star; 1★ the Lv 1 row). */
export const valueRow = (star: number): number => P.relic.valueRows[Math.max(1, Math.min(P.relic.valueRows.length, Math.round(star))) - 1] ?? 0;

/**
 * Claude's reading (relics.md section 1: a Material's value comes from the ticket, set where it drops): a Material ticket made outside the
 * loot (the Forge's first Material, a Prestige prize, an event, the Market) carries the loot half of an easy quest at its level, the budget
 * a Material from the base's own weekly source would take.
 */
export const outsideValue = (level: number): number => Math.round(easyReward(level) * (1 - (P.loot.questGold.easy?.[P.quest.tierStart.filter(l => level >= l).length - 1] ?? 0.5))); // D-1099 point 16: the easy card's loot part

/** relics.md section 2 (D-1096 points 26, 46, 52): the value after forging's picks, each x (1 - P.relic.pickCut), multiplicative; D-1099
 *  point 12: x (1 + P.relic.forgeUpgradeValue x `upgrades`, the share of the Forge's upgrades bought, 0 to 1). */
export const forgedValue = (value: number, picks: number, upgrades = 0): number =>
  Math.round(value * Math.pow(1 - P.relic.pickCut, Math.max(0, picks)) * (1 + P.relic.forgeUpgradeValue * Math.max(0, Math.min(1, upgrades))));

/**
 * relics.md section 5 (D-1096 points 10, 29): a relic's (or a Material's) price = its star's base price on the captive line
 * (10 + 22.5 x (star - 1) gold, P.loot.ticketValue) + its value. The Market buys at P.captives.marketCut of it.
 */
export const thingPrice = (x: { star: number; value: number }): number => Math.round(unitTicketValue(x.star) + x.value);

/**
 * relics.md section 2 (D-1096 points 25, 31): Craftsmanship from the Forger's level in the skill the Type reads, by the star cap: (level - 1) / 4
 * stars, in half stars (rounded down: a level short of a star's cap has not reached it, Claude's), 0 to 5: Lv 5 1★, Lv 9 2★, Lv 21 5★.
 */
export const craftOf = (level: number): number => Math.max(0, Math.min(5, Math.floor(((Math.max(1, level) - 1) / 4) * 2 + 1e-9) / 2));

/** relics.md section 4 (D-1096 point 25): a quality works at its effective stars, the lower of its stars and the Craftsmanship. */
export const effStar = (q: Pick<Quality, 'star'>, craftsmanship: number): number => Math.min(q.star, craftsmanship);

/** relics.md section 4 (D-1096 points 12, 14): Value's small bonus on a relic's effect: x (1 + P.relic.valueBonus a Value star), x1.15 at 5★. */
export const valueBonus = (x: { value: number }): number => 1 + P.relic.valueBonus * valueStar(x.value);
