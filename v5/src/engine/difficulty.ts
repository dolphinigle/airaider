// engine/difficulty: the game's difficulty setting (FT-036; D-1103 points 906 and 971). Hard is the default, at 95% (point 975: the paper counts 100%); Normal and
// Easy draw fewer goods for the needs (Morale's and Terror's consumption, P.difficulty.needs), the points a need gives unchanged.
// Picked at a new game; lowered mid-game by the `difficulty` command, never raised.

import { P } from './params';
import type { Choice, GameDifficulty, GameEvent, GameState } from './types';

export const DIFFICULTIES = P.difficulty.order as GameDifficulty[];
export const difficultyOf = (s: Pick<GameState, 'difficulty'>): GameDifficulty => s.difficulty ?? 'hard';
/** The share of its goods a need basket draws at the game's setting (Hard 1). */
export const needsMult = (s: Pick<GameState, 'difficulty'>): number => P.difficulty.needs[difficultyOf(s)] ?? 1;
export const difficultyName = (d: GameDifficulty): string => d.charAt(0).toUpperCase() + d.slice(1);
/** A setting in words, for both UIs: "Normal: the needs use 75% of the goods". */
export const difficultyLine = (d: GameDifficulty): string => {
  const m = P.difficulty.needs[d] ?? 1, mp = P.difficulty.manpower[d] ?? 0;
  return `${difficultyName(d)}: the needs use ${Math.round(m * 100)}% of their goods${mp ? `; +${mp} manpower limit` : ''}`; // D-1103 point 1212
};
/** The settings below the game's own: the only ones it can move to. */
export const lowerDifficulties = (s: Pick<GameState, 'difficulty'>): GameDifficulty[] => DIFFICULTIES.slice(DIFFICULTIES.indexOf(difficultyOf(s)) + 1);

/** The choices to lower the setting (the plan phase, from the base). */
export function difficultyChoices(s: GameState): Choice[] {
  return lowerDifficulties(s).map(d => ({ id: `diff-${d}`, label: `Lower the difficulty from ${difficultyName(difficultyOf(s))} to ${difficultyLine(d)} (it can never be raised again)`, group: 'open', cmd: { t: 'difficulty', to: d } }));
}
export function setDifficulty(s: GameState, to: GameDifficulty, ev: GameEvent[]): void {
  if (!lowerDifficulties(s).includes(to)) { ev.push({ t: 'error', text: `The difficulty can only be lowered (it is ${difficultyName(difficultyOf(s))})` }); return; }
  s.difficulty = to;
  ev.push({ t: 'info', text: `Difficulty lowered to ${difficultyLine(to)}.` });
}
