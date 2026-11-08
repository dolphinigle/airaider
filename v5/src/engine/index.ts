// Public engine API (ARCHITECTURE.md): newGame, step, choices. Pure: no IO, no Math.random, no Date.
// step routes each command tag to its module (ROUTE); choices gathers every module's choices for the open screen.

import { P } from './params';
import { RESEARCH_NODES } from './data';
import { applyEff } from './base/rules';
import { seedRng } from './rng';
import type { Choice, Command, CommandTag, GameEvent, GameState, NewGameOpts, StepResult } from './types';
import { clone, cmdKey, err, hash } from './util';
import { clampXp, migrateCaptives, migrateForge, migrateSlots, migrateTargets, needsCaptiveMigration, needsForgeMigration, needsRename, needsSlotMigration, needsTargetMigration, needsThrallRename, renameSkills, renameThralls, xpExcess } from './migrate';
import { applyWeekCommand, settle, weekChoices } from './week';
import { applyBaseCommand, baseChoices, houseUnit, isHousing, newBase, recountPrestige, syncWorn } from './base';
import { applyRosterCommand, dealAsk, newRoster, rollWeak, rosterChoices, starters } from './roster';
import { applyQuestCommand, makeBoard, newQuestState, questChoices } from './quest';
import { applyContractsCommand, contractsChoices, newContracts } from './contracts';
import { applyAiText, pruneAi, recruitRequest } from './text';

export * from './types';
export { P, levelRow, levelValue, workW } from './params';
export { clone, voiceExamples } from './util';
export { MEDICINE_GOODS, RATION_GOOD, madeAt, medicineOut, stockSummary } from './stock';
export { FOOD_GOODS, calendarView, haltsGood, isHalt, marketMult, nextHalt, seasonAt, yearWeek } from './calendar';
export type { CalendarView } from './calendar';
export { migrationNotes, needsCaptiveMigration, needsForgeMigration, needsRename, needsSlotMigration, needsTargetMigration, needsThrallRename } from './migrate';
// read helpers for the UIs (they never compute rules themselves)
export {
  abilityLevel, artKey, attr, attrBonus, canLevelUp, effLevel, effLevelText, equipEffect, equipText, levelWhy, wornBonus, levelStarCap, maxHp, relicSummary, sellables, skillAttr, skillLevel, slotScore, starCap,
  askedBy, bestForger, draftRelic, firstDraft, forgeGold, forgeLines, lastForged, luckText, forgeOpen, forgePreview, forgeStarCap, forgeThreshold, materialSummary, normDraft, previewText, qualityText, ticketKinds, traitText,
  hungerStatus, leavingMercs, restHp, streakOf,
  findHeadline, findView, rareDrops, rareReveal, rareTicket,
  PIT, YARD, bestBase, buyerFit, captiveBuyers, captiveLesson, captivePrice, captiveStatus, captiveWants, captivesHeld, findCaptive, freePens, penCap, pensFull, pensLines, pensOpen, pensWaiting, pitOutput, pitSeatsFree, pitStudents, upgradeBlock, upgradeLine,
  ticketValue, topSkill, traderAtWork, trainedLevel, baseLevel, lessonWeeks, skillCap, skillXpToReach, unitSummary, unknownValue, wage, wareOffer, workingLevel, xpBar, skillBar, supportLevel, xpToNext,
} from './roster';
export { TRAINING, activeLessons, lessonFor, lessonLine, lessonNote, lessonStatus, lessonsOf, placesLeft, placesPerTrainer, studentsOf, teachable, trainerOutput, trainersOf, weeksText } from './base';
export type { LessonStatus } from './base';
export type { ForgePreview, Forger } from './roster';
export { nextRung, rung, rungAt, rungFor, rungsPaid } from './base';
export type { Rung, RungView } from './base';
export { buildingOutput, freeCells, freeRooms, jobOf, jobOutput, resting, libraryOpen, prestigeFree, prestigeInUse, relicIn } from './base';
export {
  SHORTAGE_RULE, accessLock, hasAccess, isConsumed, needsShort, rationItems, activeNodes, activeSlots, activeTier, awayCost, buildCost, dreadStatus, housingFull, buildable, canWork, costText, goodValue, moraleOf, needItems, needServing, nextTarget, nodeState, openSlots, projectDims,
  relicNodeReady, relicSlotsOpen, researchCost, researchOpen, servedItems, shortOf, slotName, slotOpen, slotWants, treeOf, unlockedGoods, NEED_OF, RELIC_NODE,
  askText, fitsSlot, slotAsk, slotUnit, unfitText, fitLines, slotFits,
} from './base';
export type { SlotFit } from './base';
export { checkChance, checkPreview, gateChance, goldMult, nextSquadStep, questBudget, questGold, questValue, squadSize, starOdds, targetingOpen } from './quest';
export { estimateFight, estimateQuest, fightMerc, makeFoes, nextFight, oddsText, power, quickQuest, restOfRun, worthOf } from './fight';
export { hungerPreview, idleUnits, mainScreen, medicineNote, needNotes, prestigeBreakdown, previewWeek, rationView, stockView, topBar, weekPlan } from './week';
export type { GoodLine, HungerLine, RationView, StockGroupView, PlanFix, PlanKind, PlanRow, PlanWarning, WeekPlan, WeekPreview } from './week';
export { OFFICE, awayIds, boardSize, captiveBuyerPrice, captiveDear, captiveMatches, captiveNear, closedReason, frameValue, isLoaned, loanCandidates, loanCost, loanedOut, loansOf, payFactor, relicMatches, relicPrice, supplyUnit } from './contracts';
export { EVENTS, bannerLines, drainMult, eventBanner, merchantStall, needFree, outputMult } from './events';
export type { EventBanner, EventDef } from './events';
export { aiRequests, auditAi, checkReply, modLabel, plainEffect, starText } from './text';

/** Which module applies each command tag. Exhaustive: a new tag fails typecheck until it is routed. */
const ROUTE: Record<CommandTag, 'week' | 'base' | 'roster' | 'quest' | 'text' | 'contracts'> = {
  open: 'week', back: 'week', endWeek: 'week', continue: 'week',
  build: 'base', buy: 'base', research: 'base', disable: 'base', enable: 'base', toggle: 'base', tick: 'base', assign: 'base', unassign: 'base',
  lesson: 'base', endLesson: 'base', access: 'base', placeRelic: 'base', unplaceRelic: 'base', theme: 'base', makeUntil: 'base',
  levelUp: 'roster', dismiss: 'roster', reveal: 'roster', hire: 'roster', keep: 'roster', pass: 'roster', forgeDraft: 'roster', forge: 'roster', pitLesson: 'roster', enthrall: 'roster',
  selectQuest: 'quest', squad: 'quest', fillSquad: 'quest', confirmPlan: 'quest', skipQuest: 'quest', go: 'quest', goAll: 'quest', retreat: 'quest',
  target: 'quest', targetGood: 'quest', buyWare: 'quest', sell: 'quest',
  aiText: 'text',
  offer: 'contracts', declineOffer: 'contracts', cancelLoan: 'contracts',
};
/** Commands that carry free text or come from the AI: never listed in choices(); their module checks them (v4's rename / aiText). */
const OUTSIDE_CHOICES = new Set<CommandTag>(['aiText', 'theme', 'makeUntil']); // free text; D-0324's make-until target takes any number

/** loop.md "The opening" (D-0298, D-0307, D-0309): the starting base, 3 starters (2 fighters), gold and goods, the first board. */
export function newGame(opts: NewGameOpts): GameState {
  const s: GameState = {
    v: 5, seed: opts.seed, rng: seedRng(opts.seed), week: 1, phase: 'plan', screen: { name: 'board' },
    gold: P.start.gold, stock: { ...P.start.stock }, base: newBase(), roster: newRoster(), quest: newQuestState(), ai: { requests: [] }, events: { active: [], past: [] }, contracts: newContracts(), calendar: { startAt: P.calendar.startAt },
    report: null, history: [], tally: {}, nextId: 1,
  };
  s.roster.mercs = starters(s);
  for (const m of s.roster.mercs) houseUnit(s, m.id, false);
  // D-0427, D-0431: the starting buildings' relic slots ask a Type dealt from s.rng (newBase has no rng; a built one is dealt as it is built)
  for (const b of Object.values(s.base.buildings)) if (!isHousing(b.name)) b.relicAsk = dealAsk(s.rng, 'building');
  for (const m of s.roster.mercs) recruitRequest(s, m, true); // ui-ai.md Open details: starters get the reveal call (their skills fixed)
  recountPrestige(s, []); // D-0292: the starting base's small sources (prestige.md Open details)
  s.quest.board = makeBoard(s);
  return s;
}

/**
 * A loaded save brought up to the rules now (the CLI's and the GUI's load paths). D-0331: a unit saved before weak abilities
 * gets them filled (the engine's pick, generic names) from a local rng seeded by the seed and its id, never s.rng. Returns
 * the save itself when nothing is missing, else a filled copy. D-0410: the old skill name Performance is renamed Artistry throughout.
 * D-0428: `migrateCaptives` gives an old save empty pens and makes a met captive Stranger a captive (migrate.ts). D-0426: a save
 * from before the calendar gets `s.calendar` (its seasons read from its week); its mercs have no hunger count, so the Food leave
 * ladder starts from 0 on the first week played after the load.
 */
export function upgradeSave(input: GameState): GameState {
  // D-0410: a save that still names the skill Performance loads as Artistry (the loaders back the file up first)
  if (needsRename(JSON.stringify(input))) input = renameSkills(input);
  // D-0428: the shipped captive is the thrall (roster.captives, the captive flag, recruit requests, history counts)
  if (needsThrallRename(input)) input = renameThralls(input);
  // D-0428: captives are pen stock: empty pens, a met captive Stranger waiting as a thrall-to-be made a captive, the board's captive count
  if (needsCaptiveMigration(input)) input = migrateCaptives(input);
  // D-0427: Gear removed (kits discarded), old materials made Materials, relic subtypes and relic Unknowns retired
  if (needsForgeMigration(input)) input = migrateForge(input);
  // D-0426 item 4: Materials are rare finds, never a War Room target (an old Material tick, or a relic one made a Material tick above, is cleared)
  if (needsTargetMigration(input)) input = migrateTargets(input);
  // D-0427 (D-0431): relic slots ask a Type again; a placed relic keeps its place (the slot is dealt to take it); every merc gets an equipped slot
  if (needsSlotMigration(input)) { input = migrateSlots(input); syncWorn(input); }
  // D-0390: a bar that banked past one full bar is cut to one (the loaders back the save up and say so first: `migrationNotes`)
  if (xpExcess(input).length) input = clampXp(input);
  const units = (x: GameState) => [...x.roster.mercs, ...x.roster.thralls, ...x.roster.pens, ...x.roster.met];
  const inn = input.base.buildings.Inn;
  const staleSlots = !!inn && (inn.jobs[0]?.slots !== 1 || 'slot0' in inn.nodes || input.base.prestige.entries.some(e => e.building === 'Inn' && e.node?.split('#')[0] === 'slot0'));
  // D-0352: close former free unlocks still unused; preserve buildings and established research branches.
  const freeUnlocks = ['Farm', 'Inn'].filter(name => input.base.research.includes(name)
    && !input.base.buildings[name]
    && !input.base.prestige.entries.some(e => e.kind === 'research' && e.building === name)
    && !input.base.research.some(id => RESEARCH_NODES[id]?.parents.includes(name)));
  // D-0405: a Training Ground saved with the old Trainee Job (two Jobs, a Trainee slot node) becomes trainer slots with student places
  const tg = input.base.buildings['Training Ground'];
  const staleTraining = !Array.isArray(input.base.lessons) || (!!tg && (tg.jobs.length !== 1 || 'slot1' in tg.nodes));
  if (!staleSlots && !freeUnlocks.length && !staleTraining && input.events && input.contracts && input.calendar && units(input).every(m => Array.isArray(m.weak))) return input;
  const s = clone(input);
  s.contracts ??= newContracts(); // D-0405: a save from before the Contracts Office starts with an empty board (the next week's deal fills it)
  s.calendar ??= { startAt: P.calendar.startAt }; // D-0426: a save from before the calendar gets it from its week (no merc carries a hunger count yet, so none leaves before 3 new short weeks)
  s.events ??= { active: [], past: [] }; // D-0406: a save from before the weekly events starts with none (the next week's draw begins them)
  s.base.research = s.base.research.filter(name => !freeUnlocks.includes(name));
  for (const m of units(s)) if (!Array.isArray(m.weak)) m.weak = rollWeak(seedRng(hash(`${s.seed}:${m.id}:weak`)), m);
  // D-0349 supersedes the paid first slot: preserve the building and staffing, release its obsolete Prestige claim.
  if (staleSlots) {
    const b = s.base.buildings.Inn!;
    b.jobs[0]!.slots = 1;
    delete b.nodes.slot0;
    s.base.prestige.entries = s.base.prestige.entries.filter(e => !(e.building === 'Inn' && e.node?.split('#')[0] === 'slot0'));
    applyEff(s);
  }
  if (staleTraining) {
    s.base.lessons ??= [];
    const g = s.base.buildings['Training Ground'];
    if (g) { // the Trainee Job goes (its workers are free); the paid Trainee slot's Prestige claim is released, no refund
      g.jobs = g.jobs.slice(0, 1);
      delete g.nodes.slot1;
      s.base.prestige.entries = s.base.prestige.entries.filter(e => !(e.building === 'Training Ground' && e.node?.split('#')[0] === 'slot1'));
      applyEff(s);
    }
  }
  return s;
}

/** Never mutates its input: clones, applies, returns. An illegal command → an error event and the state unchanged. */
export function step(input: GameState, cmd: Command): StepResult {
  // D-0326: a Retreat's second is a free number on the listed `retreat` choice (its module checks it)
  const key = cmdKey(cmd.t === 'retreat' ? { t: 'retreat' } : cmd);
  if (!OUTSIDE_CHOICES.has(cmd.t) && !choices(input).some(c => c.cmd.t === cmd.t && cmdKey(c.cmd) === key)) {
    return { state: input, events: [{ t: 'error', text: `Illegal command: ${JSON.stringify(cmd)}` }] };
  }
  // history lines are never changed once written, so they are shared, not copied (the save grows by one line a week)
  const s: GameState = { ...clone({ ...input, history: [] }), history: input.history.slice() }, ev: GameEvent[] = [];
  switch (ROUTE[cmd.t]) {
    case 'week': applyWeekCommand(s, cmd as Extract<Command, { t: 'open' | 'back' | 'endWeek' | 'continue' }>, ev); break;
    case 'base': applyBaseCommand(s, cmd as Parameters<typeof applyBaseCommand>[1], ev); break;
    case 'roster': applyRosterCommand(s, cmd as Parameters<typeof applyRosterCommand>[1], ev); break;
    case 'quest': applyQuestCommand(s, cmd as Parameters<typeof applyQuestCommand>[1], ev); break;
    case 'contracts': applyContractsCommand(s, cmd as Parameters<typeof applyContractsCommand>[1], ev); break;
    case 'text': applyAiText(s, cmd as Extract<Command, { t: 'aiText' }>, ev); break;
    default: err(ev, `unrouted command ${cmd.t}`);
  }
  if (ev.some(e => e.t === 'error')) return { state: input, events: ev }; // a module refused: nothing changes
  syncWorn(s); // D-0431: an equipped relic's effect follows Relic.slot (placed, taken out, sold, its merc gone)
  settle(s, ev);
  syncWorn(s);
  pruneAi(s);
  return { state: s, events: ev };
}

/** Every legal command right now: the open screen's system choices first, navigation last. */
export function choices(s: GameState): Choice[] {
  return [...questChoices(s), ...baseChoices(s), ...rosterChoices(s), ...contractsChoices(s), ...weekChoices(s)]; // ids are unique across modules (test/engine.test.ts)
}
