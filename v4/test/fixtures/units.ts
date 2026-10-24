// Small hand-written units and abilities for fight tests (the data port's real data lives in src/engine/data/).
import { P } from '../../src/engine/params';
import { seedRng } from '../../src/engine/rng';
import type { Ability, GameEvent, GameState, Stats, Unit } from '../../src/engine/types';
import type { Ctx } from '../../src/engine/fight/core';
import { newFightState } from '../../src/engine/fight/setup';

const stats = (s: Partial<Stats> = {}): Stats => ({ STR: 10, DEX: 10, INT: 10, CHA: 10, CON: 10, LUK: 10, ...s });

export function unit(id: string, side: Unit['side'], o: Partial<Unit> = {}): Unit {
  return {
    id, side, name: id, emoji: '?', size: 1, level: 1, maxHp: 30, hp: 30, shield: 0, stress: 0, injuries: [],
    resist: { defense: { Physical: 0, Fire: 0, Frost: 0, Lightning: 0, Chaos: 0 }, ...P.resistStart },
    stunBonus: 0, tokens: [], states: [], stacks: [], cooldowns: {}, uses: {}, abilities: [], equipped: [],
    deathsDoor: false, dead: false, corpse: false, ...o,
  };
}
export const merc = (id: string, o: Partial<Unit> = {}): Unit => {
  const u = unit(id, 'merc', { stats: stats(), skills: { Blade: { level: 0, attrs: ['STR'] } }, ...o });
  if (!o.equipped) u.equipped = u.abilities.map(a => a.id);
  return u;
};
export const foe = (id: string, o: Partial<Unit> = {}): Unit => unit(id, 'foe', { role: 'Striker', speed: 4, abilities: [WAIT], ...o });
export { stats };

/** a merc attack: Blade skill (STR coins), single target, any rank */
export const strikeAb = (power = 1, o: Partial<Ability> = {}): Ability => ({
  id: 'Blade|Strike', name: 'Strike', skill: 'Blade', from: [1, 2, 3, 4], target: { side: 'foe' }, hit: { power, type: 'Physical' }, effects: [], ...o,
});
/** a foe attack for a flat dmg */
export const foeAb = (dmg: number, o: Partial<Ability> = {}): Ability => ({
  id: 'Foe|Hit', name: 'Hit', skill: 'Foe', from: [1, 2, 3, 4], target: { side: 'foe' }, hit: { power: 1, dmg, type: 'Physical' }, effects: [], ...o,
});
/** a foe move that does nothing (keeps foe turns quiet) */
export const WAIT: Ability = { id: 'Foe|Wait', name: 'Wait', skill: 'Foe', from: [1, 2, 3, 4], target: { side: 'self' }, effects: [{ k: 'text', line: 'waits' }] };

export function setup(mercs: Unit[], foes: Unit[], seed = 1): { s: GameState; c: Ctx; ev: GameEvent[] } {
  const s: GameState = { v: 1, seed, rng: seedRng(seed), mode: 'skirmish', screen: 'fight', level: 1, fight: newFightState(mercs, foes) };
  s.fight!.round = 1;
  const ev: GameEvent[] = [];
  return { s, c: { s, f: s.fight!, ev }, ev };
}
