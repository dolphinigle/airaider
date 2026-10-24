// The fight's public face for src/engine/index.ts: start a fight, the merc's choices, apply a merc command.

import type { Choice, Command, GameEvent, GameState, Side, TokenKind, Unit } from '../types';
import { active, alive, emit, order, type Ctx } from './core';
import { addTok } from './statuses';
import { endFight } from './damage';
import { abilityOptions, mercChoices } from './choices';
import { perform, swapUnits } from './resolve';
import { newFightState, prepareFight } from './setup';
import { setKey } from './targeting';
import { advance, beginTurn, endTurn } from './turns';

export const ctx = (s: GameState, ev: GameEvent[] = []): Ctx => ({ s, f: s.fight!, ev });

/** put a fresh fight into the state (mutates it) and run until the first merc decision */
export function startFight(s: GameState, mercs: Unit[], foes: Unit[], ev: GameEvent[] = [], templates?: Record<string, Unit>, opening?: { side: Side; token: TokenKind }): void {
  s.fight = newFightState(mercs, foes, templates);
  s.screen = 'fight';
  const c = ctx(s, ev);
  emit(c, { t: 'info', text: `A fight begins: ${order(c.f, 'foe').map(id => c.f.units[id]!.name).join(', ')}.` });
  prepareFight(c);
  if (opening) for (const u of alive(c.f, opening.side)) addTok(c, u, opening.token, false, 1); // a check pass's token at the fight's start (D-0203 → D-0205)
  advance(c);
}

export function fightChoices(s: GameState): Choice[] {
  const f = s.fight;
  if (!f || f.result || !f.acting) return [];
  const u = f.units[f.acting]!;
  if (u.side !== 'merc') return [];
  if (f.pendingStart) return [
    { id: 'go', label: `Begin ${u.name}'s turn (stacks tick)`, cmd: { t: 'begin' } },
    { id: 'retreat', label: 'Retreat (end the fight)', cmd: { t: 'retreat' } },
  ];
  return mercChoices(ctx(s), u);
}

/** apply a legal merc command (the caller checked legality) on a cloned state */
export function fightStep(s: GameState, cmd: Command, ev: GameEvent[]): void {
  const c = ctx(s, ev), f = c.f;
  if (cmd.t === 'retreat') { delete f.pendingStart; endFight(c, 'retreat', 'The squad retreats.'); return; }
  if (cmd.t === 'begin') { beginTurn(c); return; }
  const u = f.units[f.acting!]!;
  if (cmd.t === 'pass') {
    emit(c, { t: 'info', text: `${u.name} waits.` });
  } else if (cmd.t === 'swap') {
    swapUnits(c, u, f.units[cmd.with]!); // D-0205: a willing swap, always lands
  } else if (cmd.t === 'ability') {
    const o = abilityOptions(c, u).find(x => x.ab.id === cmd.ability && setKey(x.ts) === cmd.target && (cmd.ally == null || (x.ally && setKey(x.ally) === cmd.ally)) && x.element === cmd.element && x.dir === cmd.dir);
    if (o) perform(c, u, o.ab, o.ts, { ally: o.ally, element: o.element, dir: o.dir });
  }
  if (!f.result) {
    if (active(f, u)) endTurn(c, u, true);
    else if (f.acting === u.id) f.acting = null;
  }
  advance(c);
}

export { newFightState, prepareFight } from './setup';
export { sampleFoes, sampleMercs } from './sample';
