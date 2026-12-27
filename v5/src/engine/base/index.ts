// engine/base: buildings, upgrades, Jobs, work points, production, Morale, Terror, Prestige, research.
// Design: docs/design/base.md (buildings, card, Jobs, toggles, goods, WP, production, Morale, Terror, housing, grid),
// prestige.md (held level, sources, research tree, building trees, in-use list, shortfall, Disable).
//
// Hook contract (every hook): it receives the state step() already cloned and mutates it in place, pushing events in the
// order things happen; randomness only from s.rng. Choices: one per legal action on the screens this module owns
// (base, jobs, building, dorm, cells, needs, research), ids from its prefixes (ARCHITECTURE.md "Choice ids").
//
// Files: training.ts (the Training Ground's trainer slots, student places and programs, D-0414), tree.ts (data-derived: trees, costs, goods' values, need items), wp.ts (buildingWp, D-0499: the one work-point function), rules.ts (reading state: active nodes, mods,
// efficiency, eligibility, the relic each unit holds), week.ts (the week hooks), actions.ts (choices and commands).

import { P } from '../params';
import { START_RESEARCH } from '../data';
import type { BaseState, BuildingState, GameState } from '../types';
import { activeNodes, activeTier, hasWorkerJob } from './rules';
import { buildingWp } from './wp';
import { makeBuilding } from './actions';
import { housingCapAt } from './tree';
import { newHold } from './hold';
export { OPEN_SLOT, canOpen, cellKey, demolishWhy, firstSlotFor, frontier, holdOrder, moveWhy, newHold, openPrice, parseCell, placeWhy, slotOf, span, stairClamp, walkSpan, type Cell } from './hold';
export type { BoostView } from './actions';
export type { FedShares } from './week';
import { dropLessons } from './training';
import { dropLoans } from '../contracts/read';
import { joinAccess } from './week';

export { levelText } from './actions';
export { topUpFor, applyBaseCommand, awayCost, baseChoices, unitJobChoices, boostText, boostTotals, boostView, paybackText, dreadStatus, housingFull, buildable, buildGate, buildPrice, buildId, floorName, researchId, jobOutput, libraryOpen, makeBuilding, nextTarget, nodeState, floorSteps, autoKeys, AUTO_WHAT, autoChoices, projectDims, relicChoices, researchOpen, takeOffPreview, unstaffedNeeds } from './actions';
export { gatePrestige, goodLevel, levelCap } from './week';
export { SHORTAGE_RULE, healFee, healFeeText, accessLock, accessView, goodAccess, hasAccess, holdNobody, joinAccess, setGoodAccess, type AccessView, isConsumed, noFed, rationItems, liftDims, recountPrestige, graceLine, graceShort, graceView, runHomeWork, consumeNeeds, needsShort, setMorale, unmetMorale, traitPointOf, relicMorale, moraleLevelFor, needServing, servedItems, unlockedGoods, prestigeSources, projectedPrestigeWp } from './week';
export { autoFloor, autoKeyOn, autoLevel, autoNodeReady, autoOn, autoPaint, autoPrio, boostMods, keysCheapFirst, lastGood, planTiles, recipeCost, recipesAt, startTiles, tileGood, tileKey, tileKeys, tileLabel, tilePrice, tileRecipe, tileTotals, tileYield, type PlanInput, type PlanWorker } from './tiles';
export { buildingWp, weekTiles, toggleUnits, toggleWork, toggleCap, toggleLevel, toggleNet, toggleShown, toggleText, servicePoints, staffTerror, workerWp, raisesOf, raisesText, raiseText, itemRaise, effRaise, ofWord, figText, type Raise } from './wp';
export { RESEARCH_GROUPS, RESEARCH_ORDER, byPayback, foldText, groupLabel, researchOutline, sinkList, sinkPayback, treeView } from './outline';
export type { NodeView, OutlineGroup, OutlineRow, SinkSort, TierView } from './outline';
export { boxRung, boxRungs, boxesPaid, type BoxRung } from './ladder';
export { claimRungs, firstRelicRung, isMainRung, isRecruitRung, rungReward, limitAfter, manpowerAt, manpowerWords, nextRung, rung, rungAt, rungFor, rungManpower, rungsHeld, rungsPaid, rungsReached, paidAt, srcRung, prestigeTierOf, standingAt, standingOf, tierAt } from './ladder';
export { TORTURE, CONTROL_ROOMS, builtControl, controlRoom, controlNow, controlShare, controlView, controlWarning, defianceOf, defianceSum, weekControlShare, joinBlock, limitLines, manpowerFits, manpowerOver, manpowerWarn, overWarning, workBlock, workFits, overWork, workingIds, workingManpower, manpowerLimit, manpowerRung, manpowerTake, manpowerUsed, manpowerView, mastersAtWork, mpText, nextManpower, nextManpowerText, type ManpowerNext } from './manpower';
export type { ControlView, ManKind, ManpowerView } from './manpower';
export { warehouseE, decayFactor, decayLevels, decayRate, decayText, decayWeek, goldDecay, goodDecay } from './decay';
export type { Rung, RungKind, RungView, Standing } from './ladder';
export { activeNodes, activeSlots, activeTier, placeTier, nodeEffs, tierWeight, canWork, suitsJob, jobWho, whoRefused, whoRefusedText, costText, coveredWp, materialUnits, ownGoods, pay, prestigeFree, prestigeInUse, prestigeDimmable, shortOf, workerMods, workerW, workJob, hasWorkerJob, jobsOf,
  canHoldRelic, holderOf, relicHolders, relicMenuOpen, terrorOpen, relicOf, relicsInUse, relicWorks, syncWorn, thrallRelicsOpen, worksFrom } from './rules';
export type { JobWho } from './rules';
export { LESSON_BUILDINGS, TRAINING, trainingResults, activeLessons, awayNow, canLearnHere, capNote, dropLessons, endFinishedLessons, inLesson, isTrainer, noTeacherWhy, previewOf, replacesText, teachersFor, teachingTrainers, trainerCandidates, learnable, lessonFor, lessonLine, lessonNote, lessonScreen, lessonStatus, lessonSummary, lessonsFor, lessonsOf, homeJobsOf, idlesText, paceRule, studentsOf, taughtStudents, teachable, trainerAt, trainerOutput, trainerPlaces, trainerPlacesLocked, trainersOf, traineeOf, weeksText, type LessonPreview } from './training';
export type { LessonStatus, TrainingResult } from './training';
export { LIFT_NODE, PORTIONS_NAME, TOGGLE_LIFT, SUPPLIES_NAME, nodeRecipes, recipeText, recipeViews, type RecipeView } from './tree';
export { GATE, AUTO_NODE, autoNodeName, BEDS_NODE, WINTER_NODE, bedWord, housingCapAt, CAPTIVE_MARKET, KIN_NODE, SHARP_NODE, EXACT_NODE, KIN_NODES, PLACE_NODE, hasPlaceNode, isPlaceNode, placeBuyName, placeName, placeShut, YARD_NAME, PRISON, DECAY_NODE, ESCAPE_NODE, RELIQUARY, autoNodeCost, baseSlots, boostCost, boostPct, boostGoods, buildCost, buildTier, goodValue, stallGold, hasEff, isHousing, itemDrawShare, isProduction, needItems, startItems, nodeCost, treeOf, unitWork, inputUnits, itemPoints, itemWp, rationDraw, NEED_OF } from './tree';
export type { Cost } from './tree';
export { MARKET, STALL_FAMILIES, familyGoods, goodFamily } from './tree';
export { STALL_BASICS, buyGoods, buyTopUp, buyWhy, familyOpen, onStall, recordFirstMade, stallNews, stallUnlock, stallReady, tierOpen, stallCost, stallFamilies, stallGoods, stallSelling, stallTopUp, stallUnit, topUpGoodsText, type StallFamilyView, type StallTopUp, type TopUpGood } from './stall';

// ------------------------------------------------------------ the opening

/** D-0307: the starting base: P.start.buildings at tier 1, the start research owned (the Library unlocked, unbuilt). */
export function newBase(): BaseState {
  const buildings: Record<string, BuildingState> = {};
  P.start.buildings.forEach(b => { buildings[b] = makeBuilding(b); });
  return {
    buildings, hold: newHold(P.start.buildings), research: [...START_RESEARCH],
    lessons: [], prestige: { held: 0, entries: [], sources: {}, sourceDetails: {}, rungs: 0, boxes: 0, paidLog: [], grace: { left: P.prestige.grace.weeks, week: 0, on: false } }, noAccess: {}, flows: {}, output: {}, wp: {}, made: {}, goldLevelsV: 1, starved: {},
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
/** The most beds (Dormitory) or cells (Prison) the building's tier allows at the band price (D-1200: beds x band x tier), for both UIs; 0 if not built. */
export function housingCap(s: GameState, name: 'Dormitory' | 'Prison'): number {
  const h = s.base.buildings[name];
  return h ? housingCapAt(activeTier(activeNodes(s, h))) : 0;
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
  return s.base.output[name] ?? (hasWorkerJob(name) ? 0 : buildingWp(s, name).wp); // the Captive Yard has no worker: it serves with nobody in it
}

/**
 * D-1019: a building's Effectiveness above 1 (0.25 = +25%) as its last week ran it (base.wp; before its first week, as it stands
 * now), never under 0. The quest budget reads the War Room's (quest/board questWp), the Contracts Office's offers the office's.
 */
export const buildingEff = (s: GameState, name: string): number =>
  s.base.buildings[name] ? Math.max(0, (s.base.wp[name] ?? buildingWp(s, name)).eff - 1) : 0;

/** Put a unit in the first free room or cell (hire / keep). D-1179: a room or cell holds no relic (the unit holds its own). */
export function houseUnit(s: GameState, unit: string, thrall: boolean): void {
  joinAccess(s, unit, thrall); // D-1189: a joining unit takes its side's Nobody / Custom new-recruit defaults
  const b = s.base.buildings[thrall ? 'Prison' : 'Dormitory'];
  const i = b?.rooms.findIndex(r => !r.occupant) ?? -1;
  if (b && i >= 0) b.rooms[i]!.occupant = unit;
}
/** Take a unit out of its Job and its room (death, dismissal, sale); D-1179: its relic goes back to the stock (base's syncWorn). */
export function evictUnit(s: GameState, unit: string): void {
  for (const b of Object.values(s.base.buildings)) {
    for (const j of b.jobs) j.workers = j.workers.filter(w => w !== unit);
    for (const r of b.rooms) if (r.occupant === unit) r.occupant = null;
  }
  delete s.base.noAccess[unit];
  dropLessons(s, unit); // D-0405: its programs end with it
  dropLoans(s, unit);   // D-0405: an accepted Merc loan goes back on the board
}
