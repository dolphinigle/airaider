// The Base screen's drag-and-drop Jobs (D-0485; designer feedback: "need to be able to drag workers in/around the fort"): GUI sugar over
// the Job board's own choices. A drop is planned as the Job board's listed choices (`unassign`, `assign`), each one checked
// listed in turn on a copy of the state (step is pure); a move the board does not list is refused with the engine's own words.

import type { Choice, Command, GameEvent, GameState } from '../../engine/types';
import { choices, clone, jobOf, step } from '../../engine/index';
import { applyBaseCommand } from '../../engine/base';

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

const sameCmd = (c: Command, cmd: Command): boolean => {
  if (c.t !== cmd.t || !('unit' in c) || !('unit' in cmd) || c.unit !== cmd.unit) return false;
  return c.t !== 'assign' || cmd.t !== 'assign' || (c.building === cmd.building && c.job === cmd.job);
};

/** The engine's own refusal of a command the Job board does not list (applied to a copy that is thrown away). */
function refusal(s: GameState, cmd: Command): string {
  const ev: GameEvent[] = [];
  applyBaseCommand(clone(s), cmd as Parameters<typeof applyBaseCommand>[1], ev);
  return ev.find(e => e.t === 'error')?.text ?? 'The Job board does not offer that move.';
}

/** The state with the Job board open through its listed door (the Base screen's `jobs` choice). */
export const boardOf = (s: GameState, door: Choice): GameState => step(s, door.cmd).state;

/**
 * The Job board's commands for one drop (`board`: the state with the Job board open): to the bench, the unit's `unassign`; to a
 * free slot, its `unassign` (when it works) then its `assign`; onto a worker, a swap: both `unassign`s, the unit's `assign` there,
 * the worker's `assign` into the unit's old Job (from the bench, the worker goes to the bench). D-1103 point 816: when the
 * worker cannot take the unit's old Job (the board does not list that `assign`), it goes to the bench instead, the plan's note
 * saying so in the engine's words; only the unit's own move can refuse a drop.
 */
export function planDrop(board: GameState, unit: string, to: DropAt): Plan {
  if (isSquadAt(to)) return null; // a squad slot is the quest board's (tray/drops.ts planSquad)
  const from = jobOf(board, unit), cmds: Command[] = [];
  if (to === 'bench') {
    if (!from) return null;
    cmds.push({ t: 'unassign', unit });
  } else {
    if (to.unit === unit || (from && from.building === to.building && from.job === to.job)) return null;
    if (from) cmds.push({ t: 'unassign', unit });
    if (to.unit) cmds.push({ t: 'unassign', unit: to.unit });
    cmds.push({ t: 'assign', unit, building: to.building, job: to.job });
  }
  let sim = board;
  const steps: Choice[] = [];
  for (const cmd of cmds) {
    const c = choices(sim).find(x => sameCmd(x.cmd, cmd));
    if (!c) return { ok: false, why: refusal(sim, cmd) };
    steps.push(c);
    sim = step(sim, c.cmd).state;
  }
  if (to === 'bench' || !to.unit || !from) return { ok: true, steps };
  const back: Command = { t: 'assign', unit: to.unit, building: from.building, job: from.job }; // the swap's other half
  const c = choices(sim).find(x => sameCmd(x.cmd, back));
  if (c) return { ok: true, steps: [...steps, c] };
  const name = [...board.roster.mercs, ...board.roster.thralls].find(m => m.id === to.unit)?.name ?? to.unit;
  return { ok: true, steps, note: `${refusal(sim, back).replace(/\.$/, '')}, so ${name} goes idle.` };
}

/** Which drop targets the unit may fill now (dropKey → true; false when refused, null when the drop changes nothing), each one
 *  planned on the Job board's listed choices. */
export function legalDrops(board: GameState, unit: string, targets: DropAt[]): Map<string, boolean | null> {
  const out = new Map<string, boolean | null>();
  for (const at of targets) {
    const k = dropKey(at);
    if (!out.has(k)) { const p = planDrop(board, unit, at); out.set(k, p ? p.ok : null); }
  }
  return out;
}
