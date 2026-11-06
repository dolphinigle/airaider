// engine/craft/read.ts: what the other systems read from the Crafting desk (no state change, no base imports, so base, quest and
// week can import it without a cycle; the pattern of contracts/read.ts and events/read.ts).

import type { CraftMat, GameState } from '../types';

export const HALL = "Artisans' Hall";

/** Materials on a unit-free shelf of a group (the desk's tab). */
export const shelfOf = (s: GameState, group: string): CraftMat[] => (s.craft?.shelf ?? []).filter(m => m.group === group);
