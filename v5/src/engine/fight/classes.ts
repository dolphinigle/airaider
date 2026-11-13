// engine/fight/classes: a fighter's rules (D-0556, D-0561 item 1): its class row (P.fight.classes) with its move's row
// (P.fight.moves) laid over it. The reference for every rule is the toy docs/mocks/combat-overhaul/core.js.

import { P, type MoveRules } from '../params';
import { MOVES, type BattleSkill } from '../data';

export type Rules = MoveRules & { cd: number; pct: number };

/** The rules of a move: its class's row with the move's over it; 'plain' is the no-skill hit. */
export function rulesOf(move: string): Rules {
  const cls = MOVES[move]?.cls ?? null, base = P.fight.classes[cls ?? 'plain'] ?? P.fight.classes.plain!;
  return { ...base, ...(P.fight.moves[move] ?? {}) } as Rules;
}
export const classOf = (move: string): BattleSkill | null => MOVES[move]?.cls ?? null;
