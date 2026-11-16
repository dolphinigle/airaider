// D-0799, D-0802: the Forge is its own building and the Infirmary's beds open with an upgrade; tests that need either build it ready.
import { BEDS_NODE, firstRelicRung, makeBuilding } from '../src/engine/base';
import { JOBS } from '../src/engine/data';
import type { BuildingState, GameState } from '../src/engine/types';

/** Mark a built Infirmary's Patient beds upgrade bought, its first bed open (as the buy does). */
export const openBeds = (b: BuildingState): BuildingState => {
  if (!b.nodes[BEDS_NODE]) { b.nodes[BEDS_NODE] = 1; b.jobs.forEach((j, k) => { if (JOBS[b.name]?.[k]?.kind === 'patient') j.slots += 1; }); }
  return b;
};
/** D-0802: the Forge, built (forgeOpen). */
export const forgeBuilding = (pos: number): BuildingState => makeBuilding('Forge', pos);
/** An Infirmary with its Patient beds bought. */
export const bedsInfirmary = (pos: number): BuildingState => openBeds(makeBuilding('Infirmary', pos));
/** D-0799 item 1: the mercs' own relic slots open, as if the ladder's first relic prize were paid. */
export const openEquip = (s: GameState): GameState => { s.base.prestige.rungs = Math.max(s.base.prestige.rungs ?? 0, firstRelicRung() + 1); return s; };
