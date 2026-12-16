// D-1199: a week opens on the hold (the base screen); the quest board is one door away. Tests that play the board open it first.
import { choices, step } from '../src/engine';
import type { Choice, Command, GameState } from '../src/engine/types';

const BOARD_CMDS = new Set<Command['t']>(['selectQuest', 'squad', 'fillSquad', 'clearSquad', 'skipQuest', 'confirmPlan', 'packItem']);
/** The board opened from the base screen (anywhere else: as it is). */
export const toBoard = (s: GameState): GameState => (s.phase === 'plan' && s.screen.name === 'base' ? step(s, { t: 'open', screen: 'board' }).state : s);
/** The state to play `cmd` on: the board opened first for a board command. */
export const forCmd = (s: GameState, cmd: Command): GameState => (BOARD_CMDS.has(cmd.t) ? toBoard(s) : s);
/** The state to pick a choice on: the board opened first when no listed choice matches here. */
export const forPick = (s: GameState, ok: (c: Choice) => boolean): GameState => (choices(s).some(ok) ? s : toBoard(s));
