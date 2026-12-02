// D-0799: the Infirmary's beds open with an upgrade; tests that need them build it ready (D-1178: no Forge).
// D-0804: the War Room's Hard quests and Nightmare quests upgrades.
import { BEDS_NODE, makeBuilding } from '../src/engine/base';
import { P, newGame } from '../src/engine/index';
import { makeBoard } from '../src/engine/quest/board';
import { BUILDING_NAMES, JOBS } from '../src/engine/data';
import type { BuildingState, GameState } from '../src/engine/types';

/** D-1200: room for a test's builds, so none waits on a slot (the hold's own rules: hold.test.ts): the ground as wide as every building
 *  (P.hold.cols, in the calling test file's module scope) and floor -1 dug under it. */
export function roomyHold(s: GameState): GameState {
  P.hold.cols = BUILDING_NAMES.length;
  for (let col = 0; col < P.hold.cols; col++) { s.base.hold.slots[`${col},0`] ??= ''; s.base.hold.slots[`${col},-1`] ??= ''; }
  return s;
}
/** Mark a built Infirmary's Patient beds upgrade bought, its first bed open (as the buy does). */
export const openBeds = (b: BuildingState): BuildingState => {
  if (!b.nodes[BEDS_NODE]) { b.nodes[BEDS_NODE] = 1; b.jobs.forEach((j, k) => { if (JOBS[b.name]?.[k]?.kind === 'patient') j.slots += 1; }); }
  return b;
};
/** An Infirmary with its Patient beds bought. */
export const bedsInfirmary = (): BuildingState => openBeds(makeBuilding('Infirmary'));
/** D-1179: every unit can hold a relic: the Reliquary built at tier 2 (mercs from its build, thralls from its tier 2). */
export const openRooms = (s: GameState): GameState => {
  const b = (s.base.buildings.Reliquary ??= makeBuilding('Reliquary'));
  Object.assign(b.nodes, { t2: 1 }); b.tier = Math.max(b.tier, 2) as BuildingState['tier'];
  return s;
};
/** D-0804: the War Room's Hard quests upgrade bought (the weekly board holds the hard quest). */
/** D-0991, D-1006 (the Quest Rework's ladder): the War Room's Medium quests upgrade bought, a tier-2 node since E-0383 (D-1100 point 26: easy
 *  through T1): the War Room at tier 2, four cards, two easy and two medium. */
export const openMedium = (s: GameState): GameState => { const b = s.base.buildings['War Room']; if (b) { Object.assign(b.nodes, { t2: 1, 'special:Medium quests': 1 }); b.tier = Math.max(b.tier, 2) as BuildingState['tier']; } return s; };
/** D-1006: Hard quests sits at the War Room's tier 3, after Medium quests: the board is easy, medium, medium, hard (designer 2026-11-20). */
export const openHard = (s: GameState): GameState => { const b = s.base.buildings['War Room']; if (b) { Object.assign(b.nodes, { t2: 1, t3: 1, 'special:Medium quests': 1, 'special:Hard quests': 1 }); b.tier = Math.max(b.tier, 3) as 3 | 4; } return s; };
/** D-0804, D-1006: the War Room at tier 4 with Hard quests and Nightmare quests bought (easy, medium, hard, hard and a standing nightmare). */
export const openNightmare = (s: GameState): GameState => {
  const b = s.base.buildings['War Room'];
  if (b) { Object.assign(b.nodes, { t2: 1, t3: 1, t4: 1, 'special:Medium quests': 1, 'special:Hard quests': 1, 'special:Nightmare quests': 1 }); b.tier = 4; }
  return s;
};
/** D-0991: a new game whose first board was dealt with Medium quests bought (easy, easy, medium, medium). */
export const mediumGame = (seed: number): GameState => { const s = openMedium(newGame({ seed })); s.quest.board = makeBoard(s); return s; };
/** D-0804: a new game whose first board was dealt with Hard quests bought (easy, medium, medium, hard; the dice move on from newGame's). */
export const hardGame = (seed: number): GameState => { const s = openHard(newGame({ seed })); s.quest.board = makeBoard(s); return s; };
