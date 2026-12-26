// Public engine API (ARCHITECTURE.md): newGame, step, choices. Pure: no IO, no Math.random, no Date.
// step routes each command tag to its module (ROUTE); choices gathers every module's choices for the open screen.

import { P } from './params';
import { seedRng } from './rng';
import { SAVE_VERSION, type Choice, type Command, type CommandTag, type GameEvent, type GameState, type NewGameOpts, type StepResult } from './types';
import { clone, cmdKey, err } from './util';
import { applyWeekCommand, settle, weekChoices } from './week';
import { LESSON_BUILDINGS, applyBaseCommand, baseChoices, unitJobChoices, hasEff, houseUnit, isHousing, newBase, recountPrestige, syncWorn } from './base';
import { applyRosterCommand, newRoster, rosterChoices, starters } from './roster';
import { applyQuestCommand, latchSquad, makeBoard, newQuestState, questChoices } from './quest';
import { BROKER, OFFICE, applyContractsCommand, brokerChoices, contractsChoices, dealBoard, dealBroker, newContracts } from './contracts';
import { applyAiText, pruneAi, recruitRequest } from './text';
import { applyInventoryCommand, inventoryChoices, newInventory } from './inventory';
import { FACTIONS, factionsChoices } from './factions';
import { chronicleStep, rememberFounders } from './chronicle';
import { dealFactionPeople } from './names';
import { cleanCompany, companyIdea } from './names/company';
import { newRelations, relationsStep, seedPairs } from './relations';
import { settleBase } from './world/map';

export * from './types';
export { COMPANY_NAME_MAX, cleanCompany, companyIdea, companyName } from './names/company';
export { DIFFICULTIES, difficultyLine, difficultyName, difficultyOf, lowerDifficulties, needsMult } from './difficulty'; // FT-036 (D-1103 point 971)
export { P, levelRow, levelValue, workW } from './params';
export { clone, squadLack, moraleArrow, moraleArrowText, signedTenths, tenths, voiceExamples, type ArrowParts } from './util';
export { MEDICINE_GOODS, RATION_GOOD, rationUnlocked, madeAt, medicineOut, stockSummary, usedAt } from './stock';
export { FOOD_GOODS, calendarView, dateShort, dateText, haltsGood, isHalt, marketMult, nextHalt, seasonAt, seasonKey, seasonLabel, yearOf, yearWeek } from './calendar';
export type { CalendarView } from './calendar';
// read helpers for the UIs (they never compute rules themselves)
export {
  abilityLevel, abilityText, artKey, attrEffects, attrsText, attrTenths, attrFrom10, attrText, attrBonus, rollAttr, effLevel, effLevelText, levelWhy, wornBonus, levelStarCap, maxHp, relicSummary, sellables, skillAttr, skillAttrText, skillLevel, starCap,
  prizeRelic, relicLine, valueText, marketPrice, ticketKinds,
  // D-1179 (roster/relics.ts): the Relic menu's reads
  heldRelicLine, relicFor, relicForLine, relicMenuState, relicPower, relicsFor, worksText,
  // D-1236, D-1237 (roster/relics.ts): the mods (the roll, the effect and its words), the relic's rarity, the Reliquary's Effectiveness, the orbs and the hunt.
  // modFits and modText are the fight's names too: exported here as relicModFits and relicModText
  drawMod, entryTier, hasEntry, modGate, modOpen, modTier, modsLine, relicEffect, relicTier, reliquaryE, rollCount, rollMods, tierWord,
  modFits as relicModFits, modText as relicModText, orbBlock, rerollRelic, exaltRelic, huntPossible, huntHit,
  // D-1096, D-1178 (roster/value.ts, relics.md): the Value star, the price
  outsideValue, thingPrice, valueRow, valueStar,
  hungerStatus, leavingMercs, streakOf,
  findHeadline, findView, rareDrops, rareReveal, rareTicket,
  PIT, PENS, YARD, bestBase, captivePrice, captiveSkillsText, captiveStatus, captivesHeld, findCaptive, freePens, penCap, pensFull, pensLines, pensOpen, pensWaiting, starPrice, trainNeed, trainLeft, fullyTrained, markOf, MARK_WORDS, obedienceText,
  // D-1094, D-1096 (captives.md sections 1, 2): the skill XP table, the level as the top skill, Obedience
  OBEDIENCE, heldXp, lessonWeeksAt, mercWpAt, obedienceOf, organicXp, questWeeks, skillStateOf, skillXpNeed, skillXpTo, syncLevel, teacherSkill, convertSkill, topLevel, levelWords, topSkillOf, type TrainSkill,
  // D-1188, D-1244 (roster/convert.ts): a captive made a thrall or won over into a merc in its own Training Pit lesson; a thrall back to the pens
  CONVERTS, CONVERT_ING, CONVERT_INTO, CONVERT_WORD, captiveConvertHint, captiveConvertNote, convertForecast, convertLesson, convertProgress, convertShort, convertText, convertTrainer, convertTrainers, convertWarning, convertWeeks, convertWeeksLeft, resistance, type ConvertForecast,
  // D-0466, D-0464 (roster/tickets.ts): leans, strengths, the curve and floor, the computed ticket star, words for the chips; the unit star readout
  STRENGTHS, STRENGTH_WORD, curveText, leanChance, leanName, leanResultText, leanResultsText, leanText, leansText, plainTicketValue, starCurve, ticketShown,
  // X2 (E-0127): the icon registry's lean reads (data/icons.ts holds the glyphs), tooltips, the flavor line; the pull result and careful reveal (roster/pull.ts)
  leanChipText, leanGroupLabel, leanIcon, leanLabel, leanShape, leanTip, strengthText, ticketFlavor,
  cardLines, pullCards, pullKindName, pullMetNote, pullOrRevealText, pullOrder, pullRarity, pullSummary, pullText, revealSteps, revealText, summaryLine, ticketNo, ticketStarText, traitsText, unitIcons, whoText,
  unitStar, unitTicketStar, unitWorth,
  // D-0474 (roster/starup.ts): Skill Star-up's rows, cost and words for both UIs
  starUpCost, starUpId, starUpLabel, starUpLines, starUpOpen, starUpRows, starUpTier,
  metLastWeek, metWeeksLeft, // D-0605
  INJURY_STARS, dealtStar, downCostText, downText, injuryCap, injuryFee, injuryLabel, injuryStarText, injuryTenths, worstInjury, // D-1112 (roster/injury.ts)
  INN_SEEK_NODE, KIN_BUILDINGS, KIN_STRENGTHS, captiveMarketOpen, captiveMarketTicket, captiveMarketTickets, ticketIrs, ticketRolls, bestOfOdds, buildingTicketOdds, meanTicketStar, ticketIr, gendersWord, innLookFor, innLooks, innSeek, innSeekOpen, innLeans, kinLeans, kinOf, kinOpen, kinStrength, kinStrengths, kinWords, lookFor, looksLines, seekLeans, seekOf, seekOpen, timesText, // D-0669, D-0690, D-0939: the Inn's notices
  ARCHETYPES, archetypeName, archetypeShown, TEMPERAMENTS, CAPTIVITY_DISPOSITIONS, GAGGED, dispositionOf, artTable, LORE_MAX, BIO_MAX, LOOK_MAX, lookMax, NAME_MAX, ABILITY_NAME_MAX, SHOWN_MAX, SAY_MAX, SAY_LINES, sayLines, bodyTypesFor, // D-1216, D-1103 point 1002: the player's edits (roster/body.ts, roster/archetypes.ts)
  attackOf, attackSkill, bestSkill, improvisedAttack, improvisedClass, improvisedSkill, mainSkill, styleOf, styleText, ticketValue, topSkill, trainedLevel, baseLevel, lessonWeeks, skillCap, skillCapWhy, skillXpToReach, unitSummary, wage, ticketFrom, workingLevel, xpBar, skillBar, xpBoostText, skillXpBoost, skillHeadroom, skillSplit, skillLevelCap, boostAt, supportLevel, supported, moraleNeed,
} from './roster';
export { LESSON_BUILDINGS, TRAINING, trainingResults, activeLessons, canLearnHere, capNote, inLesson, isTrainer, noTeacherWhy, previewOf, replacesText, teachersFor, trainerCandidates, type LessonPreview, learnable, lessonFor, lessonLine, lessonNote, lessonScreen, lessonStatus, lessonsFor, lessonsOf, paceRule, studentsOf, teachable, trainerAt, trainerOutput, trainerPlaces, trainerPlacesLocked, trainersOf, traineeOf, weeksText } from './base';
export { bedWord } from './base'; // D-1103 point 936: the build menu's "Another Dormitory (+4 beds)"
export type { LessonStatus, TrainingResult } from './base';
export type { StarUpRow } from './roster';
export type { RelicFor } from './roster/relics'; // D-1179: the Relic menu's read of a relic on a unit
export type { FindView, PullCard, PullSkill, PullMod, PullTrait, PullSummary, PullBest, RevealStep } from './roster';
// X2: the one icon registry (glyph data; the GUI draws tiles, the CLI prints glyphs beside the words)
export { BUILDING_GLYPH, buildingGlyph, GOOD_GLYPH, NEED_GLYPH, RESOURCE_GLYPH, RUNG_GLYPH, WHO_GLYPH, goodGlyph, needName, BATTLE_ITEM, BATTLE_ITEMS, ELITE_MODS, ELITE_TEXT, type BattleItemDef, type EliteMod } from './data';
export { ATTR_GLYPH, BASE_GLYPH, BATTLE_GLYPH, ELEMENT_GLYPH, GENDER_GLYPH, ICON_SETS, NO_LEANS_GLYPH, RACE_GLYPH, SKILL_GLYPH, STRENGTH_GLYPH, STYLE_GLYPH, TRAIT_GLYPH, TRAIT_KIND_GLYPH, TYPE_GLYPH, VALUE_GLYPH, qualityGlyph, raceLabel, skillGlyph, traitGlyph, traitKindLabel } from './data';
export type { IconShape } from './data';
export { HAZARD_FAMILY, HAZARD_KINDS, HAZARD_WORD, LOCATIONS, LOCATION_TYPES, PRIZE_HOLDS, WEATHER_LABEL, locationOf, type Curio, type HazardKind, type Location, type LocationType, type PrizeHold, type Room, type RoomCover, type RoomHost } from './data';
export { GATE, gatePrestige } from './base'; // D-1103 point 1826: the Gate
export { graceLine, graceShort, graceView } from './base'; // D-1103 point 612: the Prestige grace pool
export { limitAfter, manpowerWords, nextRung, rung, rungAt, rungFor, rungReward, rungManpower, rungsPaid, prestigeTierOf, standingAt, standingOf, tierAt } from './base';
export { DECAY_NODE, warehouseE, decayFactor, decayLevels, decayRate, decayText, goldDecay, goodDecay } from './base'; // D-0790
export { CAPTIVE_MARKET, KIN_NODE, SHARP_NODE, EXACT_NODE, KIN_NODES } from './base'; // D-1068
export { RELIQUARY, canHoldRelic, holderOf, relicChoices, relicHolders, relicMenuOpen, terrorOpen, relicMorale, relicOf, relicsInUse, relicWorks, takeOffPreview, thrallRelicsOpen, worksFrom } from './base'; // D-1179
export { MARKET, STALL_FAMILIES, STALL_BASICS, stallNews, stallUnlock, stallReady, tierOpen, buyGoods, buyTopUp, stallTopUp, topUpGoodsText, type StallTopUp, type TopUpGood, buyWhy, familyGoods, familyOpen, goodFamily, onStall, stallCost, stallFamilies, stallGoods, stallSelling, stallUnit, type StallFamilyView } from './base'; // D-1138
export type { Rung, RungView } from './base';
export { TORTURE, CONTROL_ROOMS, builtControl, controlRoom, controlNow, controlShare, controlView, controlWarning, defianceOf, defianceSum, weekControlShare, joinBlock, limitLines, manpowerFits, manpowerOver, manpowerWarn, overWarning, workBlock, workFits, workingIds, workingManpower, manpowerLimit, manpowerRung, manpowerTake, manpowerUsed, manpowerView, mastersAtWork, mpText, nextManpower, nextManpowerText, type ManpowerNext } from './base'; // D-0813, D-0815, D-0812 point 3
export type { ControlView, ManKind, ManpowerView } from './base';
export type { JobWho, AccessView } from './base';
export { OPEN_SLOT, canOpen, cellKey, demolishWhy, firstSlotFor, floorName, frontier, holdOrder, moveWhy, openPrice, parseCell, placeWhy, slotOf, span, stairClamp, walkSpan, type Cell } from './base'; // D-1200: the hold
export { buildingOutput, healFee, healFeeText, freeCells, freeRooms, housingCap, jobOf, jobOutput, resting, libraryOpen, prestigeFree, prestigeInUse } from './base';
export {
  SHORTAGE_RULE, LIFT_NODE, PORTIONS_NAME, TOGGLE_LIFT, SUPPLIES_NAME, nodeRecipes, recipeText, recipeViews, toggleCap, toggleLevel, toggleNet, toggleShown, toggleText, toggleUnits, toggleWork, goodLevel, levelCap, levelText, accessLock, accessView, goodAccess, hasAccess, isConsumed, needsShort, rationItems, activeNodes, activeSlots, activeTier, placeTier, awayCost, buildCost, dreadStatus, housingFull, buildable, buildGate, buildPrice, buildId, researchId, canWork, jobWho, whoRefused, whoRefusedText, costText, goodValue, moraleOf, needItems, needServing, nextTarget, nodeState, floorSteps, autoKeys, AUTO_WHAT, autoChoices, topUpFor, projectDims,
  researchOpen, servedItems, shortOf, treeOf, unlockedGoods, NEED_OF, AUTO_NODE, BEDS_NODE, PLACE_NODE, hasPlaceNode, isPlaceNode, placeBuyName, placeName, placeShut, workJob, autoNodeCost, autoNodeName, autoNodeReady, autoOn, autoKeyOn, autoLevel, autoFloor, autoPrio,
  boostCost, boostPct, boostMods, boostGoods, boostText, boostTotals, boostView, paybackText, nodeCost,
} from './base';
export type { BoostView, RecipeView } from './base';
// D-0462: the Research outline both UIs draw (read only)
export { RESEARCH_GROUPS, RESEARCH_ORDER, byPayback, foldText, groupLabel, researchOutline, sinkList, sinkPayback, treeView } from './base';
export type { NodeView, OutlineGroup, OutlineRow, SinkSort, TierView } from './base';
export { dropWords, questTier, rewardText } from './quest';
export { checkChance, checkPreview, gateChance, packOf, restClear, shownSquad, goldMult, nextSquadStep, questBudget, questWp, packWp, questGold, questValue, rewardBudget, questDrops, lineGold, checkStakeText, hazardText, hazardOf, placeText, roomName, questLocation, atHome, questDir, HOME_LINE, HOME_BACK, weatherWord, bossShare, nodeWords, squadSize, worldSquad, cardSize, targetingOpen, worldView, hardOpen, nightmareOpen, lockedPlaces, weeksLeft, HARD_NODE, NIGHTMARE_NODE, SUPER_LEAN_NODE, STRONG_LEAN_NODE, DO_NOT_DROP_NODE, doNotDropOpen, leanMult, MEDIUM_NODE, mediumOpen, weeklyDiffs, MIXES, mixOf, topMix, type Mix, boardMix, mixCards, mixOpen, mixText, mixUpgrade, answers, type ItemAnswers, arsenalE, arsenalOpen, canCarry, canPack, carryClass, packText, eliteLine, itemCost, itemMoment, itemOptions, itemSlots, itemTag, packCost, packLines, planUpkeep, unlockedItems, type ItemOption, type LockedPlace, type SquadStep } from './quest';
export { abilityLine, abilityView, type AbilityView, type ModView } from './fight';
export { answersWeird, weirdMerc, attackType, estimateFight, estimateQuest, fightLine, healShare, questMaxHp, softens, fightMerc, fighterView, improvisedText, makeFoes, matchups, nextFight, oddsText, placeBonus, placeRule, power, squadPower, targetPower, quickQuest, restOfRun, ruleOf, partsOf, abilityCd, modFits, traitWants, answerOf, fightInput, modChips, modShort, modText, foeText, balancedMerc, effectiveness } from './fight';
export type { FighterView, Matchup, ModChip } from './fight';
export { goodsView, hungerPreview, idleUnits, mainScreen, mercRing, noQuestThisWeek, needNotes, prepPending, prestigeBreakdown, reportPending, revealPending, prestigeFormula, previewWeek, weekNeed, stockUpOrder, rationView, shortAfterWork, stockView, topBar, weekPlan } from './week';
export type { GoodLine, GoodsGroupView, HungerLine, RationView, StockGroupView, PlanFix, PlanKind, PlanRow, PlanWarnKind, PlanWarning, WeekPlan, WeekPreview } from './week';
// ui-language.md sections 5, 6 and 9 (week/views.ts): the gauges' and costs' reads (the projection with Morale, the level gate, a building's key number, the Prestige track, a cost's chips, the Pit's XP)
export { buildingWp, weekTiles, figText, raisesOf, raisesText, autoPaint, keysCheapFirst, lastGood, planTiles, recipeCost, recipesAt, tileGood, tileKey, tileKeys, tileLabel, tilePrice, tileRecipe, tileTotals, tileYield } from './base';
export { controlAhead, controlLine, type ControlAhead } from './week/views'; // D-1103 point 1529
export { XP_WHY, QUEST_XP_RULE, skillXpGroups, skillXpText, skillXpView, xpPct } from './week/views';
export type { SkillXpGroup, SkillXpView } from './week/views';
export { homecoming, homeCardText, recapText, type HomeBadge, type HomeBadgeKind, type HomeCard } from './week/homecoming'; // D-1117
export { assignAdd, assignEffect, buildingKey, tileView, tileWaste, tileWastes, missingTiles, type MissingTiles, type TileWaste, workNote, workText, costView, levelGate, levelNote, levelGain, levelSummary, moraleBreakdown, moraleParts, needToggles, type NeedToggleRow, futureNeedItems, type FutureNeedRow, goodInfo, goodInfoText, type GoodInfo, moraleSources, needScore, pitXp, prestigeBar, ladderView, LADDER_AHEAD, MANPOWER_AHEAD, previewMorale, unmetMercs, workDoes, specialBonus, goodsBreakdown, buildingFlows, buildingFlowsText, type BuildingFlow, goodsCardText, flowFig, quartersPicks, quartersText } from './week/views';
export type { AssignEffect, TileCell, TileGood, TilePick, TileView, BuildingKey, BuildingKind, CostItem, LevelGate, LevelSummary, LevelUpPreview, MoraleBreakdown, MoraleBreakdownRow, MoraleParts, MoraleRow, MoraleSources, NeedScore, PrestigeBar, PrestigeRung, LadderRow, LadderView, GoodsBreakdown, GoodsCard } from './week/views';
// research-screen.md (week/research.ts): the build menu's and each building's upgrade screen's view models (D-1192: trees, the build menu, buy previews, upkeep)
export {
  LANES, LANE_BUILDINGS, SECTORS, sectorOf, buildingTree, buildBuy, roomBuy, buildMenu, cardLine, jobLine, treeJob, everyNode, gaugeScale, goalsOf, keyInfo, keyValue, laneOf, namesOf, previewBuy, buyPreviewText, workChange,
  autoNode, sourceOf, stepName, treeNodes, upkeep, upkeepState, placeBuys,
} from './week/research';
export type { Branch, BuildCard, BuildSector, BuyPreview, Goal, KeyInfo, KeyKind, Lane, NodeTopUp, REffect, RNode, RRow, RState, RTree, UpkeepRow } from './week/research';
// D-0968, D-0970 to D-0976 (engine/inventory): the consumables, the Inventory's rows and targets, the Warehouse's combinator
export { COMBINE_NODE, RARITY, RARITY_COLOR, combineCost, combineView, combinatorOpen, drawItem, giftItem, inventoryLine, inventoryOpen, inventoryView, itemKey, itemLabel, itemName, itemTargets, itemText, huntOrbs, isOrb, itemTier, itemGold, itemSellGold, rarityColor, rarityWord,  stackOf, starColor, starRarity, starTier, unitOf, xpOf, withSkill } from './inventory';
export { RARITY as LOOT_RARITY, boxIr, boxText, difficultyOdds, drawTier, dropLabel, easyReward, itemLevel, itemValue, lootTable, revealStars, tierOdds, unitTicketValue, wordOdds, type LootOption, type LootRow, type LootPull } from './loot';
export type { CombineView, InvRow, UseTarget } from './inventory';
export { OFFICE, awayIds, boardSize, closedReason, goldValue, isLoaned, loanCandidates, loanCost, loanedOut, loansOf, officeLines, officeText, officeTier, officePay, effTarget, payRule, supplyUnit, saleMatches, relicOfferMatches, salePay, saleAskText, eventKinds, sideShown } from './contracts';
// FT-109: the Broker's Hall (engine/contracts/broker): the Obedience queue and the side quests
export { BROKER, BROKER_SECOND, askCap, brokerBonus, brokerLines, brokerOpen, brokerPlaces, brokerTier, captiveWants, fitsAsk, hallWork, notTraining, openRequests, queueLines, queueThisWeek, queueWeeks, requestAskText, requestMatches, requestMult, requestNear, requestPay, requestPayWords, requestShort, requestWeeksLeft, trainQueue, firstWords, weeksFirst, weeksWords } from './contracts';
export { EVENTS, KEY_EVENTS, aheadLine, aheadView, bannerLines, calendarLines, conditionLines, conditions, drainMult, effectText, eventBanner, marketClosed, marketClosing, winterShut, winterStall, momentChange, needFree, nextThreat, outputMult, outputWhy, paperLines, paperView, yearView } from './events';
export type { AheadCell, CalendarCell, ComingKind, ConditionView, EventBanner, EventChip, EventDef, MomentChange, PaperView } from './events';
export { aiRequests, auditAi, checkReply, modLabel, starText } from './text';
export { mercCardLine, greetingOf, rewardComment, sendOffLine, reportComment, reportTalk, type ReportTalk } from './quest/dialogue';
export { weekNotes, TOPIC_OF } from './week/notes';
export { TOPICS, reportSections, sectionLines, weekTopics, type ReportSection } from './week/topics'; // D-1180
// D-1122 (engine/factions): factions, part 1: the roster, favour, the ladder, the lanes, each faction's loot table, a unit's origin
export {
  EMBASSY, FACTION, FACTIONS, FACTION_OF_RACE, FAVOUR_KEYS, NO_FACTION, T5_NODE, addFavour, decayAt, deliverReward, factionLines, factionLoot, factionLootRows, factionGoldChance,
  blueprintNews, factionView, factionWeek, factionsOpen, favour, favourKey, favourWp, freeLaneRow, hasBlueprint, isFavourKey, nextStep, originOf, originText, questsOpen, raceBlueprint, raceSearched,
  stepAt, t5Blueprint, valueLaneRow, type FactionDef, type FactionView, type LaneView,
  stepDecayText, stepGiftText, giftRate, giftsAhead, type GiftAhead, embassyLines, embassyView, favourShown, type EmbassyGive, type EmbassyLane, type EmbassyRow, type EmbassyStep, type EmbassyView, // the Embassy page (Mock C)
  // D-1124: factions, part 2: faction quests and requests, weird mods, relation events
  broughtBy, dealFactionName, dealLine, dealOdds, dealWeight, dealingFactions, factionOf, factionPeopleLine, factionsInDebt, favourPoints, favourStamp, favourWords, forecastRelations, relationLines, relationOf,
  relationText, relationsOf, rollDeal, rollWeird, runningRelations, shapeName, weirdNeeds, weirdText, WEIRD_ANSWERS,
  questWar, // D-1103 point 1339: a conflict quest's two sides and the relation's name, for both UIs' mark
} from './factions';
// D-1125 (engine/world): the world map: the base's biome and its effect, each quest's place (biome, region), the pins, the homes, both UIs' views
export { BIOMES, FACTION_HOMES, GATHERERS, MAP_BIO, MAP_H, MAP_OWNER, MAP_SUBDIVISION, MAP_W, PAINT_H, PAINT_W, REGIONS, FACTION_LAND, baseBiome, baseBiomeLine, baseCell, biomeEffectText, biomeMult, biomeWhy, cellX, cellY, homeAt, homeOf, isWater, mapLines, mapView, middleCell, ownerAt, placeCell, placeOf, questBiome, questPlace, questRegion, questRoute, regionOf, LEAGUES, settleBase, territoryCells, wonPlaces, type Biome, type BiomeDef, type FactionHome, type MapPin, type MapPlace, type MapView, type QuestRoute, type Region } from './world';
// D-1121 (engine/chronicle): memories and the chronicle: the kinds table, remember() (other systems' writer), the reads both UIs show
export { MEMORY_KINDS, chronicleView, memoriesOf, memoryRarity, memoryRows, memoryText, namesText, personName, remember, sharedMemories, type ChronicleView, type MemorialCard, type MemoryInput, type MemoryKind, type MemoryRow } from './chronicle';
// D-1123 (engine/relations): relationships and the Morale moodlets: the reads both UIs show (the card's Relations, the blurb, the moodlet rows)
export { blurb, chemistry, chemParts, chemWhy, goodChance, kinTie, kinWord, moodletRows, nextStatus, opinion, orientationOf, pairOf, partnerOf, pointsMorale, postRelationshipNotice, relationsView, statusWord, tiesAmong, tiesOf, whereText, type MoodletRow, type RelationRow, type RelationsView } from './relations';
// D-0628 (week/summary.ts): the End week confirmation's content, both UIs
export { PLAN_LANES, endWeekSummary } from './week/summary';
export type { EndWeekGood, EndWeekLane, EndWeekSummary } from './week/summary';

/** Which module applies each command tag. Exhaustive: a new tag fails typecheck until it is routed. */
const ROUTE: Record<CommandTag, 'week' | 'base' | 'roster' | 'quest' | 'text' | 'contracts' | 'inventory' | 'factions'> = {
  open: 'week', back: 'week', endWeek: 'week', continue: 'week', difficulty: 'week', nameCompany: 'week',
  build: 'base', buy: 'base', buyAndUpgrade: 'base', boost: 'base', goldLevel: 'base', research: 'base', disable: 'base', enable: 'base', toggle: 'base', toggleLevel: 'base', level: 'base', innSeek: 'base', kinTick: 'base', kinScope: 'base', kinStrength: 'base', paint: 'base', buyTile: 'base', buyTiles: 'base', tileMode: 'base', autoTiles: 'base', autoKey: 'base', autoFloor: 'base', autoPrio: 'base', assign: 'base', unassign: 'base',
  lesson: 'base', endLesson: 'base', access: 'base', accessMode: 'base', accessRecruits: 'base', giveRelic: 'base', takeRelic: 'base', bestFit: 'base', theme: 'base', makeUntil: 'base', openSlot: 'base', move: 'base', demolish: 'base', stair: 'base', decor: 'base',
  dismiss: 'roster', letGo: 'roster', reveal: 'roster', hire: 'roster', keep: 'roster', pass: 'roster', toPens: 'roster', starUp: 'roster', edit: 'roster', epithet: 'roster', artDrawn: 'roster', artKeep: 'roster', lookWritten: 'roster', chat: 'roster', chatSet: 'roster', chatClear: 'roster', chatEdit: 'roster', chatDelete: 'roster',
  selectQuest: 'quest', squad: 'quest', packItem: 'quest', fillSquad: 'quest', clearSquad: 'quest', confirmPlan: 'quest', skipQuest: 'quest', go: 'quest', goAll: 'quest',
  target: 'quest', boardMix: 'quest', targetOff: 'quest', buyGoods: 'quest', buyGoodsMany: 'quest', sell: 'quest',
  aiText: 'text',
  offer: 'contracts', declineOffer: 'contracts', cancelLoan: 'contracts', brokerFill: 'contracts', brokerReroll: 'contracts', brokerAim: 'contracts', brokerMark: 'contracts', brokerFirst: 'contracts',
  useItem: 'inventory', combine: 'inventory', sellItem: 'inventory', hunt: 'inventory',
};
/** Commands that carry free text or come from the AI: never listed in choices(); their module checks them (v4's rename / aiText). */
const OUTSIDE_CHOICES = new Set<CommandTag>(['nameCompany', 'aiText', 'theme', 'chat', 'chatSet', 'chatClear', 'chatEdit', 'chatDelete', 'makeUntil', 'autoFloor', 'move', 'demolish', 'stair', 'decor', 'paint', 'buyGoods', 'buyTiles', 'edit', 'epithet', 'artDrawn', 'lookWritten', 'hunt', 'giveRelic', 'bestFit', 'lesson', 'endLesson']); // lesson, endLesson: D-1103 point 1472, any lesson the rules allow (base/training's handler checks it; the screens list the best); hunt: D-1237, any skill mod at any star (the handler checks it; the Relic menu lists the relic's own star) // free text (D-1216's edits); the regenerate's art (D-1215); D-0324's make-until target, D-1200's room move, stair slide and decoration spot and D-0549's tile paint take any number (any slot, any spot, any tile, any good)

/** loop.md "The opening" (D-0298, D-0307, D-0309): the starting base, 3 starters (2 fighters), gold and goods, the first board. */
export function newGame(opts: NewGameOpts): GameState {
  const s: GameState = {
    v: SAVE_VERSION, seed: opts.seed, rng: seedRng(opts.seed), week: 1, phase: 'plan', screen: { name: 'base' }, // D-1199: the hold is the main screen; the quest board is one door away
    gold: P.start.gold, stock: { ...P.start.stock }, base: newBase(), roster: newRoster(), quest: newQuestState(), ai: { requests: [] }, events: { active: [], past: [], keysDone: [], queue: [], tiersDone: 1 }, contracts: newContracts(), calendar: { startAt: P.calendar.startAt }, inv: newInventory(),
    report: null, history: [], tally: {}, nextId: 1,
    ...(opts.difficulty && opts.difficulty !== 'hard' ? { difficulty: opts.difficulty } : {}), // FT-036 (D-1103 point 971)
    companyName: cleanCompany(opts.company ?? '') || companyIdea(opts.seed), // before the starters: their calls are made below
    map: settleBase(opts.seed), // D-1125: the base's random spot on the world map (hashed from the seed, no s.rng draw)
  };
  s.roster.mercs = starters(s);
  dealFactionPeople(s, FACTIONS); // D-1186: each faction's one leader and one envoy for the game (engine-named, no s.rng draw)
  for (const m of s.roster.mercs) houseUnit(s, m.id, false);
  for (const m of s.roster.mercs) recruitRequest(s, m); // ui-ai.md Open details: starters get the reveal call
  recountPrestige(s, []); // D-0292: the starting base's small sources (prestige.md Open details)
  s.quest.board = makeBoard(s);
  rememberFounders(s); // D-1121: the chronicle opens with the founders joining
  s.relations = newRelations(); // D-1123: the founders' first standings (silent: a first impression is not news)
  for (const m of s.roster.mercs) seedPairs(s, m.id);
  return s;
}

/** D-1103 point 1080 (the designer: "when a captive is doing escape attempt they should not be sellable or otherwise interactable"): the
 *  captives and thralls whose escape card is on the board. */
export const escapingIds = (s: GameState): Set<string> =>
  new Set(s.quest.board.flatMap(q => (q.threat?.kind === 'escape' && q.threat.unit ? [q.threat.unit] : [])));
/** Does a command name one of `ids` (any of its string values, or a string in an array value)? */
const namesAny = (cmd: Command, ids: Set<string>): boolean =>
  ids.size > 0 && Object.values(cmd as Record<string, unknown>).some(v => (typeof v === 'string' && ids.has(v)) || (Array.isArray(v) && v.some(x => typeof x === 'string' && ids.has(x))));

/** Never mutates its input: clones, applies, returns. An illegal command → an error event and the state unchanged.
 *  `listed`: choices(input), when the caller has just listed them (the bench), so the check does not list them a second time. */
export function step(input: GameState, cmd: Command, listed?: Choice[]): StepResult {
  const key = cmdKey(cmd), away = escapingIds(input);
  if (namesAny(cmd, away)) return { state: input, events: [{ t: 'error', text: 'That unit has broken out: catch it first (the escape card on the board).' }] }; // point 1080
  if (!OUTSIDE_CHOICES.has(cmd.t) && !(listed ?? choices(input)).some(c => c.cmd.t === cmd.t && cmdKey(c.cmd) === key)) {
    return { state: input, events: [{ t: 'error', text: `Illegal command: ${JSON.stringify(cmd)}` }] };
  }
  // history lines are never changed once written, so they are shared, not copied (the save grows by one line a week)
  // D-1121: the chronicle's entries likewise (written once, never changed)
  const s: GameState = { ...clone({ ...input, history: [], chronicle: [] }), history: input.history.slice(), chronicle: (input.chronicle ?? []).slice() }, ev: GameEvent[] = [];
  switch (ROUTE[cmd.t]) {
    case 'week': applyWeekCommand(s, cmd as Extract<Command, { t: 'open' | 'back' | 'endWeek' | 'continue' }>, ev); break;
    case 'base':
      applyBaseCommand(s, cmd as Parameters<typeof applyBaseCommand>[1], ev);
      if (cmd.t === 'build' && cmd.building === OFFICE && !ev.some(e => e.t === 'error')) dealBoard(s, ev); // D-0508: the board is there the moment the office stands
      if (cmd.t === 'build' && cmd.building === BROKER && !ev.some(e => e.t === 'error')) dealBroker(s, ev); // the same for the Broker's Hall
      break;
    case 'roster': applyRosterCommand(s, cmd as Parameters<typeof applyRosterCommand>[1], ev); break;
    case 'quest': applyQuestCommand(s, cmd as Parameters<typeof applyQuestCommand>[1], ev); break;
    case 'contracts': applyContractsCommand(s, cmd as Parameters<typeof applyContractsCommand>[1], ev); break;
    case 'text': applyAiText(s, cmd as Extract<Command, { t: 'aiText' }>, ev); break;
    case 'inventory': applyInventoryCommand(s, cmd as Parameters<typeof applyInventoryCommand>[1], ev); break;
    default: err(ev, `unrouted command ${cmd.t}`);
  }
  if (ev.some(e => e.t === 'error')) return { state: input, events: ev }; // a module refused: nothing changes
  syncWorn(s); // D-1022, D-1179: a held relic's effect on its unit follows Relic.holder and the week (given, taken off, sold, its unit gone)
  settle(s, ev); // D-1103 point 1121: no unseating after a step: End week waits while over the limit instead
  syncWorn(s);
  latchSquad(s); // D-1103 point 925: the easy squad's switch to 2 stays on once the manpower in use has reached its line
  relationsStep(input, s, ev); // D-1123: newcomers roll kin and take their first standings; a unit gone gives its leaving moodlets
  chronicleStep(input, s, ev); // D-1121: the step's memories, from its events and what changed on the units
  pruneAi(s);
  return { state: s, events: ev };
}

/** Every legal command right now: the open screen's system choices first, navigation last. */
/** D-1103 point 1526: the listed Job board choice for this `assign` or `unassign` (as choices(s) lists it), or undefined: worked out for
 *  its unit alone (base unitJobChoices), so the drag plans a slot without listing the whole game. */
export function jobChoiceFor(s: GameState, cmd: Command): Choice | undefined {
  if ((cmd.t !== 'assign' && cmd.t !== 'unassign') || namesAny(cmd, escapingIds(s))) return undefined;
  const key = cmdKey(cmd);
  return unitJobChoices(s, cmd.unit, cmd.t === 'assign' ? cmd.building : undefined).find(c => c.cmd.t === cmd.t && cmdKey(c.cmd) === key);
}

export function choices(s: GameState): Choice[] {
  const away = escapingIds(s); // point 1080: nothing touches a unit on the run
  return [...questChoices(s), ...baseChoices(s), ...rosterChoices(s), ...contractsChoices(s), ...brokerChoices(s), ...inventoryChoices(s), ...factionsChoices(s), ...weekChoices(s)].filter(c => !namesAny(c.cmd, away)); // ids are unique across modules (test/engine.test.ts)
}
