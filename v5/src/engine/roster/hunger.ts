// engine/roster/hunger.ts: D-0426 item 1, D-0449: Food and Drink are requirements (design/mercs.md "Food and Drink leave",
// loop.md rule 14). A merc that gets less than P.food.fedShare of its Food (Drink) basket's consumed goods in a week is short of
// it: the 1st short week it is Hungry (Thirsty), the week before P.food.leaveAt it is warned ("will leave next week"), and at
// P.food.leaveAt short weeks in a row of either need it leaves for good; a fully fed (watered) week resets that need's count.
// Counted from game week 1 (D-0449: no forage grace). Only Food and Drink (the other needs stay a score, D-0307); thralls and
// captives have neither.

import { LEAVE_NEEDS, type LeaveNeed } from '../data';
import { P } from '../params';
import type { GameEvent, GameState, Merc } from '../types';
import type { FedShares } from '../base';
import { isAvatar, removeUnit } from './index';

/** The Merc field that holds each need's short-week streak. */
const KEY = { Food: 'hunger', Drink: 'thirst' } as const satisfies Record<LeaveNeed, keyof Merc>;
const WORD: Record<LeaveNeed, { thought: string; fed: string }> = { Food: { thought: 'Hungry', fed: 'fed' }, Drink: { thought: 'Thirsty', fed: 'watered' } };
/** A merc's short-week streak of one need (0: served last week). */
export const streakOf = (m: Merc, need: LeaveNeed): number => m[KEY[need]] ?? 0;

export interface HungerStatus { need: LeaveNeed; streak: number; leaving: boolean; text: string }
/** A merc's Hungry and Thirsty thoughts, Food first (empty when served): both UIs' merc card, Roster and Week plan. */
export function hungerStatus(m: Merc): HungerStatus[] {
  if (m.thrall || m.captive) return [];
  const at = P.food.leaveAt;
  return LEAVE_NEEDS.flatMap(need => {
    const n = streakOf(m, need), w = WORD[need];
    if (n <= 0) return [];
    const weeks = `${n} short week${n === 1 ? '' : 's'} in a row`;
    if (isAvatar(m)) return [{ need, streak: n, leaving: false, text: `${w.thought}: ${need} short (${weeks}; your avatar stays)` }]; // D-1103 point 907
    return [n >= at - 1
      ? { need, streak: n, leaving: true, text: `${w.thought}: will leave next week if ${need} is short again (${weeks}; a ${w.fed} week resets it)` }
      : { need, streak: n, leaving: false, text: `${w.thought}: ${need} short (${weeks}; leaves after ${at})` }];
  });
}

/** The longest streak of the two (the leave order's key). */
const worst = (m: Merc): number => Math.max(...LEAVE_NEEDS.map(n => streakOf(m, n)));
/** The mercs one short week from leaving, longest streak first (End week and the Week plan warn of them). */
export function leavingMercs(s: GameState): Merc[] {
  return s.roster.mercs.filter(m => hungerStatus(m).some(h => h.leaving)).sort(leaveOrder);
}
/** D-0426 (Claude's reading): who leaves first: the longest streak of either need, ties the lowest level, then roster order. */
const leaveOrder = (a: Merc, b: Merc): number => worst(b) - worst(a) || a.level - b.level;

/**
 * resolveWeek step 4b, after consumption: each merc's Food and Drink streaks from this week's shares (`fed`, from consumeNeeds),
 * then the mercs at P.food.leaveAt in either leave, P.food.leavePerWeek at most (leaveOrder), through the dismissal path (Job,
 * room, loans, lessons freed; roster.fallen cause 'hunger' or 'thirst', the need that reached the count, Food
 * first; tally 'leave', never a death). Returns the report lines.
 */
export function hungerWeek(s: GameState, fed: FedShares, ev: GameEvent[]): string[] {
  const lines: string[] = [];
  for (const m of s.roster.mercs) for (const need of LEAVE_NEEDS) {
    const k = KEY[need];
    if ((fed[need][m.id] ?? 0) + 1e-9 >= P.food.fedShare) { if (m[k]) lines.push(`${m.name} is ${WORD[need].fed} again: the ${need} count resets.`); delete m[k]; }
    else m[k] = (m[k] ?? 0) + 1;
  }
  const due = s.roster.mercs.filter(m => !isAvatar(m) && worst(m) >= P.food.leaveAt).sort(leaveOrder);
  for (const m of due.slice(0, P.food.leavePerWeek)) {
    const need = LEAVE_NEEDS.find(n => streakOf(m, n) >= P.food.leaveAt)!, n = streakOf(m, need);
    removeUnit(s, m.id, need === 'Food' ? 'hunger' : 'thirst', ev);
    lines.push(`${m.name} LEFT: ${need} was short ${n} weeks in a row.`);
  }
  for (const m of s.roster.mercs) for (const h of hungerStatus(m)) lines.push(`${m.name}: ${h.text}.`);
  return lines;
}
