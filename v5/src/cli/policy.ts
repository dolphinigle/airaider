// The auto-player (ARCHITECTURE.md "Text UI"; D-0321 principle 9: a sensible, simple player who chooses). It reads only
// choices() and what the screens show (state and the engine's read helpers), and returns one listed choice. Pure: the same
// state gives the same pick, so the tests, `auto` and the bench share it.
//
// How it plays a week:
//   board   the quest it can likely win that pays best (estimateQuest), with its strongest fit squad;
//           else no quest.
//   base    one task at a time, each found by peeking at a screen's choices (choices() with that screen open) and then
//           walking there (level-ups are automatic at End week, D-0544): the rations at the Market (D-0449 to D-0452: a ration good short of its draw; Hygiene and Clothing once their building stands) ·
//           Unknowns (reveal, hire, keep, replace junk, buy a room) · Jobs (a priority list of
//           slots, best skill first) · the Contracts Office board · the pens (D-0428: sell weak captives, upgrade one to a
//           thrall, Pit lessons) · relics · forging · selling surplus · the goal list (research, build, upgrades) ·
//           the Market · War Room targeting · End week.
//   HABITS.ignoreOptional (BT-011, D-0428 item 9): a player who ignores the semi-optional content: never researches or builds the
//           pens (the Captives group, the Training Pit, a building only thralls work) and never forges; Materials sell.
//   run     node by node, to the end (D-0730: no Retreat).
//   reward / report: reveals, then on.

import type { Choice, Command, Difficulty, GameState, Merc, PrestigeEntry, Relic, ScreenName, WardOrder } from '../engine/types';
import type { NodeDef } from '../engine/base/tree';
import { COMBINE_NODE, combinatorOpen, combineCost, inventoryOpen, itemKey, itemTargets, unitOf, type UseTarget } from '../engine/index';
import { MEDIUM_NODE, SUPER_LEAN_NODE, answers, questDrops, hardOpen, arsenalOpen, canCarry, canPack, itemCost, itemSlots, mediumOpen, nightmareOpen, unlockedItems } from '../engine/index';
import { BATTLE_ITEMS, type BattleItemDef } from '../engine/data';
import type { Stack } from '../engine/types';
import { MARKET, goodFamily, isDread, stallGold } from '../engine/base/tree';
import { buyWhy, familyOpen, onStall, stallCost, stallFamilies, stallGoods, stallUnit } from '../engine/base/stall';
import { coveredWp, materialUnits } from '../engine/base/rules';
import {
  P, CAPTIVE_MARKET, DECAY_NODE, sellables, activeNodes, activeSlots, activeTier, awayCost, buildCost, buildable, canWork, checkChance, checkPreview, choices, estimateQuest, placeBonus, quickQuest, freeCells, freePens, freeRooms, jobOf, libraryOpen, nodeState,
  power, prestigeFree, relicIn, researchOpen, effLevel, slotScore, slotWants, worldSquad, treeOf, wage, NEED_OF, RELIC_NODE, BEDS_NODE, HARD_NODE, NIGHTMARE_NODE, FORGE, forgeSkill, forgerOf,
  baseLevel, lessonFor, lessonStatus, lessonsOf, skillCap, starCap, studentsOf, teachable, trainersOf, traineeOf, teacherSkill, awayIds, OBEDIENCE,
  BROKER, askedLevel, openRequests, requestMatches, requestNear, requestPay, sliderTop, captivePrice,
  relicDiffs, relicMatches, relicMenuOf, relicNear, relicPay, reforgeDraft, valueStar, forgedValue, thingPrice,
  rungsPaid, bestForger, firstDraft, firstType, typeLeans, typePicks, unitStar, unitWorth, forgeOpen, forgePreview, normDraft, roomEffect, slotUnit, fitsSlot, slotAsk, slotFits,
  PIT, bestBase, pensOpen,
  FOOD_GOODS, isHalt, marketMult, nextHalt, loanedOut, hasAccess, isConsumed, maxHp, MEDICINE_GOODS, RATION_GOOD, goodValue,
  shortOf, starUpOpen, starUpRows, type StarUpRow, previewWeek, autoPaint, lastGood, tilePrice, weekTiles, AUTO_NODE, autoNodeCost, autoNodeReady,
  healFee, dealtStar, injuryFee, itemGold, innSeekOpen, INN_SEEK_NODE, PLACE_NODE, placeShut, manpowerLimit, manpowerTake, manpowerUsed, TORTURE,
  supported, xpBar, YARD, ORDER_SKILL, defianceOf, defianceSum, mastersAtWork, WARD_NODE, isLocked, wardForecast, wardOf, wardOpen, wardenBusy, wardenOf, manpowerOver,
} from '../engine/index';
import { BASIC_NEEDS, BUILDINGS, DREADS, GOODS, JOBS, LEAVE_NEEDS, LEDGER, NEED_BUILDING, NEEDS, isBattleSkill, tierMaterials, type RelicType, type SkillName } from '../engine/data';
import { sameCmd } from '../engine/util';
import { raidTake, rumoured } from '../engine/events';
import { levelTier } from '../engine/loot/table';
import { EMBASSY, decayAt, favourKey } from '../engine/factions';
import { TOGGLE_LIFT, baseSlots, goodLevel, levelCap, hasWorkerJob, workerW, workerWp, itemDrawShare, rationDraw, needItems, needServing, openSlots, seedShort, servedItems, toggleCap, toggleLevel, toggleUnits, unlockedGoods } from '../engine/base';

// ------------------------------------------------------------ the policy's own knobs (a player's habits, not game rules)

/** The auto-player's habits. Not game tunables (those live in engine/params.ts): this is how one sensible player chooses. */
export const HABITS = {
  // E-0356 (D-0840): the auto-player's own manpower line is the limit + this. 0: it treats the limit as full and never goes over by
  // choice. The "always over" comparison sets 1 (hires and upgrades up to one point over, all game) and compares the golden seeds
  // against 0: `npm run -s cli -- bench --seeds 6 --weeks 60 --set HABITS.overManpower=1`, or the experiment's compare.ts.
  overManpower: 0,
  minWin: 0.6,            // takes a quest only if the estimate clears it at least this often
  // D-1112: a down costs its treatment fee (the quest's dealt star's injuryFee) in the quest's value; no death (deathCost gone)
  maxInjuriesToGo: 1,     // a merc with more injuries than this stays home
  potionUse: 0.5,         // D-1112: a healing potion is used on the worst injury it heals once that injury's fee is at least this share of the potion's value
  riskyWin: 0.9,          // ... with a badly hurt merc in the squad, only this sure and with nobody expected down
  wageReserveWeeks: 1,    // keeps this many weeks of wages in gold after a gold purchase
  pileWeeks: 15,          // gold above this many weeks of wages is spare (the Market, forging)
  // D-1122 (the Embassy, D-1103 points 351, 356): a sensible simple habit, no balancing: research it once the Market stands at tier 2 or
  // more (embassyWant), staff one Envoy (embassySlot, just above a production building's plain first hand (35) and below every short good's maker), and lobby the one faction
  // whose lean it likes, the Gold lean, up to its value step and its week's decay (so the value lane pays); D-1122 removed the Trader's habits
  embassyWant: 60,
  embassySlot: 36,
  embassyFaction: 'kingdom',
  embassyHold: 40,
  premiumWeeks: 4,        // B2 (E-0110): a premium ticket is bought from gold past the goal's own and this many weeks of wages (it was pileWeeks: the Trader almost never worked)
  levelWeeks: 6,           // D-0931 (E-0368): a good's spending level goes up a step while Morale walls a unit and the stock holds this many weeks of the raised draw; down when under levelLow weeks
  levelLow: 2,
  liftWant: 70,            // D-0929: a portions node while a unit is Morale-walled (else 25)
  urgentWeeks: 2,         // a maker of the goal's goods keeps making a used good only while it has under this many weeks of use
  prestigeMargin: 0.03,   // keeps this share of Prestige held free (goers take no Prestige Job, so dips are small)
  minScore: 20,           // a purchase scored below this is never wanted
  replaceMargin: 2,       // a recruit replaces the weakest merc when it scores this much higher
  onlyWorkerBonus: 8,     // keep score added for each built building's Job only this merc can take
  seekFighterSpare: 3,    // E-0368: ... and only with this many fit fighters past the squad
  seekStar: 3,            // E-0368 (D-0937, D-0951): the Wanted notice names a Job skill whose best holder is under this star
  jobStarBonus: 2,        // E-0368 (D-0937: "midgame/late you need to find better workers"): a recruit's value adds this a star it brings above the best holder of a built building's Job skill
  keepRelics: 2,          // unplaced relics kept for later slots; the rest sell
  warehouseWant: 60,      // D-0976: the Warehouse's research while consumables wait in the Inventory (else warehouseIdle): it opens them
  warehouseIdle: 25,
  warehouseStep: 45,      // D-0968: the Warehouse's tier-2 step (◆3 and 150 gold) brings the plain decay rates back from x1.15: a sensible early buy
  combineWant: 50,        // D-0968: the Warehouse's steps to the Combinator and the Combinator itself while two loose relics fit no open slot
  attrSpread: 40,         // D-0966: the attribute trade on a unit whose highest and lowest rolled attributes stand this far apart (tenths)
  keepMaterials: 2,       // unforged materials kept; the rest sell
  swapGain: 1,             // D-0426 item 5: a loose relic swaps a placed one out when it raises that slot's score this much
  forgeWant: 30,          // D-0427, D-0802: the forge (Materials drop only once it is open): the Forge's research and build score this much more
  forgeSlot: 92,          // D-0802: the Forger's place while a Material with an order waits on the Forge (none otherwise); E-0355: 72 -> 92, above the need servers (89): at 72 the leftover hand took it and the Forge worked at the skill-1 floor (work 1.0 against a median need of 2.2, met 0-3% of forges), for one week a Material
  forgeUpgrade: 60,       // D-0802 item 9: a Forge tier step or named upgrade while a held Material needs more work than the Forge puts out
  bedsWant: 85,           // D-0799: the Infirmary's Patient beds upgrade, an early buy (the beds heal injuries)
  hardWant: 88,           // D-0804: the War Room's Hard quests upgrade, an early buy (the hard quest is won about 93% and pays the most a week)
  mediumWant: 90,         // D-0991: the War Room's Medium quests upgrade, the board's first step past three easy cards
  arsenalWant: 70,        // D-0978: the Arsenal's research once the board holds a medium quest (its items are what medium and harder quests ask)
  itemUnlockWant: 72,     // D-0978: an Arsenal upgrade whose item a fighter on the roster can carry (a T4 softener only once the nightmare is open)
  itemYieldWant: 62,      // D-0993: a yield (or recipe) of a battle item's good
  itemMinGain: 0.03,      // D-0993: an item is packed when it raises the quest's odds this much ...
  itemCostShare: 0.5,     // ... and the odds it adds, times the pay, cover this share of the goods' value it takes (goods often sit idle)
  itemPacks: 2,           // E-0371: the packs' worth of each carried item's goods kept in stock, bought at the Market when short
  nightmareWant: 80,      // D-0804: the War Room's Nightmare quests upgrade, bought once it is affordable (the richest card, and a second hard)
  nightmareLastWin: 0.4,  // E-0355 (D-0828: one try): in the nightmare's last week on the board the squad goes at these odds (it is lost unsent anyway); before it, at minWin like any card
  // E-0355 (D-0810, D-0812: both playstyles must work): 'some' plays as before; 'none' never builds the Prison (no pens, no
  // thralls); 'many' is a thrall company: the Quarters, the pens and the Torture Chamber early, cells before rooms, mercs held at manyMercs
  thralls: 'some' as 'some' | 'none' | 'many',
  manyMercs: 8,           // ... a thrall company's mercs: a squad of three, the Thrall masters and a few hands (a fighter short of the squad still joins)
  tortureWant: 80,        // E-0355: the Torture Chamber's research once a thrall stands (was 45 at two thralls and cut 40 with no spare hand: built about week 80, masters 0 for 8-10 thralls)
  enableScore: 66,        // re-enabling a disabled entry ranks with a new need research
  noHandsCut: 40,         // a building with a Job scores this much less while no hand is spare to work it
  wallPush: 45,           // score added to buys that make the goods the top goal lacks
  // E-0376 round 5 (D-1053): a merc whose XP bar is full and held by Morale makes the next merc need building (its research and build,
  // the Market aside) and a need item a top buy that the gold is saved for: seed 3's two gloomy starters (Diligent, Depressive) sat at Lv 1
  // for 12 weeks while the gold went to a Laborer slot, the Market and a water yield, the Tavern researched and never built
  moraleWallPush: 45,
  officeBuildPush: 100,   // E-0376 round 5: the researched Contracts Office's build, above the Morale wall (137) and the winter pinch
  stockWeeks: 8,          // a good with this many weeks of use in stock needs no more workers
  saveWeeks: 6,           // saves for the top goal (skips cheaper buys of the currency it lacks) if it is this close
  squadPool: 6,           // the squad is the best combination of this many top fighters (by Power) for the quest
  squadFinalists: 2,      // ... the analytic estimate's best few, judged on the shown odds (E-0043 r8a)
  finalistRuns: 24,       // ... played out this many times each (the shown odds play P.fight.oddsRuns; a pick needs less)
  counterWantBonus: 14,   // E-0372 (D-1005): with Hard quests open, the Arsenal's T3 groups (the counters) and their tier step are wanted this much more (the bench: the Arsenal sat at tier 2 to week 96)
  easyPackBelow: 0.85,    // D-1001: an easy quest gets a pack only when the squad sent empty reads under this (they are easy: a player rarely bothers)
  soleJobCost: 0.03,      // win chance it gives up to keep home a unit that alone can work a Job
  awayNeedCost: 0.12,     // win chance it gives up for each need the squad leaves unserved (awayCost: the Mess Hall's only hand on a quest costs everyone 2 Morale and a level, BT-002, E-0068)
  awayFoodCost: 0.5,      // ... and this much for a squad that takes every hand who could serve Food once it counts (D-0426: every merc has a short week)
  prestigeJobCost: 0.25,  // ... win chance it gives up for each Prestige building's Job whose every possible worker is on the squad, while Prestige held is the wall (idlePrestigeJobs)
  prestigeWallFree: 0.05, // ... Prestige is the wall when the free part of held is under this share of it (plus 5)
  awayPrestigeCost: 0.1,  // ... and, scaled by the share of Prestige held that the squad's absence drops, for the Prestige the leaving costs (the ladder's goal)
  awayDimCost: 0.5,       // B5 loop 2 (E-0156): ... and this much, scaled by the share of Prestige in use the absence leaves unheld, for a squad whose absence drops held under in use (the board's "Prestige held −N next week": every upkeep item dims, newest first; held-out seeds 101 and 105 sent the only Scribe in week 3, 29 to 3)
  dimLine: 0.5,           // ... counted only when the absence darkens at least this share of what is in use (most of the base): a partial dim for a week is the price of the best squad (counting every dim cost 23 rungs over seeds 1-8 x 120, E-0156)
  fighterNeedBonus: 10,   // keep score added to a fighter recruit while fit fighters are short of a squad
  roomWageWeeks: 5,       // a room or housing tier step costing more gold than this many weeks of wages is no longer a top buy
  itemStock: 5,           // units of a need item's good in stock that make its toggle a top buy
  toggleWant: 45,         // D-0639: an output toggle on a staffed building whose good is in stock or made at home ranks here (D-1024: a net +25% of its base work at its first step); D-1023: so does the supplies upgrade that lets its steps rise
  step1Want: 40,          // the tier-1 step (Fittings, +10% for a tier-1 price) on a staffed building: above a plain building's tier step (35), below a toggle
  wantedSlot: 60,         // a Job slot at this priority or above that no hand is left for makes housing a top buy
  materialStock: 20,      // spare gold buys a build material at the Market while the stock holds fewer units than this
  stallLot: [5, 6, 8, 10] as number[], // D-1138: the auto-player buys at the stall in lots of this many units, by Market tier (the old standing bundle; the stall itself has no limit)
  reachCost: 3,           // a goal's score falls this much for each week it is off (a player prefers what it can reach; E-0039 r4: 2 → 3)
  reachCap: 20,           // ... counted up to this many weeks (nothing coming in counts as this far)
  prestigeRiseFloor: 2,   // ... Prestige reckoned to rise at least this much a week (it comes in steps)
  unmadeWeeks: 8,         // ... a material nobody makes yet reckoned this many weeks off
  questGoldShare: 0.7,    // the share of a quest's budget a player counts on as gold (the rest is drops)
  targetSlack: 0.7,       // a make-until target is lowered once what is enough falls under this share of it (D-0324)
  targetLowerGap: 5,      // E-0368: ... and by more than this many units (a small target flipped with the goal)
  forgeTypeMargin: 1,     // E-0368: a forge's ordered Type changes only for a Forger this many levels better
  relicStale: 4,          // relics.md section 6: a relic request nothing here fills or could, standing this many weeks, steps its difficulty down
  brokerSlot: 58,         // the Contracts Office's Broker (his work is paid as gold, D-1019) ranks here (below the Inn and the needs, above a hand that would only idle); a second Broker 30
  loanSlot: 50,           // B2 (E-0111): a Merc loan takes a hand whose wanted slot ranks under this (staffing counts such a hand as spare)
  contractKeepWeeks: 2,   // a Supply offer is filled only from stock beyond this many weeks of use (and beyond a cost material's stock)
  // the gold avenues (D-0409): which of the War Room and the Contracts Office a player specs into (BT-009). The
  // weights are the bench's --profile switch (PROFILES below); a weight of 0 leaves that avenue's building unresearched and its upgrades unbought
  avenue: { warRoom: 0.75, office: 0.75 } as AvenueWeights,
  // a Prestige building whose Prestige holds up what is in use ranks above the need servers (Food 96) and, X1 (D-0472), above the ration
  // makers (rationSlot 100): without it the newest buys dim, the water yield among them, so the maker it lights makes nothing (seed 3 after
  // D-0466's new rolls: two home hands went to the Farm and the Work Yard, the Library stood empty, held fell to 1 and three mercs left over Drink)
  prestigeHoldSlot: 101,
  // E-0376: ... and a hold whose loss would leave held under half of in use ranks above every short ration maker (rationShortSlot 102):
  // at held 0 every need building's research dims, so the farm a hand would work feeds nobody (seeds 3 and 7: the only Scribe went
  // to the Farm in week 5, held fell to 0, Morale to -25 and a merc left)
  prestigeCrashSlot: 103, crashShare: 0.5,
  marketOutWant: 92,      // E-0376: the Market's research ranks here while a basic need's good is out and gold idles (above the Morale and Prestige research)
  ladderPush: 25,         // D-0367: a Prestige building's research or build ranks this much higher while the ladder's first rungs are unpaid (the visible opening goal pulls a player to the Prestige source)
  starvedNeed: 99,        // BT-002: research of the maker of a good the built Mess Hall's first item lacks (above every other research but the Mess Hall's 100)
  staffBeforePrestige: true, // E-0350 R6 (D-0794): no further Prestige building's research or build while one stands with an empty worker place or in use would pass held with this week's squad away; a dip frees the newest unstaffed Prestige building's research first, the Dormitory last
  prestigeAhead: 1,       // ... this many unstaffed Prestige buildings may stand ahead of the staffing
  prestigeAwayCheck: true, // ... and the research waits while in use plus its cost would pass the held with this week's squad away
  keepPrestigeWorker: false, // E-0350 R6 (D-0794): off: with the staffing habit on it left the trap seed at 16 rungs by week 60 (off: 30); E-0350 follow-up (D-0793): a Prestige building's only worker stays home when its absence alone drops held under in use
  bedAnyInjured: true,    // E-0350 follow-up (D-0793): any injured merc takes a free bed while the gold past the wage reserve pays its fee
  ladderPushRungs: 3,     // ... for the first this many rungs (E-0260: was 1; with no Prestige unstaffed the second Prestige building, built for the first rungs, waited 20 weeks for a spare hand on 2 of 6 seeds)
  idlePrestigePush: true, // B5 loop 2 (E-0158): ... and while gold piles past the reserve and pileWeeks of wages (the next rung waits on Prestige)
  avenueTier: 60,         // an avenue building's tier step ranks here at weight 1 (the weight scales it); its "special" upgrades one more
  avenueFocus: 1,         // a weight at or above this is an all-in avenue: its building is researched sooner and its Jobs staffed first
  avenueFocusBonus: 20,   // ... research score added for an all-in avenue
  // D-0428 (captives in the pens, BT-011): a simple sensible player's pen habits
  ignoreOptional: false,  // BT-011 (D-0428 item 9): true plays a player who ignores the pens and the forge entirely (the bench's --ignore)
  pensWant: 55,
  captiveMarketWant: 45,  // D-1068: the Captive Market's research once the company keeps thralls (a sensible thrall company buys its captives)
  slaverSlot: 60,         // D-1068: its Trafficker, while the company wants another captive (wantsCaptive)           // the Captive Yard (the pens) is researched at this score once Prison stands (its cells take the upgraded thralls)
  pitWant: 40,            // ... the Training Pit once the pens stand and a unit holds the Trainer's skill (lessons)
  brokerWant: 45,
  pitHallSlot: 72,        // D-1094 point 32 (3): the Pit's Trainer places while the Broker's Hall has requests open (a Trainer's week pays as a quest's): just under the first Work Yard hand         // D-1094 point 25: the Broker's Hall once the Pit stands (the captive pillar: train captives, sell them to requests)
  pitSlot: 45,            // ... the Pit's Trainer slot ranks here while the pens hold captives (else 20, like the Training Ground)
  masterSlot: 101.5,      // D-0812 point 3 (D-0816): the first Thrall master place (D-1063: as many as Control needs) ranks here: at 70 (the need servers' rank) the only Intimidation hands stayed on a Prestige or food slot and 10 thralls sat at Discipline 0 (seed 1, weeks 90-120); E-0357: 90 -> 101.5, above prestigeHoldSlot (the staffing's sole-hand rule still keeps a Prestige building's only possible worker on it)
  masterSlotMore: 90,     // E-0357: ... each further place the thralls need ranks here, except in a thrall company ('many': masterSlot for every place); at 101.5 for every player seed 1 lost 5 rungs by week 60 (the masters came off the Prestige buildings)
  masterPlaceWant: 85,    // E-0357: a Thrall master place is bought at this score once the places are full with captives waiting (was 70: a Prestige-short thrall company bought every tier step first and stayed at 4 thralls on one place to week 60)
  keepCaptiveStar: 0,     // a captive below this star sells, unless an open Captive buyer wants it (fills now or could train toward it). B3 (D-0448, E-0116): 2 -> 0, free pens hold every captive until a better one needs the room (captiveReplace): weeks ending with captives in the pens 0-48 -> 26-108 of ~100, Pit XP 519 -> 5247, Captive buyers filled 49 -> 109
  captiveReplace: 1,      // a met captive replaces the weakest captive no buyer wants when the pens are full and it scores this much higher
  placeWant: 80,          // D-1016: a Morale building's place upgrade (its worker place) once the staffing would fill it (the need tier step's 80: the place came with it before)
  wardWant: 75,           // D-0857: the Captive Yard's Interrogation Room (the Warden's pair) is bought at this score once the pens hold captives
  wardenSlot: 96,         // D-0857: the Warden place ranks here while a captive would convert within wardWeeks (below the Mess Hall's Server and the rations); locked, it is kept
  wardWeeks: 6,           // D-0857, D-0902: a captive is seated when its forecast is this many weeks or fewer: 6 is the slope's longest (20%), so any captive not refused (E-0360: no company holds Intimidation, the first Warden works at skill 1)
  mastersAhead: true,     // E-0362: the Thrall master is planned once thralls are on the way (thrallsAhead), not from the Torture Chamber
  innForMasters: true,    // E-0362: the Inn is researched (95) while the masters are short (its Wanted notice names Intimidation)
  buildableOnly: true,    // E-0362: "finish what it started" counts only researched buildings whose research is not dimmed
  thrallRation: true,     // E-0362: rationDraws counts the thralls' five basics (D-0903)
  winOverMargin: 4,       // E-0363 (D-0919): at the limit a captive is won over when its score beats the weakest merc's by this (twice replaceMargin)
  winOverRecent: 3,       // D-0857: a captive is won over (a merc) only when its star beats the mean of the last this many mercs who joined
  // D-0426 (the calendar's winter halts food gathering; a merc short of Food P.food.leaveAt weeks in a row leaves)
  foodSlot: 97,           // D-0426: the Mess Hall's Server; D-0451 (D-0456 item 1): an unstaffed Mess Hall falls back to the ration, so the Server is Morale, not the merc's stay: below prestigeHoldSlot and the ration makers (rationSlot)
  winterAhead: 6,         // starts stockpiling a halted food good this many weeks before the halt (make-until targets, ticks, the Farm's hand, Market buys)
  winterMargin: 1.5,      // ... until the stock covers this many times its use from now to the halt's last week
  foodBasePush: 60,       // ... their research and build score this much more, and the player saves its gold (and Prestige) for them past HABITS.saveWeeks
  foodMakerFirst: 10,     // ... the maker (the Farm) this much more again: its stock must grow before the winter, the Mess Hall serves it from stock
  // D-1130 (balance.md R104): a player who stocks its winter: before a halt each Food or Drink ration good the halt stops gathering holds
  // the company's whole use through the halt's weeks (its cover counts those weeks fewer from the forecast, so its makers get hands), what
  // its gatherers will not make by then is bought at the stall before the winter price, that food's gold is kept from other buys, and no
  // slot copy nobody would fill is bought for it. false: E-0376's fed-share stockpile (one bundle's gold kept), the habit before D-1130
  winterStock: true,
  // D-1140 (balance.md section 5's walkthrough buys the Work Yard's clay yield at Lv 1 and the Market at Lv 2): every purchase pays two of
  // its cost tier's materials (wood + clay on the Halls and Yard lines, wood + stone on the Works line), so a player gets a source of each
  // before it runs out: a material no standing building makes and the stall does not sell has its source (a yield of it at a standing
  // building, else the Market) bought as a top buy, every other buy leaves that source its materials, and the tier's own materials are
  // made like the next tier's. false: the habit before D-1140 (seeds 2 and 3 spent the opening's clay on seven buildings in week 2, never
  // bought the clay yield, built nothing more and lost every merc over Drink and Food with 250-390 gold idle)
  materialSource: true,
  // D-1140: a company whose Prestige dipped gets its Prestige buildings back first: re-enabling a standing, staffed Prestige building's
  // research is freed for like a Prestige research (prestigeAct); a building worked while dimmed is staffed (unstaffedPrestige); a
  // researched Prestige building a dip switched off still waits to be staffed (prestigeOpenBlocked); and the Prestige the staffing
  // holds counts a building whose workers go on this week's quest at one new hand's (neededPrestige). false: the habits before D-1140
  prestigeRevive: true,
  feedFirst: true,        // D-1140: the stall's price of this week's Food and Drink shortfall is kept from every other buy (feedKeep)
  // D-0449 to D-0452: the five basic rations (every merc draws Food, Drink, Hygiene, Clothing and Medicine from the stock from week 1;
  // Food and Drink short three weeks in a row and a merc leaves; every Medicine good out and the wounded stay wounded)
  rationPush: { Drink: 70, Medicine: 45, Hygiene: 30, Clothing: 25 } as Record<string, number>, // the research, build or yield node that first makes a need's ration good scores this much more (Food: foodBasePush)
  rationSlot: { Food: 100, Drink: 100, Medicine: 90, Hygiene: 80, Clothing: 72 } as Record<string, number>, // a ration good's maker's first hand, while the good runs low, ranks just below this
  rationCostSlot: 97.5,   // W1 (E-0128): the maker of a good a leave need's first ration maker still costs (wood for the water yield): its first hand ranks here until that maker is bought (above the Mess Hall's Server foodSlot 97, Morale only; below the ration makers and a Prestige hold)
  rationShortSlot: { Food: 102, Drink: 102, Medicine: 92 } as Record<string, number>, // ... and just below this while its need holds under twice rationBuyFor weeks of the draw: above the goal's makers (90; E-0124 seed 3's only Hunter carried wood while the herbs ran out; always above them starved the wood, E-0125). E-0350 (D-0792): Food and Drink 102, above prestigeHoldSlot: since D-0666 every Prestige building holds only with its workers, and the hold took the water maker's hands while mercs left over Drink (seeds 2, 6, 10, 2 to 8 mercs)
  closedMarketWeeks: 1,   // D-1126: with Market Closed rumoured for next week, each ration is bought this many weeks further (the closed week's draw)
  rationBuyWeeks: { Food: 2, Drink: 2, Medicine: 1.5, Hygiene: 1.5, Clothing: 1.5 } as Record<string, number>, // buys a ration good at the Market when stock plus last week's making is under this many weeks of the draw (rationBuyFor: Hygiene and Clothing only once their core building stands)
  rationDropBonus: 1,     // a quest's drop of a ration good under rationBuyWeeks x 2 weeks of the draw counts this many times its value again (D-0452 item 3: quests that pay them)
  minHpToGo: 0.5,         // D-0451: a merc with a carried wound below this share of its max HP stays home (unless on a risky pick)
  // D-0453, D-1018: a production good's endless gold levels (the code's boosts) are the gold sink: bought from gold the goal does not need, the fastest payback first
  boostPaybackWeeks: 30,  // buys a boost only while it pays back (at last week's production) within this many weeks (E-0355: 80 bought none either in 240 weeks: late output of 6-8 WP a building pays a 400 g copy back in 100+ weeks)
  boostKeepWeeks: 4,      // ... and keeps the goal's gold, the gold reserve, the ration base's gold and this many weeks of wages
  vaultPaybackWeeks: 60,  // E-0357 (D-0850: decay 2% gold, 0.5% goods, 3% perishable): a Guild Vaults level is wanted (vaultWant) while what it saves a week (a tenth of the base decay of the gold held and the stock, at the peg) pays its gold and goods back within this many weeks (a level is permanent and the game runs ~240 weeks; at 40 none paid back by week 120: 600 gold + 18 WP against ~15 gold a week saved at 7,000 gold held)
  vaultWant: 70,
  goldLevels: true,       // E-0355 (D-0491, D-1018): a building's gold levels on staffed Prestige and need buildings from gold the goal does not need and Prestige to spare (goldLevelAct)
  tileUnused: 0.5,        // D-0549: buys a tile where this much of the week's work goes unused (and one more tile would take work)
  // D-0474 (D-0308, D-0468): Skill Star-up, the units' sink: a used skill (its Job's, a fighter's battle skill) the star holds back
  starUpCapGap: 2,        // raises a used skill's star once its BASE level is within this many levels of its star cap
  starUpKeepWeeks: 2,     // ... keeping the gold reserve, the ration base's, the top goal's (starUpAct: for a skill at its cap only while saving for it) and this many weeks of wages
  // B5 (E-0150, BT-012, D-0468: players HATE replacing units): the starting crew is never dismissed for a better recruit (a room is bought, or the recruit passes)
  keepStarters: true,
};

/** The bench's --profile weights (BT-009, D-0409): how much a player specs into each gold avenue's building and upgrades. */
export interface AvenueWeights { warRoom: number; office: number }
export const PROFILES: Record<string, AvenueWeights> = {
  spread: { warRoom: 0.75, office: 0.75 }, // a little of each
  quest: { warRoom: 1.25, office: 0 },       // all-in quests: the War Room's upgrades only
  requests: { warRoom: 0, office: 1.25 },     // all-in requests: the Contracts Office
};
/** Switch the auto-player's avenue habits (a policy knob, never an engine change). */
export function setProfile(name: string): void {
  const w = PROFILES[name];
  if (!w) throw new Error(`unknown profile "${name}" (${Object.keys(PROFILES).join('|')})`);
  HABITS.avenue = { ...w };
}
const AVENUE_OF: Record<string, keyof AvenueWeights> = { 'War Room': 'warRoom', 'Contracts Office': 'office' };
/** The weight of the avenue a building belongs to (1 for any other building). */
/** D-0839, D-0840: does one more merc (thrall) fit the auto-player's manpower line (the limit + HABITS.overManpower)? The limit blocks
 *  nothing, so the auto-player holds itself to it: no hire, no upgrade, no room for a recruit past it. */
const fitsMine = (s: GameState, kind: 'merc' | 'thrall'): boolean => manpowerUsed(s) + manpowerTake(kind) <= manpowerLimit(s) + HABITS.overManpower + 1e-9;
const avenueWeight = (b: string): number => { const k = AVENUE_OF[b]; return k ? HABITS.avenue[k] : 1; };

/** BT-011: switch the player that ignores the semi-optional content (the pens and the forge, D-0428 item 9) on or off. */
export function setIgnoreOptional(on: boolean): void { HABITS.ignoreOptional = on; }
/**
 * BT-011 (D-0428 item 9): what a player ignoring the pens never researches, builds or upgrades: the Captives group (cells, pens, dreads),
 * the Training Pit (thrall XP and captive lessons) and a building whose every worker Job takes thralls only (the Colosseum's Gladiator).
 */
const captivesOnly = (b: string): boolean => category(b) === 'Captives' || b === PIT || ((JOBS[b] ?? []).some(j => j.kind === 'worker') && (JOBS[b] ?? []).filter(j => j.kind === 'worker').every(j => j.who === 'thrall'));
const ignored = (b: string): boolean => HABITS.ignoreOptional && captivesOnly(b);

// ------------------------------------------------------------ small reads

export type Target = { screen: ScreenName; id?: string };
export interface Act { at: Target; cmd: Command }

const PEEKS = new WeakMap<GameState, Map<string, Choice[]>>();
/** The choices a screen would list now (choices() with that screen open), cached per state: several tasks look. */
function peek(s: GameState, at: Target): Choice[] {
  let m = PEEKS.get(s);
  if (!m) { m = new Map(); PEEKS.set(s, m); }
  const key = `${at.screen}:${at.id ?? ''}`;
  let cs = m.get(key);
  if (!cs) { cs = choices({ ...s, screen: { name: at.screen, ...(at.id ? { id: at.id } : {}), from: 'base' } }); m.set(key, cs); }
  return cs;
}
const find = (cs: Choice[], cmd: Command): Choice | undefined => cs.find(c => sameCmd(c.cmd, cmd));
const byId = (cs: Choice[], id: string): Choice | undefined => cs.find(c => c.id === id);
const weeklyWages = (s: GameState): number => s.roster.mercs.reduce((a, m) => a + wage(m), 0);
// D-0662 (E-0250): a sensible player keeps the treatment fee of each Patient's next heal, the mercs in an Infirmary bed (it still beds
// them: staffing is unchanged); E-0250 r1 kept every injured merc's fee and held gold idle (gold held wk 81-120 1,790 -> 2,453)
const feesDue = (s: GameState): number => {
  const inf = s.base.buildings.Infirmary, k = JOBS.Infirmary?.findIndex(j => j.kind === 'patient') ?? -1;
  const beds = inf && k >= 0 ? inf.jobs[k]?.workers ?? [] : [];
  return s.roster.mercs.reduce((a, m) => a + (m.injuries.length && beds.includes(m.id) ? healFee(m) : 0), 0);
};
export const goldReserve = (s: GameState): number => Math.max(5, HABITS.wageReserveWeeks * weeklyWages(s) + feesDue(s)) + winterKeep(s) + feedKeep(s);
/**
 * D-1140: this week's Food and Drink at the stall: what the week's draw of each leave ration good lacks past its stock and this week's
 * making (last week's), at the stall's price, is kept from every other buy (D-1130's rule, the food that keeps the company
 * fed first, for this week): seed 7 built the Laundry, the Common Room, the Infirmary, its beds and a room in weeks 13-16 while its water
 * was out and its mercs Thirsty, the stall's water unbought, and emptied by week 20. rationAct spends it.
 */
const FEED = new WeakMap<GameState, number>();
function feedKeep(s: GameState): number {
  if (!HABITS.feedFirst || !stallGoods(s).length) return 0;
  return memo(FEED, s, () => leaveDraws(s).reduce((a, [g, d]) => {
    const short = d - (s.stock[g] ?? 0) - (isHalt(s) && halted(g) ? 0 : s.base.flows[g]?.made ?? 0); // last week's making (the Week plan's projection is too slow to read here)
    return a + (short > 1e-9 && onStall(s, g) ? stallCost(s, g, Math.ceil(short - 1e-9)) : 0);
  }, 0));
}
/**
 * E-0376: the first winter's Food bundle (the opening gold carries it, balance-numbers.md "opening"): from the forecast until the halt
 * ends, while the halted food in stock cannot feed one week, a player keeps one T1 food bundle's winter price; one fed week in the halt
 * breaks the 3-week hunger streak (seeds 3 and 7 lost their Scribe in week 10: the gold had gone on water and builds).
 */
function winterKeep(s: GameState): number {
  const h = nextHalt(s);
  if (!isHalt(s) && !(h && h.inWeeks <= P.calendar.forecastWeeks)) return 0;
  // D-1130 (R104): from the forecast, the stall's price of what the winter still lacks (winterLack), in whole bundles, at this week's
  // price (the winter's ×2 only in the halt): the food that keeps the company fed comes before every buy that leaves it unfed
  if (HABITS.winterStock) return memo(KEEP, s, () => [...rationDraws(s)].reduce((a, [g]) => a + winterBundles(s, g).gold, 0));
  const foods = [...foodDraws(s)].filter(([g]) => halted(g));
  if (!foods.length || foods.every(([g, d]) => (s.stock[g] ?? 0) >= d)) return 0;
  // E-0376 round 5 (D-1053): a merc is fed on P.food.fedShare of its Food item and nobody fed leaves, so the halted food in stock that
  // feeds every merc that share through the halt's weeks left needs no gold kept (the quest's goods part adds more). Keeping a whole
  // winter bundle (200 gold at T1, the opening's winter top-up D-1045 deleted) held every purchase back from the forecast to the thaw
  // (seed 3, weeks 5-11: the Tavern waited with two starters' bars held by Morale)
  const left = h ? h.to - Math.max(s.week, h.from) + 1 : 0;
  if (foods.reduce((a, [g]) => a + (s.stock[g] ?? 0), 0) >= foods.reduce((a, [, d]) => a + d, 0) * P.food.fedShare * left) return 0;
  const g = foods.sort((a, b) => stallGold(a[0]) - stallGold(b[0]))[0]![0];
  return Math.round(HABITS.stallLot[0]! * stallGold(g) * P.calendar.winterFoodMult);
}
const KEEP = new WeakMap<GameState, number>();
/** D-1130: the stall bundles (the Market's standing quantity at its tier) a good's winter lack takes, and their gold at this week's price; none for a good the stall does not stand (tier 1 only before Market T2). */
function winterBundles(s: GameState, g: string): { n: number; gold: number } {
  const lack = winterLack(s, g), mt = s.base.buildings.Market?.tier ?? 1;
  if (!HABITS.winterStock || lack <= 1e-9 || (GOODS[g]?.tier ?? 9) > 1) return { n: 0, gold: 0 };
  const qty = stallLot(s), n = Math.ceil(lack / qty - 1e-9);
  return { n, gold: n * Math.round(qty * stallGold(g) * marketMult(s, g)) };
}
const allUnits = (s: GameState): Merc[] => [...s.roster.mercs, ...s.roster.thralls];

// ------------------------------------------------------------ D-0426: Food and the winter halt (a player who reads the forecast)

/**
 * D-0451: each basic need's ration goods with their weekly draw by the mercs who have them: the need's tab goods (drawnItems: the
 * tier-1 good before its building stands, the served goods after), consumed goods only (Woodenware is not eaten). good → need, draw.
 * D-0531: a Food or Drink good with none in stock is not drawn while the need has another in stock (the engine's shareOut takes
 * its item out of the basket), so it is not bought or made for that draw (as when D-0510's habit unticked it).
 */
const DRAWS = new WeakMap<GameState, Map<string, { need: string; draw: number }>>();
/**
 * E-0353 (E-0351 points 2, 3): the items a basic need draws this week as the engine's baskets set them: the served items while its
 * building serves (needServing), else the tier-1 ration (a building built but dark draws only that, not its served items).
 */
const drawnItems = (s: GameState, need: string): ReturnType<typeof needItems> => (needServing(s, need) ? servedItems(s, need) : needItems(need).filter(i => i.tier === 1));
function rationDraws(s: GameState): Map<string, { need: string; draw: number }> {
  return memo(DRAWS, s, () => {
    const out = new Map<string, { need: string; draw: number }>();
    const stocked = (g: string): boolean => (s.stock[g] ?? 0) > 1e-9;
    for (const need of BASIC_NEEDS) {
      const served = needServing(s, need), items = drawnItems(s, need).filter(i => i.goods.length);
      for (const m of s.roster.mercs) {
        // each item's good as the engine picks it (week.ts itemGood): the first the merc has on that the stock holds, else the first it has on;
        // the ration's tier-1 good whatever the ticks
        let picks = items.map(i => { const ok = served ? i.goods.filter(g => hasAccess(s, m.id, g)) : [i.goods[0]!]; return { tier: i.tier, g: ok.find(stocked) ?? ok[0] ?? null }; })
          .filter((x): x is { tier: number; g: string } => !!x.g);
        // D-0531 (E-0351 point 2): in a Food or Drink basket an out good leaves while a consumed good of it is in stock
        if ((LEAVE_NEEDS as readonly string[]).includes(need) && picks.some(x => isConsumed(x.g) && stocked(x.g))) picks = picks.filter(x => stocked(x.g));
        for (const x of picks) {
          if (!isConsumed(x.g)) continue; // a durable is not eaten
          const cur = out.get(x.g) ?? { need, draw: 0 };
          cur.draw += served ? itemDrawShare(need, x.g, goodLevel(s, need, x.g, x.tier), x.tier) : rationDraw(x.g, need); // D-0791, D-0927: each item its own X; D-0931 at its level
          out.set(x.g, cur);
        }
      }
    }
    // E-0362 (D-0903): the thralls draw their dreads' tier-1 basics too (wood, water, vegetables, herbs, linen), each item its X
    // (D-0927); counted here, a player keeps the wood its thralls haul (wood ran out 13-14 weeks a game in E-0361)
    if (s.roster.thralls.length && HABITS.thrallRation) for (const need of DREADS) {
      const items = needItems(need).filter(i => i.tier === 1 && i.goods.length);
      for (const i of items) {
        const g = i.goods[0]!, cur = out.get(g) ?? { need, draw: 0 };
        cur.draw += s.roster.thralls.length * (needServing(s, need) ? itemDrawShare(need, g, 1) : rationDraw(g, need));
        out.set(g, cur);
      }
    }
    return out;
  });
}
/** The served Food goods (food only) with each one's weekly draw by the mercs who have it (D-0440, D-0449: the ration's from week 1). */
function foodDraws(s: GameState): Map<string, number> {
  const out = new Map<string, number>();
  for (const [g, d] of rationDraws(s)) if (d.need === 'Food' && FOOD_GOODS.has(g)) out.set(g, d.draw);
  return out;
}
/**
 * D-0639: the goods the switched-on output toggles eat a week at last week's charged work (week.ts's draw, toggleUnits on toggleWork,
 * D-0800), so a player keeps making what its toggles run on (a toggle out of stock drew nothing last week).
 */
const TOGGLE_DRAWS = new WeakMap<GameState, Map<string, number>>();
function toggleDraws(s: GameState): Map<string, number> {
  return memo(TOGGLE_DRAWS, s, () => {
    const out = new Map<string, number>();
    for (const [name, b] of Object.entries(s.base.buildings)) {
      const work = s.base.wp[name]?.toggleWork ?? 0;
      if (work <= 0) continue;
      const act = activeNodes(s, b);
      for (const n of treeOf(name)) {
        if (n.kind !== 'toggle' || n.item || !n.consumes?.length || !act[n.id] || !b.toggles[n.id]) continue;
        const g = n.consumes.find(x => (s.stock[x] ?? 0) > 0) ?? n.consumes[0]!;
        out.set(g, (out.get(g) ?? 0) + toggleUnits(g, work, toggleLevel(b, n, act)));
      }
    }
    return out;
  });
}
/** A good's weekly use: last week's, or its ration draw plus the switched-on toggles' draw when that is more (a good out of stock was used for nothing last week, D-0451). */
const useOf = (s: GameState, g: string): number => Math.max(s.base.flows[g]?.used ?? 0, (rationDraws(s).get(g)?.draw ?? 0) + (toggleDraws(s).get(g) ?? 0));
/**
 * HABITS.rationBuyWeeks for a need, or 0 while its shortage costs nothing: a need that neither makes a merc leave (Food, Drink),
 * nor keeps the wounded wounded (Medicine), nor costs Morale when unmet (D-0546: P.morale.unmetPenalty, Hygiene and Clothing too)
 * scores no Morale before its core building stands (D-0456 item 1), so its bare ration is not bought; once the building stands its
 * basket is Morale.
 */
const rationBuyFor = (s: GameState, need: string): number =>
  (LEAVE_NEEDS as readonly string[]).includes(need) || need === 'Medicine' || (P.morale.unmetPenalty[need] ?? 0) > 0 || s.base.buildings[NEED_BUILDING[need as keyof typeof NEED_BUILDING]] ? (HABITS.rationBuyWeeks[need] ?? 0) + (marketClosing(s) ? HABITS.closedMarketWeeks : 0) : 0;
/** D-1126: a player who reads the paper: the Market's closing next week is rumoured now (forecasts come true), so the rations are stocked further. */
const marketClosing = (s: GameState): boolean => (s.events?.ahead ?? []).some(p => p.id === 'market.closed' && p.week === s.week + 1 && rumoured(p, s.week));
/** D-0458: a good drawn only by a ration that costs nothing short now (rationBuyFor 0) and used by nothing else last week. */
const freeRationOnly = (s: GameState, g: string): boolean => {
  const d = rationDraws(s).get(g);
  return !!d && rationBuyFor(s, d.need) === 0 && !(s.base.flows[g]?.used ?? 0) && ![...Object.entries(NEED_OF)].some(([b, need]) => s.base.buildings[b] && needItems(need).some(i => i.tier === 1 && i.goods.includes(g)));
};
/** Weeks of a need's draw its ration goods hold now, with last week's making (Infinity: nothing drawn). */
function rationWeeks(s: GameState, need: string): number {
  let draw = 0, have = 0;
  for (const [g, d] of rationDraws(s)) if (d.need === need) { draw += d.draw; have += (s.stock[g] ?? 0) + (s.base.flows[g]?.made ?? 0); }
  if (need === 'Medicine') have = MEDICINE_GOODS.reduce((a, g) => a + (s.stock[g] ?? 0), 0) + (s.base.flows.herbs?.made ?? 0); // D-0451: any Medicine good heals
  return draw > 1e-9 ? have / draw : Infinity;
}
/**
 * D-0449 to D-0452: what first makes each basic need's ration good while no built building makes it (the stock is a clock):
 * the research and build of its maker, or the maker's yield node once it stands (water at the Work Yard), and the same for a
 * recipe input (flax for the Tailor's linen). key `building` or `building|node` → the need. Food is the food base (foodBaseMissing).
 * A maker nobody on the roster can work is left out (the Market sells the good).
 */
const MAKERS = new WeakMap<GameState, Map<string, string>>();
function rationMakers(s: GameState): Map<string, string> {
  return memo(MAKERS, s, () => {
    const out = new Map<string, string>();
    const madeNow = new Set(Object.values(s.base.buildings).flatMap(b => (b.jobs.length ? unlockedGoods(s, b) : [])));
    const can = (b: string): boolean => (JOBS[b] ?? []).some(j => j.kind === 'worker' && allUnits(s).some(u => canWork(u, j)));
    const add = (g: string, need: string, depth: number): void => {
      if (madeNow.has(g) || depth > 1) return;
      // nobody on the roster can work any maker of it: the Market's stall sells it (its research and build)
      if (!(GOODS[g]?.sources ?? []).some(src => can(src.building))) { if (!s.base.buildings.Market && !out.has('Market')) out.set('Market', need); return; }
      for (const src of GOODS[g]?.sources ?? []) {
        if (!can(src.building)) continue;
        if (!s.base.buildings[src.building]) out.set(src.building, need);
        else if (treeOf(src.building).some(n => n.id === `yield:${g}`)) out.set(`${src.building}|yield:${g}`, need);
        for (const x of src.recipes[0] ?? []) add(x, need, depth + 1);
      }
    };
    for (const need of BASIC_NEEDS) if (need !== 'Food' && HABITS.rationPush[need]) add(RATION_GOOD[need]!, need, 0);
    // a Drink ration maker that also makes other goods (the Work Yard: water and wood, which the builds and the Hygiene ration take)
    // wants a second hand: its first Job's slot copy, while it has one slot
    for (const b of Object.values(s.base.buildings)) {
      if (!unlockedGoods(s, b).includes(RATION_GOOD.Drink!) || unlockedGoods(s, b).length < 2 || (b.jobs[0]?.slots ?? 0) >= 2) continue;
      if (treeOf(b.name).some(n => n.id === 'slot0')) out.set(`${b.name}|slot0`, 'Drink');
    }
    return out;
  });
}
/**
 * W1 (E-0128): the goods the first maker of a leave need's ration still costs while no built building makes that ration (the
 * Work Yard's water yield costs wood): good → need. A sensible player keeps a hand making them until the maker is bought, so the
 * other early builds never spend them to 0 first (E-0126: seeds 3 and 5 left the Work Yard unstaffed, wood hit 0, the yield
 * could not be paid and mercs left over Drink). Slot copies are not first makers.
 */
function rationCostGoods(s: GameState): Map<string, string> {
  const out = new Map<string, string>();
  const madeNow = new Set(Object.values(s.base.buildings).flatMap(b => (b.jobs.length ? unlockedGoods(s, b) : [])));
  for (const [key, need] of rationMakers(s)) {
    if (!(LEAVE_NEEDS as readonly string[]).includes(need) || madeNow.has(RATION_GOOD[need]!)) continue;
    const [b, node] = key.split('|') as [string, string | undefined], bs = s.base.buildings[b];
    if (node?.startsWith('slot')) continue;
    const n = node ? treeOf(b).find(x => x.id === node) : undefined;
    const cost = !node ? buildCost(b) : bs && n ? nodeState(s, bs, n, activeNodes(s, bs)).cost : null;
    for (const g of cost?.materials ?? []) if (!out.has(g)) out.set(g, need);
  }
  return out;
}
/** The need whose ration a candidate first makes (rationMakers), if any. */
const rationOf = (s: GameState, c: { kind: string; building: string; node?: string }): string | undefined =>
  c.kind === 'node' ? rationMakers(s).get(`${c.building}|${c.node}`) : c.kind === 'research' || c.kind === 'build' ? rationMakers(s).get(c.building) : undefined;
/** D-0426, D-0449: the Food and Drink ration goods in a pinch: short of the winter stockpile while a halt is near, or drawn faster than made with under HABITS.urgentWeeks of stock. */
const leaveDraws = (s: GameState): [string, number][] => [...rationDraws(s)].filter(([, d]) => d.need === 'Food' || d.need === 'Drink').map(([g, d]) => [g, d.draw]);
const PINCH = new WeakMap<GameState, Set<string>>(); // per state, as rationDraws (pinchSource asks it once per candidate; read only)
function foodPinch(s: GameState): Set<string> {
  return memo(PINCH, s, () => {
    const out = new Set<string>();
    for (const [g, draw] of leaveDraws(s)) {
      const st = s.stock[g] ?? 0, made = s.base.flows[g]?.made ?? 0;
      if (st < winterNeed(s, g) || (made < draw && st < HABITS.urgentWeeks * draw)) out.add(g);
    }
    return out;
  });
}
/** A good a halt building gathers (the winter stops it). */
const halted = (g: string): boolean => FOOD_GOODS.has(g) && !!GOODS[g]?.sources.some(x => P.calendar.haltBuildings.includes(x.building));
/** D-1130 (R104): the weeks a halted good's cover counts fewer: the coming halt's weeks, once the forecast names it (P.calendar.forecastWeeks); 0 in the halt (nothing gathers it then). */
function winterCut(s: GameState, g: string): number {
  const h = nextHalt(s);
  return HABITS.winterStock && halted(g) && h && !isHalt(s) && h.inWeeks <= P.calendar.forecastWeeks ? h.to - h.from + 1 : 0;
}
/** Weeks of a halted food good's use the stock must hold now: to the last week of a halt within HABITS.winterAhead (0: no halt near). */
function winterWeeks(s: GameState): number {
  const h = nextHalt(s);
  return h && h.inWeeks <= HABITS.winterAhead ? h.to - s.week + 1 : 0;
}
/** Units of a halted food good to hold before (and through) a near halt: its use (the mercs' draw, or last week's use with recipes) × weeks × margin. */
function winterNeed(s: GameState, g: string): number {
  if (HABITS.winterStock) return winterHold(s, g);
  const weeks = winterWeeks(s), h = nextHalt(s);
  if (!weeks || !halted(g) || !h) return 0;
  const use = Math.max(foodDraws(s).get(g) ?? 0, s.base.flows[g]?.used ?? 0), made = s.base.flows[g]?.made ?? 0;
  // E-0376 round 5 (D-1053): the stock the halt needs is the fed share of its weeks (P.food.fedShare: nobody fed leaves), plus what the
  // weeks before it eat over what is made; holding the whole use from now to the thaw (9 weeks at week 3) made every T1 week a pinch
  // and the Farmer slot and the Market outranked the Tavern while two starters' bars sat held by Morale (seed 3)
  const haltLeft = h.to - Math.max(s.week, h.from) + 1, before = Math.max(0, h.from - s.week);
  return (use * P.food.fedShare * haltLeft + Math.max(0, use - made) * before) * HABITS.winterMargin;
}
/**
 * D-1130 (balance.md R104: the opening holds each good's lowest point through the winter): the stock of a Food or Drink ration good the
 * halt stops gathering (halted) a near halt asks for now: the company's whole use through the halt's weeks still ahead, plus what the
 * weeks before the halt eat over their making, × HABITS.winterMargin (a good the halt does not stop is still made then: its ration rules
 * hold it). The engine draws the whole basket while the stock lasts, so E-0376's fed share (a fifth of the use) was eaten in the halt's
 * first week and the mercs went unfed for two (seed 2: 0.8 vegetables at week 9, empty by week 15). The use: the mercs' draw, or last
 * week's use when more (recipes, toggles).
 */
function winterHold(s: GameState, g: string): number {
  const weeks = winterWeeks(s), h = nextHalt(s), d = rationDraws(s).get(g);
  if (!weeks || !h || !d || (d.need !== 'Food' && d.need !== 'Drink') || !halted(g)) return 0;
  const use = Math.max(d.draw, s.base.flows[g]?.used ?? 0), gap = Math.max(0, use - (isHalt(s) ? 0 : s.base.flows[g]?.made ?? 0));
  const haltLeft = h.to - Math.max(s.week, h.from) + 1, before = Math.max(0, h.from - s.week);
  return (use * haltLeft + gap * before) * HABITS.winterMargin;
}
/**
 * D-1130: what a Food or Drink good still lacks for the near halt once its gatherers' making up to it is counted (last week's making over
 * its use, each week before the halt): the units a player buys at the stall now, before the winter price, and keeps the gold for.
 */
function winterLack(s: GameState, g: string): number {
  const need = winterHold(s, g);
  if (need <= 0) return 0;
  const h = nextHalt(s)!, before = Math.max(0, h.from - s.week), d = rationDraws(s).get(g)!;
  const surplus = Math.max(0, (s.base.flows[g]?.made ?? 0) - Math.max(d.draw, s.base.flows[g]?.used ?? 0));
  return Math.max(0, need - (s.stock[g] ?? 0) - surplus * before);
}
const category = (b: string): string => BUILDINGS[b]?.category ?? '';

/**
 * D-0440: the food base still missing: the Mess Hall unbuilt, and the makers of its first-tier Food item's goods (the Farm's
 * vegetables) while no built building makes every good of one such item. Empty once both stand.
 */
function foodBaseMissing(s: GameState): Set<string> {
  const out = new Set<string>(), tier = s.base.buildings['Mess Hall']?.tier ?? 1;
  if (!s.base.buildings['Mess Hall']) out.add('Mess Hall');
  const items = needItems('Food').filter(i => i.tier <= tier && i.goods.length);
  const made = (g: string): boolean => !!GOODS[g]?.sources.some(x => s.base.buildings[x.building]);
  if (!items.some(i => i.goods.every(made))) for (const i of items) for (const g of i.goods) for (const x of GOODS[g]?.sources ?? []) out.add(x.building);
  return out;
}
/** D-0440, D-0449: the food base a sensible player puts first, from week 1 (Food counts from week 1; empty: none due). */
const foodBaseDue = (s: GameState): Set<string> => foodBaseMissing(s);
/** The top food-base purchase (research or build) while one is due: the goal the player saves for. */
const foodBaseGoal = (s: GameState): Candidate | undefined => (foodBaseDue(s).size ? candidates(s).find(c => c.kind !== 'node' && c.kind !== 'enable' && foodBaseDue(s).has(c.building)) : undefined);
/** Gold the due food base still costs to build: the Mess Hall and the cheapest maker; 0 when none is due. */
function foodBaseGold(s: GameState): number {
  return (foodBaseDue(s).has('Mess Hall') ? buildCost('Mess Hall').gold : 0) + foodMakerGold(s);
}
/** The food base's maker part (the cheapest due maker, the Farm): what keeps the Food ration in; the Mess Hall is Morale (D-0456 item 1). */
function foodMakerGold(s: GameState): number {
  const makers = [...foodBaseDue(s)].filter(b => b !== 'Mess Hall').map(b => buildCost(b).gold);
  return makers.length ? Math.min(...makers) : 0;
}

/**
 * D-0449: gold the first maker of the Drink ration still costs (the Work Yard's water yield with its seed's Market price, or the
 * cheapest maker's build): saved for like the food base, since a merc short of Drink leaves as one short of Food does. 0 once made.
 */
function drinkBaseGold(s: GameState): number {
  const costs: number[] = [];
  for (const [key, need] of rationMakers(s)) {
    if (need !== 'Drink') continue;
    const [b, node] = key.split('|') as [string, string | undefined], bs = s.base.buildings[b];
    if (!node) { costs.push(buildCost(b).gold); continue; }
    const n = treeOf(b).find(x => x.id === node);
    const st = bs && n ? nodeState(s, bs, n, activeNodes(s, bs)) : null;
    if (st && (!st.blocked || st.blocked.startsWith('short of'))) costs.push(st.cost.gold + (seedBuy(s, st.cost)?.gold ?? 0)); // not before it can be bought (the Library first)
  }
  return costs.length ? Math.min(...costs) : 0;
}
/** The gold the basic rations' first makers still cost (the food base and the Drink maker), kept from other buys. */
const rationBaseGold = (s: GameState): number => foodBaseGold(s) + drinkBaseGold(s);

/** How much a merc is worth keeping: level, its best skill star (D-0464: the star a player reads), battle skills, its best work skill star; injuries count against it. */
export function mercScore(m: Merc): number {
  const work = Object.entries(m.skills).filter(([k]) => !isBattleSkill(k)).map(([, v]) => v!.star).sort((a, b) => b - a);
  return 1.5 * m.level + 3 * unitStar(m) + 1.5 * m.battle.length + (work[0] ?? 1) - 2 * m.injuries.length;
}

/** Fewer fighters fit to go (at most HABITS.maxInjuriesToGo injuries) than the squad needs, plus one to rotate. */
function fighterShort(s: GameState): boolean {
  const fit = s.roster.mercs.filter(m => m.battle.length && m.injuries.length <= HABITS.maxInjuriesToGo).length;
  return fit < worldSquad(s) + 1;
}

/** E-0368 (D-0937): the stars a recruit brings above the best holder of a built building's worker Job skill: the best one, at most 1. */
function jobUpgrade(s: GameState, m: Merc): number {
  const seen = new Set<string>(), units = allUnits(s);
  let n = 0;
  for (const b of jobBuildings(s)) for (const j of JOBS[b] ?? []) {
    if (j.kind !== 'worker' || !j.skill || seen.has(j.skill)) continue;
    seen.add(j.skill);
    const star = (u: Merc): number => (u.skills[j.skill as SkillName]?.star ?? 0);
    n = Math.max(n, star(m) - Math.max(0, ...units.map(star))); // E-0368: the best single gain, not the sum (summed over a big base's Jobs it
  }                                                                // churned seed 2: 33 dismissals, its fighters gone, every card at 4% by week 110)
  return Math.min(n, 1);
}

/** Built buildings' Jobs nobody on the roster can take that this Stranger could (a recruit who fills a gap). */
function gapsFilled(s: GameState, m: Merc): number {
  let n = 0;
  for (const b of jobBuildings(s)) for (const j of JOBS[b] ?? []) if (j.kind === 'worker' && j.skill && canWork(m, j) && !allUnits(s).some(u => canWork(u, j))) n++;
  return n;
}

/** mercScore, plus a large bonus for each built building's Job only this unit can take (the base's only Cook stays). */
export function keepScore(s: GameState, m: Merc): number {
  let only = 0;
  for (const b of jobBuildings(s)) for (const j of JOBS[b] ?? []) {
    if (j.kind !== 'worker' || !j.skill || !canWork(m, j)) continue;
    // E-0362: the Thrall masters the thralls need are each needed (seed 2's thrall company dismissed its second master a week after hiring it)
    const need = b === TORTURE && HABITS.mastersAhead ? mastersNeeded(s) : 1;
    if (allUnits(s).filter(u => u.id !== m.id && canWork(u, j)).length < need) only++;
  }
  return mercScore(m) + HABITS.onlyWorkerBonus * only;
}

// ------------------------------------------------------------ the entry point

/** One pick from the listed choices (undefined only if nothing is listed). */
export function autoPick(s: GameState, cs: Choice[]): Choice | undefined {
  if (s.phase === 'run') return byId(cs, 'go') ?? cs[0]; // D-0730: to the end
  if (s.phase === 'reward') return rewardPick(s, cs) ?? byId(cs, 'next') ?? cs[0];
  if (s.phase === 'report') return byId(cs, 'next') ?? cs[0];
  if (s.screen.name === 'board') return boardPick(s, cs) ?? cs[0];
  const act = baseAct(s);
  if (!act) return byId(cs, 'end') ?? byId(cs, 'back') ?? cs[0];
  return walk(s, cs, act) ?? byId(cs, 'end') ?? byId(cs, 'back') ?? cs[0];
}

/** Click the act's choice if its screen is open, else the step toward it (base → roster → merc card; anything else → back). */
function walk(s: GameState, cs: Choice[], act: Act): Choice | undefined {
  const here = s.screen, at = act.at;
  // D-0324: a make-until target takes any number, outside choices (as the GUI's box and the CLI's `target` send it)
  if (here.name === at.screen && (here.id ?? '') === (at.id ?? '') && act.cmd.t === 'makeUntil' && act.cmd.n != null) return { id: 'makeUntil', label: `Make ${act.cmd.good} until ${act.cmd.n}`, cmd: act.cmd };
  // D-1138: a stall buy takes any amount, outside choices (as the GUI's amount box and the CLI's `buy` send it), on the market screen
  if (here.name === at.screen && act.cmd.t === 'buyGoods') return { id: 'buyGoods', label: `Buy ${act.cmd.qty} ${act.cmd.good}`, cmd: act.cmd };
  // D-0549: a tile's paint is free and outside choices (any tile, any good), from any plan screen
  if (act.cmd.t === 'paint') return { id: 'paint', label: `Paint ${act.cmd.building} tile ${act.cmd.tile + 1} ${act.cmd.good ?? 'empty'}`, cmd: act.cmd };
  if (here.name === at.screen && (here.id ?? '') === (at.id ?? '')) return find(cs, act.cmd);
  if (at.screen === 'merc' && here.name === 'roster') return cs.find(c => c.cmd.t === 'open' && c.cmd.screen === 'merc' && c.cmd.id === at.id);
  if (here.name === at.screen) { const tab = cs.find(c => c.cmd.t === 'open' && c.cmd.screen === at.screen && c.cmd.id === at.id); if (tab) return tab; } // a tab (Needs)
  if (here.name === 'base') {
    const want = at.screen === 'merc' ? 'roster' : at.screen;
    return cs.find(c => c.cmd.t === 'open' && c.cmd.screen === want && (want !== 'building' || c.cmd.id === at.id));
  }
  return byId(cs, 'back');
}

/** The first base task that has something to do (each act is checked against the peeked screen, so it is always listed there). */
function baseAct(s: GameState): Act | null {
  return prestigeAct(s) ?? rationAct(s) ?? itemAct(s) ?? unknownsAct(s) ?? jobsAct(s) ?? lessonAct(s) ?? brokerAct(s) ?? contractsAct(s) ?? pensAct(s) ?? accessAct(s) ?? levelAct(s) ?? toggleAct(s) ?? seekAct(s) ?? paintAct(s) ?? relicAct(s) ?? forgeAct(s) ?? combineAct(s) ?? sellAct(s) ?? buyAct(s) ?? marketAct(s) ?? starUpAct(s) ?? boostAct(s) ?? (HABITS.goldLevels ? goldLevelAct(s) : null) ?? targetAct(s);
}
/** An act if `cmd` is listed on that screen. */
const listed = (s: GameState, at: Target, cmd: Command | undefined): Act | null => (cmd && find(peek(s, at), cmd) ? { at, cmd } : null);

// ------------------------------------------------------------ the quest board

/**
 * The fighters fit to go (a merc whose next down surely stacks, at P.roster.maxInjuries, never goes; badly hurt ones only on a risky pick), by Power. Fighters
 * are mercs with a real battle skill: a merc with only D-0331's weak abilities fights at half power on a work skill, so the
 * auto-player (and the bench's fighter stats) keep it out of this pool, and pickSquad seats it only when fighters run short,
 * as the board's own squad does (quest/board.ts boardSquad).
 */
function fitFighters(s: GameState, risky: boolean): Merc[] {
  const cap = risky ? P.roster.maxInjuries - 1 : HABITS.maxInjuriesToGo;
  // D-0451: a merc a carried wound leaves under HABITS.minHpToGo of its max HP comes last (it goes only when the fit ones run short)
  return s.roster.mercs.filter(m => m.injuries.length <= cap && m.battle.length && !isLocked(s, m.id)).sort((a, b) => Number(woundedOut(a)) - Number(woundedOut(b)) || power(s, b) - power(s, a));
}
/** D-0451: a merc whose carried wound leaves it under HABITS.minHpToGo of its max HP (it stays home but on a risky pick). */
const woundedOut = (m: Merc): boolean => m.hp < HABITS.minHpToGo * maxHp(m);

/** The strongest squad of `size` by Power (lightly injured ones last), the fullest HP in front: the fallback squad. */
export function pickSquad(s: GameState, size: number, risky = false): string[] {
  const cap = risky ? P.roster.maxInjuries - 1 : HABITS.maxInjuriesToGo;
  const ok = s.roster.mercs.filter(m => m.injuries.length <= cap);
  const rest = ok.filter(m => !m.battle.length).sort((a, b) => a.injuries.length - b.injuries.length || b.level - a.level);
  return [...fitFighters(s, risky), ...rest].slice(0, size).sort((a, b) => b.hp - a.hp).map(m => m.id);
}

/**
 * E-0102 (E-0068): the Prestige dead end. Held level with what is in use, a built Prestige building (Guild Hall, Museum) idle because
 * every merc who can work its Job is on the squad (the two Leadership holders were the top fighters, 45 weeks and 100,000 gold at
 * Prestige 405): the squad that leaves one of them home is worth more than the quest's few points of odds. Counted only while Prestige is the wall.
 */
function idlePrestigeJobs(s: GameState, squad: string[]): number {
  if (prestigeFree(s) > HABITS.prestigeWallFree * s.base.prestige.held + 5) return 0;
  let n = 0;
  for (const b of Object.keys(s.base.buildings)) {
    if (category(b) !== 'Prestige') continue;
    for (const j of JOBS[b] ?? []) {
      if (j.kind !== 'worker' || !j.skill) continue;
      const holders = s.roster.mercs.filter(m => canWork(m, j));
      if (holders.length && holders.every(m => squad.includes(m.id))) n++;
    }
  }
  return n;
}

/** Built buildings' worker Jobs only this unit can take: sending it leaves that Job empty for the week. */
function soleJobs(s: GameState, m: Merc): number {
  let n = 0;
  for (const b of Object.keys(s.base.buildings)) for (const j of JOBS[b] ?? []) {
    if (j.kind === 'worker' && j.skill && canWork(m, j) && !allUnits(s).some(u => u.id !== m.id && canWork(u, j))) n++;
  }
  return n;
}

/**
 * B5 loop 2 (E-0156): the share of the Prestige in use that a squad's absence leaves unheld next week (0 when held stays at or
 * over in use, or is under it already, or the share is under HABITS.dimLine): the upkeep items it dims (D-0292, newest first).
 * The board shows the drop beside Go.
 */
function dimShare(s: GameState, drop: number): number {
  const free = prestigeFree(s), inUse = s.base.prestige.held - free;
  if (free < 0 || drop <= free || inUse <= 0) return 0;
  const share = Math.min(1, (drop - free) / inUse);
  return share >= HABITS.dimLine ? share : 0;
}

/** Every way to pick k of xs (xs is short: the top few fighters). */
function combos<T>(xs: T[], k: number): T[][] {
  if (k === 0) return [[]];
  if (xs.length < k) return [];
  const [h, ...t] = xs as [T, ...T[]];
  return [...combos(t, k - 1).map(c => [h, ...c]), ...combos(t, k)];
}

/** D-0426: does this squad (with the mercs on loan) take every unit who could work the Mess Hall's Server? */
/**
 * D-0449: does this squad (with the mercs on loan) leave fewer hands at home than the Food and Drink ration goods in a pinch have
 * makers? Then a pinched good goes unmade this week (a third short week in a row and a merc leaves).
 */
function takesMakers(s: GameState, squad: string[]): boolean {
  const pinch = foodPinch(s);
  if (!pinch.size) return false;
  const makers = new Set([...pinch].flatMap(g => (GOODS[g]?.sources ?? []).map(x => x.building).filter(b => s.base.buildings[b])));
  const gone = new Set([...squad, ...loanedOut(s)]);
  // E-0376: the Prestige holds keep their hands too (a Scribe does not farm): the makers need hands past them
  return allUnits(s).filter(u => !gone.has(u.id)).length < makers.size + neededPrestige(s).size;
}
/** E-0376: the built makers of the Food and Drink goods drawn with none in stock: each needs a hand home this week (made goods are eaten the same week). */
function outMakers(s: GameState): number {
  const out = new Set<string>();
  for (const [g] of leaveDraws(s)) if ((s.stock[g] ?? 0) < 0.05) { const b = (GOODS[g]?.sources ?? []).map(x => x.building).find(x => s.base.buildings[x]); if (b) out.add(b); }
  return out.size;
}
/** E-0376: the hands at home with this squad (and the mercs on loan) away. */
const homeHands = (s: GameState, squad: string[]): number => { const gone = new Set([...squad, ...loanedOut(s)]); return allUnits(s).filter(u => !gone.has(u.id)).length; };
function takesServers(s: GameState, squad: string[]): boolean {
  const server = JOBS['Mess Hall']?.find(j => j.kind === 'worker');
  if (!server || !s.base.buildings['Mess Hall']) return false;
  const gone = new Set([...squad, ...loanedOut(s)]), can = allUnits(s).filter(u => canWork(u, server));
  return can.length > 0 && can.every(u => gone.has(u.id));
}

/**
 * The squad a player would send on this quest: among the top few fighters, the combination the estimate likes best (it reads
 * the quest's Weak/Resist and mods through each merc's abilities), less a little for each Job at home only a goer can work.
 */
/**
 * E-0350 follow-up (D-0793): the mercs a sensible player keeps home this week: the only worker of a Prestige building whose absence
 * alone would drop Prestige held under Prestige in use (D-0666: an unstaffed Prestige building holds nothing, so its need items and
 * upgrades would dim, newest first). The Prestige opening trap (E-0350 seed 6) began with the squad taking such a worker.
 */
function prestigeKeepers(s: GameState): Set<string> {
  const out = new Set<string>(), free = prestigeFree(s);
  for (const b of Object.values(s.base.buildings)) {
    if (category(b.name) !== 'Prestige') continue;
    const k = (JOBS[b.name] ?? []).findIndex(j => j.kind === 'worker'), ws = k >= 0 ? b.jobs[k]?.workers ?? [] : [];
    if (ws.length === 1 && awayCost(s, ws).prestige > Math.max(0, free)) out.add(ws[0]!);
  }
  return out;
}

/** E-0376: the workers of the Prestige buildings whose hands leaving would drop held under half of in use (crashHold), or any while the base is dimmed already. */
function crashKeepers(s: GameState): Set<string> {
  const out = new Set<string>(), dim = prestigeFree(s) < 0;
  for (const b of Object.values(s.base.buildings)) {
    if (category(b.name) !== 'Prestige' || !(dim || crashHold(s, b.name))) continue;
    const k = (JOBS[b.name] ?? []).findIndex(j => j.kind === 'worker');
    for (const w of k >= 0 ? b.jobs[k]?.workers ?? [] : []) out.add(w);
  }
  return out;
}

export function bestSquad(s: GameState, q: GameState['quest']['board'][number], risky: boolean): { squad: string[]; win: number; downs: number; checks: number; dim: number; alts?: string[][] } | null {
  const home = HABITS.keepPrestigeWorker ? prestigeKeepers(s) : new Set<string>(), all = fitFighters(s, risky);
  const kept = all.filter(m => !home.has(m.id)), fills = pickSquad(s, q.size, risky).filter(id => !home.has(id));
  // the kept-home workers stay home unless the squad cannot be filled without them
  const keep = home.size > 0 && new Set([...kept.map(m => m.id), ...fills]).size >= q.size;
  const pool = (keep ? kept : all).slice(0, HABITS.squadPool);
  // the best hand for each of the quest's checks may go too (a check-taker trades fight odds for check odds)
  const cap = risky ? P.roster.maxInjuries - 1 : HABITS.maxInjuriesToGo;
  if (q.size > 1) for (const n of q.nodes) {
    if (n.kind !== 'check') continue;
    const m = s.roster.mercs.filter(x => x.injuries.length <= cap).sort((a, b) => checkChance(b, n.skill, q.level) - checkChance(a, n.skill, q.level))[0];
    if (m && !pool.includes(m) && !(keep && home.has(m.id))) pool.push(m);
  }
  const fill = (keep ? fills : pickSquad(s, q.size, risky)).filter(id => !pool.some(m => m.id === id));
  type Pick = { squad: string[]; win: number; downs: number; checks: number; dim: number; v: number };
  const tries = pool.length >= q.size ? combos(pool, q.size) : [pool];
  // E-0043 r8a: the shown odds play the fight out (costly), so the analytic estimate ranks every combination first and the
  // shown odds judge the best few
  const value = (squad: string[], e: { win: number; downs: number }): Pick => {
    // D-1103 points 153-154: each check's loss at its fail odds, as a share of the budget: the reward check its prize's value, a hazard
    // that ends the quest the whole quest; a hurting hazard 0 here (its HP is not priced in gold: Claude's, flagged)
    const cks = q.nodes.flatMap(n => (n.kind === 'check' ? [n] : []));
    const checks = checkPreview(s, q, squad).reduce((a, c, i) => {
      const n = cks[i]!, stake = n.prize ? (n.prize.kind === 'gold' ? n.prize.amount : n.prize.drop.value) / Math.max(1, q.budget) : n.ends ? 1 : 0;
      return a - (1 - c.chance) * stake;
    }, 0);
    const away = awayCost(s, squad), held = Math.max(1, s.base.prestige.held);
    const dim = dimShare(s, away.prestige);
    // BT-002/BT-001 (E-0068): a squad that takes the only hand off a need building or a Prestige building costs the whole base that week
    // D-0426: a squad with every hand who could serve it leaves each merc a short week (a third in a row and one leaves)
    const home = HABITS.awayNeedCost * away.needs.length + (takesServers(s, squad) || takesMakers(s, squad) ? HABITS.awayFoodCost : 0) + HABITS.awayPrestigeCost * Math.min(1, away.prestige / held) + HABITS.prestigeJobCost * idlePrestigeJobs(s, squad) + HABITS.awayDimCost * dim;
    const v = e.win * (1 + checks) - HABITS.soleJobCost * squad.reduce((a, id) => a + soleJobs(s, s.roster.mercs.find(m => m.id === id)!), 0) - home;
    return { squad, win: e.win, downs: e.downs, checks, dim, v };
  };
  const quick: Pick[] = [];
  for (const c of tries) {
    const ids = [...c.map(m => m.id), ...fill].slice(0, q.size);
    if (ids.length < q.size) continue;
    const byHp = ids.map(id => s.roster.mercs.find(m => m.id === id)!).sort((a, b) => b.hp - a.hp);
    // D-0583: the place passive: also the order with the front-strong (Melee) first and the behind-strong (Ranged) last, HP order
    // kept within each; the quick estimate (which counts the passive) keeps the better of the two
    const byPlace = [...byHp].sort((a, b) => placeBonus(b, true) - placeBonus(a, true));
    const orders = byPlace.every((m, i) => m === byHp[i]) ? [byHp] : [byHp, byPlace];
    quick.push(orders.map(o => o.map(m => m.id)).map(squad => value(squad, quickQuest(s, q, squad))).sort((a, b) => b.v - a.v)[0]!);
  }
  let best: Pick | null = null;
  const finalists = quick.sort((a, b) => b.v - a.v).slice(0, HABITS.squadFinalists);
  for (const p of finalists) {
    const e = value(p.squad, estimateQuest(s, q, p.squad, HABITS.finalistRuns));
    if (!best || e.v > best.v + 1e-9) best = e;
  }
  // E-0371: the other finalists, so the pack can pick the squad too (a squad that carries the card's answers can beat the best empty one)
  return best && { ...best, alts: finalists.map(p => p.squad).filter(x => x.join() !== best!.squad.join()) };
}

type Chosen = { quest: string; squad: string[]; win: number; items: Record<string, string> };
const CHOSEN = new Map<string, Chosen | null>();
/** BT-003: what the shown odds say about each card of the board for the squad a player would send (the safe squad), by difficulty; the bench's board-spread table reads it.
 *  D-0993: `win` is the packed odds (the pack a player would bring), `empty` the same squad with nothing packed. */
const ODDS = new Map<string, Partial<Record<Difficulty, { win: number; downs: number; empty?: number; items?: number }>>>();
const boardKey = (s: GameState): string => JSON.stringify([s.seed, s.week, s.quest.board.map(q => q.id), s.roster.mercs.map(m => [m.id, m.hp, m.level, m.injuries.length, supported(m)]), Object.entries(s.stock).filter(([, n]) => n > 0.05).map(([g, n]) => [g, Math.round(n * 10)])]);
export function boardOdds(s: GameState): Partial<Record<Difficulty, { win: number; downs: number; empty?: number; items?: number }>> {
  chooseQuest(s);
  return ODDS.get(boardKey(s)) ?? {};
}
/**
 * The quest worth taking: the best expected value (win × budget, less downs) among those it likely wins; null = no quest.
 * A squad with a badly hurt merc (more injuries than HABITS.maxInjuriesToGo) is tried only where nobody should go down.
 * Cached on what it reads (the board, the mercs' state), since the board asks it once per click.
 */
export function chooseQuest(s: GameState): Chosen | null {
  const key = boardKey(s);
  if (CHOSEN.has(key)) return CHOSEN.get(key)!;
  const seen: Partial<Record<Difficulty, { win: number; downs: number; empty?: number; items?: number }>> = {};
  let best: (Chosen & { value: number }) | null = null;
  for (const q of s.quest.board) {
    for (const risky of [false, true]) {
      const e = bestSquad(s, q, risky);
      if (!e) continue;
      // D-0993: the pack for that squad (the shown odds count it), its goods' value off the quest's worth
      let pk = packFor(s, q, e.squad);
      // E-0371: a finalist squad whose pack reads better goes instead (its empty odds and home costs are close, by the quick ranking)
      if (itemSlots(q)) for (const alt of e.alts ?? []) { const p2 = packFor(s, q, alt); if (p2.win > pk.win + HABITS.itemMinGain) { pk = p2; e.squad = alt; e.win = p2.empty; } }
      const gain = pk.win - pk.empty, win = Math.min(1, e.win + gain);
      const cost = Object.entries(pk.items).reduce((a, [, i]) => a + Object.entries(itemCost(s, q, BATTLE_ITEMS.find(d => d.id === i)!)).reduce((b, [g, n]) => b + n * goodValueOf(g) * P.base.wpToGold, 0), 0);
      if (!risky && !q.threat) seen[q.difficulty] = { win, downs: e.downs, empty: e.win, items: Object.keys(pk.items).length };
      // E-0355 (D-0828): a nightmare in its last week is lost unsent, so it goes at lower odds then (before, the usual line: wait for them)
      const line = q.difficulty === 'nightmare' && q.stands === s.week ? HABITS.nightmareLastWin : HABITS.minWin;
      if (win < (risky ? HABITS.riskyWin : line) || (risky && e.downs >= 0.5)) continue;
      // E-0376 round 4 (D-1050): a quest pays its 1x part in goods, so a sensible player quests every week with the squad the row assumes
      // (the round-1 habit kept the makers home when a Food or Drink good was out: with no quest, no goods part and no gold, seed 3 starved)
      // E-0376: never the only worker of a Prestige building whose absence dims the base (bestSquad sends one only when the squad cannot
      // fill without it; seed 2 then sent its Scribe every week, held fell to 0 and every need building went dark)
      if (e.squad.some(id => crashKeepers(s).has(id))) continue;
      const value = win * (q.budget * (1 + e.checks) + rationDropValue(s, q) + lobbiedFavour(q) + threatStake(s, q)) - HABITS.itemCostShare * cost - e.downs * injuryFee(dealtStar(q)) - e.dim * HABITS.awayDimCost * q.budget;
      if (!best || value > best.value) best = { quest: q.id, squad: e.squad, win, items: pk.items, value };
      break; // the safer squad, when it qualifies
    }
  }
  if (CHOSEN.size > 200) { CHOSEN.clear(); ODDS.clear(); }
  ODDS.set(key, seen);
  const out = best && { quest: best.quest, squad: best.squad, win: best.win, items: best.items };
  CHOSEN.set(key, out);
  return out;
}

/**
 * D-1127: a simple habit, not tuned: a threat card counts what a win saves (sent at the usual odds, so a raid it can win goes and one it
 * would likely lose is left): a raid the gold the raiders would take (2x its pay, D-1153; what the company holds if short, D-1166), an escape the unit's
 * sale price.
 */
function threatStake(s: GameState, q: GameState['quest']['board'][number]): number {
  const t = q.threat;
  if (!t) return 0;
  if (t.kind === 'escape') return sellables(s).find(x => x.id === t.unit)?.price ?? 0;
  return raidTake(q);
}

/** D-1124: a simple habit, not tuned: a faction quest of the faction it lobbies (HABITS.embassyFaction) counts its free favour's worth in
 *  gold (a cost when it takes favour from that faction), so among good picks it leans to its friend's work. */
function lobbiedFavour(q: GameState['quest']['board'][number]): number {
  const n = q.faction?.favour[HABITS.embassyFaction] ?? 0;
  return n * P.factions.favourWp * P.base.wpToGold;
}

/** D-0452 item 3: a quest's drops of a ration good the stock runs short of (under twice rationBuyFor of its need's draw) count again, HABITS.rationDropBonus x their value. */
function rationDropValue(s: GameState, q: GameState['quest']['board'][number]): number {
  let v = 0;
  for (const d of questDrops(q)) {
    if (d.kind !== 'goods') continue;
    const need = rationDraws(s).get(d.good)?.need;
    if (need && rationWeeks(s, need) < 2 * rationBuyFor(s, need)) v += HABITS.rationDropBonus * d.value;
  }
  return v;
}

function boardPick(s: GameState, cs: Choice[]): Choice | undefined {
  const plan = s.quest.plan;
  const pick0 = plan.quest ? chooseQuest(s) : null;
  // D-0993: with the squad full, the pack: each merc's chosen item (or none), then Send
  if (pick0 && pick0.quest === plan.quest && byId(cs, 'ok')) {
    for (const id of plan.squad) {
      const want = pick0.items[id] ?? null, has = plan.items?.[id] ?? null;
      if (want === has) continue;
      const c = find(cs, { t: 'packItem', unit: id, item: want }) ?? (has ? find(cs, { t: 'packItem', unit: id, item: null }) : undefined);
      if (c) return c;
    }
  }
  if (byId(cs, 'ok')) return byId(cs, 'ok');
  if (plan.quest) {
    const q = s.quest.board.find(x => x.id === plan.quest)!, pick = chooseQuest(s);
    const want = (pick?.quest === q.id ? pick.squad : pickSquad(s, q.size)).filter(id => !plan.squad.includes(id));
    for (const id of want) { const c = find(cs, { t: 'squad', unit: id, op: 'add' }); if (c) return c; }
    return byId(cs, 'fill') ?? byId(cs, 'skip');
  }
  const pick = chooseQuest(s);
  return (pick && find(cs, { t: 'selectQuest', quest: pick.quest })) || byId(cs, 'skip');
}

// ------------------------------------------------------------ the run and the reward


/** On the Reward screen: reveal, then hire or keep into free rooms; anything else waits for the Unknowns screen. */
function rewardPick(s: GameState, cs: Choice[]): Choice | undefined {
  const rv = cs.find(c => c.cmd.t === 'reveal' && c.cmd.ticket !== 'all');
  if (rv) return rv;
  for (const m of s.roster.met) {
    const c = m.captive || fitsMine(s, 'merc') ? find(cs, { t: m.captive ? 'keep' : 'hire', unit: m.id }) : undefined; // D-0840
    if (c) return c;
  }
  return undefined;
}

// ------------------------------------------------------------ base tasks

/**
 * Entries the base can't run without: Prestige buildings (they hold the rest up), the Mess Hall (Food has a penalty) and, D-0440
 * (a merc short of Food leaves), the food base still missing (the Farm's research before it stands) and the makers of the Food served.
 */
const essential = (s: GameState, e: { building: string }): boolean =>
  category(e.building) === 'Prestige' || e.building === 'Mess Hall' || (e.building === 'Infirmary' && s.roster.mercs.some(m => m.injuries.length))
  || foodBaseMissing(s).has(e.building) || [...rationDraws(s)].some(([g, d]) => (d.need === 'Food' || d.need === 'Drink') && !!GOODS[g]?.sources.some(x => x.building === e.building)); // D-0449: the makers of the Food and Drink rations

/**
 * Held below in use (a Prestige dip): Disable the newest non-essential entry, so the shortfall never reaches the Prestige
 * buildings that would earn it back (D-0307: Disable frees Prestige at once; Enable later, no gold).
 *
 * E-0217: the goal is the next Prestige building's research and only Prestige stops it: free its cost, then buy it, as a player
 * would (the building earns it back many times over; the entries come back through `enable` once held allows). Main's seed 1 sat
 * at 1 free of the Garden's 5 from week 10 to 56, its mercs Morale-walled, with 6,000 gold banked.
 * The plan has a fixed point by construction (D-0633 golden: seed 6 week 46 looped; D-0631's seed 1 week 48 before it): the
 * purchase is decided first and Prestige is freed only when the entries that may go cover it; an entry switched this plan
 * (`week` is the week it was bought or last switched) is never switched again this plan, here or by an `enable`; while Prestige
 * freed this plan is unspent (an entry switched off this plan whose cost is still free: not a dip's, which only covered held),
 * the purchase is read from every candidate (freeing lifts the wall, so the scored list drops it) and bought before anything
 * else. D-0631's buy step stays: with any entry off, a covered Prestige research comes before a re-enable (a habit, not only
 * that loop's guard: without it seed 5 re-enabled four old entries at week 8 instead of buying four Prestige buildings).
 */
function prestigeAct(s: GameState): Act | null {
  const es = s.base.prestige.entries, inUse = es.reduce((a, e) => a + (e.disabled ? 0 : e.cost), 0);
  if (s.base.prestige.held < inUse) {
    // D-0794: the newest unstaffed Prestige building's research first (it holds nothing as it stands), the Dormitory's entries last
    // (switching them off held the trap seed's roster at 8 for 30 weeks while it turned recruits away)
    const unst = HABITS.staffBeforePrestige ? new Set(unstaffedPrestige(s)) : new Set<string>();
    const e = (HABITS.staffBeforePrestige ? [...es].reverse().find(x => !x.disabled && x.kind === 'research' && unst.has(x.building)) : undefined)
      ?? [...es].reverse().find(x => !x.disabled && !essential(s, x) && !(HABITS.staffBeforePrestige && x.building === 'Dormitory'))
      ?? [...es].reverse().find(x => !x.disabled && !essential(s, x));
    return e ? listed(s, { screen: 'research' }, { t: 'disable', entry: e.id }) : null;
  }
  // D-1140: or the re-enable of a standing Prestige building's research (a dip switched it off, so its worker earns nothing): seed 5 sat at
  // held 12 of 12 from week 37 to 60 with the Garden and the Guild Hall dark and staffed, every free point gone, no entry left to free
  const enablesPrestige = (c: Candidate): boolean => { if (!HABITS.prestigeRevive || c.kind !== 'enable') return false; const e = es.find(x => x.id === c.building); return !!e && e.kind === 'research' && category(e.building) === 'Prestige' && !!s.base.buildings[e.building]; };
  const target = (c: Candidate | null | undefined): c is Candidate => !!c && ((c.kind === 'research' && category(c.building) === 'Prestige') || enablesPrestige(c));
  const walled = (c: Candidate | null | undefined): c is Candidate => target(c) && c.short.join() === 'Prestige';
  const free = s.base.prestige.held - inUse, freeing = es.some(e => e.disabled && e.week === s.week && e.cost <= free);
  // the buy (D-0631): with an entry off (freed this plan, or by a dip), a Prestige building's research the free Prestige covers
  // comes before any re-enable spends it: the building earns the entries back
  if (es.some(e => e.disabled)) {
    const r = rawCandidates(s).find(c => target(c) && !c.short.length);
    const a = r && (r.kind === 'enable' ? listed(s, { screen: 'research' }, { t: 'enable', entry: r.building }) : listed(s, { screen: 'research' }, { t: 'research', building: r.building }));
    if (a) return a;
  }
  // the free: the goal (or, while freed Prestige is unspent, the purchase it was freed for), only when the entries that may go cover it
  const g0 = wantedGoal(s);
  const g = walled(g0) ? g0 : freeing ? rawCandidates(s).find(walled) : null;
  const gap = g ? g.prestige - free : 0;
  if (!g || gap <= 0) return null;
  // D-1140: for a dark Prestige building's re-enable a need building's upgrade may go too, the Mess Hall's and the Infirmary's included (a
  // tier step's Morale for a week against the building's Prestige from next week; seed 5 had only those left on and sat dark from week 49 to 60)
  const needUp = enablesPrestige(g);
  const pool = [...es].reverse().filter(x => !x.disabled && x.cost > 0 && x.week !== s.week && (needUp && x.kind !== 'research' && !!NEED_OF[x.building] ? true : !essential(s, x) && !NEED_OF[x.building]));
  if (pool.reduce((a, x) => a + x.cost, 0) < gap) return null; // the purchase cannot follow: free nothing
  // exactly what it needs: the newest first, then drop any the rest covers without
  const pick: PrestigeEntry[] = [];
  for (let n = 0; n < gap && pool.length;) { const x = pool.shift()!; pick.push(x); n += x.cost; }
  for (let k = 0; k < pick.length; k++) if (pick.reduce((a, x) => a + x.cost, 0) - pick[k]!.cost >= gap) pick.splice(k--, 1);
  return listed(s, { screen: 'research' }, { t: 'disable', entry: pick[0]!.id });
}

/** Reveal every Unknown; hire recruits into free rooms (buying a room, or replacing the weakest merc, for a better one); keep captives (a captive ticket's Strangers, D-0428) into free pens; with the pens full, sell the weakest captive no buyer wants for a better one, else sell the Stranger. */
function unknownsAct(s: GameState): Act | null {
  const at: Target = { screen: 'unknowns' }, ro = s.roster;
  if (!ro.tickets.length && !ro.met.length) return null;
  const cs = peek(s, at);
  const rv = cs.find(c => c.cmd.t === 'reveal' && c.cmd.ticket !== 'all');
  if (rv) return { at, cmd: rv.cmd };
  for (const m of ro.met) {
    if (m.captive) {
      const keep = find(cs, { t: 'keep', unit: m.id });
      if (!keep && pensOpen(s) && !HABITS.ignoreOptional) { // full pens: make room for a better one (D-0428: a good captive is the rare part)
        const wanted = buyerWants(s), weakest = s.roster.pens.filter(c => !wanted.has(c.id)).sort((a, b) => captiveScore(a) - captiveScore(b))[0];
        if (weakest && captiveScore(m) > captiveScore(weakest) + HABITS.captiveReplace) { const a = sellCaptive(s, weakest); if (a) return a; }
      }
      const c = keep ?? cs.find(x => x.cmd.t === 'sell' && x.cmd.id === m.id) ?? find(cs, { t: 'pass', unit: m.id });
      if (c) return { at, cmd: c.cmd };
      continue;
    }
    // E-0355: a thrall company ('many') hires past its manyMercs only a fighter the squad lacks (a better recruit still replaces the weakest)
    const capped = HABITS.thralls === 'many' && ro.mercs.length >= HABITS.manyMercs && !(m.battle.length && fighterShort(s)) && !(mastersShort(s) && JOBS[TORTURE]?.[0] && canWork(m, JOBS[TORTURE][0]));
    const hire = capped || !fitsMine(s, 'merc') ? undefined : find(cs, { t: 'hire', unit: m.id }); // D-0840: never over the limit by choice
    if (hire) return { at, cmd: hire.cmd };
    // D-0813: over the manpower limit a room adds nobody: dismiss for a better one or pass (a full house, as a player would)
    const room = fitsMine(s, 'merc') ? roomAct(s) : null;
    // E-0368: never a fighter while fighters are short (seed 2 hired and dismissed 33 Lv 1 fighters in turn, its squad down to 2-3 fit)
    const short = fighterShort(s), weakest = [...ro.mercs].filter(x => !s.quest.plan.squad.includes(x.id) && !keptStarter(x) && !(short && x.battle.length)).sort((a, b) => keepScore(s, a) - keepScore(s, b))[0];
    // short of fit fighters, a fighter is worth more than any home hand (no squad, no quest gold)
    const need = m.battle.length && fighterShort(s) ? HABITS.fighterNeedBonus : 0;
    const better = weakest && mercScore(m) + HABITS.onlyWorkerBonus * gapsFilled(s, m) + HABITS.jobStarBonus * jobUpgrade(s, m) + need > keepScore(s, weakest) + HABITS.replaceMargin;
    // a room for a recruit while the base has Jobs waiting for hands (or the roster is small), or for a better one
    // E-0362: or for a Thrall master while the masters are short (thralls on the way): seed 2's thrall company passed
    // five Intimidation recruits in weeks 32-53 with its rooms full and 4 thralls on one master
    if (room && !capped && (better || ro.mercs.length < 6 || spareHands(s) <= 0 || (HABITS.mastersAhead && mastersShort(s) && !!JOBS[TORTURE]?.[0] && canWork(m, JOBS[TORTURE][0])))) return room;
    if (better) { const a = listed(s, { screen: 'merc', id: weakest.id }, { t: 'dismiss', unit: weakest.id }); if (a) return a; }
    const pass = find(cs, { t: 'pass', unit: m.id });
    if (pass) return { at, cmd: pass.cmd };
  }
  return null;
}

/** B5 (E-0150, BT-012): a merc of the starting crew (with the game from week 1, no ticket), never dismissed while HABITS.keepStarters. */
const keptStarter = (m: Merc): boolean => HABITS.keepStarters && m.joined <= 1 && m.ticket === null;

/** The Dormitory's next room, if it can be bought now (gold reserve kept). */
function roomAct(s: GameState): Act | null {
  const at: Target = { screen: 'research' }; // D-0453: every purchase is on Research
  const c = peek(s, at).find(x => x.cmd.t === 'buy' && x.cmd.building === 'Dormitory' && x.cmd.node === 'room');
  if (!c || s.gold - Number(c.preview?.gold ?? 0) < goldReserve(s) + rationBaseGold(s)) return null; // D-0440, D-0449: the food and drink base's gold stays put
  return { at, cmd: c.cmd };
}

// ------------------------------------------------------------ Jobs: a priority list of slots, best skill first

interface Slot { building: string; job: number; prio: number }

/** Goods the base uses each week: what the need buildings serve now, plus last week's recipe and toggle inputs. */
function usedGoods(s: GameState): Set<string> {
  const out = new Set<string>();
  for (const [g, f] of Object.entries(s.base.flows)) if (f.used > 0) out.add(g);
  for (const g of rationDraws(s).keys()) out.add(g); // D-0451: the rations, drawn even when the stock is out
  for (const g of toggleDraws(s).keys()) out.add(g); // D-0639: the switched-on toggles' goods, drawn even when the stock is out
  for (const [b, need] of Object.entries(NEED_OF)) if (s.base.buildings[b]) for (const i of needItems(need)) if (i.tier === 1) i.goods.forEach(g => out.add(g));
  return out;
}

/** Priority of a need building's first worker (Food first: it alone has a penalty at zero, D-0307). */
// D-0671: the Doctor serves Medicine like any need building's staff; healing needs only a bed and the fee
const needPrio = (need: string, thralls: number): number =>
  need === 'Food' ? 96 : need === 'Medicine' ? 60 : isDread(need) ? (thralls ? 70 : 0) : 89;

interface JobCtx { used: Set<string>; injured: boolean; makers: Set<string>; feeds: Map<string, number>; rationCost: Map<string, string>; prestigeWall: boolean; goodsWall: boolean; goalGold: number; servable: Set<string>; jobGap: boolean; wardOrder: WardOrder | null } // D-0857: the order the Warden place is staffed for (null: not wanted)

/**
 * Needs whose building can serve an item this week: an item with no goods (a room or service), or one whose good is in stock
 * or made at home. A server with nothing to serve scores nobody (base.md: served only with an item), so it is a wasted hand.
 */
function servableNeeds(s: GameState): Set<string> {
  const out = new Set<string>();
  // unlocked, ticked or not: the bot's own ticks (tickAct) read the goal, so nothing the goal reads may read the ticks
  const made = new Set(Object.values(s.base.buildings).flatMap(b => (b.jobs.length ? unlockedGoods(s, b) : [])));
  for (const need of Object.values(NEED_OF)) {
    if (servedItems(s, need).some(i => !i.goods.length || i.goods.some(g => (s.stock[g] ?? 0) > 0.3 || made.has(g)))) out.add(need);
  }
  return out;
}

/** How much a Job slot matters this week (the k-th copy of a Job counts less). */
function slotPrio(s: GameState, b: string, k: number, copy: number, x: JobCtx): number {
  const j = JOBS[b]![k]!;
  if (j.kind === 'trainee') return 12;
  if (j.kind === 'patient') return 0; // patients are placed apart
  // the top goal waits on its goods: its makers rank at least this, never below their own rank (D-0453 build, U1: seed 5's goal
  // of wood cut the Work Yard, the Drink ration's only maker, from 99.5 to 90, under the Library and the Mess Hall: nobody made water)
  const own = ownSlotPrio(s, b, k, copy, x);
  return x.makers.has(b) ? Math.max(own, copy ? 70 : 90) : own;
}
/** E-0357: the rank of a Thrall master place past the first: a thrall company's above the Prestige holds, else below them. */
const masterRank = (): number => (HABITS.thralls === 'many' ? HABITS.masterSlot : HABITS.masterSlotMore);
function ownSlotPrio(s: GameState, b: string, k: number, copy: number, x: JobCtx): number {
  const j = JOBS[b]![k]!, cat = category(b), wages = weeklyWages(s);
  const need = NEED_OF[b];
  if (b === FORGE) return forgeReady(s) ? HABITS.forgeSlot : 0; // D-0802: a Forger only while a Material with an order waits
  if (j.kind === 'warden') return x.wardOrder ? HABITS.wardenSlot : 0; // D-0857: while a captive would convert soon (locked: kept apart, staffing)
  // a server with nothing to serve is a wasted hand, except the Doctor, who also heals (D-0305)
  // D-0426: the Mess Hall's Server outranks every slot (a merc short of Food leaves; a dimmed Prestige recovers)
  if (need === 'Food' && !copy && x.servable.has(need)) return HABITS.foodSlot;
  // D-1063: the Thrall masters: as many copies as Control needs to cover the thralls' Defiance rank as the first (mastersNeeded)
  if (b === TORTURE) return copy < mastersNeeded(s) ? (copy ? masterRank() : HABITS.masterSlot) : 0;
  if (need) return !x.servable.has(need) ? (copy ? 0 : 15) : copy ? 30 : needPrio(need, s.roster.thralls.length);
  if (cat === 'Prestige') {
    if (copy) return x.prestigeWall ? 80 : 55; // D-0665: a second worker adds as much Prestige as the first (was 40 when the places divided it)
    // its Prestige holds up what was bought with it (losing it dims the newest buys), with the margin a player keeps free
    // BT-001 (E-0101): with no Prestige for a standing building, a Prestige building that holds up what is in use outranks the need servers
    // (a dimmed base serves nobody; one Cook-Scribe sent to the Mess Hall left the Library empty, held fell to 0 and nothing ever restarted)
    // E-0376: a hold whose loss would dim most of what is in use (the company's only Scribe) outranks the short ration makers too:
    // with held at 0 the Mess Hall's and the Tavern's research dim and nobody is fed whoever farms (seeds 3 and 7, weeks 5-6)
    if (neededPrestige(s).has(b)) return crashHold(s, b) ? HABITS.prestigeCrashSlot : HABITS.prestigeHoldSlot;
    return x.prestigeWall ? 94 : 70;
  }
  if (cat === 'Gatherers' || cat === 'Workshops') {
    // ticked or not (see servableNeeds); D-0426: in a halt week a halt building's food goods are not made, so its hands go where work counts (rotate around the calendar)
    const bs = s.base.buildings[b]!, goods = unlockedGoods(s, bs).filter(g => !(isHalt(s) && halted(g) && P.calendar.haltBuildings.includes(b)));
    const low = (g: string): boolean => (s.stock[g] ?? 0) < HABITS.stockWeeks * Math.max(0.5, useOf(s, g)) || (s.stock[g] ?? 0) < winterNeed(s, g);
    const feed = Math.max(0, ...goods.filter(low).map(g => x.feeds.get(g) ?? 0)); // a need good running low: just below its server
    // W1 (E-0128): a good the first maker of a leave need's ration still costs (wood for the water yield) keeps its maker's first hand while it waits
    const cost = goods.some(g => x.rationCost.has(g)) ? HABITS.rationCostSlot : 0;
    if ((feed || cost) && !copy) return Math.max(feed - 0.5, cost);
    // D-0426: a Food good the mercs eat faster than the base makes it, or short of the winter stockpile: a second hand on it (one; not in a halt week: it gathers no food)
    // D-1130 (R104: a hand goes to the maker whose goods hold the fewest weeks, a halted good's the halt's weeks fewer): while a halted good
    // the forecast names is short of the winter's stock, a second hand on its maker ranks a step below its first (seeds 4 and 5 met the winter
    // with 1.0-1.2 vegetables, one Farmer making under the use and its second slot bought and empty)
    const winterG = copy === 1 ? goods.find(g => winterCut(s, g) > 0 && (s.stock[g] ?? 0) < winterNeed(s, g)) : undefined;
    if (winterG && x.feeds.has(winterG)) return Math.max(86, x.feeds.get(winterG)! - 1.5);
    if (copy === 1 && !(isHalt(s) && b !== 'Work Yard') && goods.some(g => leaveDraws(s).some(([x, d]) => x === g && d > 0) && low(g) && ((s.base.flows[g]?.made ?? 0) < useOf(s, g) || (s.stock[g] ?? 0) < winterNeed(s, g)))) return 86;
    if (b === 'Work Yard' && !copy) return 75; // wood for every early build
    if (goods.some(g => x.used.has(g) && low(g))) return copy ? 55 : 80;
    // D-0324: with every good at what is enough the building idles (make-until targets): the hand trains instead
    if (goods.every(g => (s.stock[g] ?? 0) >= enoughBase(s, g))) return copy ? 0 : 11;
    return copy ? 10 : 35;
  }
  // recruits are the main gacha (D-0291); with rooms full and every built Job covered, it only fishes for upgrades
  if (b === CAPTIVE_MARKET) return !copy && (wantsCaptive(s) || (!!s.base.buildings[BROKER] && freePens(s) > 0 && !HABITS.ignoreOptional)) ? HABITS.slaverSlot : 0; // D-1095: a Trafficker (a free captive a week) while another captive is wanted: a thrall, or the Broker's Hall's stock
  if (b === 'Inn') return fighterShort(s) ? 97 : freeRooms(s) > 0 || x.jobGap ? 88 : 50;
  if (b === EMBASSY) return copy ? 0 : HABITS.embassySlot; // D-1122: one Envoy (the Market's Trader is gone, D-1103 point 356)
  if (b === PIT) return s.roster.pens.length && !HABITS.ignoreOptional ? (openRequests(s).length ? HABITS.pitHallSlot : HABITS.pitSlot) : 20; // D-0428: the Trainer's WP are the captives' lessons; D-1094 point 32 (3): with requests open a Trainer earns as a quest does
  if (b === 'Training Ground') return 20;
  return 20;
}

/**
 * The Prestige buildings whose Prestige holds up what is in use, counted together: the rest of held first, then each
 * building's Prestige (last week's, or one worker's when unstaffed: D-0666, an unstaffed one holds none), biggest first, until in use plus the margin is
 * covered. Testing each alone let all of them look spare at once: E-0039 r3 saw five go unstaffed together and held swing
 * 600 ↔ 1,300 every other week. Staffed or not, the same buildings come out, so the pick holds still week to week.
 */
/** E-0376: would this Prestige building's hands leaving drop held under HABITS.crashShare of the Prestige in use? */
function crashHold(s: GameState, b: string): boolean {
  const pr = s.base.prestige, inUse = pr.entries.reduce((a, e) => a + (e.disabled ? 0 : e.cost), 0);
  return inUse > 0 && pr.held - (pr.sources[b] || P.prestige.buildingPerW) < HABITS.crashShare * inUse;
}
const NEEDED_PR = new WeakMap<GameState, Set<string>>();
function neededPrestige(s: GameState): Set<string> {
  return memo(NEEDED_PR, s, () => {
    const pr = s.base.prestige, inUse = pr.entries.reduce((a, e) => a + (e.disabled ? 0 : e.cost), 0);
    const bs = Object.values(s.base.buildings).filter(b => category(b.name) === 'Prestige' && (JOBS[b.name] ?? []).length);
    // D-1140: a building whose every worker goes on this week's quest earns one new hand's Prestige, not last week's: the squad took the
    // Library's Scribe (53 of held 115) while the staffing, counting the Library, moved the Garden's, Guild Hall's and Museum's hands to
    // the Work Yard, and held fell to 19 of 45 in use (seed 4, week 58: every building dimmed, Morale 1 through week 60)
    const goers = HABITS.prestigeRevive ? new Set([...s.quest.plan.squad, ...loanedOut(s)]) : new Set<string>();
    const gone = (b: (typeof bs)[number]): boolean => { const ws = b.jobs.flatMap((j, k) => (JOBS[b.name]?.[k]?.kind === 'worker' ? j.workers : [])); return ws.length > 0 && ws.every(w => goers.has(w)); };
    const worth = (b: (typeof bs)[number]): number => (gone(b) ? P.prestige.buildingPerW : pr.sources[b.name] || P.prestige.buildingPerW);
    let held = pr.held - bs.reduce((a, b) => a + (pr.sources[b.name] ?? 0), 0);
    const out = new Set<string>(), want = inUse + HABITS.prestigeMargin * pr.held;
    for (const b of bs.sort((x, y) => worth(y) - worth(x))) { if (held >= want) break; out.add(b.name); held += worth(b); }
    return out;
  });
}

interface Staffing { want: Map<string, string>; spare: number; waiting: number; prio: Map<string, number> }
const STAFF = new WeakMap<GameState, Staffing>();

/**
 * The wanted Jobs: unit → "building#job", slots by priority, best skill first; injured mercs rest as Patients (D-0671: no Doctor needed).
 * `spare`: units left over or in low-priority slots (the manpower the base can still give a new building).
 */
export function desiredJobs(s: GameState): Staffing {
  const hit = STAFF.get(s);
  if (hit) return hit;
  const res = staffing(s, candidates(s).slice(0, 1));
  if (!wardDepth) STAFF.set(s, res); // D-0857: a staffing made inside the Warden's reads leaves its place out: never kept
  return res;
}
const BASELINE = new WeakMap<GameState, Staffing>();
/**
 * Staffing before any goal push. The goal list reads it (spare hands, which buildings get a worker), so the goal never
 * depends on the Jobs as they stand now: otherwise each assignment could change the goal and the goal the assignment.
 */
const baseline = (s: GameState): Staffing => { let r = BASELINE.get(s); if (!r) { r = staffing(s, []); if (!wardDepth) BASELINE.set(s, r); } return r; };
const spareHands = (s: GameState): number => baseline(s).spare;
const STAFFED = new WeakMap<GameState, Set<string>>();
const staffedBuildings = (s: GameState): Set<string> => {
  let r = STAFFED.get(s);
  if (!r) { r = new Set([...baseline(s).want.values()].map(k => k.split("#")[0]!)); if (!wardDepth) STAFFED.set(s, r); }
  return r;
};

const PLACE_WANTED = new WeakMap<GameState, Map<string, boolean>>();
/** D-1016: would the staffing put a hand in a Morale building's worker place if its place upgrade stood (a trial staffing with it bought)? */
function placeWanted(s: GameState, b: string): boolean {
  let m = PLACE_WANTED.get(s);
  if (!m) { m = new Map(); if (!wardDepth) PLACE_WANTED.set(s, m); }
  let r = m.get(b);
  if (r == null) {
    const bs = s.base.buildings[b]!, k = JOBS[b]?.findIndex(j => j.kind === 'worker') ?? -1;
    if (k < 0) return false;
    const trial: GameState = { ...s, base: { ...s.base, buildings: { ...s.base.buildings, [b]: { ...bs, nodes: { ...bs.nodes, [PLACE_NODE]: 1 }, jobs: bs.jobs.map((j, i) => (i === k ? { ...j, slots: j.slots + baseSlots(b, k) } : j)) } } } };
    r = [...staffing(trial, []).want.values()].includes(`${b}#${k}`);
    m.set(b, r);
  }
  return r;
}

function staffing(s: GameState, goals: Candidate[]): Staffing {
  const top = goals[0], lock = wardOf(s);
  const units = allUnits(s), away = new Set([...awayIds(s), ...(lock ? [lock.warden] : [])]); // the squad and the mercs on a Merc loan (D-0405) take no slot; D-0859: nor a locked Warden (kept in its place)
  const feeds = new Map<string, number>();
  for (const [b, need] of Object.entries(NEED_OF)) {
    if (!s.base.buildings[b]) continue;
    const p = needPrio(need, s.roster.thralls.length);
    for (const i of needItems(need)) if (i.tier <= s.base.buildings[b]!.tier) i.goods.forEach(g => feeds.set(g, Math.max(feeds.get(g) ?? 0, p)));
  }
  // D-0451: the rations are drawn from week 1, building or not: each ration good's maker ranks just below its need's slot while it runs low
  for (const [g, d] of rationDraws(s)) {
    // E-0376: two short rations rank by their cover, the one that runs out first ahead (seed 5: water at 2.7 weeks kept the only hand
    // while the vegetables stood at 0; a tie went to the building listed first)
    // ... and a food the halt stops gathering ranks first the week before it (the water can be drawn in winter, the vegetables cannot: seed 3
    // left its Farm empty the week before the first winter and its Scribe left over Food in week 10)
    // ... D-1130 (R104): from the forecast a food the coming halt stops counts its stock the halt's weeks fewer, so its makers get the
    // autumn's hands (seeds 1-7 met the first winter with 0.3-1.7 vegetables)
    const wk = rationWeeks(s, d.need) - winterCut(s, g), short = HABITS.rationShortSlot[d.need], pre = halted(g) && !isHalt(s) && (nextHalt(s)?.inWeeks ?? 99) <= 1 ? 0.5 : 0;
    const p = short && wk < 2 * rationBuyFor(s, d.need) ? short - Math.min(wk, 4) / 10 + pre : HABITS.rationSlot[d.need] ?? 0;
    feeds.set(g, Math.max(feeds.get(g) ?? 0, p));
  }
  const x: JobCtx = { used: usedGoods(s), injured: s.roster.mercs.some(m => m.injuries.length), makers: wallMakers(s, goals), feeds, rationCost: rationCostGoods(s), prestigeWall: !!top?.short.includes('Prestige'), goodsWall: !!top?.short.includes('goods') && !smallStockCovers(s, top), goalGold: top?.gold ?? 0, servable: servableNeeds(s),
    jobGap: Object.keys(s.base.buildings).some(b => (JOBS[b] ?? []).some(j => j.kind === 'worker' && !units.some(u => canWork(u, j)))), wardOrder: lock ? null : wardSlotOrder(s) };
  const need = x.wardOrder ? squadNeeds(s) : new Set<string>(), wk = JOBS[YARD]?.findIndex(j => j.kind === 'warden') ?? -1;
  const slots: Slot[] = [];
  for (const b of Object.values(s.base.buildings)) {
    const act = activeNodes(s, b); // dimmed slot copies don't count (prestige.md: a disabled upgrade goes dark)
    b.jobs.forEach((_, k) => { for (let c = 0; c < activeSlots(act, k, b.name); c++) slots.push({ building: b.name, job: k, prio: slotPrio(s, b.name, k, c, x) }); });
  }
  slots.sort((a, b) => b.prio - a.prio);
  const place = (patients: Merc[]): { out: Map<string, string>; prio: Map<string, number>; waiting: number } => {
    const out = new Map<string, string>(), prio = new Map<string, number>();
    let waiting = 0; // wanted slots someone at home could work, left empty because every such hand is placed higher
    const pk = JOBS.Infirmary?.findIndex(j => j.kind === 'patient') ?? -1;
    for (const m of patients) out.set(m.id, `Infirmary#${pk}`);
    if (lock) { out.set(lock.warden, `${YARD}#${wk}`); prio.set(lock.warden, 200); } // D-0859: the locked Warden stays in its place
    // the home hands each slot could take (the squad's slots idle this week, D-0320: goers take no slot)
    const elig = slots.map(sl => units.filter(u => !away.has(u.id) && canWork(u, JOBS[sl.building]![sl.job]!) && !(JOBS[sl.building]![sl.job]!.kind === 'warden' && need.has(u.id)))); // D-0857: never a fighter the quest needs
    slots.forEach((sl, i) => {
      if (sl.prio <= 0) return;
      const j = JOBS[sl.building]![sl.job]!, key = `${sl.building}#${sl.job}`;
      let free = elig[i]!.filter(u => !out.has(u.id));
      // D-0453 build (U1): a hand who alone can still work a wanted slot further down is kept for it when another hand can take
      // this one (seed 1: the only Lore holder went to the Farm, the Library stood empty, held fell to 1 and the water yield
      // stayed dark for six weeks while the Laborers' Prestige-free slots, D-0455, never dimmed to free a hand)
      // E-0357: not on the Forge: its Forger works one week a Material, so the best crafter leaves its Job for that week (kept for a
      // Workshop it alone could work, the Forge took a Crafting 0.9 thrall while the Crafting 8.5 hand made goods)
      if (free.length > 1 && sl.building !== FORGE) {
        const sole = new Set<string>();
        for (let k = i + 1; k < slots.length; k++) {
          if (slots[k]!.prio < HABITS.wantedSlot) break; // sorted: the rest are below it too
          const left = elig[k]!.filter(u => !out.has(u.id));
          if (left.length === 1) sole.add(left[0]!.id);
        }
        const keep = free.filter(u => !sole.has(u.id));
        if (keep.length) free = keep;
      }
      if (!free.length) { if (sl.prio >= HABITS.wantedSlot && elig[i]!.length) waiting++; return; }
      // never read the Jobs as they stand: the wanted Jobs must not change as the player moves units toward them
      const lvl = (u: Merc): number => (sl.building === FORGE ? effLevel(u, forgeSkill(s, u)) : j.kind === 'warden' && x.wardOrder ? effLevel(u, ORDER_SKILL[x.wardOrder]) : j.skill ? effLevel(u, j.skill as never) : 0); // D-0325: the level the Job works at; D-0802: the Forger at the ordered Type's skill
      // best skill first; thralls take shared Jobs first, freeing mercs
      free.sort((a, b) => lvl(b) - lvl(a) || (a.thrall ? -1 : 1) - (b.thrall ? -1 : 1));
      out.set(free[0]!.id, key);
      prio.set(free[0]!.id, sl.prio);
    });
    return { out, prio, waiting };
  };
  // patients: 2+ injuries, or a fighter with one, not going this week, up to the Patient slots
  const inf = s.base.buildings.Infirmary, pk = JOBS.Infirmary?.findIndex(j => j.kind === 'patient') ?? -1;
  const doc = JOBS.Infirmary?.find(j => j.kind === 'worker');
  const bestDoc = doc ? [...units].filter(u => canWork(u, doc)).sort((a, b) => (doc.skill ? effLevel(b, doc.skill as never) - effLevel(a, doc.skill as never) : 0))[0] : undefined;
  // D-0426: the base's only home hand who can serve it never lies in a bed (the Mess Hall unserved, mercs leave)
  const server = JOBS['Mess Hall']?.find(j => j.kind === 'worker'), servers = server && s.base.buildings['Mess Hall'] ? units.filter(u => !away.has(u.id) && canWork(u, server)) : [];
  const soleServer = servers.length === 1 ? servers[0] : undefined;
  // E-0350 follow-up (D-0793): any other injured merc too, while the gold past the wage reserve pays its fee (a sensible player heals
  // the home workers' injuries when a bed stands free; E-0350 R4 had a fifth to a quarter of the roster injured beside empty beds)
  let spareGold = s.gold - HABITS.wageReserveWeeks * weeklyWages(s) - feesDue(s);
  const affords = (m: Merc): boolean => { const inBed = inf?.jobs[pk]?.workers.includes(m.id); if (inBed) return true; if (spareGold < healFee(m)) return false; spareGold -= healFee(m); return true; };
  const sick = inf ? s.roster.mercs.filter(m => m !== bestDoc && m !== soleServer && !away.has(m.id) && m.injuries.length > 0)
    .sort((a, b) => healFee(b) - healFee(a) || b.injuries.length - a.injuries.length || b.battle.length - a.battle.length) // D-1112: the costliest heal first
    .filter(m => m.injuries.length >= 2 || m.battle.length > 0 || (HABITS.bedAnyInjured && affords(m))).slice(0, inf.jobs[pk]?.slots ?? 0) : [];
  const r = place(sick); // D-0671: a bed heals one injury a week for its fee, Doctor or not
  const spare = units.filter(u => !away.has(u.id) && (!r.out.has(u.id) || (r.prio.get(u.id) ?? 100) < 50)).length;
  return { want: r.out, spare, waiting: r.waiting, prio: r.prio };
}
const jobKey = (s: GameState, unit: string): string | null => { const j = jobOf(s, unit); return j ? `${j.building}#${j.job}` : null; };

/** The next assign or unassign that moves the base toward desiredJobs. */
function jobsAct(s: GameState): Act | null {
  const want = desiredJobs(s).want;
  for (const [unit, key] of want) {
    if (jobKey(s, unit) === key) continue;
    const [building, k] = key.split('#') as [string, string], job = Number(k), b = s.base.buildings[building]!;
    const at: Target = { screen: 'building', id: building };
    const a = listed(s, at, { t: 'assign', unit, building, job });
    if (a) return a;
    const squatter = b.jobs[job]!.workers.find(w => want.get(w) !== key); // the slot is full: free it first
    if (squatter) { const u = listed(s, at, { t: 'unassign', unit: squatter }); if (u) return u; }
  }
  return null;
}

// ------------------------------------------------------------ Training Ground lessons (D-0405)

/** How much a skill is worth to this student: its own Job's skill most, then a battle skill it fights with, then any. */
function lessonWeight(s: GameState, m: Merc, skill: string): number {
  const home = jobOf(s, m.id);
  if (home && JOBS[home.building]?.[home.job]?.skill === skill) return 3;
  if (m.battle.some(b => b.skill === skill)) return 2;
  return 1;
}
/** Jobs a student is not pulled from: the Prestige buildings, the need servers, the Inn and the Market (their week matters more than a lesson). */
const keepHome = (s: GameState, m: Merc): boolean => {
  const home = jobOf(s, m.id);
  return !!home && (category(home.building) === 'Prestige' || !!NEED_OF[home.building] || home.building === 'Inn' || home.building === 'Market');
};

/** A lesson that can never run again only holds its Trainer: stop it (target reached, Trainer too low, skill capped, a second trainee). */
const deadLesson = (reason: string): boolean => /^(target reached|Trainer too low|skill capped|one trainee at a time|Trainer missing)/.test(reason);

/**
 * What a player does at the Training Ground (D-1096 point 40: one trainee, a Trainer each lesson): stop a lesson that can never run
 * again; then give each free Trainer the lesson worth most to the trainee (the building's one, else the best of the students who are
 * not on the quest and whose home Job is not one the base leans on): the skill the Trainer knows best above it (up to what the
 * trainee's Morale lets it reach), weighted by how much that skill is used (its Job, its fight), cut a lot past the star cap.
 */
function lessonAct(s: GameState): Act | null {
  const B = 'Training Ground';
  if (!s.base.buildings[B]) return null;
  const at: Target = { screen: 'training' };
  for (const l of lessonsOf(s, B)) {
    const st = lessonStatus(s, l);
    if (!st.teaching && deadLesson(st.reason)) { const a = listed(s, at, { t: 'endLesson', building: B, trainer: l.trainer }); if (a) return a; }
  }
  const trainers = trainersOf(s, B).filter(t => !lessonsOf(s, B).some(l => l.trainer === t.id)), squad = new Set(awayIds(s));
  if (!trainers.length) return null;
  const trainerJobs = desiredJobs(s).want, cur = traineeOf(s, B);
  let best: { student: Merc; trainer: Merc; skill: string; v: number } | null = null;
  for (const m of studentsOf(s, B)) {
    if (cur ? m.id !== cur : squad.has(m.id) || keepHome(s, m) || trainerJobs.get(m.id)?.startsWith(`${B}#`)) continue;
    for (const t of trainers) for (const skill of teachable(m, t, B)) {
      const lv = baseLevel(m, skill), reach = Math.min(baseLevel(t, skill), skillCap(m, skill)); // Morale caps what a lesson can reach now
      const v = lessonWeight(s, m, skill) * (reach - lv) * (lv >= starCap(m.skills[skill as SkillName]!.star) ? 0.2 : 1);
      if (!best || v > best.v + 1e-9) best = { student: m, trainer: t, skill, v };
    }
  }
  if (!best || best.v < 1) return null;
  return listed(s, { screen: 'training', id: best.student.id }, { t: 'lesson', building: B, student: best.student.id, trainer: best.trainer.id, skill: best.skill, target: baseLevel(best.trainer, best.skill) });
}

// ------------------------------------------------------------ the Contracts Office board (D-0405)

/**
 * What a player does with the week's offers: fills a Supply from stock the base can spare (beyond a couple of weeks of use and a
 * cost material's stock), sells a relic beyond the ones kept for slots when the fixed price beats the Market floor, and loans
 * out a merc the wanted Jobs leave idle (it costs nothing, and pays the fee and skill XP), the best-paying ask first.
 */
function contractsAct(s: GameState): Act | null {
  if (!s.base.buildings['Contracts Office'] || !s.contracts.offers.some(o => o.status === 'open')) return null;
  const at: Target = { screen: 'contracts' }, cs = peek(s, at).filter(c => c.cmd.t === 'offer');
  if (!cs.length) return null;
  const staff = desiredJobs(s), want = staff.want, busy = new Set(lessonsOf(s).flatMap(l => [l.student, l.trainer]));
  let best: { c: Choice; v: number } | null = null;
  for (const c of cs) {
    const cmd = c.cmd as Extract<Command, { t: 'offer' }>, pv = c.preview as Record<string, unknown>, gold = Number(pv.gold ?? 0);
    let v = -1;
    if (pv.good) { // Supply
      const g = String(pv.good), keep = Math.max(HABITS.contractKeepWeeks * (s.base.flows[g]?.used ?? 0), wantedGoods(s).has(g) || nowGoods(s).has(g) ? HABITS.materialStock : 0);
      if ((s.stock[g] ?? 0) - Number(pv.qty) >= keep) v = gold;
    } else if (pv.captive) { // D-1137: a faction's captive sale: any captive no Broker's request wants (its worth and the faction's pull beat the Market's half)
      if (!buyerWants(s).has(String(pv.captive)) && !busy.has(String(pv.captive))) v = gold;
    } else if (cmd.relic) { // D-1137: a faction's relic request: a relic lying loose (a placed one keeps its slot's Prestige)
      if (!pv.placedIn) v = gold;
    } else if (cmd.unit) { // Merc loan: a unit no lesson needs, with no wanted Job or only a slot under HABITS.loanSlot (staffing's spare line)
      // B2 (E-0111): was only a unit with no wanted Job at all; hands are never idle past week 30 (E-0107), so a loan never went
      if (!busy.has(cmd.unit) && (!want.has(cmd.unit) || (staff.prio.get(cmd.unit) ?? 100) < HABITS.loanSlot)) v = gold;
    }
    if (v >= 0 && (!best || v > best.v + 1e-9)) best = { c, v };
  }
  return best ? { at, cmd: best.c.cmd } : null;
}

// ------------------------------------------------------------ the pens (D-0428; BT-011)

/** How much a captive is worth keeping: its best skill's star (D-0464: the star a player reads), its skills' worth (the sale price's) and its best BASE level. */
function captiveScore(c: Merc): number {
  return 3 * unitStar(c) + unitWorth(c) + 0.5 * bestBase(c);
}
/** How good a thrall a captive makes: its best work skill's star, then that skill's BASE level (a thrall works Jobs, D-0428 item 7). */
function thrallScore(c: Merc): number {
  return Math.max(0, ...Object.entries(c.skills).filter(([k]) => !isBattleSkill(k)).map(([, v]) => v!.star + 0.1 * v!.level));
}
/** The captives an open Broker's Hall request wants: one that fills it now, or one that could train toward it at the Pit. */
function buyerWants(s: GameState): Set<string> {
  const out = new Set<string>();
  for (const { r } of openRequests(s)) for (const c of [...requestMatches(s, r), ...requestNear(s, r)]) out.add(c.id);
  return out;
}
/** Sell a captive from the pens screen (the quest module's `sell` there). */
function sellCaptive(s: GameState, c: Merc): Act | null {
  const at: Target = { screen: 'pens' }, x = peek(s, at).find(ch => ch.cmd.t === 'sell' && ch.cmd.id === c.id);
  return x ? { at, cmd: x.cmd } : null;
}

/**
 * D-1094, D-1096 (captives.md section 3): what the Training Pit's one trainee should learn: the captive nearest an open request (the
 * best-paying first), else the best captive; its wants are Obedience up to the highest asked level (it caps every other skill), then
 * each asked skill short of its level; with no request, Obedience then its best-star skill below the star cap. Each want: [skill, target].
 */
function pitPlan(s: GameState): { id: string; wants: [string, number][] } | null {
  let best: { id: string; wants: [string, number][]; v: number } | null = null;
  for (const { r } of openRequests(s)) for (const c of requestNear(s, r)) {
    const top = Math.max(...r.asks.map(a => a.level), r.level);
    const wants: [string, number][] = [...(baseLevel(c, OBEDIENCE) < top ? [[OBEDIENCE, top] as [string, number]] : []), ...r.asks.filter(a => baseLevel(c, a.skill) < a.level).map(a => [a.skill, a.level] as [string, number])];
    const v = 1000 + r.budget;
    if (!best || v > best.v) best = { id: c.id, wants, v };
  }
  if (best) return best;
  const c = [...s.roster.pens].filter(x => !isLocked(s, x.id)).sort((a, b) => captiveScore(b) - captiveScore(a) || a.id.localeCompare(b.id))[0];
  if (!c) return null;
  const k = (Object.keys(c.skills) as SkillName[]).filter(x => x !== 'Intimidation' && c.skills[x]!.level < Math.min(P.roster.maxLevel, starCap(c.skills[x]!.star)))
    .sort((x, y) => c.skills[y]!.star - c.skills[x]!.star || c.skills[y]!.level - c.skills[x]!.level || x.localeCompare(y))[0];
  const goal = k ? Math.min(P.roster.maxLevel, starCap(c.skills[k]!.star)) : P.roster.maxLevel;
  return { id: c.id, wants: [[OBEDIENCE, goal], ...(k ? [[k, goal] as [string, number]] : [])] };
}

/**
 * The Pit's lessons (D-1096 point 40): stop a dead one, then give each free Trainer the first want of pitPlan's trainee it can teach
 * (the target held to its own level); a trainee the plan no longer wants is replaced (its lessons go with the new pick).
 */
function pitAct(s: GameState): Act | null {
  if (!s.base.buildings[PIT] || HABITS.ignoreOptional) return null;
  const at: Target = { screen: 'pens' };
  for (const l of lessonsOf(s, PIT)) {
    const st = lessonStatus(s, l);
    if (!st.teaching && deadLesson(st.reason)) { const a = listed(s, at, { t: 'endLesson', building: PIT, trainer: l.trainer }); if (a) return a; }
  }
  const plan = pitPlan(s), away = new Set(awayIds(s));
  if (!plan) return null;
  const cur = traineeOf(s, PIT), taught = new Set(lessonsOf(s, PIT).filter(l => l.student === plan.id).map(l => l.skill));
  const free = trainersOf(s, PIT).filter(t => !away.has(t.id) && (cur !== plan.id || !lessonsOf(s, PIT).some(l => l.trainer === t.id)));
  for (const t of free) for (const [k, target] of plan.wants) {
    if (taught.has(k) && cur === plan.id) continue;
    const c = s.roster.pens.find(x => x.id === plan.id)!, top = Math.min(target, baseLevel(t, teacherSkill(k)));
    if (top <= baseLevel(c, k)) continue;
    const a = listed(s, { screen: 'pens', id: plan.id }, { t: 'lesson', building: PIT, student: plan.id, trainer: t.id, skill: k, target: top });
    if (a) return a;
  }
  return null;
}

/**
 * The Broker's Hall (D-1094 points 25 to 35), a sensible player: sell a captive that fills a request (it always pays more than its full
 * price, double the Market's); set the asked level to what its Trainers can teach (its best Intimidation, the Obedience cap, up to the
 * slider's top); reroll a request no captive in the pens could ever fill (none holds its skills), while the gold past the reserve pays.
 */
function brokerAct(s: GameState): Act | null {
  if (!s.base.buildings[BROKER] || HABITS.ignoreOptional) return null;
  const at: Target = { screen: 'contracts' };
  const ra = relicRequestAct(s, at);
  if (ra) return ra;
  let best: { cmd: Command; v: number } | null = null;
  for (const { r } of openRequests(s)) for (const c of requestMatches(s, r)) { const v = requestPay(r, c).total - captivePrice(c); if (!best || v > best.v) best = { cmd: { t: 'brokerFill', request: r.id, unit: c.id }, v }; }
  if (best) { const a = listed(s, at, best.cmd); if (a) return a; }
  const teach = Math.max(P.broker.minLevel, ...s.roster.mercs.map(m => baseLevel(m, 'Intimidation'))), want = Math.min(sliderTop(s), teach);
  if (askedLevel(s) !== want) { const a = listed(s, at, { t: 'brokerLevel', level: want }); if (a) return a; }
  if (s.roster.pens.length && s.gold - P.broker.reroll >= goldReserve(s)) {
    const dead = openRequests(s).find(({ r }) => !requestMatches(s, r).length && !requestNear(s, r).length);
    if (dead) { const a = listed(s, at, { t: 'brokerReroll', request: dead.r.id }); if (a) return a; }
  }
  return null;
}

/**
 * relics.md section 6, a sensible seller: fill the relic request with a loose relic that fills it (it pays the relic's price x the
 * multiplier, more than the Market's half); set the menu to what the company holds: the best loose relic's Type and Value star (else the
 * best Material's, as forged), at the highest difficulty open; a request nothing here fills or could, standing HABITS.relicStale weeks,
 * steps its difficulty down (a menu change brings a new one next week).
 */
function relicRequestAct(s: GameState, at: Target): Act | null {
  if (!forgeOpen(s)) return null;
  const rq = s.broker?.relic?.status === 'open' ? s.broker.relic : null, menu = relicMenuOf(s);
  if (rq) {
    const x = relicMatches(s, rq).filter(r => !r.slot).sort((a, b) => relicPay(rq, b).total - relicPay(rq, a).total)[0];
    if (x) { const a = listed(s, at, { t: 'relicFill', relic: x.id }); if (a) return a; }
  }
  const loose = s.roster.relics.filter(r => !r.slot).sort((a, b) => thingPrice(b) - thingPrice(a))[0];
  const g = [...s.roster.materials].sort((a, b) => b.value - a.value)[0];
  const type = loose?.type ?? (g ? firstType(g) : menu.type), star = loose ? valueStar(loose.value) : g ? valueStar(forgedValue(g.value, typePicks(g, firstType(g)))) : menu.star;
  const diffs = relicDiffs(s), stale = rq && s.week - rq.week >= HABITS.relicStale && !relicMatches(s, rq).length && !relicNear(s, rq).length;
  const top = diffs.at(-1)!, diff = stale ? diffs[Math.max(0, diffs.indexOf(menu.difficulty) - 1)]! : rq ? menu.difficulty : top;
  if (type !== menu.type) { const a = listed(s, at, { t: 'relicMenu', type }); if (a) return a; }
  if (star !== menu.star) { const a = listed(s, at, { t: 'relicMenu', star }); if (a) return a; }
  if (diff !== menu.difficulty && diffs.includes(diff)) { const a = listed(s, at, { t: 'relicMenu', difficulty: diff }); if (a) return a; }
  return null;
}

/** D-1063: a thrall only while the mercs who could master it (Intimidation, not on the squad) give Control for one more (a new thrall's Lv 1 Defiance). */
function thrallHandled(s: GameState): boolean {
  // E-0357: counting only the masters the wanted Jobs would give: the one on the place, the hands ranked under a further master place,
  // and with nobody on it the first (it outranks a Prestige hold); counting every Intimidation hand upgraded a fifth to eighth thrall
  // that the hand holding the Library never mastered (seed 1: 7 thralls, 1 master, handled 57%)
  const tj = JOBS[TORTURE]?.[0], jobs = desiredJobs(s), key = `${TORTURE}#0`;
  const can = tj ? s.roster.mercs.filter(m => !s.quest.plan.squad.includes(m.id) && canWork(m, tj)) : [];
  const on = can.filter(m => jobs.want.get(m.id) === key).length, rank = (m: Merc): number => jobs.prio.get(m.id) ?? 0;
  const more = can.filter(m => jobs.want.get(m.id) !== key && rank(m) <= masterRank()).length;
  // E-0368: at most one master past those on the place now (counting every ranked hand let the thrall company break an 11th thrall on 2
  // masters: weeks with thralls unhandled 285 of 720 on main, the guide's "8 to 10 thralls on one master")
  const masters = on + Math.min(1, more + (!on && can.some(m => rank(m) > masterRank() && rank(m) <= HABITS.masterSlot) ? 1 : 0));
  // E-0355: and only while the Thrall master places can take them (each gives masterControl, D-1063); before the Torture Chamber stands, one
  // master's worth (it is researched once a thrall stands): without it the auto-player kept 8-10 thralls on one master or none
  const places = s.base.buildings[TORTURE] ? Math.min(masters, s.base.buildings[TORTURE]!.jobs[0]?.slots ?? 0) : 1;
  return HABITS.thralls !== 'none' && defianceSum(s) + defianceOf({ level: 1 }) <= places * masterControl(s) + 1e-9;
}

/** D-0857: the fighters the quest squad needs (the board's biggest squad of the fittest by Power): never locked on the Warden's work. */
function squadNeeds(s: GameState): Set<string> {
  const size = Math.max(0, ...s.quest.board.map(q => q.size));
  return new Set([...s.quest.plan.squad, ...fitFighters(s, false).slice(0, size).map(m => m.id)]);
}
/**
 * D-0857: the orders the company wants now, best first. Win over (a merc) while a room is free within the limit and some captive's
 * star beats the last HABITS.winOverRecent mercs who joined (not in a thrall company past its manyMercs); break (a thrall) while a
 * cell is free within the limit and the masters can handle one more (E-0357: masters first).
 */
function wardOrders(s: GameState): WardOrder[] {
  const out: WardOrder[] = [], recent = [...s.roster.mercs].sort((a, b) => b.joined - a.joined).slice(0, HABITS.winOverRecent);
  const bar = recent.length ? recent.reduce((a, m) => a + unitStar(m), 0) / recent.length : 0;
  const capped = HABITS.thralls === 'many' && s.roster.mercs.length >= HABITS.manyMercs;
  if (freeRooms(s) > 0 && fitsMine(s, 'merc') && !capped && s.roster.pens.some(c => unitStar(c) > bar)) out.push('win');
  // E-0363 (D-0919): at the limit (or the rooms full) a particularly good captive is still won over; the weakest merc goes when it converts
  else if (!capped && s.roster.pens.some(c => winAtLimit(s, c))) out.push('win');
  if (s.base.buildings['Prison'] && freeCells(s) > 0 && fitsMine(s, 'thrall') && thrallHandled(s)) out.push('break');
  return out;
}
/** E-0363 (D-0919): the merc a won-over captive would replace at the limit (not on the squad, not a kept starter, not the Warden), the weakest. */
function winOverOut(s: GameState): Merc | undefined {
  const w = s.roster.ward;
  return [...s.roster.mercs].filter(x => !s.quest.plan.squad.includes(x.id) && !keptStarter(x) && x.id !== w?.warden).sort((a, b) => keepScore(s, a) - keepScore(s, b))[0];
}
/** E-0363 (D-0919): a captive notably better than the company's weakest merc (by HABITS.winOverMargin), worth winning over at the limit. */
function winAtLimit(s: GameState, c: Merc): boolean {
  const out = winOverOut(s);
  return !!out && unitStar(c) > unitStar(out) && mercScore(c) > keepScore(s, out) + HABITS.winOverMargin;
}
/** D-0857: the captive to seat and its order for Warden `m` (the best within HABITS.wardWeeks: the fewest weeks, then the best captive), or null. */
function wardPick(s: GameState, m: Merc | undefined): { captive: Merc; order: WardOrder; left: number } | null {
  if (!m) return null;
  const orders = wardOrders(s), wanted = buyerWants(s);
  let best: { captive: Merc; order: WardOrder; left: number; v: number } | null = null;
  for (const order of orders) {
    const recent = [...s.roster.mercs].sort((a, b) => b.joined - a.joined).slice(0, HABITS.winOverRecent), bar = recent.length ? recent.reduce((a, x) => a + unitStar(x), 0) / recent.length : 0;
    for (const c of s.roster.pens) {
      if (wanted.has(c.id) || (order === 'win' && (unitStar(c) <= bar || (!(freeRooms(s) > 0 && fitsMine(s, 'merc')) && !winAtLimit(s, c))))) continue;
      const f = wardForecast(s, c, order, m);
      if (f.left == null || f.left > HABITS.wardWeeks) continue;
      const v = (order === 'win' ? captiveScore(c) : thrallScore(c)) - f.left; // a better unit, sooner
      if (!best || v > best.v) best = { captive: c, order, left: f.left, v };
    }
  }
  return best;
}
/** D-0857: the hand the Warden place would take for the order the company wants most (home, not needed on the quest), best at its skill. */
function wardHand(s: GameState): Merc | undefined {
  const order = wardOrders(s)[0], need = squadNeeds(s), away = new Set(awayIds(s));
  if (!order) return undefined;
  return s.roster.mercs.filter(m => !need.has(m.id) && !away.has(m.id) && !wardenBusy(s, m)).sort((a, b) => effLevel(b, ORDER_SKILL[order]) - effLevel(a, ORDER_SKILL[order]))[0];
}
/** D-0857: the order the Warden place is staffed for: the Interrogation Room stands, nothing is locked, and the best hand would convert a
 *  captive within HABITS.wardWeeks; null otherwise. Its reads call the staffing (the masters), so a staffing inside them leaves the place out. */
let wardDepth = 0;
function wardSlotOrder(s: GameState): WardOrder | null {
  if (wardDepth || HABITS.ignoreOptional || !wardOpen(s) || wardOf(s) || !s.roster.pens.length) return null;
  wardDepth++;
  try { return wardPick(s, wardHand(s))?.order ?? null; } finally { wardDepth--; }
}

/**
 * D-0428, D-0857, a simple sensible player with the pens (the Broker's Hall's requests are filled in brokerAct first): sell a weak
 * captive no request wants (below HABITS.keepCaptiveStar); send a thrall back to the pens while over the manpower limit with masters short;
 * seat the captive wardPick names beside the Warden (the staffing put there); then the Pit's lessons (pitAct).
 */
function pensAct(s: GameState): Act | null {
  if (HABITS.ignoreOptional || !pensOpen(s)) return null;
  const at: Target = { screen: 'pens' }, pens = s.roster.pens, wanted = buyerWants(s);
  // D-0857 point 1: over the limit with masters short, the weakest thrall goes back to the pens (free; it frees 0.5 manpower and a master's share)
  if (s.roster.thralls.length && manpowerOver(s) > 0 && mastersShort(s) && freePens(s) > 0) {
    const worst = [...s.roster.thralls].sort((a, b) => thrallScore(a) - thrallScore(b) || a.level - b.level)[0]!;
    const a = listed(s, at, { t: 'toPens', unit: worst.id });
    if (a) return a;
  }
  // E-0363 (D-0919): a captive won over and waiting for a Dormitory room: buy one within the limit, else the weakest merc goes
  const wd = wardOf(s);
  if (wd && wd.order === 'win' && wd.progress >= 1 - 1e-9 && freeRooms(s) <= 0) {
    const room = fitsMine(s, 'merc') ? roomAct(s) : null;
    if (room) return room;
    const out = winOverOut(s), a = out && listed(s, { screen: 'merc', id: out.id }, { t: 'dismiss', unit: out.id });
    if (a) return a;
  }
  if (!pens.length) return null;
  const weak = pens.find(c => unitStar(c) < HABITS.keepCaptiveStar && !wanted.has(c.id));
  if (weak) { const a = sellCaptive(s, weak); if (a) return a; }
  // D-0857: the Warden the staffing seated takes the best captive it converts soon (D-0859: both lock until it converts)
  const m = wardenOf(s);
  if (wardOpen(s) && !wardOf(s) && m && !wardenBusy(s, m) && !squadNeeds(s).has(m.id)) { // never lock a fighter the quest needs
    const p = wardPick(s, m), a = p && listed(s, at, { t: 'ward', unit: p.captive.id, order: p.order });
    if (a) return a;
  }
  return pitAct(s);
}

// ------------------------------------------------------------ Needs access: a short good goes to the mercs it helps most

/**
 * A good the week can't cover for everyone is shared out (base.md "Shortage"), so a player unticks it for some mercs (D-0300's
 * access checkboxes): the ones it helps least keep none, so the rest get it. Supply is the stock plus last week's making; a
 * merc's draw is the good's item's own X (D-0927). Keepers: Morale-walled mercs first (their XP waits
 * on it), then fighters, then the higher level. Enough supply ticks everyone back.
 * D-0510 (E-0164), D-0531: Food and Drink are never rationed: their even share keeps every merc over P.food.fedShare, and a good
 * with none in stock leaves the basket by itself (the engine's shareOut), so the player leaves them ticked.
 */
function wantedAccess(s: GameState): Map<string, Set<string>> {
  const off = new Map<string, Set<string>>();
  const walled = (m: Merc): boolean => m.level < P.roster.maxLevel && xpBar(m).blocked; // D-1094 point 33: the top skill's bar held by Morale
  const order = [...s.roster.mercs].sort((a, b) => Number(walled(b)) - Number(walled(a)) || b.battle.length - a.battle.length || b.level - a.level);
  for (const need of Object.values(NEED_OF)) {
    if (isDread(need) || (LEAVE_NEEDS as readonly string[]).includes(need)) continue;
    const items = servedItems(s, need).filter(i => i.goods.length);
    if (!items.length) continue;
    for (const g of new Set(items.flatMap(i => i.goods))) {
      const own = items.find(i => i.goods.includes(g))!.tier, draw = itemDrawShare(need, g, goodLevel(s, need, g, own), own); // D-0791, D-0927, D-0931
      const keep = Math.floor(((s.stock[g] ?? 0) + (s.base.flows[g]?.made ?? 0)) / draw + 1e-9);
      if (keep >= order.length || keep <= 0) continue; // all can have it, or nobody could
      for (const m of order.slice(keep)) { const set = off.get(m.id) ?? new Set<string>(); set.add(g); off.set(m.id, set); }
    }
  }
  return off;
}

/**
 * D-0931 (E-0368): a sensible player raises a good's spending level one step while some of the units it feeds are Morale-walled
 * (XP full, Morale short) and the stock (plus last week's making) covers HABITS.levelWeeks of the raised draw, and lowers it again
 * when the stock falls under HABITS.levelLow weeks of the current draw.
 */
function levelAct(s: GameState): Act | null {
  for (const need of [...NEEDS, ...DREADS] as string[]) {
    const units = isDread(need) ? s.roster.thralls : s.roster.mercs;
    if (!units.length || levelCap(s, need) <= 1) continue;
    const walled = units.some(m => m.level < P.roster.maxLevel && xpBar(m).blocked);
    for (const i of servedItems(s, need)) for (const g of i.goods) {
      const l = goodLevel(s, need, g, i.tier), have = (s.stock[g] ?? 0) + (s.base.flows[g]?.made ?? 0), n = units.length;
      const at = { screen: 'needs' as const, id: need };
      if (l > i.tier && have < HABITS.levelLow * n * itemDrawShare(need, g, l, i.tier)) { const a = listed(s, at, { t: 'level', need, good: g, level: l - 1 }); if (a) return a; }
      if (walled && l < levelCap(s, need) && have >= HABITS.levelWeeks * n * itemDrawShare(need, g, l + 1, i.tier)) { const a = listed(s, at, { t: 'level', need, good: g, level: l + 1 }); if (a) return a; }
    }
  }
  return null;
}

function accessAct(s: GameState): Act | null {
  const want = wantedAccess(s);
  for (const need of Object.values(NEED_OF)) {
    if (isDread(need)) continue;
    const goods = new Set(servedItems(s, need).flatMap(i => i.goods));
    for (const m of s.roster.mercs) for (const g of goods) {
      const isOff = !hasAccess(s, m.id, g), wantOff = !!want.get(m.id)?.has(g);
      if (isOff === wantOff) continue;
      const at = { screen: 'needs' as const, id: need }, cmd = { t: 'access' as const, unit: m.id, good: g, on: isOff };
      const act = listed(s, at, cmd); // D-0450: the last good of a basic need has no untick choice: try the next
      if (act) return act;
    }
  }
  return null;
}

/**
 * D-0639: a player runs an output toggle while its good covers the rest of the base's use: the toggles run before the needs are
 * served (week.ts), so a toggle that eats a ration or a served good the stock is short of (water, linen, vegetables) switches off
 * until HABITS.urgentWeeks of that other use plus the toggle's own draw are in stock, and back on after.
 * D-1023 point 5: its step is set as a Needs good's bar: up one while the stock (plus last week's making) covers that other use and
 * HABITS.levelWeeks of the raised draw, down one when it falls under HABITS.levelLow weeks of the draw at its step.
 */
function toggleAct(s: GameState): Act | null {
  for (const [name, b] of Object.entries(s.base.buildings)) {
    const work = s.base.wp[name]?.toggleWork ?? 0, act = activeNodes(s, b), cap = toggleCap(act);
    for (const n of treeOf(name)) {
      if (n.kind === 'toggle' && n.item && act[n.id]) { const a = itemToggleAct(s, name, b, n); if (a) return a; continue; }
      if (n.kind !== 'toggle' || n.item || !n.consumes?.length || !act[n.id]) continue;
      const on = b.toggles[n.id] !== false, l = toggleLevel(b, n, act), at = { screen: 'building' as const, id: name };
      const other = (g: string): number => { const f = s.base.flows[g]; return HABITS.urgentWeeks * Math.max((f?.used ?? 0) - (f?.drawn ?? 0), rationDraws(s).get(g)?.draw ?? 0); };
      const covered = n.consumes.some(g => (s.stock[g] ?? 0) >= other(g) + toggleUnits(g, work, l));
      // a step the stock cannot cover comes down before the toggle goes off
      if (!covered && l > n.tier) { const a = listed(s, at, { t: 'toggleLevel', building: name, toggle: n.id, level: l - 1 }); if (a) return a; }
      if (on !== covered) { const a = listed(s, at, { t: 'toggle', building: name, toggle: n.id, on: covered }); if (a) return a; continue; }
      if (!on || work <= 0) continue;
      const have = (g: string): number => (s.stock[g] ?? 0) + (s.base.flows[g]?.made ?? 0) - other(g);
      if (l > n.tier && !n.consumes.some(g => have(g) >= HABITS.levelLow * toggleUnits(g, work, l))) { const a = listed(s, at, { t: 'toggleLevel', building: name, toggle: n.id, level: l - 1 }); if (a) return a; }
      if (l < cap && n.consumes.some(g => have(g) >= HABITS.levelWeeks * toggleUnits(g, work, l + 1))) { const a = listed(s, at, { t: 'toggleLevel', building: name, toggle: n.id, level: l + 1 }); if (a) return a; }
    }
  }
  return null;
}

/** E-0350 (D-0792): the needs whose draw a sensible player keeps a shared good for: the leave needs and the wounded's Medicine. */
const RESERVE_NEEDS = ['Food', 'Drink', 'Medicine'] as const;
/** The weekly draw of `good` by a need's items (every merc on it; D-0791's units). */
function needDraw(s: GameState, need: string, good: string): number {
  const items = drawnItems(s, need).filter(i => i.goods.length), n = s.roster.mercs.length; // E-0353: as the engine draws (a dark building: the ration)
  return items.filter(i => i.goods.includes(good)).reduce((a, i) => a + (n / i.goods.length) * itemDrawShare(need, good, goodLevel(s, need, good, i.tier), i.tier), 0); // D-0927, D-0931
}
/**
 * E-0350 (D-0792): a Morale item outside Food and Drink (Wash Day on water, the Herbal bath on herbs) whose good the Food, Drink or
 * Medicine baskets also draw is switched off while the stock cannot cover HABITS.urgentWeeks of their draw plus the item's own, and
 * back on after: with D-0791 a cheap good's luxury item draws it in bulk, and left on it took the Drink ration's water (mercs left
 * over Drink on seeds 6 and 10, E-0350 R2) and the wounded's herbs.
 */
function itemToggleAct(s: GameState, name: string, b: GameState['base']['buildings'][string], n: NodeDef): Act | null {
  const need = n.item!;
  if ((LEAVE_NEEDS as readonly string[]).includes(need) || !n.consumes?.length) return null;
  const goods = n.consumes.filter(g => RESERVE_NEEDS.some(r => r !== need && needDraw(s, r, g) > 0));
  if (!goods.length) return null;
  const on = b.toggles[n.id] !== false;
  const covered = goods.every(g => {
    const reserve = RESERVE_NEEDS.filter(r => r !== need).reduce((a, r) => a + needDraw(s, r, g), 0);
    const own = (isDread(need) ? s.roster.thralls : s.roster.mercs).length * itemDrawShare(need, g, n.tier); // D-0927 (a thrall need: its thralls)
    return (s.stock[g] ?? 0) + (s.base.flows[g]?.made ?? 0) >= HABITS.urgentWeeks * reserve + own;
  });
  if (on === covered) return null;
  return listed(s, { screen: 'building', id: name }, { t: 'toggle', building: name, toggle: n.id, on: covered });
}

/**
 * D-0669, D-0690: the skill a sensible player names on the Inn's Wanted notice: a built building's merc Job nobody on the roster
 * (or met at the Inn) can take, in base order (no Doctor with an Infirmary); else, while the squad is short of fighters, the combat
 * skill the roster holds least; else none (the open table's better odds).
 */
/** E-0355: the Thrall masters the thralls (and a captive waiting to be upgraded) need, beyond the mercs who can master (Intimidation). */
/**
 * E-0362: thralls are on the way: a thrall stands, or the Prison stand with the Warden's place open and captives in the pens.
 * A player plans the Thrall master from then, not from the Torture Chamber: E-0360 held 3-4 thralls on no master 14-28 weeks (the
 * Intimidation hands hired earlier were dismissed as the weakest while no built Job used them, and the Wanted notice waited on the Chamber).
 */
function thrallsAhead(s: GameState): boolean {
  if (!HABITS.mastersAhead) return !!s.base.buildings[TORTURE] && HABITS.thralls !== 'none'; // the E-0355 rule (the A/B)
  if (HABITS.thralls === 'none' || HABITS.ignoreOptional || !s.base.buildings['Prison']) return false;
  return s.roster.thralls.length > 0 || (wardOpen(s) && s.roster.pens.length > 0);
}
/** Built buildings, and the Torture Chamber once thralls are on the way (its Thrall master is a Job the base will need). */
const jobBuildings = (s: GameState): string[] => { const bs = Object.keys(s.base.buildings); return HABITS.mastersAhead && !s.base.buildings[TORTURE] && thrallsAhead(s) ? [...bs, TORTURE] : bs; };
function mastersShort(s: GameState): boolean {
  const j = JOBS[TORTURE]?.[0];
  if (!j || !thrallsAhead(s)) return false;
  return s.roster.mercs.filter(m => canWork(m, j)).length < mastersNeeded(s);
}
/** D-1063: the Control one Thrall master gives: the masters at work's mean (their work at the Torture Chamber), else the best hand who
 *  can master (before the Chamber stands, its base work), x P.captives.controlPerWp; a floor of a Lv 1 hand's. */
function masterControl(s: GameState): number {
  const j = JOBS[TORTURE]?.[0];
  if (!j) return P.captives.controlPerWp;
  const built = !!s.base.buildings[TORTURE], wp = (m: Merc): number => (built ? workerWp(s, m, TORTURE, 0) : workerW(m, j));
  const on = mastersAtWork(s, []), xs = on.length ? on : s.roster.mercs.filter(m => canWork(m, j)).sort((a, b) => wp(b) - wp(a)).slice(0, 1);
  const each = xs.length ? xs.reduce((a, m) => a + wp(m), 0) / xs.length : 0;
  return P.captives.controlPerWp * Math.max(each, P.base.wpBase);
}
/** D-1063 (a sensible human: Control covers the thralls' Defiance): the Thrall masters the thralls need at masterControl each, and with
 *  `pending` one more Lv 1 thrall's (a captive in the pens to be broken). */
function mastersNeeded(s: GameState, pending = s.roster.pens.length > 0): number {
  const d = defianceSum(s) + (pending ? defianceOf({ level: 1 }) : 0);
  return d > 0 ? Math.ceil(d / masterControl(s) - 1e-9) : 0;
}
function seekWanted(s: GameState): string | null {
  const units = [...allUnits(s), ...s.roster.met];
  // E-0355: masters short (one Intimidation merc for 8 thralls, the thrall company with 0-1 masters): the notice names their skill
  const mj = JOBS[TORTURE]?.[0]?.skill;
  if (mj && mastersShort(s) && !s.roster.met.some(m => !m.captive && canWork(m, JOBS[TORTURE]![0]!))) return mj;
  // D-0857: captives wait in the pens and no hand converts one within the habit's weeks: the notice names the wanted order's skill
  if (!wardDepth && wardOpen(s) && s.roster.pens.length && !wardOf(s)) {
    wardDepth++;
    try {
      const order = wardOrders(s)[0], k = order && ORDER_SKILL[order];
      if (k && !wardPick(s, wardHand(s)) && !s.roster.met.some(m => !m.captive && m.skills[k])) return k;
    } finally { wardDepth--; }
  }
  for (const b of Object.keys(s.base.buildings)) for (const j of JOBS[b] ?? []) if (j.kind === 'worker' && j.skill && j.who !== 'thrall' && !units.some(u => canWork(u, j))) return j.skill;
  if (fighterShort(s)) {
    const held = (k: string): number => s.roster.mercs.filter(m => m.battle.some(x => x.skill === k)).length;
    return (['Melee', 'Ranged', 'Magic', 'Spirit'] as const).reduce((a, k) => (held(k) < held(a) ? k : a));
  }
  // E-0368 (D-0937, D-0939: the notice is a free lean): else the Job a better hand would raise most, the built worker Job whose best holder
  // has the lowest star while it is under HABITS.seekStar (the bench saw the notice bought late and almost never naming a skill)
  // ... only while the squad has spare fighters (a work lean on every recruit starved seed 2's squad: hard's odds 4%, gold in debt)
  const fit = s.roster.mercs.filter(m => m.battle.length && m.injuries.length <= HABITS.maxInjuriesToGo).length;
  if (fit < worldSquad(s) + HABITS.seekFighterSpare) return null;
  let best: { k: string; star: number } | null = null;
  for (const b of Object.keys(s.base.buildings)) for (const j of JOBS[b] ?? []) {
    if (j.kind !== 'worker' || !j.skill || isBattleSkill(j.skill)) continue;
    const star = Math.max(0, ...units.map(u => u.skills[j.skill as SkillName]?.star ?? 0));
    if (star < HABITS.seekStar && (!best || star < best.star)) best = { k: j.skill, star };
  }
  return best?.k ?? null;
}
/** Name (or switch off) the Inn's Wanted notice to match seekWanted, once it is bought. */
function seekAct(s: GameState): Act | null {
  const b = s.base.buildings.Inn;
  if (!b || !innSeekOpen(s)) return null;
  const want = seekWanted(s);
  return (b.seek ?? null) === want ? null : listed(s, { screen: 'building', id: 'Inn' }, { t: 'innSeek', skill: want });
}

// ------------------------------------------------------------ production tiles (D-0549): focus a building on what is short

/**
 * The goods a player paints a building's tiles with (D-0549; the old checklist's ticks): it leaves out
 * what is in good supply to focus it: the goods the top goal lacks, a used good under HABITS.stockWeeks of use, a cost
 * material under HABITS.materialStock units, and a next-tier need good under HABITS.itemStock stay ticked; with none of those, everything is ticked (E-0039 r3: the
 * Workshop spread one worker over seven goods and made about 0.1 clay a week while every tier-4 step waited on clay).
 */
function wantedTicks(s: GameState, b: string): Set<string> | null {
  if (b === EMBASSY) return new Set([favourKey(HABITS.embassyFaction)]); // D-1122: the one faction it lobbies
  const bs = s.base.buildings[b]!, goods = unlockedGoods(s, bs), top = wantedGoal(s);
  const wall = new Set(top?.short.includes('goods') ? top.materials : []), now = nowGoods(s), next = wantedGoods(s);
  // the goal's materials, and their recipe inputs while short of what the goal needs made (E-0039 r6)
  for (const g of goods) if (!wall.has(g) && (s.stock[g] ?? 0) < wallNeed(s, g)) wall.add(g);
  const short = (g: string): boolean => {
    const st = s.stock[g] ?? 0, used = useOf(s, g);
    return wall.has(g) || (used > 0 && st < HABITS.stockWeeks * used) || (now.has(g) && st < HABITS.materialStock) || (next.has(g) && st < HABITS.itemStock) || st < winterNeed(s, g); // D-0426: stockpile for the winter
  };
  // D-0426: a halted food good the winter stockpile lacks is made first, beside the goal's own goods
  for (const g of goods) if (!wall.has(g) && (s.stock[g] ?? 0) < winterNeed(s, g)) wall.add(g);
  // a maker of what the goal lacks makes that, plus only what runs out within a couple of weeks
  if (goods.some(g => wall.has(g))) return new Set(goods.filter(g => wall.has(g) || (useOf(s, g) > 0 && (s.stock[g] ?? 0) < HABITS.urgentWeeks * useOf(s, g))));
  const want = goods.filter(short);
  return want.length ? new Set(want) : null;
}
/**
 * D-0549: a player paints each production building's tiles the way the old checklist ran: the wanted goods (wantedTicks), lowest
 * stock first until the make-until target, a tile at a time (the engine's Auto planner, autoPaint, given the wanted goods), on the
 * tiles this week's work reaches. Then buys a tile where 0.5 WP or more of the work would go unused and one more tile would take
 * work (tileAct), then the targets.
 */
function paintAct(s: GameState): Act | null {
  const auto = autoAct(s);
  if (auto) return auto;
  for (const b of Object.values(s.base.buildings)) {
    if (!b.tiles.length || b.auto) continue;
    const want = wantedTicks(s, b.name), wt = weekTiles(s, b.name);
    const { tiles, reach } = autoPaint(s, b, { workers: wt.workers, eff: wt.eff, ...(want ? { goods: unlockedGoods(s, b).filter(g => want.has(g)) } : {}) });
    const i = tiles.findIndex((g, k) => k < reach && g !== b.tiles[k]);
    if (i >= 0) return { at: { screen: 'building', id: b.name }, cmd: { t: 'paint', building: b.name, tile: i, good: tiles[i]! } };
  }
  return tileAct(s) ?? targetsAct(s);
}
/** D-0549: buy the Auto tiles research once it is offered and the gold is spare (past the reserve and the ration base's), then switch every production building to Auto. */
function autoAct(s: GameState): Act | null {
  if (autoNodeReady(s) && s.gold - autoNodeCost().gold >= goldReserve(s) + rationBaseGold(s)) { const a = listed(s, { screen: 'research' }, { t: 'research', building: AUTO_NODE }); if (a) return a; }
  if (!s.base.autoTiles) return null;
  for (const b of Object.values(s.base.buildings)) if (b.tiles.length && !b.auto) { const a = listed(s, { screen: 'building', id: b.name }, { t: 'tileMode', building: b.name, auto: true }); if (a) return a; }
  return null;
}
/** D-0549: buy a tile (in place, on the building card) where 0.5 WP or more goes unused this week and the bought tile would take work, keeping the gold reserve and the ration base's gold. */
function tileAct(s: GameState): Act | null {
  for (const b of Object.values(s.base.buildings)) {
    if (!b.tiles.length) continue;
    const wt = weekTiles(s, b.name);
    if (!wt.plan || wt.plan.unused < HABITS.tileUnused) continue;
    const want = b.auto ? null : wantedTicks(s, b.name), more = { ...b, tiles: [...b.tiles, lastGood(b)] };
    const { reach } = autoPaint(s, more, { workers: wt.workers, eff: wt.eff, ...(want ? { goods: unlockedGoods(s, b).filter(g => want.has(g)) } : {}) });
    if (reach < more.tiles.length) continue; // the new tile would get no work: every good it could make is at its target or short of inputs
    if (s.gold - tilePrice(b) < goldReserve(s) + rationBaseGold(s)) continue;
    const a = listed(s, { screen: 'building', id: b.name }, { t: 'buyTile', building: b.name });
    if (a) return a;
  }
  return null;
}
/**
 * D-0324: make-until targets. A maker of what the top goal lacks makes it until the goal's need is in stock (stock + the
 * shortfall); every other good it may make is made until it holds enough: HABITS.stockWeeks of use, HABITS.materialStock of a
 * cost material, HABITS.itemStock of a next-tier need good. A building with every good at its target idles, so stock no longer
 * piles with nothing to buy (E-0039 r5: stock piled past 10 weeks on 7 of 12 seeds; r6 before targets: coal and stone 220 each).
 */
export function enoughOf(s: GameState, g: string): number {
  return Math.max(enoughBase(s, g), Math.ceil(wallNeed(s, g)));
}
/**
 * Units of `g` the top goal still lacks as stock to aim for: a material it waits on (stock + its shortfall), or a recipe input
 * of one (a unit of the material takes a unit of each input). E-0039 r6: the Mine left iron ore unticked (no use of its own),
 * so the Smithy never smelted iron and every tier-4 step's iron came from the stall.
 */
function wallNeed(s: GameState, g: string): number {
  const top = wantedGoal(s);
  if (!top?.short.includes('goods')) return 0;
  const short = goodsShortWp(s, top);
  if (top.materials.includes(g)) return (s.stock[g] ?? 0) + short / goodValueOf(g);
  const feeds = top.materials.filter(m => GOODS[m]?.sources.some(src => src.recipes.some(r => r.includes(g))));
  return feeds.length ? Math.max(...feeds.map(m => short / goodValueOf(m))) : 0;
}
/** What is enough of a good without the goal (the Jobs read this one: the goal reads the Jobs). */
function enoughBase(s: GameState, g: string): number {
  const used = useOf(s, g);
  return Math.ceil(Math.max(HABITS.stockWeeks * used, nowGoods(s).has(g) ? HABITS.materialStock : 0, wantedGoods(s).has(g) ? HABITS.itemStock : 0, winterNeed(s, g), 1)); // D-0426: the winter stockpile
}
function targetsAct(s: GameState): Act | null {
  for (const b of Object.values(s.base.buildings)) {
    if (!b.tiles.length) continue;
    const at: Target = { screen: 'building', id: b.name };
    for (const g of b.name === EMBASSY ? [favourKey(HABITS.embassyFaction)] : unlockedGoods(s, b)) { // a dimmed tier's goods can't take a target
      const cur = b.targets?.[g], n = b.name === EMBASSY ? Math.ceil(HABITS.embassyHold + decayAt(HABITS.embassyHold)) : enoughOf(s, g); // D-1122: hold the value step
      // re-set when it should make more, or when the target is well above what is enough (a goal bought, use fallen)
      // E-0368: lowered only by more than targetLowerGap units too (x5 seed 1 week 96: iron ore 1 <-> 4 with the goal, for 5,000 picks)
      if (cur == null || n > cur || (n < HABITS.targetSlack * cur && cur - n > HABITS.targetLowerGap)) return { at, cmd: { t: 'makeUntil', building: b.name, good: g, n } };
    }
  }
  return null;
}

// ------------------------------------------------------------ relics, the forge, selling

/**
 * Place the best loose relic in the open empty slot it scores best in (rooms and cells too), from the
 * Stock screen, which lists every placement at once (D-0426 item 5); D-0427: it lists only the slots a relic fits (its Type is
 * asked). D-1022: a room or cell scores by its wants plus what the relic adds to the unit living there (its Skill qualities on
 * skills the unit holds, its Attribute qualities). With no empty slot, a swap that raises a slot's score by HABITS.swapGain or more
 * (the old relic goes back to the stock; every swap raises the total, so swaps cannot loop).
 */
function relicAct(s: GameState): Act | null {
  const loose = s.roster.relics.filter(r => !r.slot);
  // the engine's cheap read first (no projections): peek the Stock screen only when some loose relic has an empty slot or a swap worth it
  if (!loose.some(r => slotFits(s, r).some(f => f.fits && (!f.cur || (f.gain ?? 0) >= HABITS.swapGain)))) return null;
  const at: Target = { screen: 'stock' };
  let best: { act: Act; score: number } | null = null, swap: { act: Act; gain: number } | null = null;
  for (const c of peek(s, at)) {
    if (c.cmd.t !== 'placeRelic') continue;
    const cmd = c.cmd, r = loose.find(x => x.id === cmd.relic);
    if (!r) continue;
    if (relicIn(s, cmd.slot)) { // a swap
      const gain = Number((c.preview as { gain?: number | null } | undefined)?.gain ?? 0);
      if (gain >= HABITS.swapGain && (!swap || gain > swap.gain)) swap = { act: { at, cmd }, gain };
      continue;
    }
    const score = r.star * 10 + slotScore(r, slotWants(s, cmd.slot)) + roomValue(r, slotUnit(s, cmd.slot));
    if (!best || score > best.score) best = { act: { at, cmd }, score };
  }
  return best?.act ?? swap?.act ?? null;
}
/** D-1022: what a room's (cell's) relic adds to the unit living there, in skill levels (an attribute point counts as a fifth of a level: its 5% a point at level ~4); D-0457: the effect is in tenths. 0 for a building's slot. */
function roomValue(r: Relic, m: Merc | undefined): number {
  if (!m) return 0;
  const e = roomEffect(r, m.level);
  return (Object.entries(e.skills).reduce((a, [k, v]) => a + (m.skills[k as SkillName] ? v! : 0), 0) + Object.values(e.attrs).reduce((a, v) => a + v! / 5, 0)) / 10;
}

/** D-0802, D-1096: a Material (or a relic to re-forge) with an order waits on the Forge and will be made (the Forger's place is wanted). */
const forgeReady = (s: GameState): boolean => {
  const d = normDraft(s, s.roster.draft), p = d && forgePreview(s, d);
  return !!p && !HABITS.ignoreOptional && !(p.reforge && p.forger.unit && p.forger.craft <= p.relic!.craftsmanship);
};

/**
 * D-0427, D-0802, D-1096 (relics.md sections 2, 3, 6), a sensible smith: forge the Material the relic request would buy (as its Type), else
 * the most valuable one, as the Type an empty open slot takes (a Type lean one first) that the best Forger works best at; with no Material,
 * re-forge the relic the best Forger would raise most (a star or more). Staffing is jobsAct's (the Forger's place is wanted while something
 * waits: the unit who brings the most skill for the Type). One listed step at a time on the Forge's screen: the order (fm, fr), its Type
 * (fty); a Forger with nothing to forge is taken off (un).
 */
function forgeAct(s: GameState): Act | null {
  if (!forgeOpen(s) || HABITS.ignoreOptional) return null; // BT-011: the ignoring player never forges
  const at: Target = { screen: 'forge' }, d = normDraft(s, s.roster.draft), on = forgerOf(s);
  // E-0357: ranked by the Forgers who can actually come: a unit the wanted Jobs hold above the Forger's place stays there
  const held = desiredJobs(s).prio;
  const home = allUnits(s).filter(u => !awayIds(s).includes(u.id) && (u.id === on?.id || (held.get(u.id) ?? 0) <= HABITS.forgeSlot));
  const rq = s.broker?.relic?.status === 'open' ? s.broker.relic : null, near = rq ? relicNear(s, rq) : [];
  const mat = near.sort((a, b) => b.value - a.value)[0] ?? [...s.roster.materials].sort((a, b) => b.value - a.value || b.star - a.star)[0];
  if (!mat) { // relics.md section 3: re-forge the relic the best Forger raises most
    const gain = (r: Relic): number => bestForger(s, r.type, home).craft - r.craftsmanship;
    const r = [...s.roster.relics].filter(x => gain(x) >= 1).sort((a, b) => gain(b) - gain(a))[0];
    if (r) return d?.relic === r.id ? null : listed(s, at, { t: 'forgeDraft', ...reforgeDraft(r) });
    if (d) return listed(s, at, { t: 'forgeClear' });
    return on ? listed(s, at, { t: 'unassign', unit: on.id }) : null;
  }
  const bySkill = (xs: RelicType[]): RelicType[] => [...xs].sort((a, b) => bestForger(s, b, home).level - bestForger(s, a, home).level);
  // D-0427: slots take only the Types they ask, so forge into a Type an empty open slot takes: a Type lean one first, else the asked Type
  // with the best Forger; with no empty slot, the best Type lean. The request's Material goes to the request's Type
  const asked = new Set(openSlots(s).filter(x => !relicIn(s, x) && !s.roster.relics.some(r => !r.slot && fitsSlot(s, r, x))).flatMap(x => slotAsk(s, x)));
  const leaned = typeLeans(mat).map(l => l.name as RelicType);
  const type = rq && near.includes(mat) ? rq.type : bySkill(leaned.filter(t => asked.has(t)))[0] ?? bySkill([...asked])[0] ?? bySkill(leaned)[0] ?? firstType(mat);
  if (!d || d.material !== mat.id) return listed(s, at, { t: 'forgeDraft', ...firstDraft(mat), type });
  // E-0368: the Type a Forger is ordered for changes only for a Forger a level better (the type and the staffing read each other)
  if (d.type !== type && (rq?.type === type || bestForger(s, type, home).level >= bestForger(s, d.type as RelicType, home).level + HABITS.forgeTypeMargin)) return listed(s, at, { t: 'forgeDraft', ...d, type });
  return null;
}

/** Sell what has no use: in debt, anything (captives, Unknowns, materials, loose relics, then thralls); else relics and materials past the keep counts. */
function sellAct(s: GameState): Act | null {
  const at: Target = { screen: 'market' }, cs = peek(s, at).filter(c => c.cmd.t === 'sell');
  if (!cs.length) return null;
  const ro = s.roster;
  const kindOf = (c: Choice): string => (c.cmd.t === 'sell' ? c.cmd.kind : '');
  if (s.gold < 0) {
    const order = ['captive', 'ticket', 'material', 'relic', 'thrall'];
    const placed = new Set(ro.relics.filter(r => r.slot).map(r => r.id));
    const c = [...cs].filter(x => !(x.cmd.t === 'sell' && placed.has(x.cmd.id))).sort((a, b) => order.indexOf(kindOf(a)) - order.indexOf(kindOf(b)))[0];
    if (c) return { at, cmd: c.cmd };
  }
  // D-0968: not one on the combinator; relics.md section 6: not one the relic request buys (or a Material it would), the cheapest first
  const rq = s.broker?.relic?.status === 'open' ? s.broker.relic : null, wanted = new Set([...(rq ? relicMatches(s, rq) : []), ...(rq ? relicNear(s, rq) : [])].map(x => x.id));
  const loose = ro.relics.filter(r => !r.slot && !(s.inv?.combine ?? []).includes(r.id) && !wanted.has(r.id) && ro.draft?.relic !== r.id).sort((a, b) => thingPrice(a) - thingPrice(b));
  if (loose.length > HABITS.keepRelics) { const c = cs.find(x => x.cmd.t === 'sell' && x.cmd.id === loose[0]!.id); if (c) return { at, cmd: c.cmd }; }
  const mats = [...ro.materials].filter(g => !wanted.has(g.id)).sort((a, b) => a.value - b.value);
  // BT-011: a player who never forges sells every Material
  if (mats.length > (HABITS.ignoreOptional ? 0 : HABITS.keepMaterials)) { const c = cs.find(x => x.cmd.t === 'sell' && x.cmd.id === mats[0]!.id); if (c) return { at, cmd: c.cmd }; }
  return null;
}

// ------------------------------------------------------------ the goal list: research, build, upgrades

export interface Candidate { kind: 'research' | 'build' | 'node' | 'enable'; building: string; node?: string; label: string; score: number; serves?: boolean; ration?: string; prestige: number; gold: number; wp: number; materials: string[]; short: string[]; seed?: SeedBuy | null }
/** D-1103 point 617 (no purchase buys a missing good): the seed units a cost lacks, whole, bought at the stall first (the auto-player's
 *  habit where the purchase bought it before), with their gold now; null when the cost lacks no seed or the stall does not sell it. */
export interface SeedBuy { good: string; qty: number; gold: number }
export function seedBuy(s: GameState, c: { seed?: { good: string; units: number } | null }): SeedBuy | null {
  const short = seedShort(s, c);
  if (!short || !onStall(s, c.seed!.good)) return null;
  const qty = Math.ceil(short - 1e-9);
  return { good: c.seed!.good, qty, gold: stallCost(s, c.seed!.good, qty) };
}

/** Goods the next need tier wants (the items of built need buildings), and the building materials of the next cost rung. */
const WANTED = new WeakMap<GameState, Set<string>>();
const wantedGoods = (s: GameState): Set<string> => memo(WANTED, s, () => wantedGoodsNow(s));
function wantedGoodsNow(s: GameState): Set<string> {
  const out = new Set<string>();
  const top = Math.max(1, ...Object.values(s.base.buildings).map(b => b.tier));
  for (const [b, need] of Object.entries(NEED_OF)) {
    const bs = s.base.buildings[b];
    if (!bs) continue;
    for (const i of needItems(need)) if (i.tier <= bs.tier + 1) i.goods.forEach(g => out.add(g));
  }
  for (const g of tierMaterials(Math.min(4, top + 1))) out.add(g); // D-1136: the next cost tier's materials over every line
  if (HABITS.materialSource) for (const g of tierMaterials(costTier(s))) out.add(g); // D-1140: and the company's own tier's (every purchase at hand pays them)
  for (const g of itemGoods(s)) out.add(g); // D-0993: the battle items' goods, so their makers are researched
  return out;
}
/** Goods of the items the built need buildings serve now (their goods are Morale this week, once made). */
/** A per-state cache: several tasks ask the same question of one state. */
function memo<T>(m: WeakMap<GameState, T>, s: GameState, f: () => T): T { let r = m.get(s); if (r === undefined) { r = f(); m.set(s, r); } return r; }
const SERVED = new WeakMap<GameState, Set<string>>(), UNLOCKED = new WeakMap<GameState, Set<string>>();
const servedGoods = (s: GameState): Set<string> => memo(SERVED, s, () => new Set(Object.values(NEED_OF).flatMap(n => servedItems(s, n).flatMap(i => i.goods))));
/** Goods wanted now: the items served now and the next cost rung's materials. */
function nowGoods(s: GameState): Set<string> {
  const out = servedGoods(s), top = Math.max(1, ...Object.values(s.base.buildings).map(b => b.tier));
  for (const g of tierMaterials(Math.min(4, top + 1))) out.add(g); // D-1136: the next cost tier's materials over every line
  // (D-1140 tried: this tier's materials here too, made to HABITS.materialStock: the Work Yard painted clay over water while Drink ran short)
  return out;
}
/**
 * D-1140: the cost tier's materials the company has no way to get more of: no standing building makes it (a worked building's goods
 * and yields) and the stall does not sell it. Their source is a top buy (materialSource) and its materials are kept (keepsGoods).
 */
const UNMADE = new WeakMap<GameState, Set<string>>();
/** D-1140: the company's own price tier, by its best merc's level (T1 to Lv 6: a T1 company buys T1-priced purchases, whose materials are T1's; a building's tier step to T3 is a T2 purchase). */
const costTier = (s: GameState): number => levelTier(Math.max(1, ...s.roster.mercs.map(m => m.level)));
/** D-1140: the cost tier's materials no standing building makes: a yield of one at a standing building is a top buy (nodeScore), the
 *  stall or not (the walkthrough buys the clay yield at Lv 1: a unit at the stall is 15 gold, the yield makes it for a hand's week). */
function unmade(s: GameState): Set<string> {
  if (!HABITS.materialSource) return new Set();
  return memo(UNMADE, s, () => {
    const top = costTier(s);
    const made = new Set(Object.values(s.base.buildings).flatMap(b => (b.jobs.length ? unlockedGoods(s, b) : [])));
    return new Set(tierMaterials(top).filter(g => !made.has(g)));
  });
}
const unsourced = (s: GameState): Set<string> => new Set([...unmade(s)].filter(g => !onStall(s, g)));
/** D-1140: can a standing building be given a yield of this good (the Work Yard's clay)? Else the stall is its source. */
const yieldable = (s: GameState, g: string): boolean => Object.values(s.base.buildings).some(b => b.jobs.length > 0 && treeOf(b.name).some(n => n.kind === 'yield' && n.good === g));
/** D-1140: a buy that gives an unsourced material a source: its yield at a standing building, or the Market's research and build for one no standing building can yield. */
function materialSource(s: GameState, c: { kind: string; building: string; node?: string }): boolean {
  const un = unsourced(s);
  if (!un.size) return false;
  if (c.kind === 'node') { const n = treeOf(c.building).find(x => x.id === c.node); return n?.kind === 'yield' && !!n.good && un.has(n.good); }
  return c.building === MARKET && (c.kind === 'research' || c.kind === 'build') && [...un].some(g => !yieldable(s, g));
}
/** D-1140: the cheapest material source the goal list holds, whose materials, Prestige and gold every other buy leaves (buyAct, keepsGoods). */
function materialNext(s: GameState): Candidate | null {
  if (!unsourced(s).size) return null;
  const src = candidates(s).filter(c => (c.kind === 'build' || c.kind === 'node') && materialSource(s, c));
  return src.sort((a, b) => a.wp - b.wp || a.gold - b.gold)[0] ?? null;
}
/** Can the base make (or does it hold) this good? */
const makes = (s: GameState, g: string): boolean => (s.stock[g] ?? 0) > 0.5 || memo(UNLOCKED, s, () => new Set(Object.values(s.base.buildings).flatMap(b => unlockedGoods(s, b)))).has(g);
/** Does research of `b` lead to a wanted good (it makes one, or it is a building whose goods some wanted good comes from)? */
const makesWanted = (b: string, wanted: Set<string>): boolean => [...wanted].some(g => GOODS[g]?.sources.some(x => x.building === b));

/**
 * BT-002 (E-0068): a built need building whose first-tier item's goods nobody makes serves nothing (the Mess Hall without a Farm: Morale
 * stays at the Food penalty), so the maker of that good is wanted at once. True for a building that is the source of such a good.
 */
function starvesNeed(s: GameState, building: string): boolean {
  if (building !== 'Mess Hall' && foodBaseDue(s).has(building)) return true; // D-0440: the Farm before the Mess Hall stands
  const made = { has: (g: string): boolean => !!GOODS[g]?.sources.some(x => s.base.buildings[x.building]) };
  for (const [b, need] of Object.entries(NEED_OF)) {
    const bs = s.base.buildings[b];
    if (!bs || !['Food'].includes(need)) continue; // the one need with a Morale penalty at zero (D-0307)
    const items = needItems(need).filter(i => i.tier <= bs.tier && i.goods.length);
    if (items.length && !items.some(i => i.goods.every(g => made.has(g)))
      && items.some(i => i.goods.some(g => GOODS[g]?.sources.some(x => x.building === building)))) return true;
  }
  return false;
}

/** An all-in avenue (weight at the focus line) is researched sooner. */
const focusBonus = (b: string): number => (avenueWeight(b) >= HABITS.avenueFocus ? HABITS.avenueFocusBonus : 0);

// ------------------------------------------------------------ battle items (D-0977, D-0978, D-0993)

/** The fighters a sensible player would send: their classes decide which Arsenal groups are worth unlocking. */
const fighterClasses = (s: GameState): Set<string> => new Set(fitFighters(s, true).map(m => m.battle[0]!.skill));
/**
 * D-0978: the Arsenal's nodes. An unlock while some fighter can carry its item (a T3 group: its class on the roster; a T4 softener once
 * the nightmare is open), its goods made at home or held; a tier step while an unlock it opens is wanted.
 */
function arsenalNodeScore(s: GameState, kind: string, n: { id?: string; tier?: number }): number {
  const cls = fighterClasses(s), label = (id: string): string => id.slice('special:'.length);
  const wantedUnlock = (l: string): boolean => {
    const ds = BATTLE_ITEMS.filter(d => d.unlock === l);
    return ds.some(d => (d.who === 'any' || cls.has(d.who)) && (d.tier < 4 || nightmareOpen(s)) && d.goods.every(g => makes(s, g) || !!s.base.buildings.Market || (GOODS[g]?.sources ?? []).some(x => s.base.buildings[x.building]))); // E-0371: the Market stocks an unlocked item's goods
  };
  // D-1005: the counters (T3) are what a hard quest asks: with Hard quests on the board they come before the general buys
  const want = (t: number): number => HABITS.itemUnlockWant + (t >= 3 && hardOpen(s) ? HABITS.counterWantBonus : 0);
  if (kind === 'special' && n.id) return wantedUnlock(label(n.id)) ? want(treeOf(P.items.building).find(x => x.id === n.id)?.tier ?? 1) : 0;
  if (kind === 'tier') {
    const t = Number((n.id ?? 't9').slice(1)), b = s.base.buildings[P.items.building];
    return treeOf(P.items.building).some(x => x.kind === 'special' && x.tier === t && !(b?.nodes[x.id]) && wantedUnlock(label(x.id))) ? want(t) - 5 : 0;
  }
  return 0;
}

/**
 * D-0993: the goods a sensible player wants for battle items once the Arsenal stands: those of the items a roster fighter can carry,
 * up to one tier past the Arsenal's (a T4 softener once the nightmare is open), so their makers and yields are researched and made.
 */
const ITEM_GOODS = new WeakMap<GameState, Set<string>>();
const itemGoods = (s: GameState): Set<string> => memo(ITEM_GOODS, s, () => {
  const b = s.base.buildings[P.items.building];
  if (!b) return new Set<string>();
  const cls = fighterClasses(s);
  return new Set(BATTLE_ITEMS.filter(d => (d.who === 'any' || cls.has(d.who)) && d.tier <= b.tier + 1 && (d.tier < 4 || nightmareOpen(s))).flatMap(d => d.goods));
});

/**
 * The items worth trying on a merc for this card: what it can carry, less the ones the card gives no use. R99: a T3 counter (coating,
 * charm, ward scroll, bomb) only for its mod on the card (it does nothing elsewhere), a T4 item for its elite mod, the Map with a check on the line.
 */
function itemTries(s: GameState, q: GameState['quest']['board'][number], m: Merc, _squad: string[]): BattleItemDef[] {
  const out: BattleItemDef[] = [], mods = new Set(q.mods as string[]);
  for (const d of unlockedItems(s)) {
    if (!canCarry(m, d)) continue;
    if (d.mod && !mods.has(d.mod)) continue;
    if (d.effect === 'soften' && q.elite !== d.elite) continue;
    if (d.effect === 'map' && !q.nodes.some(x => x.kind === 'check')) continue;
    out.push(d);
  }
  return out;
}

/**
 * D-0993: the pack a sensible player brings, read on the ring (the shown odds count the pack). E-0371: the whole pack, not merc by
 * merc: a nightmare's softener first (D-0990: it works for the whole squad), then every other merc's best item with the rest packed
 * (two passes of swaps, so two answers that only win together are found; a lone item on a card at 2% moves nothing), then each item
 * kept only while its own share of the odds adds HABITS.itemMinGain and, times the pay, covers HABITS.itemCostShare of its goods'
 * value. An item the stock cannot cover after the rest of the pack is skipped (canPack).
 */
export function packFor(s: GameState, q: GameState['quest']['board'][number], squad: string[]): { items: Record<string, string>; win: number; empty: number } {
  const runs = HABITS.finalistRuns, empty = estimateQuest(s, q, squad, runs).win;
  if (!itemSlots(q) || !arsenalOpen(s) || !unlockedItems(s).length) return { items: {}, win: empty, empty };
  if (q.difficulty === 'easy' && empty >= HABITS.easyPackBelow) return { items: {}, win: empty, empty }; // D-1001: an easy quest won anyway goes empty
  const ms = squad.map(id => s.roster.mercs.find(m => m.id === id)!).filter(Boolean);
  const odds = (items: Record<string, string>): number => estimateQuest(s, q, squad, runs, items).win;
  const items: Record<string, string> = {};
  const soft = q.elite ? ms.find(m => unlockedItems(s).some(d => d.elite === q.elite && canCarry(m, d) && canPack(s, q, m.id, d, items).ok)) : undefined;
  if (soft) items[soft.id] = unlockedItems(s).find(d => d.elite === q.elite && canCarry(soft, d))!.id;
  // the starts a player tries first: the softener alone, every merc an item that answers the card (else a general one), every merc a
  // general one; the swaps begin from the best of them
  const fill = (pick: (m: Merc, tries: BattleItemDef[]) => BattleItemDef | undefined): Record<string, string> => {
    const out = { ...items };
    for (const m of ms) {
      if (m === soft) continue;
      const d = pick(m, itemTries(s, q, m, squad).filter(x => canPack(s, q, m.id, x, out).ok));
      if (d) out[m.id] = d.id;
    }
    return out;
  };
  const general = ['whetstone', 'jack', 'draught', 'bandages'];
  const starts = [{ ...items },
    fill((m, ts) => ts.find(x => x.effect !== 'soften' && answers(s, q, x, m.id).counters.length) ?? ts.find(x => x.effect !== 'soften' && answers(s, q, x, m.id).helps.length) ?? ts.find(x => general.includes(x.id))),
    fill((_m, ts) => general.map(g => ts.find(x => x.id === g)).find(Boolean))];
  let win = -1;
  for (const st of starts) { const w = Object.keys(st).length ? odds(st) : empty; if (w > win) { win = w; for (const k of Object.keys(items)) delete items[k]; Object.assign(items, st); } }
  for (let pass = 0; pass < 2; pass++) {
    let moved = false;
    for (const m of ms) {
      if (m === soft) continue;
      const rest = { ...items }; delete rest[m.id];
      let best = { id: items[m.id] ?? null as string | null, win };
      for (const d of [null, ...itemTries(s, q, m, squad)]) {
        if ((d?.id ?? null) === (items[m.id] ?? null)) continue;
        if (d && !canPack(s, q, m.id, d, rest).ok) continue;
        const w = odds(d ? { ...rest, [m.id]: d.id } : rest);
        if (w > best.win + 1e-9) best = { id: d?.id ?? null, win: w };
      }
      if (best.id !== (items[m.id] ?? null)) { moved = true; if (best.id) items[m.id] = best.id; else delete items[m.id]; win = best.win; }
    }
    if (!moved) break;
  }
  // the pay gate, item by item on its own share: the weakest item goes first while it does not pay its goods
  for (;;) {
    let worst: { id: string; win: number; short: number } | null = null;
    for (const m of ms) {
      const it = items[m.id];
      if (!it || m === soft) continue;
      const rest = { ...items }; delete rest[m.id];
      const w = odds(rest), gain = win - w;
      const gold = Object.entries(itemCost(s, q, BATTLE_ITEMS.find(d => d.id === it)!)).reduce((a, [g, n]) => a + n * goodValueOf(g) * P.base.wpToGold, 0);
      const short = Math.min(gain - HABITS.itemMinGain, gain * q.budget - HABITS.itemCostShare * gold);
      if (short < 0 && (!worst || short < worst.short)) worst = { id: m.id, win: w, short };
    }
    if (!worst) break;
    delete items[worst.id]; win = worst.win;
  }
  return { items, win, empty };
}

/**
 * D-0968: the Warehouse's nodes: a tier step or a Guild Vaults level while what it saves a week (its +10% effectiveness on decay, read
 * as the Vaults' saving) pays it back within HABITS.vaultPaybackWeeks; the steps to the Combinator and the Combinator while two loose
 * relics fit no open slot (they would sell otherwise).
 */
function warehouseNodeScore(s: GameState, kind: string, n: { id?: string }, cost: number): number {
  const pays = cost <= HABITS.vaultPaybackWeeks * vaultSaving(s) ? HABITS.vaultWant : 0;
  const ct = treeOf(P.inventory.building).find(x => x.id === COMBINE_NODE)?.tier ?? 3;
  if (n.id === COMBINE_NODE) return combineWanted(s) ? HABITS.combineWant : 0;
  if (kind === 'tier') return Math.max(pays, n.id === 't2' ? HABITS.warehouseStep : 0, combineWanted(s) && Number((n.id ?? 't9').slice(1)) <= ct ? HABITS.combineWant : 0); // D-0968: tier 2 undoes the x1.15 on decay
  return pays;
}
/** D-0968: two loose relics no open slot takes (the ones the player would sell). */
const unplaceable = (s: GameState): Relic[] => s.roster.relics.filter(r => !r.slot && !slotFits(s, r).some(f => f.fits && (!f.cur || (f.score ?? 0) > (f.now ?? 0))));
const combineWanted = (s: GameState): boolean => !HABITS.ignoreOptional && unplaceable(s).length >= 2;
/** D-0968: put the two best unplaceable loose relics on the combinator when the gold covers it with two reserves left. */
function combineAct(s: GameState): Act | null {
  if (!combinatorOpen(s)) return null;
  const at: Target = { screen: 'building', id: P.inventory.building }, on = s.inv?.combine ?? [];
  const xs = unplaceable(s).filter(r => !on.includes(r.id)).sort((a, b) => b.craftsmanship - a.craftsmanship);
  const mine = s.roster.relics.filter(r => on.includes(r.id));
  if (on.length >= 2 || !xs.length || mine.length + xs.length < 2) return null;
  const pair = [...mine, ...xs].slice(0, 2) as [Relic, Relic];
  if (s.gold - combineCost(pair[0], pair[1]) < goldReserve(s) * 2) return null;
  return listed(s, at, { t: 'combine', relic: xs[0]!.id, on: true });
}

// ------------------------------------------------------------ consumables (D-0976: the auto-player uses them as a sensible player would)

/** The skill a unit works its Job at (null: no Job, or a Job with no skill). */
const jobSkill = (s: GameState, m: Merc): string | null => { const j = jobOf(s, m.id); return j ? JOBS[j.building]?.[j.job]?.skill ?? null : null; };
/** How much a skill matters to a unit: its fighting skill or its Job's skill most, then by level. */
const skillUse = (s: GameState, m: Merc, k: string): number => (m.battle[0]?.skill === k ? 3 : jobSkill(s, m) === k ? 3 : 0) + (m.skills[k as never] ? (m.skills[k as never] as { level: number }).level / 20 : 0) + (m.thrall || m.captive ? 0 : 0.5);
const levelGain = (t: UseTarget): number => { const x = /(\d+) → (\d+)/.exec(t.odds); return x ? Number(x[2]) - Number(x[1]) : 0; };
/**
 * A sensible player's pick for one stack (null: keep it for later): raise or feed the skill a unit fights or works with; a tome on a
 * merc Morale is not holding back; heal the badly hurt; Exalt the best recruit Unknown; Add a skill where it fills a hole; redo a
 * weak attack; trade attributes on a lopsided unit; the gambles only where they cannot lose (a volatile raise on a skill at its
 * minimum, a volatile Add on a unit with no starred skill). Annul and the cosmetic rerolls are kept (taste, not balance).
 */
function itemPick(s: GameState, it: Stack, ts: UseTarget[]): UseTarget | null {
  const ok = ts.filter(t => t.ok), unit = (t: UseTarget): Merc | undefined => (t.target.unit ? unitOf(s, t.target.unit) : undefined);
  const best = (xs: UseTarget[], f: (t: UseTarget) => number): UseTarget | null => xs.length ? xs.reduce((a, b) => (f(b) > f(a) ? b : a)) : null;
  switch (it.kind) {
    case 'raise':
      if (it.form === 'volatile') return best(ok.filter(t => /no change/.test(t.odds)), t => skillUse(s, unit(t)!, t.target.skill!));
      return best(ok.filter(t => skillUse(s, unit(t)!, t.target.skill!) >= 3), t => skillUse(s, unit(t)!, t.target.skill!));
    case 'skillXp':
      if (it.form === 'random') return best(ok.filter(t => !unit(t)!.captive), t => unit(t)!.level);
      return best(ok.filter(t => levelGain(t) > 0 && skillUse(s, unit(t)!, t.target.skill!) >= 3), t => levelGain(t) * 10 + skillUse(s, unit(t)!, t.target.skill!));
    case 'heal': { // D-1112: the worst injury it heals, once its fee is worth the potion (HABITS.potionUse of its value)
      const fee = (t: UseTarget): number => { const j = unit(t)?.injuries[t.target.injury ?? -1]; return j ? injuryFee(j.star) : 0; };
      return best(ok.filter(t => fee(t) >= HABITS.potionUse * itemGold(it)), t => fee(t) * 100 + unit(t)!.level);
    }
    case 'addSkill':
      if (it.form === 'volatile') return best(ok.filter(t => !/removes one of [A-Z]/.test(t.odds)), t => unit(t)!.level);
      return best(ok.filter(t => !unit(t)!.thrall), t => unit(t)!.level);
    case 'rerollAttack': return best(ok.filter(t => { const m = unit(t)!, b = m.battle[0]; return !!b && !m.thrall && b.mods.length < modal(m.skills[b.skill]?.star ?? 1); }), t => unit(t)!.level);
    case 'attrTrade': return best(ok.filter(t => { const m = unit(t)!, v = Object.values(m.attrs); return !m.captive && Math.max(...v) - Math.min(...v) >= HABITS.attrSpread; }), t => unit(t)!.level);
    default: return null;
  }
}
/** The mod count most often dealt at a skill star (P.fight.modOdds). */
const modal = (star: number): number => { const o = P.fight.modOdds[star] ?? P.fight.modOdds[Math.floor(star)] ?? [100]; return o.indexOf(Math.max(...o)); };
/** D-0976: use the rarest consumable that has a sensible target now (one use a pick; the Inventory's screen, its stack opened). */
function itemAct(s: GameState): Act | null {
  if (!inventoryOpen(s) || HABITS.ignoreOptional) return null;
  for (const it of [...(s.inv?.stacks ?? [])].filter(x => x.n > 0)) {
    const key = itemKey(it), t = itemPick(s, it, itemTargets(s, key));
    if (t) { const a = listed(s, { screen: 'inventory', id: key }, { t: 'useItem', key, ...t.target }); if (a) return a; }
  }
  return null;
}

function researchScore(s: GameState, id: string, wanted: Set<string>, unbuilt: number): number {
  const sec = Object.values(BUILDINGS).find(b => b.name === id)?.category ?? '';
  const injured = s.roster.mercs.some(m => m.injuries.length);
  const prestigeBuilt = Object.keys(s.base.buildings).filter(b => category(b) === 'Prestige').length;
  let v = 10;
  if (id === 'Inn') v = fighterShort(s) || freeRooms(s) > 0 || (HABITS.innForMasters && mastersShort(s)) ? 95 : 50; // D-0352: research the newly gated source of recruits; E-0362: and for its Wanted notice while masters are short
  else if (id === 'Mess Hall') v = 100;
  else if (id === 'Infirmary') v = s.roster.mercs.some(m => m.injuries.length >= 2) ? 98 : injured ? 85 : 55; // healing before fighters run out
  else if (id === 'Captive Yard') v = s.base.buildings[TORTURE] && HABITS.thralls !== 'none' ? (HABITS.thralls === 'many' ? 85 : HABITS.pensWant) : 0; // D-1063: its Warden breaks captives (thralls come only from it), once Control stands
  else if (id === CAPTIVE_MARKET) v = keepsThralls(s) || s.base.buildings[BROKER] ? HABITS.captiveMarketWant : 0; // D-1068: once it keeps thralls; D-1095: or sells captives at the Broker's Hall
  else if (id === BROKER) v = ((s.base.buildings[PIT] && pensOpen(s)) || forgeOpen(s)) && !HABITS.ignoreOptional ? HABITS.brokerWant : 0; // D-1094 point 25: the captive pillar's requests, once the Pit trains; relics.md section 6: or the relic request, once the Forge stands
  else if (id === PIT) v = pensOpen(s) && s.roster.mercs.some(u => u.skills.Intimidation) ? HABITS.pitWant : 0; // D-0428: captives' skill lessons (a Trainer, a merc (D-0845), holds Intimidation)
  // Terror, once there are thralls to level; E-0355: the Torture Chamber once one thrall stands (its masters are the thralls' Discipline)
  else if (id === TORTURE) v = HABITS.thralls !== 'none' && (s.roster.thralls.length >= 1 || s.roster.pens.length >= 1) ? HABITS.tortureWant : 0; // D-1063: Control before the first thrall (captives in the pens)
  else if (NEED_OF[id] && isDread(NEED_OF[id]!)) v = s.roster.thralls.length >= 2 ? 45 : 0; // the thralls' Food and Discipline (Wellbeing is the Captive Yard's)
  // a need whose tier-1 item the base can serve now (no goods, or goods it holds or makes) is Morale for everyone at once
  else if (sec === 'Morale' && NEED_OF[id]) v = needItems(NEED_OF[id]!).some(i => i.tier === 1 && (!i.goods.length || i.goods.some(g => makes(s, g)))) ? 75 : 62;
  else if (sec === 'Prestige') v = prestigeBuilt <= 1 ? 85 : 55;
  // thralls: hands with no wage and no room (balance.md: wanted once a need reaches tier 2; sooner when the rooms are full)
  else if (id === 'Prison' && HABITS.thralls !== 'some') v = HABITS.thralls === 'none' ? 0 : s.roster.mercs.length >= 4 ? 85 : 0; // E-0355: the playstyles
  else if (id === 'Prison') v = freeRooms(s) <= 0 && s.roster.mercs.length >= 6 ? 75 : Object.entries(NEED_OF).some(([b, n]) => !isDread(n) && (s.base.buildings[b]?.tier ?? 0) >= 2) ? 50 : 0;
  // E-0376: a basic need's good out with gold idle: the stall sells it (seeds 3 and 7 sat on 100-400 gold with the linen, water or
  // vegetables out and the Clothing penalty on every merc for weeks, the Market never researched)
  // ... or a halt is forecast (the stall sells food all winter: seed 10 had no Market, 150 gold and a merc leaving over Food in week 11)
  // D-1130: whatever the gold idles: the winter's food lacks what the gatherers will make, and only the stall sells it (seed 2 met its
  // first winter with no Market, 0.8 vegetables and 86 gold, and emptied by week 15 with 200 gold)
  else if (id === 'Market') v = (HABITS.winterStock && winterKeep(s) > 0) || materialSource(s, { kind: 'research', building: id }) ? HABITS.marketOutWant : s.gold > HABITS.pileWeeks * weeklyWages(s) ? ([...rationDraws(s).keys()].some(g => (s.stock[g] ?? 0) < 0.05) || winterKeep(s) > 0 ? HABITS.marketOutWant : 45) : 20;
  // E-0355 (D-0808: Materials drop only once it stands): the Forge once two Prestige buildings stand (+ forgeWant): at the default 10 and
  // the no-hands cut it was researched on 1 of 6 seeds by week 120
  else if (id === FORGE) v = prestigeBuilt >= 2 ? 35 : 0;
  else if (id === P.inventory.building) v = (s.inv?.stacks ?? []).some(x => x.n > 0) ? HABITS.warehouseWant : HABITS.warehouseIdle; // D-0976: it opens the consumables the ladder paid
  else if (id === P.items.building) v = s.base.buildings['War Room'] ? HABITS.arsenalWant : 0; // D-0978, D-0979; E-0371: a planner builds it before the medium card it packs for
  // production: goods served now (or the next cost rung's materials) first; the next need tier's goods later
  else if (sec === 'Gatherers' || sec === 'Workshops') v = starvesNeed(s, id) ? HABITS.starvedNeed : makesWanted(id, nowGoods(s)) ? 60 : makesWanted(id, wanted) ? 35 : 12;
  else if (id === 'Training Ground') v = 25;
  else if (id === EMBASSY) v = (s.base.buildings.Market?.tier ?? 0) >= 2 ? HABITS.embassyWant : 0; // D-1122: factions at the start of T2
  // E-0376 round 5 (D-1050's WALK_OFFICE, D-1053): the walkthrough buys it at Lv 2: its first board needs no hand and an offer's surplus
  // (contracts.surplusWp, about 1 WP a week at Lv 2) pays a T1 price back in about three weeks, so a sensible player opens it right after the Mess Hall
  // (and "finish what it started" does not hold it back: rawCandidates)
  else if (id === 'Contracts Office') v = 80; // D-0409: the second gold avenue; D-0644: cheap, and its first board needs no hand (a Broker's work is paid as gold, D-1019)
  return v - 45 * unbuilt; // finish what it started first
}

/** E-0376 round 5: is a merc's XP bar full and held by Morale (it waits on Morale, not XP)? */
const moraleHeld = (s: GameState): boolean => s.roster.mercs.some(m => { const b = xpBar(m); return b.blocked && b.full && !b.frozen && b.needMorale != null && m.morale < b.needMorale; });
/** E-0376 round 5: a buy that raises every merc's Morale next week: a merc need building's research or build, or a need item to switch on. */
function moraleBuy(s: GameState, c: Candidate): boolean {
  const need = NEED_OF[c.building];
  if (!need || isDread(need)) return false;
  if (c.kind === 'research' || c.kind === 'build') return true;
  if (c.kind !== 'node') return false;
  const n = treeOf(c.building).find(x => x.id === c.node);
  return !!n && n.kind === 'toggle' && !!n.item && (n.consumes ?? []).some(g => (s.stock[g] ?? 0) > 0.5 || makes(s, g));
}

/** Can the Dormitory still add a room at its tier (else only its next tier step makes room)? */
function roomAtTier(s: GameState, b = 'Dormitory'): boolean {
  const d = s.base.buildings[b];
  return !!d && d.rooms.length < ((b === 'Dormitory' ? P.base.dormRooms : P.base.cells)[d.tier] ?? 0);
}
/** E-0355: a thrall company's ('many') housing: cells first, no room or Dormitory step past manyMercs; null: the usual rule. */
function manyHousingRoom(s: GameState, b: string): number {
  if (b === 'Dormitory') return freeRooms(s) <= 0 && s.roster.mercs.length < HABITS.manyMercs && fitsMine(s, 'merc') ? 86 : 0;
  return freeCells(s) <= 0 && fitsMine(s, 'thrall') ? 88 : 0;
}
function manyHousingTier(s: GameState, b: string): number | null {
  if (b === 'Dormitory') return s.roster.mercs.length >= HABITS.manyMercs ? 30 : null;
  return freeCells(s) <= 0 && fitsMine(s, 'thrall') && !roomAtTier(s, b) ? 88 : null;
}
/** Wanted Job slots the baseline staffing leaves empty for want of hands, while no hand sits in a low slot (Jobs waiting for hands). */
const idleBuildings = (s: GameState): number => (baseline(s).spare <= 0 ? baseline(s).waiting : 0);

/**
 * Are a Job's slots all taken in the wanted staffing? A slot copy is worth buying only then (E-0039 r3: the bot bought 13
 * Workshop and 13 Mine slot copies for 2–3 workers, and 5 Smithy copies with no Smith placed, each copy dearer than the last).
 */
function slotFull(s: GameState, b: string, job: number): boolean {
  const key = `${b}#${job}`, open = s.base.buildings[b]?.jobs[job]?.slots ?? 0;
  return [...baseline(s).want.values()].filter(k => k === key).length >= open;
}

/**
 * An upgrade of the War Room or the Contracts Office, scored by the avenue's weight (the player's spec, D-0409,
 * BT-009): a tier step or a special upgrade is worth a set amount times the weight (D-0491: no effectiveness node), weight 0 is never bought; null
 * leaves the node to the general rules (slots and rooms).
 */
function avenueNode(s: GameState, b: string, kind: string, staffed: boolean): number | null {
  const w = avenueWeight(b);
  if (w <= 0) return 0;
  // an avenue building nobody works makes nothing; D-0508, D-0644: the office deals its board unstaffed, and each tier step adds offers and kinds
  const own = staffed || b === 'Contracts Office' ? 1 : 0.3;
  if (kind === 'special') return (HABITS.avenueTier + 4) * w * own;
  if (kind === 'tier') return HABITS.avenueTier * w * own;
  return null;
}


/** E-0357: what one more Guild Vaults level saves a week, in gold: perLevel of the base decay of the gold held and of the stock at the peg. */
function vaultSaving(s: GameState): number {
  const d = P.base.decay, goods = Object.entries(s.stock).reduce((a, [g, q]) => a + Math.max(0, q) * (GOODS[g]?.perishable ? d.perishable : d.goods) * goodValueOf(g), 0);
  return P.base.decaySlow.perLevel * (d.gold * Math.max(0, s.gold) + goods * P.base.wpToGold);
}
function nodeScore(s: GameState, b: string, kind: string, n: { id?: string; good?: string; item?: string; consumes?: string[]; job?: number }, wanted: Set<string>, idle: number, gold = 0, cost = gold): number {
  const cat = category(b), need = NEED_OF[b], bs = s.base.buildings[b]!;
  // D-0760 (E-0340), D-0780, D-1016: a building with its worker place shut (a Morale building serving with nobody in it before its place
  // upgrade, the Market's small stall below its tier) counts as staffed: it is not scored as a dead building's
  const staffed = !hasWorkerJob(b) || staffedBuildings(s).has(b) || placeShut(bs); // D-0857: the Yard's Warden is not its worker (the Keep runs with nobody)
  if (b === P.inventory.building) return warehouseNodeScore(s, kind, n, cost); // D-0968
  if (b === P.items.building) return arsenalNodeScore(s, kind, n); // D-0978
  if (n.id === MEDIUM_NODE) return HABITS.mediumWant; // D-0991; D-1005, D-1006: the board's medium card at tier 1, doable empty (the basic items ease its injuries)
  // D-1006: Hard quests sits at the War Room's tier 3, Nightmare quests at tier 4: the tier steps up to the next board upgrade are the way to it
  const wrTier = (id: string): number => treeOf('War Room').find(x => x.id === id)?.tier ?? 1, stepTo = Number((n.id ?? 't0').slice(1));
  if (b === 'War Room' && kind === 'tier' && (bs.nodes[MEDIUM_NODE] ?? 0) > 0 && !bs.nodes[HARD_NODE] && stepTo <= wrTier(HARD_NODE)) return HABITS.hardWant - 10;
  if (n.id === HARD_NODE) return HABITS.hardWant; // D-0804: the War Room's board upgrades, above its avenue weight (a board card, not a spec)
  if (n.id === NIGHTMARE_NODE) return HABITS.nightmareWant;
  // D-1099 point 17: the Super lean once a reward kind is ticked (its lean then weighs 5x, not 3x), under the board's own upgrades
  if (n.id === SUPER_LEAN_NODE) return s.quest.target.kinds.length ? HABITS.nightmareWant - 20 : 0;
  // D-0804, D-1006: the War Room's steps to the Nightmare quests upgrade's tier: wanted a little below it once Hard quests stands
  if (b === 'War Room' && kind === 'tier' && stepTo <= wrTier(NIGHTMARE_NODE) && (bs.nodes[HARD_NODE] ?? 0) > 0 && !bs.nodes[NIGHTMARE_NODE]) return HABITS.nightmareWant - 10;
  // D-1023: the supplies upgrade once a switched-on good of the building could rise a step (its good in stock or made at home); before the avenues' rule, so the War Room's and the office's wait for a toggle too
  if (n.id === TOGGLE_LIFT(3) || n.id === TOGGLE_LIFT(4)) { const act = activeNodes(s, bs); return staffed && treeOf(b).some(t => t.kind === 'toggle' && !t.item && act[t.id] && bs.toggles[t.id] !== false && (t.consumes ?? []).some(g => (s.stock[g] ?? 0) > 2 || makes(s, g))) ? HABITS.toggleWant : 0; }
  if (AVENUE_OF[b]) { const v = avenueNode(s, b, kind, staffed); if (v != null) return v; } // the gold avenues' upgrades are the player's spec (D-0409)
  // hands are worth a top buy while they come cheap; a room past a few weeks of wages waits behind the Morale buys
  // (a housing tier step is bought once, so its price never holds it back: E-0039 r3, late Jobs waited on the T4 rooms)
  // E-0355: a thrall company's ('many') housing first: cells before rooms, no room or Dormitory step past manyMercs
  if (HABITS.thralls === 'many' && (b === 'Dormitory' || b === 'Prison') && (kind === 'room' || (kind === 'tier' && manyHousingTier(s, b) != null))) return kind === 'room' ? manyHousingRoom(s, b) : manyHousingTier(s, b)!;
  const handsShort = (kind === 'room' || kind === 'tier') && idleBuildings(s) > 0 && (kind === 'tier' || gold <= HABITS.roomWageWeeks * Math.max(10, weeklyWages(s)));
  switch (kind) {
    // more hands: the walk's main wall; above the need tiers while built Jobs wait for hands (E-0039 r2: 23 buildings, 13 hands)
    // D-0813: a room or cell the manpower limit leaves empty is worth nothing yet
    // E-0355: a thrall company ('many') buys cells first and no room past its manyMercs
    case 'room': return !fitsMine(s, b === 'Dormitory' ? 'merc' : 'thrall') ? 0 : b === 'Dormitory' ? (freeRooms(s) <= 0 ? (handsShort ? 86 : 75) : 0) : freeCells(s) <= 0 ? (handsShort ? 82 : 45) : 0;
    // D-1063: a Thrall master place (unlimited, goods and gold) while the masters Control needs (a captive in the pens counted) outnumber the
    // places and a hand who can master is free for it
    case 'slot': if (b === TORTURE) { const places = bs.jobs[n.job ?? 0]?.slots ?? 0, j = JOBS[TORTURE]![0]!; if (places < mastersNeeded(s) && s.roster.mercs.filter(m => canWork(m, j)).length > places) return HABITS.masterPlaceWant; }
      return idle > 0 && staffed && slotFull(s, b, n.job ?? 0) ? (need || cat === 'Prestige' ? 60 : 45) : 0;
    // a staffed need building's next tier opens the next items: the Morale past each tier's levels (D-0300)
    // E-0357: the Market's step to the Guild Vaults' tier while a Vaults level would pay back (the step scored 35 and the Market stood at tier 3 to week 240: no Vault on any seed)
    case 'tier': if (b === P.base.decaySlow.building && n.id === `t${treeOf(b).find(x => x.id === DECAY_NODE)?.tier}` && cost <= HABITS.vaultPaybackWeeks * vaultSaving(s)) return HABITS.vaultWant;
      return b === 'Dormitory' ? (freeRooms(s) <= 0 && fitsMine(s, 'merc') ? (roomAtTier(s) ? 55 : handsShort ? 87 : 78) : 30)
      : b === 'Prison' ? (freeCells(s) <= 0 && fitsMine(s, 'thrall') && !roomAtTier(s, b) ? (handsShort ? 83 : 50) : 25) : need ? (staffed ? 80 : 40) : cat === 'Prestige' ? (staffed ? 50 : 15) : staffed ? 35 : 15; // D-0666: a Prestige step pays no ◆ by itself (+5% Effectiveness, what it opens)
    case 'relic': return s.roster.relics.some(r => !r.slot) ? 45 : 22;
    // D-0690: the Inn's Wanted notice: a mid buy while the base lacks a skill it needs, else a spare one
    case 'special': if (n.id === WARD_NODE) return s.roster.pens.length ? HABITS.wardWant : 0; // D-0857: once the pens hold captives
      if (n.id === PLACE_NODE) return placeWanted(s, b) ? HABITS.placeWant : 0; // D-1016: the place upgrade once the staffing would put a hand there
      if (n.id && /^special:portions\d$/.test(n.id) && need) { const us = isDread(need) ? s.roster.thralls : s.roster.mercs; return us.some(m => m.level < P.roster.maxLevel && xpBar(m).blocked) ? HABITS.liftWant : 25; } // D-0929
      return n.id === DECAY_NODE ? (cost <= HABITS.vaultPaybackWeeks * vaultSaving(s) ? HABITS.vaultWant : 0) : b === FORGE ? forgeUpgradeScore() : n.id === BEDS_NODE ? HABITS.bedsWant : n.id === INN_SEEK_NODE && seekWanted(s) ? 50 : n.id === INN_SEEK_NODE ? 25 : 15; // D-0799: the forge and the beds are upgrades; D-0939: the Race and Gender notices a spare buy (no balance reason)
    case 'yield': return n.good && (rationMakers(s).has(`${b}|yield:${n.good}`) || unmade(s).has(n.good)) ? HABITS.starvedNeed : n.good && servedGoods(s).has(n.good) ? 72 : n.good && itemGoods(s).has(n.good) ? HABITS.itemYieldWant : n.good && wanted.has(n.good) ? 48 : 15; // a served item's good: Morale now; D-0993: a battle item's
    case 'toggle': {
      // a need item whose goods sit in stock is Morale for everyone next week, for a small price (E-0039 r2: games, coal,
      // planks and water piled while their items waited behind tier steps and rooms)
      if (n.item) return (n.consumes ?? []).some(g => (s.stock[g] ?? 0) >= HABITS.itemStock) ? 84 : (n.consumes ?? []).some(g => makes(s, g)) ? 62 : 22;
      // D-0639: an output toggle adds a quarter of a staffed building's output for goods worth half of that: bought once its good is in stock or made at home
      return (n.consumes ?? []).some(g => (s.stock[g] ?? 0) > 2 || makes(s, g)) && staffed ? HABITS.toggleWant : 0;
    }
    default: return 15;
  }
}

/** Every purchase the base could make now or later, scored; `short` lists what it lacks (empty = affordable). */
const CANDS = new WeakMap<GameState, Candidate[]>();
/** Every purchase, scored, with a push toward what the top goal lacks (cached per state: several tasks ask). */
export function candidates(s: GameState): Candidate[] {
  const hit = CANDS.get(s);
  if (hit) return hit;
  // a player weighs a goal by its worth and by how long it takes to reach (E-0039 r3: a top goal 20–30 weeks off while
  // nearer buys waited behind it is not how a player who wants progress chooses)
  const raw = rawCandidates(s), far = new Map<Candidate, number>();
  // D-1079: a leave maker's or the Mess Hall's build is short of gold only below a week's wages (keepsGold's rule), not the reserve
  for (const c of raw) if (c.short.includes('gold') && (c.kind === 'build' || c.kind === 'research' || !!c.ration) && (leaveMaker(s, c) || c.building === 'Mess Hall') && s.gold - c.gold >= weeklyWages(s)) c.short = c.short.filter(x => x !== 'gold');
  for (const c of raw) { far.set(c, HABITS.reachCost * Math.min(HABITS.reachCap, reachWeeks(s, c))); c.score -= far.get(c)!; }
  raw.sort((a, b) => b.score - a.score || a.gold - b.gold);
  const top0 = raw.find(c => c.score + far.get(c)! >= HABITS.minScore), wall = top0?.short ?? [];
  const ahead = top0?.short.includes('goods') ? [top0] : []; // the top goal's goods (pushing every goal's makers spread the hands thin: E-0039 r1)
  const makers = wallMakers(s, ahead), wallGoods = new Set(ahead.flatMap(c => c.materials));
  const idlePrestige = Object.keys(s.base.buildings).some(b => category(b) === 'Prestige' && (JOBS[b] ?? []).length && !staffedBuildings(s).has(b));
  const pinch = foodPinch(s), base = foodBaseDue(s);
  const held = moraleHeld(s);
  let stallWanted: Set<string> | undefined;
  for (const c of raw) {
    // D-0440: D-0449: Food counts from week 1: the Mess Hall and its first item's maker come first (saved for in buyAct)
    // D-1045 (the paper walkthrough: the Library and the Mess Hall first): with the opening's food in stock (2 weeks or more of the draw)
    // the Mess Hall comes before the Farm, its item the Morale that reaches Lv 2; with the food short, the maker first
    if (base.has(c.building) && (c.kind === 'research' || c.kind === 'build')) { const makerFirst = rationWeeks(s, 'Food') < 2; c.score += HABITS.foodBasePush + ((c.building === 'Mess Hall') !== makerFirst ? HABITS.foodMakerFirst : 0); c.serves = true; }
    // D-0449 to D-0452: the first maker of another ration good (water at the Work Yard, herbs, linen and its flax): the stock is a clock
    const ration = rationOf(s, c);
    if (ration) { c.score += HABITS.rationPush[ration] ?? 0; c.serves = true; c.ration = ration; }
    const cat = category(c.building);
    // a Prestige wall pushes what earns Prestige soon: upgrades of a staffed Prestige building, the relic slots, and a new
    // Prestige building only while every built one has its hand (an unstaffed one earns nothing, D-0300)
    // (these earn the Prestige the goal waits on, so saving for the goal never holds them back: `serves`)
    if (wall.includes('Prestige') && c.kind !== 'enable') {
      if (c.building === RELIC_NODE) { c.score += 30; c.serves = true; }
      else if (cat === 'Prestige' && c.kind === 'node' && staffedBuildings(s).has(c.building) && c.score + far.get(c)! > 0) { c.score += 20; c.serves = true; }
      else if (cat === 'Prestige' && c.kind !== 'node' && !idlePrestige) { c.score += 30; c.serves = true; }
    }
    if (makers.has(c.building) && pushes(s, c, wallGoods)) { c.score += HABITS.wallPush; c.serves = true; }
    // D-0426: Food short of the winter stockpile or eaten faster than made: another hand on its maker (a slot copy, the building), or the Market (food all winter)
    if (pinchSource(s, c)) { c.score += HABITS.wallPush; c.serves = true; }
    if (materialSource(s, c)) c.serves = true; // D-1140: a material's source is never held back by saving for another goal
    if (held && moraleBuy(s, c)) { c.score += HABITS.moraleWallPush; c.serves = true; }
    // E-0376 round 5 gate: the board's Medium card is the row's weekly quest in T1-T2 (balance-numbers.md key table), so saving for another
    // goal never holds its upgrade back (seed 3 quested easy for 15 weeks while its gold waited on other goals)
    if (c.node === MEDIUM_NODE) c.serves = true;
    // E-0376 round 5 (D-1050's WALK_OFFICE: the walkthrough builds the Contracts Office at Lv 2 and counts its side incomes, about 40% of T1's
    // progress): once researched, its build ranks above the Morale and winter buys and is saved for (seed 3 researched it in week 2 and never
    // built it, one purchase a week against the paper's two)
    if (c.kind === 'build' && c.building === 'Contracts Office') { c.score += HABITS.officeBuildPush; c.serves = true; }
    if (wall.includes('goods') && c.building === 'Market' && c.kind !== 'node') { c.score += 20; c.serves = true; }
    // D-1138: a stall upgrade (or the Market tier step that opens one) is worth it when it opens a good the company wants and does not make:
    // the wall's goods, a ration it draws with no maker at work, the food pinch's, a pack's
    if (c.building === MARKET && c.kind === 'node' && marketTierServes(s, c, stallWanted ??= stallWants(s, wallGoods))) { c.score += HABITS.wallPush; c.serves = true; }
  }
  const out = raw.filter(c => c.score + far.get(c)! >= HABITS.minScore).sort((a, b) => b.score - a.score || a.gold - b.gold);
  if (!wardDepth) CANDS.set(s, out); // D-0857: not one made inside the Warden's reads (their staffing leaves its place out)
  return out;
}

/**
 * A player's reckoning of how many weeks a purchase is off, from what it lacks: gold at the week's quest pay less wages,
 * Prestige at its recent rise, goods at what the base makes of them (each capped by HABITS.reachCap when nothing comes in).
 */
function reachWeeks(s: GameState, c: Candidate): number {
  if (!c.short.length) return 0;
  const cap = HABITS.reachCap;
  let w = 0;
  const q = s.quest.board.find(x => x.id === s.quest.plan.quest), budgets = s.quest.board.map(x => x.budget).sort((a, b) => a - b);
  const pay = HABITS.questGoldShare * (q?.budget ?? budgets[Math.floor(budgets.length / 2)] ?? 0), net = pay - weeklyWages(s);
  if (c.short.includes('gold')) {
    const need = c.gold - (s.gold - goldReserve(s));
    w = Math.max(w, net > 0 ? need / net : cap);
  }
  if (c.short.includes('Prestige')) {
    const h = s.history.slice(-8), rise = h.length > 1 ? (h.at(-1)!.prestigeHeld - h[0]!.prestigeHeld) / (h.length - 1) : 0;
    const need = c.prestige - prestigeFree(s) + HABITS.prestigeMargin * s.base.prestige.held;
    w = Math.max(w, need / Math.max(rise, HABITS.prestigeRiseFloor)); // Prestige comes in steps a player can take (staff, build, place)
  }
  if (c.short.includes('goods')) {
    const have = coveredWp(s, c.materials, c.wp); // D-1136: each material its share
    const made = c.materials.reduce((a, g) => a + (s.base.flows[g]?.made ?? 0) * goodValueOf(g), 0);
    let gw = made > 0 ? (c.wp - have) / made : HABITS.unmadeWeeks; // nothing made yet: a maker or the Market is a few weeks off
    // E-0039 r5: goods the stall stocks are gold away (the goal's gold plus the shortfall at the stall's price)
    const gpw = stallGoldPerWp(s, c.materials);
    if (gpw != null) gw = Math.min(gw, net > 0 ? Math.max(0, c.gold + goodsShortWp(s, c) * gpw - (s.gold - goldReserve(s))) / net : cap);
    w = Math.max(w, gw);
  }
  return Math.max(0, w);
}
/**
 * Does this buy of a maker building bring the wall's goods closer? Research, Build, a slot; the yield of a
 * wall good; a tier step that a still-locked yield of a wall good waits on (planks and stone open at a maker's tier 2).
 */
function pushes(s: GameState, c: Candidate, goods: Set<string>): boolean {
  if (c.kind !== 'node') return true;
  const n = treeOf(c.building).find(x => x.id === c.node);
  if (!n) return false;
  if (n.kind === 'slot') return spareHands(s) > 0 && slotFull(s, c.building, n.job ?? 0);
  // E-0039 r6: a wall good or one of its recipe inputs (iron ore for iron: the base never smelted iron, the stall sold it all)
  const feeds = (x: string): boolean => goods.has(x) || [...goods].some(g => GOODS[g]?.sources.some(src => src.recipes.some(r => r.includes(x))));
  if (n.kind === 'yield') return !!n.good && feeds(n.good);
  if (n.kind === 'tier') {
    const b = s.base.buildings[c.building]!;
    return treeOf(c.building).some(y => y.kind === 'yield' && y.good && feeds(y.good) && !b.nodes[y.id] && y.tier >= n.tier);
  }
  return false;
}
/** The buildings that make what a goal lacks in goods (its cost materials or its seed). */
/** A Market tier step toward the tier whose standing stock holds a wall good (gold can then buy what the hands make slowly). */
/** D-1138: a Market node opens a wanted good on the stall: its family upgrade's goods, or for a tier step a locked family's goods of that tier. */
function marketTierServes(s: GameState, c: Candidate, goods: Set<string>): boolean {
  const n = treeOf(MARKET).find(x => x.id === c.node);
  if (!n) return false;
  const opens = (family: string, tier: number): boolean => !familyOpen(s, family, tier) && stallFamilies(s).some(f => f.family === family && f.tier === tier && f.goods.some(g => goods.has(g)));
  if (n.kind === 'tier') return stallFamilies(s).some(f => f.tier === n.tier && opens(f.family, f.tier));
  const f = stallFamilies(s).find(x => x.node === n.id);
  return !!f && opens(f.family, f.tier);
}
/** D-1138: the goods the auto-player would buy at the stall: the wall's, the rations it draws and makes none of, the food pinch's, the packs'. */
function stallWants(s: GameState, wall: Set<string>): Set<string> {
  const rations = [...rationDraws(s).keys()].filter(g => (s.base.flows[g]?.made ?? 0) <= 1e-9);
  return new Set([...wall, ...rations, ...foodPinch(s), ...itemGoodsNeed(s).keys()].filter(g => goodFamily(g)));
}
function wallMakers(s: GameState, goals: Candidate[]): Set<string> {
  const out = new Set<string>();
  for (const c of goals) {
    if (!c.short.includes('goods')) continue;
    // the makers of its materials, and the makers of their recipes' inputs while those run low (planks need wood)
    for (const g of c.materials) for (const src of GOODS[g]?.sources ?? []) {
      out.add(src.building);
      for (const x of src.recipes[0] ?? []) if ((s.stock[x] ?? 0) < c.wp) for (const s2 of GOODS[x]?.sources ?? []) out.add(s2.building);
    }
  }
  return out;
}

/** D-0367: while the ladder's first rungs are unpaid, what opens or builds a Prestige source ranks higher (E-0068: the bot values the visible goal). */
/**
 * A Prestige building's research or build is pushed while the ladder's first rungs are unpaid and, B5 loop 2 (E-0158), while gold
 * piles (past the reserve and HABITS.pileWeeks of wages): the next rung waits on Prestige, so a player with gold to spare adds a
 * Prestige source (E-0155 by hand: 16 weeks at "Next ◆58", 1,888 gold idle, the Garden never researched).
 */
const ladderPush = (s: GameState, building: string): number =>
  (category(building) === 'Prestige' && (rungsPaid(s) < HABITS.ladderPushRungs || (HABITS.idlePrestigePush && s.gold - goldReserve(s) > HABITS.pileWeeks * weeklyWages(s))) ? HABITS.ladderPush : 0);

/** E-0350 R6 (D-0794): Prestige buildings researched or built that nobody works (no worker, or researched but not built). */
function unstaffedPrestige(s: GameState): string[] {
  const out: string[] = [];
  for (const e of s.base.prestige.entries) if (e.kind === 'research' && !e.disabled && category(e.building) === 'Prestige' && !s.base.buildings[e.building]) out.push(e.building);
  for (const b of Object.values(s.base.buildings)) {
    if (category(b.name) !== 'Prestige') continue;
    if (!(JOBS[b.name] ?? []).some(j => j.kind === 'worker')) continue;
    // nobody worked it last week (read from the week's resolution, not the Jobs as they stand: the plan moving a worker in or out
    // must not flip the goal and move the worker back, E-0350 R6: seed 1 week 47 looped a Curator between the Museum and the Tavern)
    // D-1140: a worker who worked it while the base was dimmed made nothing, but it is staffed: read the week's work lines (seed 5, week
    // 49: the dip took the Garden's, Guild Hall's and Museum's research as unstaffed, their staffed buildings stayed dark to week 60)
    const worked = HABITS.prestigeRevive && s.report ? s.report.work.some(w => w.building === b.name) : (s.base.output[b.name] ?? 0) > 0;
    if (!worked) out.push(b.name);
  }
  return out;
}
/**
 * E-0350 R6 (D-0794): a sensible player opens a Prestige building only when it can staff it: not while one it has stands with an
 * empty worker place, nor while Prestige in use plus this research's cost would pass the Prestige held with this week's squad away
 * (D-0666: an unstaffed Prestige building holds nothing). The trap seed opened seven in weeks 5-15 with 8 mercs, 2 away each week.
 */
function prestigeOpenBlocked(s: GameState, cost: number, heldAway: number): boolean {
  if (!HABITS.staffBeforePrestige) return false;
  // D-1140: a researched Prestige building a dip switched off is still one it opened and has not staffed (seed 6 researched seven, two
  // a winter: each dip switched the waiting ones off, so the next spring's research saw none waiting; the seven held every other
  // research 315 down, "finish what it started", from week 33 to 60)
  const off = HABITS.prestigeRevive ? s.base.prestige.entries.filter(e => e.kind === 'research' && e.disabled && category(e.building) === 'Prestige' && !s.base.buildings[e.building]).length : 0;
  if (unstaffedPrestige(s).length + off > HABITS.prestigeAhead) return true; // one unstaffed Prestige building may stand ahead (E-0350 R6: none slowed the healthy ladders, rungs 22 / 32 at 60 / 120)
  if (!HABITS.prestigeAwayCheck) return false;
  const inUse = s.base.prestige.entries.reduce((a, e) => a + (e.disabled ? 0 : e.cost), 0);
  return inUse + cost > heldAway;
}

function rawCandidates(s: GameState): Candidate[] {
  const out: Candidate[] = [], wanted = wantedGoods(s);
  const free = prestigeFree(s), reserve = goldReserve(s);
  // keep free what a dip could take: a share of held, plus what Prestige buildings worked by this week's squad hold (their slots idle)
  // (read from the wanted Jobs, never the Jobs as they stand, so the goal holds still while units move)
  const goersAt = new Set(s.quest.plan.squad.map(id => baseline(s).want.get(id)?.split('#')[0]).filter((b): b is string => !!b && category(b) === 'Prestige'));
  const margin = Math.floor(HABITS.prestigeMargin * s.base.prestige.held + [...goersAt].reduce((a, b) => a + (s.base.prestige.sources[b] ?? 0), 0));
  const heldAway = s.base.prestige.held - [...goersAt].reduce((a, b) => a + (s.base.prestige.sources[b] ?? 0), 0); // D-0794: held with this week's squad away
  // E-0362: "finish what it started" counts only a researched building that can be built: a research dimmed by a Prestige shortfall
  // cannot (seed 2's thrall company held 3 dimmed ones from week 27 and never researched the Torture Chamber, 4 thralls on no master)
  const unbuilt = buildable(s).filter(b => !HABITS.buildableOnly || !s.base.prestige.entries.some(e => e.kind === 'research' && e.building === b && e.disabled)).length, foodBase = foodBaseDue(s); // D-0440: the food base is not held back by "finish what it started"
  const spare = spareHands(s), idle = spare;
  // manpower (the walk's main wall): a new building with a Job needs a hand to run it
  const hurt = s.roster.mercs.some(m => m.injuries.length >= 2);
  // E-0241: a merc need building is Morale for every merc at once, so a player moves a hand to it (the no-hands cut held the second
  // need building back 20-30 weeks on four seeds in six, Morale 1-2 and over a third of the mercs held by Morale, gold piling)
  const moraleFor = (b: string): boolean => !!NEED_OF[b] && !isDread(NEED_OF[b]!);
  // E-0376 round 5: a merc's bar held by Morale: the merc need buildings' research is not held back by "finish what it started"
  const heldBars = moraleHeld(s);
  // E-0355: the Torture Chamber with thralls standing is not cut either (its masters are the thralls' Discipline; cut, it came about week 80)
  // the Forge neither (its one Forger works only the week a Material waits)
  // E-0376 round 5: the Contracts Office deals its board unstaffed (D-0508), so it needs no hand either
  const hands = (b: string): number => ((JOBS[b] ?? []).some(j => j.kind === 'worker') && !moraleFor(b) && b !== FORGE && b !== 'Contracts Office' && !(b === TORTURE && s.roster.thralls.length) && spare <= 0 ? -HABITS.noHandsCut : 0);
  // a buy that earns Prestige (a Prestige building, its research or tier step) may spend the margin: it raises held
  const lack = (c: { prestige: number; gold: number; wp: number; materials: string[]; seed?: { good: string; units: number } | null }, earns = false, winterOff = 0): string[] => {
    const sh: string[] = [];
    if (c.prestige && c.prestige > free - (earns ? 0 : margin)) sh.push('Prestige');
    // D-1103 point 617: a short seed the stall sells is bought there first (its gold counted here, buyAct's seed buy); one it does not is short
    const sb = seedBuy(s, c), gold = c.gold + (sb?.gold ?? 0);
    if (gold && gold > s.gold - reserve + winterOff) sh.push('gold'); // D-1130: the winter's food source and a room may spend the winter's keep (winterSource)
    if (c.wp > coveredWp(s, c.materials, c.wp) + 1e-9) sh.push('goods'); // D-1136: every material its share (shortOf's rule)
    if (!sb && seedShort(s, c)) sh.push('seed');
    return sh;
  };
  if (libraryOpen(s)) {
    for (const r of researchOpen(s)) {
      if (!r.ready || ignored(r.id)) continue;
      if (category(r.id) === 'Prestige' && prestigeOpenBlocked(s, r.cost, heldAway)) continue; // D-0794
      // E-0362: the thralls' Discipline (the Torture Chamber with thralls standing) is not held back by "finish what it started" either
      const score = researchScore(s, r.id, wanted, foodBase.has(r.id) || rationMakers(s).has(r.id) || r.id === 'Contracts Office' || (heldBars && moraleFor(r.id)) || (r.id === TORTURE && s.roster.thralls.length) ? 0 : unbuilt) + hands(r.id) + ladderPush(s, r.id) + (r.id === FORGE ? forgeWant() : 0);
      out.push({ kind: 'research', building: r.id, label: `research ${r.id}`, score, prestige: r.cost, gold: 0, wp: 0, materials: [], short: lack({ prestige: r.cost, gold: 0, wp: 0, materials: [] }, category(r.id) === 'Prestige') });
    }
  }
  for (const name of buildable(s)) {
    if (ignored(name)) continue;
    if (category(name) === 'Prestige' && HABITS.staffBeforePrestige && unstaffedPrestige(s).filter(b => b !== name).length > HABITS.prestigeAhead) continue; // D-0794: its research is paid; build it, but not ahead of staffing another
    const c = buildCost(name), prod = category(name) === 'Gatherers' || category(name) === 'Workshops';
    out.push({ kind: 'build', building: name, label: `build ${name}`, score: starvesNeed(s, name) ? HABITS.starvedNeed : (prod && !makesWanted(name, wanted) ? 40 : 92) + hands(name) + ladderPush(s, name) + (name === FORGE ? forgeWant() : 0), prestige: 0, gold: c.gold, wp: c.wp, materials: c.materials, short: lack(c, category(name) === 'Prestige', winterSource(s, { kind: 'build', building: name })) });
  }
  for (const b of Object.values(s.base.buildings)) {
    if (ignored(b.name)) continue;
    const act = activeNodes(s, b);
    for (const n of treeOf(b.name)) {
      const st = nodeState(s, b, n, act);
      if (st.blocked && !st.blocked.startsWith('short of')) continue;
      const score = nodeScore(s, b.name, n.kind, n, wanted, idle, st.cost.gold, st.cost.gold + st.cost.wp * P.base.wpToGold);
      out.push({ kind: 'node', building: b.name, node: n.id, label: `${b.name}: ${n.label}`, score, prestige: st.cost.prestige, gold: st.cost.gold + (seedBuy(s, st.cost)?.gold ?? 0), wp: st.cost.wp, materials: st.cost.materials, seed: seedBuy(s, st.cost), short: lack(st.cost, category(b.name) === 'Prestige' && n.kind === 'tier', winterSource(s, { kind: 'node', building: b.name, node: n.id })) });
    }
  }
  // re-enable what a dip made it Disable (no gold: D-0307), before buying more
  for (const e of s.base.prestige.entries) {
    if (!e.disabled || e.week === s.week) continue; // switched off this plan: it stays off until next week (prestigeAct)
    // a need building or the Infirmary comes back first; no margin: it was running before the dip
    const first = !!NEED_OF[e.building] || essential(s, e);
    out.push({ kind: 'enable', building: e.id, label: `enable ${e.label}`, score: first ? 99 : HABITS.enableScore, prestige: e.cost, gold: 0, wp: 0, materials: [], short: e.cost > free ? ['Prestige'] : [] });
  }
  // the relic-slot node lives on the Research screen
  const rn = peek(s, { screen: 'research' }).find(c => c.cmd.t === 'research' && c.cmd.building === RELIC_NODE);
  if (rn) {
    const pv = rn.preview as { prestige: number; gold: number; wp: number; materials: string[] };
    out.push({ kind: 'research', building: RELIC_NODE, label: RELIC_NODE, score: nodeScore(s, 'Library', 'relic', {}, wanted, idle), prestige: pv.prestige, gold: pv.gold, wp: pv.wp, materials: pv.materials, short: lack(pv) });
  }
  return out.sort((a, b) => b.score - a.score || a.gold - b.gold);
}
/** D-0427, D-0802: the forge's pull on the Forge's research and build (none for a player who ignores the forge, BT-011). */
const forgeWant = (): number => (HABITS.ignoreOptional ? 0 : HABITS.forgeWant);
/** D-1096 (relics.md section 8): the Forge's need is gone, so its upgrades are a spare buy (relics.md gives them no effect on a relic). */
const forgeUpgradeScore = (): number => 12;
const goodValueOf = goodValue; // D-0800: materials at the one value the engine pays them at

/** The goal: the top-scored purchase, affordable or not (the bench's "next wanted purchase"). */
export function wantedGoal(s: GameState): Candidate | null {
  return candidates(s)[0] ?? null;
}

/** The act for a candidate on its screen. */
function candidateAct(c: Candidate): Act {
  if (c.kind === 'research') return { at: { screen: 'research' }, cmd: { t: 'research', building: c.building } };
  if (c.kind === 'enable') return { at: { screen: 'research' }, cmd: { t: 'enable', entry: c.building } };
  if (c.kind === 'build') return { at: { screen: 'base' }, cmd: { t: 'build', building: c.building } };
  return { at: { screen: 'research' }, cmd: { t: 'buy', building: c.building, node: c.node! } }; // D-0453: every purchase is on Research
}

/** D-1138: does the stall sell one of the goods a goal lacks (it has no limit, so any of them on the stall covers the shortfall)? */
function smallStockCovers(s: GameState, c: Candidate): boolean {
  return goodsShortWp(s, c) > 0 && c.materials.some(g => onStall(s, g));
}
/** D-1138: the auto-player's lot at the stall: HABITS.stallLot by the Market's tier. */
export const stallLot = (s: GameState): number => HABITS.stallLot[Math.min(HABITS.stallLot.length, s.base.buildings[MARKET]?.tier ?? 1) - 1]!;
/** A buy of `qty` units at the stall as an act (the buyGoods command, outside the choices), or null when it cannot be bought. */
function stallBuy(s: GameState, good: string, qty: number): Act | null {
  return qty >= 1 && !buyWhy(s, good, qty) ? { at: { screen: 'market' }, cmd: { t: 'buyGoods', good, qty } } : null;
}

/** Gold a WP of `materials` costs at the stall now (its cheapest open good), or null when the stall sells none of them. */
export function stallGoldPerWp(s: GameState, materials: string[]): number | null {
  let best: number | null = null;
  for (const g of materials) if (onStall(s, g)) { const v = stallUnit(s, g) / goodValueOf(g); if (best == null || v < best) best = v; }
  return best;
}
/** WP of materials a candidate still lacks. */
export const goodsShortWp = (s: GameState, c: { wp: number; materials: string[] }): number =>
  Math.max(0, c.wp - coveredWp(s, c.materials, c.wp)); // D-1136: every material its share

/**
 * W1 (E-0128): the gold a purchase leaves untouched. What keeps a merc from leaving (the Food ration's maker, a leave need's
 * first ration maker) spends freely; the Mess Hall's build (Morale only) or another need's first ration maker (D-0451: the
 * Hunter's Lodge for herbs, the Market or the Farm as linen's or flax's maker) keeps the leave makers' gold, without its own
 * need's part (the Work Yard's slot copy is the only Drink maker left once the yield stands); every other buy keeps the whole
 * food and drink base's gold (D-0440). E-0126: seed 3's Mess Hall and Market, seed 5's Hunter's Lodge spent the water yield's gold.
 * D-0471: every buy but a leave maker and the pinch's source also keeps the pinch's next source's gold (pinchGold).
 */
function keepGold(s: GameState, c: Candidate): number {
  // D-1079 (the paper's opening: the Library, then the Mess Hall at Lv 1; the starting stock covers the food until its makers): the Mess
  // Hall's build spends freely, as a leave maker does; without it no merc's Morale supports Lv 2 (seed 3 at 50 starting gold built the
  // Contracts Office and the water yield first, never leveled and lost its mercs by week 12)
  if ((c.kind === 'build' || c.kind === 'research') && c.building === 'Mess Hall') return 0;
  if (c.kind === 'build' && c.building === 'Contracts Office' && s.base.buildings['Mess Hall']) return 0; // E-0376 round 5: the income building comes before the leave makers' and the pinch's keep (once the Mess Hall stands)
  const fb = foodBaseGoal(s), foodBuild = (c.kind === 'build' || c.kind === 'research') && foodBaseDue(s).has(c.building);
  if (leaveMaker(s, c)) return 0;
  const next = leaveSource(s, c) ? 0 : pinchGold(s); // W1 review 3 (D-0471): the pinched ration's next source's gold
  if (c.ration || foodBuild) return (fb ? foodMakerGold(s) : 0) + (c.ration === 'Drink' ? 0 : drinkBaseGold(s)) + next;
  return (fb ? foodBaseGold(s) : 0) + drinkBaseGold(s) + next; // once they can be bought (the Library first)
}
/** What keeps a merc from leaving: the Food ration's maker (the food base's, not the Mess Hall) or a leave need's first ration maker (a slot copy is a second hand, not a first maker: seed 10 bought the Work Yard's with the Farm's gold). */
const leaveMaker = (s: GameState, c: { kind: string; building: string; node?: string; ration?: string }): boolean =>
  (!!c.ration && (LEAVE_NEEDS as readonly string[]).includes(c.ration) && !c.node?.startsWith('slot')) || ((c.kind === 'build' || c.kind === 'research') && c.building !== 'Mess Hall' && foodBaseDue(s).has(c.building));
/** Does spending `gold` on this purchase leave the gold reserve and its keepGold? One rule for buyAct and rationAct's makerNow. */
// D-1079: what keeps a merc from leaving (a leave maker) and the Mess Hall keep only a week's wages, not the reserve's weeks and the winter
// fund: at the paper's starting gold (50) the reserve held back the Farm until every merc had left over Food (seed 2, weeks 6-10)
const keepsGold = (s: GameState, c: Candidate, gold: number): boolean =>
  s.gold - gold >= ((leaveMaker(s, c) || c.building === 'Mess Hall') && (c.kind === 'build' || c.kind === 'research' || !!c.ration) ? weeklyWages(s) : goldReserve(s) + keepGold(s, c) - winterSource(s, c));
/** D-1130: the winter's food gold (winterKeep) is the pinch's own: its source (a pinched good maker's slot copy, the Market's research and
 *  build) may spend it, and so may a room, as keepsGoods lets it (a recruit is a hand every source needs: seed 1 held its rooms back in
 *  the autumn and let its recruits go). */
const winterSource = (s: GameState, c: { kind: string; building: string; node?: string }): number => (HABITS.winterStock && (pinchSource(s, c) || (c.building === 'Dormitory' && c.node === 'room')) ? winterKeep(s) : 0);
/**
 * D-0426: the source a Food or Drink pinch (foodPinch) puts first: a slot copy of a pinched good's maker, or the Market (it sells
 * food all winter). One rule for the pinch's push in candidates() and the keep below.
 */
function pinchSource(s: GameState, c: { kind: string; building: string; node?: string }): boolean {
  const pinch = foodPinch(s);
  return pinch.size > 0 && ((c.kind === 'node' && !!c.node?.startsWith('slot') && [...pinch].some(g => GOODS[g]?.sources.some(x => x.building === c.building)) && slotsFilled(s, c.building, c.node)) || (c.building === 'Market' && c.kind !== 'node'));
}
/**
 * D-1130: a slot copy adds a hand only when the staffing fills every slot its Job has now: with one standing empty it feeds nobody (seed 5
 * bought the Farm's third and fourth Farmer slots in its first autumn with one Farmer, 32 gold the winter's vegetables needed).
 */
function slotsFilled(s: GameState, b: string, node: string): boolean {
  if (!HABITS.winterStock) return true;
  const k = Number(node.slice(4)), bs = s.base.buildings[b];
  if (!bs || !Number.isInteger(k)) return true;
  const filled = [...baseline(s).want.values()].filter(v => v === `${b}#${k}`).length;
  return filled >= activeSlots(activeNodes(s, bs), k, b);
}
/**
 * W1 review 3 (D-0471, E-0128): while a Food or Drink ration good is in a pinch, its cheapest next source (pinchSource) that waits
 * only on gold or goods keeps them from every buy that is not a leave maker (keepGold, keepsGoods): what keeps a merc from leaving
 * comes first once the first makers stand too. rationCostGoods kept the wood only for a first maker, so on seed 10 the slot copy,
 * the Mess Hall and a room spent the wood and gold the Market (food all winter) needed; it waited on wood with 600 gold in hand
 * through the halt and a merc left over Food in week 11. null: no pinch, or no source that waits only on gold or goods.
 */
function pinchNext(s: GameState): Candidate | null {
  const src = candidates(s).filter(c => (c.kind === 'build' || c.kind === 'node') && !c.short.includes('Prestige') && pinchSource(s, c));
  return src.sort((a, b) => a.wp - b.wp || a.gold - b.gold)[0] ?? null;
}
/** A buy that itself keeps a merc from leaving is never held back for the pinch's next source: the source itself, or a Food or Drink ration's maker (the Work Yard's slot copy for water too). */
const leaveSource = (s: GameState, c: { kind: string; building: string; node?: string; ration?: string }): boolean =>
  pinchSource(s, c) || (!!c.ration && (LEAVE_NEEDS as readonly string[]).includes(c.ration));
/** The gold pinchNext keeps: its gold while it lacks no goods (one waiting on goods keeps those; gold comes in faster). */
const pinchGold = (s: GameState): number => { const n = pinchNext(s); return n && !n.short.includes('goods') ? n.gold : 0; };
/**
 * Does a buy costing `wp` of `materials` leave the pinch's next source its goods (pinchNext)? Leave makers and the source itself
 * always may, and so does a room: it houses a recruit, a hand every source needs (holding rooms back, seeds 5 and 17 ran short of
 * hands, the Library stood empty, Prestige fell and dimmed the water yield, and mercs left over Drink).
 */
function keepsGoods(s: GameState, c: { kind: string; building: string; node?: string; ration?: string; wp: number; materials: string[] }): boolean {
  if (!c.wp) return true;
  // D-1140: every buy but the source itself leaves an unsourced material's source its materials (the last clay buys the clay yield)
  const mat = materialSource(s, c) ? null : materialNext(s);
  if (mat && c.materials.some(g => mat.materials.includes(g))) {
    const after = { ...s.stock }; for (const { good, units } of materialUnits(c.materials, c.wp)) after[good] = (after[good] ?? 0) - units;
    if (coveredWp({ stock: after }, mat.materials, mat.wp) < mat.wp - 1e-9) return false;
  }
  if (leaveSource(s, c) || leaveMaker(s, c) || (c.building === 'Dormitory' && c.node === 'room')) return true;
  const next = pinchNext(s);
  if (!next || !c.materials.some(g => next.materials.includes(g))) return true;
  // D-1136: what this buy takes of each shared material, against the next goal's share of it
  const after = { ...s.stock }; for (const { good, units } of materialUnits(c.materials, c.wp)) after[good] = (after[good] ?? 0) - units;
  return coveredWp({ stock: after }, next.materials, next.wp) >= next.wp - 1e-9;
}

/** The best affordable purchase; a close top goal holds back what it lacks (the player saves for it). */
function buyAct(s: GameState): Act | null {
  const cs = candidates(s);
  const reserved = new Set<string>();
  const top = cs[0];
  // E-0039 r5: a goal short of goods the stall stocks is saved for in gold like a gold goal (the player buys the goods);
  // before, nothing was saved for it, so gold went elsewhere while the goal waited on what the base makes
  const gpw = top?.short.includes('goods') ? stallGoldPerWp(s, top.materials) : null;
  if (top && top.short.length && (!top.short.includes('goods') || gpw != null)) {
    // save only for a goal a few weeks off at the recent pace (gold: net change + wages; Prestige: held's rise)
    const h = s.history.slice(-4), weeks = Math.max(1, h.length), before = s.history.at(-1 - h.length);
    const goldIn = h.length ? (h.at(-1)!.gold - (before?.gold ?? P.start.gold)) / weeks + weeklyWages(s) : 0;
    const presIn = h.length ? (h.at(-1)!.prestigeHeld - (before?.prestigeHeld ?? 0)) / weeks : 0;
    const gaps = [
      top.short.includes('gold') || gpw != null ? (top.gold + (gpw ?? 0) * goodsShortWp(s, top) - s.gold) / Math.max(1e-9, goldIn) : 0,
      top.short.includes('Prestige') ? (top.prestige - prestigeFree(s)) / Math.max(1e-9, presIn) : 0,
    ];
    if (Math.max(...gaps) <= HABITS.saveWeeks) { top.short.forEach(x => reserved.add(x)); if (gpw != null) reserved.add('gold'); }
  }
  // E-0039 r6: Prestige comes slowly (it rises a few points a week), so a goal short of it always holds back other Prestige
  // buys but those that earn Prestige; spent a point at a time on slots, a slow riser never reached a 4-point re-enable
  if (top?.short.includes('Prestige')) reserved.add('Prestige');
  // D-0440: the food base is saved for however far off (past HABITS.saveWeeks): its Prestige, and below its gold nothing else buys
  const fb = foodBaseGoal(s);
  if (fb?.short.includes('Prestige')) reserved.add('Prestige');
  const mat = materialNext(s); // D-1140: an unsourced material's source keeps its Prestige and gold from every other buy (its materials: keepsGoods)
  for (const c of cs) {
    if (c.short.length) continue;
    if ((c.gold > 0 && !keepsGold(s, c, c.gold)) || !keepsGoods(s, c)) continue;
    if (mat && c !== mat && !materialSource(s, c) && ((c.prestige > 0 && c.prestige > prestigeFree(s) - mat.prestige) || (c.gold > 0 && s.gold - c.gold < mat.gold))) continue;
    // D-1079: a research holds Prestige until its building stands: a player researches what it can build now (its build's gold kept), not
    // every root at once (seed 3 researched nine in week 2, its Prestige full, and the water yield waited to week 10)
    if (c.kind === 'research' && category(c.building) !== 'Prestige' && !keepsGold(s, c, buildCost(c.building).gold)) continue;
    // saving for the goal holds back other buys of what it lacks, except buys that make its goods (or earn its Prestige)
    if (c !== top && !c.serves && ((reserved.has('gold') && c.gold > 0) || (reserved.has('Prestige') && c.prestige > 0 && category(c.building) !== 'Prestige'))) continue;
    if (c.seed) { const a = stallBuy(s, c.seed.good, c.seed.qty); if (a) return a; continue; } // D-1103 point 617: the seed at the stall first, then the yield
    const act = candidateAct(c);
    if (find(peek(s, act.at), act.cmd)) return act;
  }
  return null;
}

// ------------------------------------------------------------ the units' sink: Skill Star-up (D-0308, D-0468, D-0474)

/**
 * D-0474: a player who grows the units it keeps: raises the star of a used skill (lessonWeight 2+: the unit's Job skill or a battle
 * skill it fights with) whose BASE level is within HABITS.starUpCapGap of its star cap (the star is what holds it back), the cheapest
 * step first, the Job's skill on a tie. The gold kept: the gold reserve, the ration base's, a pinch's next source's and
 * HABITS.starUpKeepWeeks of wages, and the top goal's: always for a skill short of its cap (spare gold only), only while the player
 * saves for that goal (short of gold) for a skill at its cap (the star stops it now: bought like a goal). Goods: the top goal's own
 * materials stay (its WP on top of the step's), and a pinch's next source keeps its goods. Before the gold levels: they pay back gold,
 * this grows the units (D-0468).
 */
function starUpAct(s: GameState): Act | null {
  if (!starUpOpen(s)) return null;
  const top = candidates(s)[0];
  const base = goldReserve(s) + rationBaseGold(s) + pinchGold(s) + HABITS.starUpKeepWeeks * weeklyWages(s);
  let best: { m: Merc; r: StarUpRow; w: number; capped: boolean } | null = null;
  for (const m of allUnits(s)) for (const r of starUpRows(s, m)) {
    if (r.why) continue;
    const w = lessonWeight(s, m, r.skill), lv = baseLevel(m, r.skill), cap = starCap(r.from), capped = lv >= cap;
    if (w < 2 || lv < cap - HABITS.starUpCapGap) continue;
    if (s.gold - r.cost.gold < base + (top && (!capped || top.short.includes('gold')) ? top.gold : 0)) continue;
    if (top && top.wp > 0 && top.materials.some(g => r.cost.materials.includes(g)) && shortOf(s, { ...r.cost, gold: 0, wp: r.cost.wp + top.wp }).length) continue;
    if (!keepsGoods(s, { kind: 'node', building: P.starUp.building, node: 'starUp', wp: r.cost.wp, materials: r.cost.materials })) continue;
    if (!best || Number(capped) > Number(best.capped) || (capped === best.capped && (r.cost.gold < best.r.cost.gold || (r.cost.gold === best.r.cost.gold && w > best.w)))) best = { m, r, w, capped };
  }
  return best ? listed(s, { screen: 'merc', id: best.m.id }, { t: 'starUp', unit: best.m.id, skill: best.r.skill }) : null;
}

// ------------------------------------------------------------ the gold sink: gold levels (D-0453, D-0491, D-1018)

/**
 * D-0453, D-1018: with gold the goal does not need (past the top goal's gold, the gold reserve, the ration base's gold and
 * HABITS.boostKeepWeeks of wages), buys the production gold level (gold only) that pays back fastest at last week's production,
 * within HABITS.boostPaybackWeeks. After every other buy (the Market's included), so it only sinks what is left.
 */
function boostAct(s: GameState): Act | null {
  const at: Target = { screen: 'research' }, cs = peek(s, at).filter(c => c.cmd.t === 'boost');
  if (!cs.length) return null;
  const top = candidates(s)[0];
  const keep = goldReserve(s) + rationBaseGold(s) + (top?.gold ?? 0) + HABITS.boostKeepWeeks * weeklyWages(s);
  const best = cs.map(c => ({ c, gold: Number(c.preview?.gold ?? 0), pb: c.preview?.payback as number | null | undefined }))
    .filter(x => x.pb != null && x.pb <= HABITS.boostPaybackWeeks && s.gold - x.gold >= keep)
    .sort((a, b) => a.pb! - b.pb! || a.gold - b.gold)[0];
  return best ? { at, cmd: best.c.cmd } : null;
}

/**
 * E-0355 (D-0491): gold levels (+5% a building's output a level; a Prestige building's capped at 5 a named step) were never bought in
 * 240 weeks while gold idled on half the late seed-weeks. With gold the goal does not need (as boostAct keeps), a player buys the
 * cheapest level on a staffed Prestige building (31 x its work is Prestige held: rungs, so manpower) or a staffed need building (its
 * service is Morale), after the production gold levels. D-1018: a level holds Prestige too, so only with Prestige to spare (past the top
 * goal's and the margin a player keeps free, as every Prestige-held buy: it never dims the base).
 */
function goldLevelAct(s: GameState): Act | null {
  const at: Target = { screen: 'research' }, cs = peek(s, at).filter(c => c.cmd.t === 'goldLevel');
  if (!cs.length) return null;
  const top = candidates(s)[0], staffed = staffedBuildings(s);
  // idle gold only (past pileWeeks of wages, as the Market's spare-gold stock buys): bought from any gold past the goal's, levels took
  // 90-140 gold a week in weeks 1-60 from the Market's goods and rungs did not rise (E-0355 round 1)
  const keep = goldReserve(s) + rationBaseGold(s) + (top?.gold ?? 0) + HABITS.pileWeeks * weeklyWages(s);
  const spare = prestigeFree(s) - (top?.prestige ?? 0) - HABITS.prestigeMargin * s.base.prestige.held;
  const best = cs.map(c => ({ c, b: c.cmd.t === 'goldLevel' ? c.cmd.building : '', gold: Number(c.preview?.gold ?? 0), pr: Number(c.preview?.prestige ?? 0) }))
    .filter(x => staffed.has(x.b) && (category(x.b) === 'Prestige' || !!NEED_OF[x.b]) && s.gold - x.gold >= keep && x.pr <= spare)
    .sort((a, b) => a.gold - b.gold || a.b.localeCompare(b.b))[0];
  return best ? { at, cmd: best.c.cmd } : null;
}

// ------------------------------------------------------------ the Market and the War Room

/**
 * Buys at the stall, the small stock with no Trader moved (D-0329): the goods the top goal lacks, a used good the base is out
 * of; with spare gold, stock and Unknowns (recruits while rooms are free, captive tickets while a pen is free); premium tickets with the gold past the goal's,
 * only for what the base can house (a recruit a free room, a captive ticket a free pen (D-0428), a relic an empty slot, a material a spare
 * locker place).
 */
/**
 * E-0371: the goods a player keeps for battle items: for each item a roster fighter can carry (a softener only for a nightmare on the
 * board), twice its upkeep on the board's dearest medium or harder card (HABITS.itemPacks packs' worth).
 */
function itemGoodsNeed(s: GameState): Map<string, number> {
  const out = new Map<string, number>(), qs = s.quest.board.filter(q => itemSlots(q));
  if (!qs.length || !arsenalOpen(s)) return out;
  const fighters = fitFighters(s, true);
  for (const d of unlockedItems(s)) {
    if (!fighters.some(m => canCarry(m, d))) continue;
    if (d.effect === 'soften' && !qs.some(q => q.elite === d.elite)) continue;
    for (const q of qs) for (const [g, n] of Object.entries(itemCost(s, q, d))) out.set(g, Math.max(out.get(g) ?? 0, HABITS.itemPacks * n));
  }
  return out;
}
function marketAct(s: GameState): Act | null {
  const goods = stallGoods(s); // D-1138: the stall's open goods, any amount (the auto-player buys in lots of HABITS.stallLot)
  if (!goods.length) return null;
  const spare = s.gold - HABITS.pileWeeks * weeklyWages(s), used = usedGoods(s), lot = stallLot(s);
  // the goods the top goal lacks (E-0039 r2: gold buys the bulk the base builds with, D-0308), keeping the goal's own gold
  const goal = wantedGoal(s), lacks = new Set(goal?.short.includes('goods') ? goal.materials : []);
  const saving = goal?.short.includes('gold') ? goal.gold : 0;
  const low = (g: string): boolean => (s.stock[g] ?? 0) < HABITS.stockWeeks * Math.max(0.5, useOf(s, g));
  const packNeed = itemGoodsNeed(s);
  for (const g of goods) {
    const price = stallCost(s, g, lot), have = s.stock[g] ?? 0;
    // E-0371 (the artifact: "gold can still pack a quest"): the goods of the items this board's packs would take, up to two packs' worth
    const pack = Math.ceil((packNeed.get(g) ?? 0) - have - 1e-9);
    if (pack >= 1 && s.gold - stallCost(s, g, pack) >= goldReserve(s)) { const a = stallBuy(s, g, pack); if (a) return a; } // ahead of the goal's saving: a pack turns a lost card into a won one
    // E-0376 round 5 gate: a build material the top goal lacks while the stock holds under one price's worth (wood at 0 held every T1 buy
    // for 7 weeks while gold piled, seed 3) is bought with the gold past the reserve: the goal cannot be bought without it, so its gold waits
    const out = have * goodValueOf(g) < (goal?.wp ?? 0);
    const act = (qty = lot): Act | null => stallBuy(s, g, qty);
    // D-1140: the units the goal still lacks of it, whole (the stall sells any amount: a lot of five at 15 gold a unit took the whole
    // week's quest pay for the 0.35 wood a T1 purchase needs, seed 1)
    const need = (): number => { const u = goal ? materialUnits(goal.materials, goal.wp).find(x => x.good === g)?.units ?? 0 : 0; return Math.max(1, Math.ceil(u - have - 1e-9)); };
    if (HABITS.materialSource && lacks.has(g)) { const q = need(); if (s.gold - stallCost(s, g, q) >= (out ? goldReserve(s) : goldReserve(s) * 2 + (goal?.gold ?? 0))) { const a = act(q); if (a) return a; } }
    else if (lacks.has(g) && s.gold - price >= (out ? goldReserve(s) : goldReserve(s) * 2 + (goal?.gold ?? 0))) { const a = act(); if (a) return a; }
    // a used good the base is out of, keeping the gold a gold-short goal saves (E-0044); D-0458 (D-0456 item 1): a good only a ration
    // whose shortage costs nothing draws (linen before the Laundry) is not a use (X1: the rule held only while the goal saved gold)
    if (used.has(g) && !freeRationOnly(s, g) && have < 1 && s.gold - price >= goldReserve(s) * 2 + saving) { const a = act(); if (a) return a; }
    // spare gold stocks what the base uses and builds with (a cost material up to a few builds' worth)
    if (price <= spare && ((used.has(g) && low(g)) || (nowGoods(s).has(g) && have < HABITS.materialStock))) { const a = act(); if (a) return a; }
  }
  return null;
}

/**
 * D-0426, D-0449 to D-0452: the rations at the Market. A ration good (rationDraws: each basic need's tab goods, from week 1, building
 * or not) whose stock plus last week's making (none of a halted food good in a halt week) is under rationBuyFor of its draw (Hygiene and Clothing once their building stands),
 * or a Food good short of the winter stockpile while a halt is near, is bought at the stall (winter prices too). Food and Drink keep
 * one gold reserve (a merc short of them leaves); the other needs two. Medicine counts every Medicine good (any one heals, D-0451).
 * Before every other buy.
 */
function rationAct(s: GameState): Act | null {
  const draws = rationDraws(s);
  if (!draws.size || !stallGoods(s).length) return null;
  // W1 (E-0128): a need whose first maker can be bought now buys the maker, not a stall bundle (seed 13 paid 100 gold for 5
  // vegetables in week 3 with the Farm's research free and its build 25 gold, and could not buy the water yield until week 8)
  // "can be bought now" is buyAct's own rule (keepsGold): a maker held back by the leave makers' gold does not hold back its stall bundle
  const makerNow = new Set(candidates(s).filter(c => !c.short.length && !c.node?.startsWith('slot') && keepsGold(s, c, c.kind === 'research' ? buildCost(c.building).gold : c.gold)) // a research only with its build's gold (and keep) in hand
    .flatMap(c => [c.ration, (c.kind === 'research' || c.kind === 'build') && c.building !== 'Mess Hall' && foodBaseDue(s).has(c.building) ? 'Food' : undefined])); // the Farm also carries Clothing (flax)
  // B5 (E-0148): the need that runs out soonest first (seed 101 spent its gold on a Food bundle while Drink was the one short this week)
  const cover = (g: string, draw: number): number => ((s.stock[g] ?? 0) + (s.base.flows[g]?.made ?? 0)) / Math.max(1e-9, draw);
  // E-0376: in a halt the halted food first (the stall is its only source; Drink still has its maker)
  const first = (g: string): number => (isHalt(s) && halted(g) ? 0 : 1);
  for (const [g, { need, draw }] of [...draws].sort((a, b) => first(a[0]) - first(b[0]) || cover(a[0], a[1].draw) - cover(b[0], b[1].draw))) {
    if (makerNow.has(need)) continue;
    const made = isHalt(s) && halted(g) ? 0 : s.base.flows[g]?.made ?? 0;
    const weeks = rationBuyFor(s, need);
    if (weeks <= 0) continue;
    const want = Math.max(draw * weeks, need === 'Food' && !HABITS.winterStock ? winterNeed(s, g) * (isHalt(s) ? 1 : 0.5) : 0); // before the halt the base makes most of it; in it the stall is the only source
    // D-1130 (R104): from the forecast, what the winter still lacks once the gatherers' making up to it counts is bought now, at this
    // week's price (before the halt: no ×2), with the gold kept for it
    const winter = winterKeep(s) > 0 && winterBundles(s, g).n > 0;
    if (((s.stock[g] ?? 0) + made >= want && !winter) || (need === 'Medicine' && rationWeeks(s, need) >= weeks)) continue;
    const c = stallBuy(s, g, stallLot(s)), cost = stallCost(s, g, stallLot(s)); // D-1138: a lot of the good, when the stall sells it
    // D-1126: a Food or Drink short of this very week's draw is bought with the winter keep too: the keep is for food, and a merc short now
    // walks before winter comes (seed 7: 128 gold held for a 150-gold winter bundle while the company starved; its free-Food weeks had saved it)
    const starving = (need === 'Food' || need === 'Drink') && (s.stock[g] ?? 0) + made < draw;
    const res = goldReserve(s) - feedKeep(s); // D-1140: the week's Food and Drink keep is this buy's own
    const keep = (need === 'Food' && isHalt(s) && halted(g)) || starving || winter ? res - winterKeep(s) : res * (need === 'Food' || need === 'Drink' ? 1 : 2); // E-0376: the winter bundle's own gold
    if (!c || s.gold - cost < keep) continue;
    // B5 (E-0148): before paying the stall, the Jobs settle (a new maker's hand) and this week's making is read as the Week plan
    // projects it (last week's making knows nothing of a maker built this week)
    if (jobsAct(s)) continue;
    const now = (s.stock[g] ?? 0) + (isHalt(s) && halted(g) ? 0 : projectedMade(s, g));
    if (now >= want && !winter) continue;
    // ... a bundle that only stocks ahead (this week's draw is covered) keeps the gold the other leave need's first maker still
    // costs (seed 101: the Food bundle took the water yield's gold, the yield waited three weeks and a starter left over Drink)
    const other = need === 'Food' ? drinkBaseGold(s) : need === 'Drink' ? (foodBaseGoal(s) ? foodMakerGold(s) : 0) : 0;
    if (now >= draw && s.gold - cost < keep + other) continue;
    // D-1140: the units the rule wants (its weeks of the draw less the stock and this week's making), whole; the winter's lack in lots (winterBundles)
    if (HABITS.materialSource && !winter) return stallBuy(s, g, Math.max(1, Math.ceil(want - now - 1e-9))) ?? c;
    return c;
  }
  return null;
}

/** B5 (E-0148): units of a good this week's home work makes, as the Week plan's preview projects it (Stock's "made"). */
function projectedMade(s: GameState, g: string): number {
  return previewWeek(s).goods.find(x => x.good === g)?.made ?? 0;
}

/** D-1068: the company keeps thralls (its habit allows them and one stands). */
const keepsThralls = (s: GameState): boolean => HABITS.thralls !== 'none' && !HABITS.ignoreOptional && s.roster.thralls.length > 0;
/** D-1068: it wants another captive: it keeps thralls, no captive waits in the pens, a pen is free and its masters' Control holds one more thrall. */
const wantsCaptive = (s: GameState): boolean => keepsThralls(s) && s.roster.pens.length === 0 && freePens(s) > 0 && thrallHandled(s);
/** Once War Room targeting opens: tick recruits (the main gacha, D-0291). */
function targetAct(s: GameState): Act | null {
  if (s.quest.target.kinds.includes('recruit')) return null;
  return listed(s, { screen: 'building', id: 'War Room' }, { t: 'target', kind: 'recruit', on: true });
}

