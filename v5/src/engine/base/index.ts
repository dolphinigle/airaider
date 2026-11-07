// engine/base: buildings, upgrades, Jobs, work points, production, Morale, Terror, Prestige, research.
// Design: docs/design/base.md (buildings, card, Jobs, toggles, goods, WP, production, Morale, Terror, housing, grid),
// prestige.md (held level, sources, research tree, building trees, in-use list, shortfall, Disable).
//
// Hook contract (every hook): it receives the state step() already cloned and mutates it in place, pushing events in the
// order things happen; randomness only from s.rng. Choices: one per legal action on the screens this module owns
// (base, jobs, building, dorm, cells, needs, research), ids from its prefixes (ARCHITECTURE.md "Choice ids").
//
// Files: training.ts (the Training Ground's trainer slots, student places and programs, D-0414), tree.ts (data-derived: trees, costs, goods' values, need items), rules.ts (reading state: active nodes, mods,
// efficiency, eligibility, relic slots), week.ts (the week hooks), actions.ts (choices and commands).

import { P } from '../params';
import { START_RESEARCH } from '../data';
import type { BaseState, BuildingState, GameState } from '../types';
import { activeNodes, buildingMods } from './rules';
import { makeBuilding } from './actions';
import { dropLessons } from './training';
import { dropLoans } from '../contracts/read';

export { applyBaseCommand, awayCost, baseChoices, dreadStatus, housingFull, buildable, jobOutput, libraryOpen, makeBuilding, nextTarget, nodeState, openSlots, projectDims, relicNodeReady, researchCost, researchOpen, slotName, unstaffedNeeds } from './actions';
export { SHORTAGE_RULE, liftDims, recountPrestige, runHomeWork, consumeNeeds, needsShort, setMorale, moraleLevelFor, needServing, servedItems, unlockedGoods, prestigeSources, projectedPrestigeOutput } from './week';
export { claimRungs, nextRung, rung, rungsPaid } from './ladder';
export { activeNodes, activeSlots, activeTier, nodeEffs, canWork, jobSkillOf, costText, ownGoods, prestigeFree, seedGold, prestigeInUse, relicIn, relicSlotsOpen, shortOf, slotOpen, slotScore, slotWants, workerMods, workerW } from './rules';
export { TRAINING, activeLessons, awayNow, dropLessons, isTrainer, lessonFor, lessonLine, lessonNote, lessonStatus, lessonSummary, lessonsOf, homeJobsOf, idlesText, placesLeft, placesPerTrainer, studentsOf, taughtStudents, teachable, trainerOutput, trainersOf, weeksText } from './training';
export type { LessonStatus } from './training';
export { RELIC_NODE, baseSlots, buildCost, buildTier, goodValue, isHousing, isProduction, needItems, nodeCost, treeOf, unitWork, NEED_OF } from './tree';

// ------------------------------------------------------------ the opening

/** D-0307: the starting base: P.start.buildings at tier 1, the start research owned (the Library unlocked, unbuilt). */
export function newBase(): BaseState {
  const buildings: Record<string, BuildingState> = {};
  P.start.buildings.forEach((b, i) => { buildings[b] = makeBuilding(b, i); });
  return {
    buildings, research: [...START_RESEARCH], relicSlots: false,
    lessons: [], prestige: { held: 0, entries: [], sources: {} }, noAccess: {}, flows: {}, output: {},
  };
}

// ------------------------------------------------------------ reads for other systems

/** The building and Job a unit works, if any. */
export function jobOf(s: GameState, unit: string): { building: string; job: number } | null {
  for (const b of Object.values(s.base.buildings)) {
    const j = b.jobs.findIndex(x => x.workers.includes(unit));
    if (j >= 0) return { building: b.name, job: j };
  }
  return null;
}
/** A merc resting as a Patient: not a default squad pick (the board's odds and Fill skip it while others can go). */
export const resting = (s: GameState, unit: string): boolean => { const j = jobOf(s, unit); return j?.building === 'Infirmary' && j.job > 0; };
/** Free rooms (mercs) and cells (captives): the roster caps (D-0300: each room +1 max mercs, each cell +1 max captives). */
export const freeRooms = (s: GameState): number => (s.base.buildings.Dormitory?.rooms.length ?? 0) - s.roster.mercs.length;
export const freeCells = (s: GameState): number => (s.base.buildings['Captive Quarters']?.rooms.length ?? 0) - s.roster.captives.length;
/** A unit's Morale (a captive's Terror) as last set at End week, for the roster's level gate (D-0298, D-0299). */
export const moraleOf = (s: GameState, unit: string): number => [...s.roster.mercs, ...s.roster.captives].find(m => m.id === unit)?.morale ?? 0;

/**
 * Last week's output of a building (BaseState.output), for the systems that read it (Inn, War Room, Market, Training).
 * 0 if not built. Before the first week resolves, a no-Job building reads its effectiveness E × efficiency (base.md).
 */
export function buildingOutput(s: GameState, name: string): number {
  const b = s.base.buildings[name];
  if (!b) return 0;
  return s.base.output[name] ?? (b.jobs.length ? 0 : (1 + buildingMods(s, b, activeNodes(s, b), 0)) * b.eff);
}

/** Put a unit in the first free room or cell (hire / keep). */
export function houseUnit(s: GameState, unit: string, captive: boolean): void {
  const b = s.base.buildings[captive ? 'Captive Quarters' : 'Dormitory'];
  const room = b?.rooms.find(r => !r.occupant);
  if (room) room.occupant = unit;
}
/** Take a unit out of its Job and its room (death, dismissal, sale); its room's relic stays in the room. */
export function evictUnit(s: GameState, unit: string): void {
  for (const b of Object.values(s.base.buildings)) {
    for (const j of b.jobs) j.workers = j.workers.filter(w => w !== unit);
    for (const r of b.rooms) if (r.occupant === unit) r.occupant = null;
  }
  delete s.base.noAccess[unit];
  dropLessons(s, unit); // D-0405: its programs end with it
  dropLoans(s, unit);   // D-0405: an accepted Merc loan goes back on the board
}
