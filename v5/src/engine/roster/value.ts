// engine/roster/value: a relic's value, its Value star and its price (design/relics.md; D-1096, D-1178). Pure: P only, no state, so the
// slot score (roster/index), the relic finds (relics.ts) and the screens share one rule.

import { P } from '../params';
import { easyReward, goldShare, unitTicketValue } from '../loot/table';

/**
 * relics.md section 1 (D-1096 points 2, 45, 51): the Value star a value shows: the highest star whose row (P.relic.valueRows: the easy
 * quest's whole reward at Lv 1, 6, 11, 16, and a nightmare quest's gold at Lv 21) the value reaches; 1★ at least. Whole stars (Claude's).
 * D-1179: a value of 0 (the Reliquary's relic, "MINIMAL VALUE") shows 0 Value stars, the lowest band (Claude's: every other value is above 0).
 */
export function valueStar(value: number): number {
  const rows = P.relic.valueRows;
  if (value <= 0) return 0;
  let star = 1;
  for (let k = 2; k <= rows.length; k++) if (value >= rows[k - 1]!) star = k;
  return star;
}
/** The value at a Value star's row (the least value that shows that star; 1★ the Lv 1 row). */
export const valueRow = (star: number): number => P.relic.valueRows[Math.max(1, Math.min(P.relic.valueRows.length, Math.round(star))) - 1] ?? 0;

/**
 * Claude's reading (relics.md section 1: a relic's value comes from the ticket, set where it drops): a relic ticket made outside the
 * loot (a Prestige prize, an event) carries the loot half of an easy quest at its level, the budget a relic from the base's own weekly
 * source would take.
 */
export const outsideValue = (level: number): number => Math.round(easyReward(level) * (1 - goldShare('easy'))); // D-1099 point 16: the easy card's loot part

/**
 * relics.md section 5 (D-1096 points 10, 29): a relic's price = its star's base price on the captive line
 * (10 + 22.5 x (star - 1) gold, P.loot.ticketValue) + its value. The Market buys at P.captives.marketCut of it.
 */
export const thingPrice = (x: { star: number; value: number }): number => Math.round(unitTicketValue(x.star) + x.value);

/** relics.md section 4 (D-1096 points 12, 14): Value's small bonus on a relic's effect: x (1 + P.relic.valueBonus a Value star), x1.15 at 5★. */
export const valueBonus = (x: { value: number }): number => 1 + P.relic.valueBonus * valueStar(x.value);
