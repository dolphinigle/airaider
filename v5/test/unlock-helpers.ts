// D-0799: the relic forge and the Infirmary's beds open with an upgrade; tests that need either open build it already bought.
import { BEDS_NODE, FORGE_NODE, firstRelicRung, makeBuilding } from '../src/engine/base';
import { newGame } from '../src/engine/index';
import { makeBoard } from '../src/engine/quest/board';
import { JOBS } from '../src/engine/data';
import type { BuildingState, GameState } from '../src/engine/types';

/** Mark a built Smithy's Relic forge upgrade bought (forgeOpen). */
export const openForgeNode = (b: BuildingState): BuildingState => { b.nodes[FORGE_NODE] = 1; return b; };
/** Mark a built Infirmary's Patient beds upgrade bought, its first bed open (as the buy does). */
export const openBeds = (b: BuildingState): BuildingState => {
  if (!b.nodes[BEDS_NODE]) { b.nodes[BEDS_NODE] = 1; b.jobs.forEach((j, k) => { if (JOBS[b.name]?.[k]?.kind === 'patient') j.slots += 1; }); }
  return b;
};
/** A Smithy with its Relic forge bought. */
export const forgeSmithy = (pos: number): BuildingState => openForgeNode(makeBuilding('Smithy', pos));
/** An Infirmary with its Patient beds bought. */
export const bedsInfirmary = (pos: number): BuildingState => openBeds(makeBuilding('Infirmary', pos));
/** D-0799 item 1: the mercs' own relic slots open, as if the ladder's first relic prize were paid. */
export const openEquip = (s: GameState): GameState => { s.base.prestige.rungs = Math.max(s.base.prestige.rungs ?? 0, firstRelicRung() + 1); return s; };
/** D-0804: the War Room's Hard quests upgrade bought (the weekly board holds the hard quest). */
export const openHard = (s: GameState): GameState => { const b = s.base.buildings['War Room']; if (b) b.nodes['special:Hard quests'] = 1; return s; };
/** D-0804: the War Room at tier 3 with Hard quests and Nightmare quests bought (a standing nightmare is dealt). */
export const openNightmare = (s: GameState): GameState => {
  const b = s.base.buildings['War Room'];
  if (b) { Object.assign(b.nodes, { t2: 1, t3: 1, 'special:Hard quests': 1, 'special:Nightmare quests': 1 }); b.tier = Math.max(b.tier, 3) as 3 | 4; }
  return s;
};
/** D-0804: a new game whose first board was dealt with Hard quests bought (easy, medium, hard; the dice move on from newGame's). */
export const hardGame = (seed: number): GameState => { const s = openHard(newGame({ seed })); s.quest.board = makeBoard(s); return s; };
