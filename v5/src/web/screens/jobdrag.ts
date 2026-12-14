// The Base screen's drag-and-drop Jobs (D-0485; designer feedback: "need to be able to drag workers in/around the fort"): GUI sugar over
// the Job board's own choices. A drop is planned as the Job board's listed choices (`unassign`, `assign`), each one checked
// listed in turn on a copy of the state (step is pure); a move the board does not list is refused with the engine's own words.

import type { Choice, Command, GameEvent, GameState } from '../../engine/types';
import { clone, jobChoiceFor, jobOf, step } from '../../engine/index';
import { applyBaseCommand, syncWorn } from '../../engine/base';

/** Where a face is dropped: a Job slot (its building, Job and the worker in it, if any), a squad slot (its index and the merc in it,
 *  the quest board, D-0700) or the bench (the unit tray: no Job, not in the squad). */
export type JobAt = { building: string; job: number; unit?: string };
export type SquadAt = { squad: number; unit?: string };
export type DropAt = JobAt | SquadAt | 'bench';
export const isSquadAt = (at: DropAt): at is SquadAt => at !== 'bench' && 'squad' in at;
/** A drop's plan: the Job board's choices in order (`note`: what the drop did besides, said on the drop; D-1103 point 816: the worker it
 *  sent to the bench), or the engine's reason it is refused; null when the drop changes nothing. */
export type Plan = { ok: true; steps: Choice[]; note?: string } | { ok: false; why: string } | null;

export const dropKey = (at: DropAt): string => (at === 'bench' ? 'bench' : isSquadAt(at) ? `squad|${at.squad}|${at.unit ?? ''}` : `${at.building}|${at.job}|${at.unit ?? ''}`);

/** A copy for an `assign` or `unassign` alone (base/actions.ts): those change nothing but the Jobs' worker lists, so only those are copied
 *  (D-1103 point 1565: a whole-game copy for each refused place was most of a long game's pick-up). */
const jobsCopy = (s: GameState): GameState => ({ ...s, base: { ...s.base, buildings: Object.fromEntries(Object.entries(s.base.buildings).map(([k, b]) => [k, { ...b, jobs: b.jobs.map(j => ({ ...j, workers: j.workers.slice() })) }])) } });

/** A Job move for planning only (never kept): an `assign` or `unassign` on a light copy (jobsCopy) with its roster copied, then step's one
 *  follow-up that reads the Jobs (syncWorn: a held relic's effect is x the Reliquary's Effectiveness, so a Reliquary worker moved changes
 *  its holders). step()'s other follow-ups touch nothing a Job choice reads; a whole-game copy for every place planned was the drag's lag
 *  in a long game (D-1103 point 1565). The plan's steps are still the listed choices, sent through step() on the drop. */
function jobStep(s: GameState, c: Choice): GameState {
  const g: GameState = { ...jobsCopy(s), roster: clone(s.roster) }, ev: GameEvent[] = [];
  applyBaseCommand(g, c.cmd as Parameters<typeof applyBaseCommand>[1], ev);
  if (ev.some(e => e.t === 'error')) return s;
  syncWorn(g);
  return g;
}

/** The engine's own refusal of a command the Job board does not list (applied to a copy that is thrown away). */
function refusal(s: GameState, cmd: Command): string {
  const ev: GameEvent[] = [];
  applyBaseCommand(cmd.t === 'assign' || cmd.t === 'unassign' ? jobsCopy(s) : clone(s), cmd as Parameters<typeof applyBaseCommand>[1], ev);
  return ev.find(e => e.t === 'error')?.text ?? 'The Job board does not offer that move.';
}

/** The state with the Job board open through its listed door (the Base screen's `jobs` choice). */
export const boardOf = (s: GameState, door: Choice): GameState => step(s, door.cmd).state;

/** The work every drop of one held unit shares, done once a pick-up (D-1103 point 1565: the designer, "you havent fix the extreme lag when
 *  dragging units in job panel?"): each `step` copies the whole game, and a long game's copy is large, so a pick-up that stepped two or
 *  three copies for every target froze for seconds. The unit's own `unassign` is stepped once for every target; a target's last command is
 *  only looked up, never stepped; a refusal on the shared state is worked out once. */
export interface DropCtx { board: GameState; unit: string; from: ReturnType<typeof jobOf>; c0?: Choice; sim1?: GameState; why: Map<string, string> }
export const dropCtx = (board: GameState, unit: string): DropCtx => {
  const from = jobOf(board, unit);
  return { board, unit, from, c0: from ? jobChoiceFor(board, { t: 'unassign', unit }) : undefined, why: new Map() };
};
/** The engine's refusal on one of the context's shared states (the board, or the board with the unit taken off its Job), once. */
const sharedWhy = (x: DropCtx, sim: GameState, cmd: Command): string => {
  const k = `${sim === x.board ? 'b' : '1'}:${JSON.stringify(cmd)}`;
  let w = x.why.get(k);
  if (w === undefined) { w = refusal(sim, cmd); x.why.set(k, w); }
  return w;
};

/**
 * The Job board's commands for one drop (`board`: the state with the Job board open): to the bench, the unit's `unassign`; to a
 * free slot, its `unassign` (when it works) then its `assign`; onto a worker, a swap: both `unassign`s, the unit's `assign` there,
 * the worker's `assign` into the unit's old Job (from the bench, the worker goes to the bench). D-1103 point 816: when the
 * worker cannot take the unit's old Job (the board does not list that `assign`), it goes to the bench instead, the plan's note
 * saying so in the engine's words; only the unit's own move can refuse a drop.
 */
export function planDrop(board: GameState, unit: string, to: DropAt, ctx?: DropCtx): Plan {
  if (isSquadAt(to)) return null; // a squad slot is the quest board's (tray/drops.ts planSquad)
  const x = ctx && ctx.board === board && ctx.unit === unit ? ctx : dropCtx(board, unit), from = x.from;
  const off: Command = { t: 'unassign', unit };
  if (to === 'bench') {
    if (!from) return null;
    return x.c0 ? { ok: true, steps: [x.c0] } : { ok: false, why: sharedWhy(x, board, off) };
  }
  if (to.unit === unit || (from && from.building === to.building && from.job === to.job)) return null;
  // D-1103 point 1526: each command's row alone (jobChoiceFor; the whole list cost 3 s a pickup in a big company)
  if (from && !x.c0) return { ok: false, why: sharedWhy(x, board, off) };
  let sim = from ? (x.sim1 ??= jobStep(board, x.c0!)) : board;
  const steps: Choice[] = from ? [x.c0!] : [], shared = !to.unit;
  if (to.unit) {
    const cmd: Command = { t: 'unassign', unit: to.unit }, c = jobChoiceFor(sim, cmd);
    if (!c) return { ok: false, why: sharedWhy(x, sim, cmd) };
    steps.push(c);
    sim = jobStep(sim, c);
  }
  const put: Command = { t: 'assign', unit, building: to.building, job: to.job }, c = jobChoiceFor(sim, put);
  if (!c) return { ok: false, why: shared ? sharedWhy(x, sim, put) : refusal(sim, put) };
  steps.push(c);
  if (!to.unit || !from) return { ok: true, steps };
  sim = jobStep(sim, c);
  const back: Command = { t: 'assign', unit: to.unit, building: from.building, job: from.job }; // the swap's other half
  const cb = jobChoiceFor(sim, back);
  if (cb) return { ok: true, steps: [...steps, cb] };
  const name = [...board.roster.mercs, ...board.roster.thralls].find(m => m.id === to.unit)?.name ?? to.unit;
  return { ok: true, steps, note: `${refusal(sim, back).replace(/\.$/, '')}, so ${name} goes idle.` };
}

/** Which drop targets the unit may fill now (dropKey → true; false when refused, null when the drop changes nothing), each one
 *  planned on the Job board's listed choices. */
export function legalDrops(board: GameState, unit: string, targets: DropAt[]): Map<string, boolean | null> {
  const out = new Map<string, boolean | null>(), ctx = dropCtx(board, unit);
  for (const at of targets) {
    const k = dropKey(at);
    if (!out.has(k)) { const p = planDrop(board, unit, at, ctx); out.set(k, p ? p.ok : null); }
  }
  return out;
}
