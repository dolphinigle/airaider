// engine/roster/hunger.ts: D-0426 item 1, Food is a requirement (design/mercs.md "Food leave", loop.md rule 14). A merc that
// eats less than P.food.fedShare of its Food basket in a week is short: the 1st short week it is Hungry, the week before
// P.food.leaveAt it is warned ("will leave next week"), and at P.food.leaveAt short weeks in a row it leaves for good; any fed
// week resets the count. Only Food (the other needs stay a score, D-0307); thralls and captives have no Food need. The count
// starts the first week P.food.from (the Mess Hall) feeds a merc in full (`base.fedSince`): before it the mercs forage (D-0307's
// Morale penalty only), so a Mess Hall built before the base has any food is no trap.

import { P } from '../params';
import type { GameEvent, GameState, Merc } from '../types';
import { removeUnit } from './index';

/** Food counts toward leaving: the Mess Hall stands and has fed a merc in full once (base.fedSince). */
export const foodCounts = (s: GameState): boolean => !!s.base.buildings[P.food.from] && s.base.fedSince != null;

export interface HungerStatus { streak: number; leaving: boolean; text: string }
/** A merc's hunger thought (null when fed): both UIs' merc card, Roster and Week plan. */
export function hungerStatus(m: Merc): HungerStatus | null {
  const n = m.hunger ?? 0, at = P.food.leaveAt;
  if (n <= 0 || m.thrall || m.captive) return null;
  const weeks = `${n} short week${n === 1 ? '' : 's'} in a row`;
  if (n >= at - 1) return { streak: n, leaving: true, text: `Hungry: will leave next week if Food is short again (${weeks}; a fed week resets it)` };
  return { streak: n, leaving: false, text: `Hungry: Food short (${weeks}; leaves after ${at})` };
}

/** The mercs one short week from leaving, longest streak first (End week and the Week plan warn of them). */
export function leavingMercs(s: GameState): Merc[] {
  return s.roster.mercs.filter(m => hungerStatus(m)?.leaving).sort(leaveOrder);
}
/** D-0426 (Claude's reading): who leaves first: the longest hunger streak, ties the lowest level, then roster order. */
const leaveOrder = (a: Merc, b: Merc): number => (b.hunger ?? 0) - (a.hunger ?? 0) || a.level - b.level;

/**
 * resolveWeek step 4b, after consumption: each merc's streak from this week's fed share (`fed`, from consumeNeeds), then the
 * mercs at P.food.leaveAt leave, P.food.leavePerWeek at most (leaveOrder), through the dismissal path (Job, room, loans,
 * lessons, equipped relic freed; roster.fallen cause 'hunger', tally 'leave', never a death). Returns the report lines.
 */
export function hungerWeek(s: GameState, fed: Record<string, number>, ev: GameEvent[]): string[] {
  const isFed = (m: Merc): boolean => (fed[m.id] ?? 0) + 1e-9 >= P.food.fedShare;
  if (s.base.buildings[P.food.from] && s.base.fedSince == null && s.roster.mercs.some(isFed)) s.base.fedSince = s.week;
  if (!foodCounts(s)) { for (const m of s.roster.mercs) delete m.hunger; return []; }
  const lines: string[] = [];
  for (const m of s.roster.mercs) {
    if (isFed(m)) { if (m.hunger) lines.push(`${m.name} is fed again: the hunger count resets.`); delete m.hunger; }
    else m.hunger = (m.hunger ?? 0) + 1;
  }
  const due = s.roster.mercs.filter(m => (m.hunger ?? 0) >= P.food.leaveAt).sort(leaveOrder);
  for (const m of due.slice(0, P.food.leavePerWeek)) {
    const n = m.hunger!;
    removeUnit(s, m.id, 'hunger', ev);
    lines.push(`${m.name} LEFT: Food was short ${n} weeks in a row.`);
  }
  for (const m of s.roster.mercs) {
    const h = hungerStatus(m);
    if (h) lines.push(`${m.name}: ${h.text}.`);
  }
  return lines;
}
