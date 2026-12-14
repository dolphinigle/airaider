// The unit tray's drops (D-0700, design/ui-tray.md section 3): where a held unit may go on the open screen, and the listed choices a
// drop sends. Job drops are the Job board's own choices (jobdrag.ts planDrop) reached through its listed door; squad drops are the
// quest board's `squad add / remove / up`, each one checked listed in turn on a copy of the state (step is pure). Nothing here is a
// rule: a move the screen does not list is refused, with the engine's words where it has them.

import type { Choice, Command, GameState } from '../../engine/types';
import { choices, step } from '../../engine/index';
import { dropCtx, dropKey, planDrop, type DropAt, type Plan, type SquadAt } from '../screens/jobdrag';

/** The listed doors from the open screen to the Job board ([] when it is open), stepped on copies; null when none is listed here.
 *  Phase 1: the Job board itself and the Base (its `jobs` door). */
export function jobsRoute(s: GameState): Choice[] | null {
  if (s.phase !== 'plan') return null;
  if (s.screen.name === 'jobs') return [];
  const door = choices(s).find(c => c.cmd.t === 'open' && c.cmd.screen === 'jobs' && !c.cmd.id);
  return door ? [door] : null;
}

/** The state at the end of a route (each step on a copy). */
export const walk = (s: GameState, route: Choice[]): GameState => route.reduce((g, c) => step(g, c.cmd, [c]).state, s); // each a listed choice: step reads it, not the whole list (D-1103 point 1565)

/** Every Job drop target: each Job's free slot and each worker in it (a swap), then the bench (the tray). */
export function jobTargets(s: GameState): DropAt[] {
  const out: DropAt[] = ['bench'];
  for (const b of Object.values(s.base.buildings)) b.jobs.forEach((js, k) => {
    out.push({ building: b.name, job: k });
    for (const w of js.workers) out.push({ building: b.name, job: k, unit: w });
  });
  return out;
}

/** The quest picked on the board, when the board is open with one. */
export const pickedQuest = (s: GameState) => (s.phase === 'plan' && s.screen.name === 'board' ? s.quest.board.find(q => q.id === s.quest.plan.quest) : undefined);

/** Every squad slot (with the merc in it) and the bench. */
export function squadTargets(s: GameState): DropAt[] {
  const q = pickedQuest(s);
  if (!q) return [];
  return ['bench', ...Array.from({ length: q.size }, (_, i): SquadAt => ({ squad: i, unit: s.quest.plan.squad[i] }))];
}

const nameOf = (s: GameState, id: string): string => [...s.roster.mercs, ...s.roster.thralls].find(m => m.id === id)?.name ?? id;
/** Why the board does not list a squad command (the engine lists none for a thrall or a merc on loan, so it has no words of its own). */
function squadWhy(s: GameState, cmd: Command): string {
  if (cmd.t !== 'squad') return 'The quest board does not offer that move.';
  if (![...s.roster.mercs, ...s.roster.thralls].some(m => m.id === cmd.unit)) return 'Only mercs and thralls go on quests.'; // D-1103 point 1124
  const q = pickedQuest(s);
  if (cmd.op === 'add' && q && s.quest.plan.squad.length >= q.size) return `The squad is full (${q.size} of ${q.size}).`;
  if (cmd.op === 'add') return `${nameOf(s, cmd.unit)} is on loan this week.`; // goers(): every merc but those on loan
  return 'The quest board does not offer that move.';
}

const same = (a: Command, b: Command): boolean => a.t === 'squad' && b.t === 'squad' && a.unit === b.unit && a.op === b.op;

/**
 * A squad drop as the board's listed choices: to the bench, the merc's `remove`; onto an empty slot, `add` (it joins at the end, the
 * next free slot); onto a squad member, that member's `remove`, the `add`, then `up` until it sits in that slot; from one slot to
 * another, an `up` chain (a reorder). null when it changes nothing.
 */
export function planSquad(s: GameState, unit: string, to: SquadAt | 'bench'): Plan {
  const q = pickedQuest(s);
  if (!q) return null;
  const at = s.quest.plan.squad.indexOf(unit);
  let sim = s;
  const steps: Choice[] = [];
  const send = (cmd: Command): boolean => {
    const c = choices(sim).find(x => same(x.cmd, cmd));
    if (!c) return false;
    steps.push(c); sim = step(sim, c.cmd).state; return true;
  };
  const fail = (cmd: Command): Plan => ({ ok: false, why: squadWhy(sim, cmd) });
  const idx = (): number => sim.quest.plan.squad.indexOf(unit);
  if (to === 'bench') {
    if (at < 0) return null;
    const cmd: Command = { t: 'squad', unit, op: 'remove' };
    return send(cmd) ? { ok: true, steps } : fail(cmd);
  }
  if (to.unit === unit) return null;
  if (at < 0) {
    if (to.unit) { const out: Command = { t: 'squad', unit: to.unit, op: 'remove' }; if (!send(out)) return fail(out); }
    const add: Command = { t: 'squad', unit, op: 'add' };
    if (!send(add)) return fail(add);
  }
  const want = Math.min(to.squad, sim.quest.plan.squad.length - 1);
  for (let guard = 0; idx() !== want && guard < 12; guard++) {
    const i = idx(), mover = i > want ? unit : sim.quest.plan.squad[i + 1]!; // forward: the merc itself; back: the one behind it steps up
    const up: Command = { t: 'squad', unit: mover, op: 'up' };
    if (!send(up)) return fail(up);
  }
  return steps.length ? { ok: true, steps } : null;
}

/** A tray card clicked on the board with a quest picked (the coordinator's amendment, D-0700): in the squad, its `remove`; else
 *  its `add` into the next free slot. */
export function planSquadClick(s: GameState, unit: string): Plan {
  const q = pickedQuest(s);
  if (!q) return null;
  if (s.quest.plan.squad.includes(unit)) return planSquad(s, unit, 'bench');
  const add: Command = { t: 'squad', unit, op: 'add' };
  const c = choices(s).find(x => same(x.cmd, add));
  return c ? { ok: true, steps: [c] } : { ok: false, why: squadWhy(s, add) };
}

/** What the open screen's drops are: Job drops (with the route to the Job board) or squad drops; null where nothing takes a drop. */
export type DropMode = { kind: 'job'; route: Choice[] } | { kind: 'squad' } | null;
export function dropMode(s: GameState): DropMode {
  if (pickedQuest(s)) return { kind: 'squad' };
  if (s.phase !== 'plan' || (s.screen.name !== 'base' && s.screen.name !== 'jobs')) return null; // phase 1: the Base and the Job board
  const route = jobsRoute(s);
  return route ? { kind: 'job', route } : null;
}

/** Every target's plan for one held unit (dropKey → its plan; null: the drop changes nothing). */
export function planAll(s: GameState, mode: DropMode, unit: string): Map<string, Plan> {
  const out = new Map<string, Plan>();
  if (!mode) return out;
  if (mode.kind === 'squad') {
    for (const at of squadTargets(s)) out.set(dropKey(at), planSquad(s, unit, at as SquadAt | 'bench'));
    return out;
  }
  const board = walk(s, mode.route), ctx = dropCtx(board, unit);
  for (const at of jobTargets(board)) { const k = dropKey(at); if (!out.has(k)) out.set(k, planDrop(board, unit, at, ctx)); }
  return out;
}
