// engine/base: buildings, upgrades, Jobs, work points, production, Morale, Terror, Prestige, research.
// Design: docs/design/base.md (buildings, card, Jobs, toggles, goods, WP, production, Morale, Terror, housing, grid),
// prestige.md (held level, sources, research tree, building trees, in-use list, shortfall, Disable).
//
// Hook contract (every hook): it receives the state step() already cloned and mutates it in place, pushing events in the
// order things happen; randomness only from s.rng. Choices: one per legal action on the screens this module owns
// (base, jobs, building, dorm, cells, needs, research), ids from its prefixes (ARCHITECTURE.md "Choice ids").
//
// Files: training.ts (the Training Ground's trainer slots, student places and programs, D-0414), tree.ts (data-derived: trees, costs, goods' values, need items), wp.ts (buildingWp, D-0499: the one work-point function), rules.ts (reading state: active nodes, mods,
// efficiency, eligibility, relic slots), week.ts (the week hooks), actions.ts (choices and commands).

import { P } from '../params';
import { START_RESEARCH } from '../data';
import type { BaseState, BuildingState, GameState } from '../types';
import { activeNodes, activeTier, fitsSlot, hasWorkerJob, relicIn } from './rules';
import { buildingWp } from './wp';
import { makeBuilding } from './actions';
export type { BoostView, SlotFit } from './actions';
export type { FedShares } from './week';
import { dropLessons } from './training';
import { dropLoans } from '../contracts/read';

export { levelText } from './actions';
export { SPARE_PLOTS, topUpFor, applyBaseCommand, awayCost, baseChoices, basePlots, boostText, boostTotals, boostView, paybackText, dreadStatus, fitLines, slotFits, housingFull, buildable, hashAsk, jobOutput, libraryOpen, makeBuilding, nextTarget, nodeState, openSlots, projectDims, relicNodeReady, researchCost, researchOpen, slotName, unplacePreview, unstaffedNeeds } from './actions';
export { goodLevel, levelCap } from './week';
export { SHORTAGE_RULE, healFee, healFeeText, accessLock, hasAccess, isConsumed, noFed, rationItems, liftDims, recountPrestige, graceLine, graceShort, graceView, runHomeWork, consumeNeeds, needsShort, setMorale, unmetMorale, traitPointOf, roomRelicMorale, moraleLevelFor, needServing, servedItems, unlockedGoods, prestigeSources, projectedPrestigeWp } from './week';
export { autoNodeReady, autoOn, autoPaint, boostMods, keysCheapFirst, lastGood, planTiles, recipeCost, recipesAt, startTiles, tileGood, tileKey, tileKeys, tileLabel, tilePrice, tileRecipe, tileTotals, tileYield, type PlanInput, type PlanWorker } from './tiles';
export { buildingWp, weekTiles, toggleUnits, toggleWork, toggleCap, toggleLevel, toggleNet, toggleShown, toggleText, squadW, servicePoints, staffTerror, workerWp, raisesOf, raisesText, raiseText, itemRaise, effRaise, ofWord, figText, type Raise } from './wp';
export { RESEARCH_GROUPS, RESEARCH_ORDER, byPayback, foldText, groupLabel, researchOutline, sinkList, sinkPayback, treeView } from './outline';
export type { NodeView, OutlineGroup, OutlineRow, SinkSort, TierView } from './outline';
export { boxRung, boxRungs, boxesPaid, type BoxRung } from './ladder';
export { claimRungs, firstRelicRung, limitAfter, manpowerAt, manpowerWords, nextRung, rung, rungAt, rungFor, rungManpower, rungsHeld, rungsPaid, rungsReached, standingAt, standingOf } from './ladder';
export { TORTURE, controlNow, controlShare, controlView, controlWarning, defianceOf, defianceSum, weekControlShare, joinBlock, limitLines, levelsLost, levelsLostAt, manpowerFits, manpowerOver, manpowerWarn, overLine, overWarning, pastCapText, syncOver, manpowerLimit, manpowerRung, manpowerTake, manpowerUsed, manpowerView, mastersAtWork, mpText, nextManpower, nextManpowerText, type ManpowerNext } from './manpower';
export type { ControlView, ManKind, ManpowerView } from './manpower';
export { warehouseE, decayFactor, decayLevels, decayRate, decayText, decayWeek, goldDecay, goodDecay } from './decay';
export type { Rung, RungKind, RungView, Standing } from './ladder';
export { activeNodes, activeSlots, activeTier, placeTier, nodeEffs, tierWeight, relicMod, buildingRelicMod, canWork, jobWho, whoRefused, whoRefusedText, costText, coveredWp, materialUnits, ownGoods, pay, prestigeFree, seedShort, prestigeInUse, relicIn, relicSlotsOpen, shortOf, slotOpen, slotScore, slotWants, workerMods, workerW, workJob, forgeSkill, forgeType, ORDER_SKILL, wardSkill, hasWorkerJob, jobsOf,
  askText, fitsSlot, slotAsk, slotUnit, syncWorn, unfitText } from './rules';
export type { JobWho } from './rules';
export { LESSON_BUILDINGS, TRAINING, activeLessons, awayNow, capNote, dropLessons, isTrainer, learnable, lessonFor, lessonLine, lessonNote, lessonScreen, lessonStatus, lessonSummary, lessonsFor, lessonsOf, homeJobsOf, idlesText, paceRule, studentsOf, taughtStudents, teachable, trainerAt, trainerOutput, trainerPlaces, trainerPlacesLocked, trainersOf, traineeOf, weeksText } from './training';
export type { LessonStatus } from './training';
export { LIFT_NODE, PORTIONS_NAME, TOGGLE_LIFT, SUPPLIES_NAME, nodeRecipes, recipeText, recipeViews, type RecipeView } from './tree';
export { AUTO_NODE, BEDS_NODE, CAPTIVE_MARKET, KIN_NODE, SHARP_NODE, EXACT_NODE, KIN_NODES, WARD_NODE, PLACE_NODE, hasPlaceNode, isPlaceNode, placeBuyName, placeName, placeShut, YARD_NAME, PRISON, DECAY_NODE, FORGE, isForgeUpgrade, RELIC_NODE, autoNodeCost, baseSlots, boostCost, boostPct, boostGoods, relicNodeCost, buildCost, buildTier, goodValue, stallGold, hasEff, isHousing, itemDrawShare, isProduction, needItems, nodeCost, treeOf, unitWork, inputUnits, itemPoints, itemWp, rationDraw, NEED_OF } from './tree';
export type { Cost } from './tree';
export { MARKET, STALL_FAMILIES, STALL_NODE, STALL_START, familyGoods, goodFamily, stallFree, stallLabel } from './tree';
export { buyGoods, buyTopUp, buyWhy, familyOpen, onStall, stallCost, stallFamilies, stallGoods, stallSelling, stallTopUp, stallUnit, topUpGoodsText, type StallFamilyView, type StallTopUp, type TopUpGood } from './stall';

// ------------------------------------------------------------ the opening

/** D-0307: the starting base: P.start.buildings at tier 1, the start research owned (the Library unlocked, unbuilt). */
export function newBase(): BaseState {
  const buildings: Record<string, BuildingState> = {};
  P.start.buildings.forEach((b, i) => { buildings[b] = makeBuilding(b, i); });
  return {
    buildings, research: [...START_RESEARCH], relicSlots: false,
    lessons: [], prestige: { held: 0, entries: [], sources: {}, grace: { left: P.prestige.grace.weeks, week: 0, on: false } }, noAccess: {}, flows: {}, output: {}, wp: {}, made: {}, starved: {},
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
/** Free rooms (mercs) and cells (thralls): the roster caps (D-0300: each room +1 max mercs, each cell +1 max thralls, D-0428). */
export const freeRooms = (s: GameState): number => (s.base.buildings.Dormitory?.rooms.length ?? 0) - s.roster.mercs.length;
export const freeCells = (s: GameState): number => (s.base.buildings['Prison']?.rooms.length ?? 0) - s.roster.thralls.length;
/** The most rooms (Dormitory) or cells (Prison) the building's research step allows (P.base.dormRooms / P.base.cells), for both UIs; 0 if not built. */
export function housingCap(s: GameState, name: 'Dormitory' | 'Prison'): number {
  const h = s.base.buildings[name];
  if (!h) return 0;
  return (name === 'Dormitory' ? P.base.dormRooms : P.base.cells)[activeTier(activeNodes(s, h))] ?? h.rooms.length;
}
/** A unit's Morale (a thrall's Terror) as last set at End week, for the roster's level gate (D-0298, D-0299). */
export const moraleOf = (s: GameState, unit: string): number => [...s.roster.mercs, ...s.roster.thralls].find(m => m.id === unit)?.morale ?? 0;

/**
 * Last week's output of a building (BaseState.output), for the systems that read it (Inn, War Room, Market, Training).
 * 0 if not built. Before the first week resolves, a no-Job building reads its effectiveness E × efficiency (base.md).
 */
export function buildingOutput(s: GameState, name: string): number {
  const b = s.base.buildings[name];
  if (!b) return 0;
  return s.base.output[name] ?? (hasWorkerJob(name) ? 0 : buildingWp(s, name).wp); // D-0857: the Yard's Warden is not its output's worker
}

/**
 * D-1019: a building's Effectiveness above 1 (0.25 = +25%) as its last week ran it (base.wp; before its first week, as it stands
 * now), never under 0. The quest budget reads the War Room's (quest/board questWp), the Contracts Office's offers the office's.
 */
export const buildingEff = (s: GameState, name: string): number =>
  s.base.buildings[name] ? Math.max(0, (s.base.wp[name] ?? buildingWp(s, name)).eff - 1) : 0;

/** Put a unit in the first free room or cell (hire / keep). */
/**
 * Put a unit in the first free room (cell). D-0427: a relic left in that room by the last occupant stays only if its Type is one
 * the newcomer's room asks for; otherwise it goes back to the stock (loose), and its name is returned for the caller's line.
 */
export function houseUnit(s: GameState, unit: string, thrall: boolean): string | null {
  const b = s.base.buildings[thrall ? 'Prison' : 'Dormitory'];
  const i = b?.rooms.findIndex(r => !r.occupant) ?? -1;
  if (!b || i < 0) return null;
  b.rooms[i]!.occupant = unit;
  const slot = { kind: thrall ? 'cell' : 'room', index: i } as const, r = relicIn(s, slot);
  if (r && !fitsSlot(s, r, slot)) { r.slot = null; return r.name; }
  return null;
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
