// Public engine API (v4's shape): newGame, step, choices. Pure: no IO, no Math.random, no Date.
// PLACEHOLDER: the v5 rules and state types come from docs/design/ and v5/ARCHITECTURE.md; replace these stubs, keep the signatures.

import { seedRng, type RngState } from './rng';

/** Placeholder: the real GameState lives in types.ts once the design lands. Plain JSON only (the save). */
export interface GameState { v: 5; seed: number; rng: RngState }
/** Plain JSON with a `t` tag. */
export interface Command { t: string; [k: string]: unknown }
/** One legal action: a complete command plus what the player must see before picking it. */
export interface Choice { id: string; label: string; cmd: Command; group?: string; preview?: unknown }
/** Emitted in the order things happen; `text` is a ready-made line for the CLI and log. */
export interface GameEvent { t: string; text: string; [k: string]: unknown }
export interface StepResult { state: GameState; events: GameEvent[] }
export interface NewGameOpts { seed: number }

export function newGame(opts: NewGameOpts): GameState {
  return { v: 5, seed: opts.seed, rng: seedRng(opts.seed) };
}

/** Never mutates its input: clones, applies, returns. An illegal command → an error event and the state unchanged. */
export function step(state: GameState, cmd: Command): StepResult {
  const s: GameState = structuredClone(state);
  return { state: s, events: [{ t: 'error', text: `unknown command: ${cmd.t}` }] };
}

/** Every legal command right now. */
export function choices(_state: GameState): Choice[] {
  return [];
}
