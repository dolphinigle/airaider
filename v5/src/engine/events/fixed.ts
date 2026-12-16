// D-1103 point 1621: the fixed events (the buildings' openings, winter) are told several ways, so playthroughs differ: each telling its own
// title, line and picture (data/fixed-events.json, written by E-0542 prompts.py); what the event does never changes. Flavor only: picked by
// the game's seed, no dice.
import FIXED_JSON from '../data/fixed-events.json';
import { yearOf } from '../calendar';
import { hash, hashPick } from '../util';
import type { GameState } from '../types';

export interface FixedTelling { id: string; t: string; l: string }
export const FIXED_EVENTS: Readonly<Record<string, readonly FixedTelling[]>> = FIXED_JSON;

/** The telling of a once-a-game event (a KEY_EVENTS id): the game's own pick. */
export const keyTelling = (s: GameState, id: string): FixedTelling | undefined => { const xs = FIXED_EVENTS[id]; return xs?.length ? hashPick(`${s.seed}:fixed:${id}`, xs) : undefined; };
/** This year's winter: the game's own order, none again until all were shown. */
export function winterTelling(s: GameState): FixedTelling {
  const xs = [...FIXED_EVENTS['cal.winter']!].sort((a, b) => hash(`${s.seed}:winter:${a.id}`) - hash(`${s.seed}:winter:${b.id}`));
  return xs[yearOf(s, s.week) % xs.length]!;
}
