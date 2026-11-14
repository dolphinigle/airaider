// engine/fight/classes: a fighter's rules (D-0556, D-0561 item 1): its class row (P.fight.classes) with its move's row
// (P.fight.moves) laid over it. The reference for every rule is the toy docs/mocks/combat-overhaul/core.js.

import { P, type MoveRules } from '../params';
import { MOVES, type BattleSkill } from '../data';

export type Rules = MoveRules & { cd: number; pct: number };

/** The rules of a move: its class's row with the move's over it. */
export function rulesOf(move: string): Rules {
  const base = P.fight.classes[MOVES[move]?.cls ?? 'Melee']!;
  return { ...base, ...(P.fight.moves[move] ?? {}) } as Rules;
}
/**
 * D-0631: a fighter's rules in the fight: an improvised attack's tough, push, rally and no-heal time × P.fight.improvised (its
 * hit is scaled in fightMerc, and its heals, wards, counters and cleaves are shares of that hit).
 */
export function rulesFor(m: { move: string; improvised?: boolean }): Rules {
  const R = rulesOf(m.move), k = P.fight.improvised;
  if (!m.improvised) return R;
  const out = { ...R };
  for (const f of ['tough', 'push', 'rally', 'noHeal'] as const) if (out[f]) out[f] = out[f]! * k;
  return out;
}
export const classOf = (move: string): BattleSkill | null => MOVES[move]?.cls ?? null;
