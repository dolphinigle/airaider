// The balance's TUNABLES: the head of the derivation (docs/design/balance.md section 3 step 3, balance-numbers.md "Which numbers are
// tunable"). Tune a number HERE, never a derived one; `node tools/balance-table.mjs` re-derives everything and lists the indicators.
// Each line says who set it. "moved" notes are the paper tuning of balance pass 1 (E-0376).

export const T = {
  // ---- the production table (designer's walkthrough, 2026-11-18)
  // the designer (D-1051): "a core issue i think is that the 1.0 multiplier on level is making issues everywhere. eg it made the T1-T6 morale table skews too much, etc., Id suggest redoing balancing by trying this: base WP is 1, each additional level adds 0.5?"
  INCREMENT: 0.5,                                            // base WP a level: base = 1 + INCREMENT x (L - 1)
  EFF: { 1: 0.01, 6: 0.12, 11: 0.53, 16: 1.19, 21: 2.5 },   // D-1103 point 4105: the traits' 1 / 2 / 3 / 4 added, Lv 21 as it was (its 5 out of the gold levels). Target Effectiveness at the rows, linear between (designer: 10 / 50 / 120 / 250; D-1100 point 17: Lv 21 is 250%, "fix it"; E-0383 moved 2.4 -> 2.5). D-1103 point 1348, the designer (2026-12-10, D-1103 point 1348): "Eff split: the freed point shoukd mobe to the T21 gold lebels. At low level just make thr eff total lower and well rebalance bazed on that": the sum of the designer's split, Lv 16 115% (the relics' cut, 5 points, left out; was 120), Lv 21 250% (the freed points to the gold levels)
  // the split of each row's target over its sources (designer 2026-11-18), a typical production building at its tier's peak
  // D-1079 (the designer: "didnt i tell u the 10% boost should be from upgrading???", "at T6, you should be doing all the T1 stuffs PLUS
  // UPGRADING IT TO T2 but not purchase any of the T2 upgrades. same with level 11, 16"): the step to T2 is bought in T1, to T3 in T2, to T4
  // in T3 (no tier-1 step: the Fittings upgrade is gone)
  // D-1103 point 4105 (the designer: "put as 1, 2, 3, 4, 5%"): the traits' bonuses, +10% own work in one building (4102)
  TRAITS: { 1: 0.01, 6: 0.02, 11: 0.03, 16: 0.04, 21: 0.05 },
  STEPS: { 1: 0, 6: 0.1, 11: 0.2, 16: 0.3, 21: 0.3 },        // tier steps, +10% each, T2-T4
  // the toggles' net share of the target: one toggle at 25% (Lv 11), two at 37.5% (Lv 16), three at 50% (Lv 21). D-1238: the 5 and 15 points
  // the relics' cut freed at Lv 16 / 21 (D-1237) moved here, so EFF holds (was two at 35, three at 45). D-1179 had moved the building relic's
  // half here too (27.5 / 40 / 52.5), undone by D-1103 point 711
  TOGGLES: { 1: 0, 6: 0, 11: 0.25, 16: 0.7, 21: 1.35 },      // toggles, NET, the designer's 25 / 70 / 135 (one at 25, two at 35, three at 45; D-1023, D-1024); D-1103 point 1348 undid D-1238's move of the relics' cut here (37.5 / 50 a toggle)
  RELICS: { 1: 0, 6: 0, 11: 0.05, 16: 0.15, 21: 0.4 },       // D-1103 point 4105 ("gold level should also donate 5% to relic"): 40 at Lv 21; D-1103 point 3056 (the designer: "put the 5% share back to relics"): 35 at Lv 21, was 30; D-1237 (BT-025): a typical held relic's mods, an average over every merc, never the ideal relic (was 5 / 20 / 45)
  RELIC_SHARE: { 1: 0, 6: 0, 11: 0.05, 16: 0.15, 21: 0.4 },   // D-1103 point 4105: 40 at Lv 21; D-1103 point 3056: 35 at Lv 21; D-1237 (the designer: "probably change to 5, 15, 30"; "lower the end game relic eff target to 30"): the relics' share (R72)
  // D-1103 point 1189: a Prestige building's gold levels give up P.prestige.bonusEff / 2 (0.15 at Lv 21, ramped as this row) to its unique
  // bonus, so its row holds (derive.mjs presBonus); production buildings keep this row whole
  // D-1103 point 3057 (the designer: "for price put: 100, 200, 300, 400, 500, 1000 + 10 p, 2000 + 20p, 4000 + 30p, etc"; "from 1000 the gold
  // doubles each time, the prestige increase linearly"): a building's gold levels' prices; past the list x GOLD_LEVEL_GROWTH; at production
  // each level past the row's own (GOLD_LEVELS) holds GOLD_LEVEL_PRESTIGE more
  GOLD_LEVEL_GOLD: [300, 600, 900, 1200, 2000], GOLD_LEVEL_PRESTIGE: 20, // D-1103 point 4109: four levels without Prestige at the gold five cost (3,000 a building); before: both doubled, D-1103 point 3061 ("increase the prices then, double everything i told u")
  GOLD_LEVEL_CAP: 30, // D-1103 point 3061 (the designer: "there should be capped at like 30 upgrades, which is mpossible but impossible gaols are good")
  // D-1103 points 3034, 3057 (the designer: "decrease gold cost of the first few levels of gold level and the upgrade costs or osmething"): the
  // share of a T4 upgrade's gold part left for the gold levels, so T4's gold pays for the row's levels too (Claude's number)
  GOLD_LEVEL_SHARE: 0.6,
  GOLD_LEVELS: { 1: 0, 16: 0, 21: 0.4 },                    // D-1103 point 4105 ("so gold level becomes 40"): 40, was 50; D-1103 point 3056 (the designer: "change it to 50%. put the 5% share back to relics"): 50, was 55; gold levels, T4 only, +10% each: the designer's 30 + the points the steps (10, they stop at T4's 30, D-1079) and the relics' cut (15, D-1237) freed, the designer (2026-12-10, D-1103 point 1348): "Eff split: the freed point shoukd mobe to the T21 gold lebels. At low level just make thr eff total lower and well rebalance bazed on that"; was 40 (D-1100 point 17, Claude's)
  TOGGLE_NET: [0.25, 0.35, 0.45],  // the designer's (D-1024); D-1103 point 1348 undid D-1238's [0.25, 0.375, 0.5]
                             // a toggle's net by its step (its own tier, +1, +2); it shows TOGGLE_SHOWN x the net (D-1103 point 711: unchanged by D-1179)
  TOGGLE_SHOWN: 2,
  GOLD_LEVEL_PCT: 0.1, GOLD_LEVEL_GROWTH: 2,                 // D-1023; the growth past GOLD_LEVEL_GOLD's list: D-1103 point 3057 (was 1.5)
  // D-1167 (D-1103 point 671, the designer: "change skill requirement for T2 goods to be 3, for T3 goods to be 6, and for T4 goods to be 10"):
  // a good's Job skill gate by its tier (T1 none); the designer's numbers, replacing D-1164's tier-before peaks (6, 11, 16)
  SKILL_GATE: [1, 3, 6, 10],
  TIER_START: [1, 7, 12, 17], TIER_PEAK: [6, 11, 16, 21], TIER_MID: [3, 9, 14, 19], // fixed: a threshold row is its tier's PEAK; prices are pinned at the middle (designer: "pick elvel 3")
MAX_LEVEL: 21,                                             // the T4 peak row is a level a merc reaches (roster.maxLevel 20 -> 21, D-1031)
  // designer, 2026-11-19: "level soft cap should remain 20. 21 is achievable with grind": levels to 20 come at the derived pace; the
  // step from 20 to 21 takes GRIND times Lv 20's weeks (Claude's: 2, the simplest multiple; the tier's purchases are done by Lv 20)
  SOFT_CAP: 20, GRIND: 2,

  // ---- manpower and its split (designer: 26 at Lv 16 = 3 / 12 / 5 / 6, 33 at Lv 21 = 3 / 14 / 7 / 9; the rest Claude's)
  // D-1070, the designer: "ok i think +1 manpower at 16 and 21 with this change" (the Apothecary): 27 = 3 / 13 / 5 / 6, 34 = 3 / 15 / 7 / 9
  // the designer (D-1046): "11 merc at lv 6 is a tad too high i think, i think 8 isprobably better. so progression early is nicer, e.g., 3 -> 4 -> 5 -> 6 -> 7 -> 8"
  // D-1073, the designer: "the initial manpower should be 4 i think?" (Lv 1 3 -> 4: the starting limit, three starters and room for one hire)
  // D-1144 (D-1073's "three starters and room for one hire", the engine's start.starters 3): Lv 1-2 read the three starters (D-1046's row
  // was 3 -> 4 -> 5; D-1073 moved Lv 1 to 4 when the row was also the starting limit, which MANPOWER_LIMIT has been since D-1081). The 4th
  // merc comes with the Inn at Lv 3 on the opening simulation (tools/balance/opening.mjs), so Lv 2 is 3 too; the designer's rows from Lv 3
  // D-1103 point 1348, the designer: "Econ should be balanc3d on the 36 at 21. With the 6% "bonus". In effect this makes all need consumption
  // slightly less", "3 squaddie is not counted. So limit is 38", "Free units ideally 1 3 4 5": the economy is balanced on the limit, everyone
  // in it consuming (free units and the squad too); Lv 6 / 11 / 16 / 21 the limits 10 / 19 / 28 / 38 (was 8 / 18 / 27 / 34, the limit a place
  // ahead and 36 at Lv 21); Lv 1-5 the opening's rows (D-1144)
  MANPOWER: { 1: 3, 6: 10, 11: 19, 16: 29, 21: 39 }, // the macro rows (D-1103 point 2874: 29 / 39 for the tenth Prestige building, was 28 / 38); the levels between on the smooth curve (derive.mjs smooth)
  // the free units (point 1348): people in the limit who consume and make nothing, the "bonus" that makes every need a little less: 1 / 3 / 4 / 5
  // at Lv 6 / 11 / 16 / 21, none before Lv 6; Lv 21's 5 are 2 free and the squad ("The squaddie share is only balanced at level 21. At
  // lower level they are expected to contribute. In essence, just put them as part of the 2 free units so total 5 free units at end")
  FREE: { 1: 0, 6: 1, 11: 3, 16: 4, 21: 5 },
  // the squad's share counted among the free units: none to Lv 16, all at Lv 21, smoothed between (Claude's reading of "only balanced at level 21")
  SQUAD_IN_FREE: { 1: 0, 16: 0, 21: 1 },
  // D-1081, the designer: "game should start with 5 manpower, and unlock 8 early. the prestige to unlock 8 manpower was too late. then after 8
  // you can slow down.", "early on, having large manpower doesnt help, you are starved for rss anyways, so its a good carrot to dangle": the
  // LIMIT the rungs give runs ahead of the company early (MANPOWER stays the company's size, the economy's row); past Lv 4 the limit is
  // the larger of this and MANPOWER. 8 by Lv 4 (week 7) is Claude's reading of "early"
  // D-1103 point 611, the designer: "also i recommend increasing manpower limit, first one from 8 -> 9, susequent ones just +1 to everything"
  // (Claude's reading, D-1144, to confirm): the early plateau 8 -> 9 (Lv 4), and past it the limit is the company's row + MANPOWER_LIMIT_OVER
  // D-1161 (D-1103 point 648), the designer: "we increased manpower by about 1 to 9 right early? so new room price should remain same 1->9.
  // actually lets just use 10 for good number.": the early plateau 9 -> 10 (Lv 4)
  // D-1103 point 1358, the designer: "yes that early carrot thing is wrong. the early carrot is the 4* early recruit. manpower pls smoothen
  // it." (on the +1 at 31, 35, 39, then nothing to 66): the start stays 5 (D-1081's "start with 5"), the early plateau (6 / 7 / 10 at Lv 2-4)
  // is gone, so the limit is the larger of 5 and the company's row from Lv 1
  MANPOWER_LIMIT: { 1: 5 },
  MANPOWER_LIMIT_OVER: 0, // D-1103 point 1348: the limit is the row from Lv 5 (the free units are in it); was 1
  // D-1161, the designer: "the above table should finish as 36.": the limit at Lv 21 (was the row 34 + 1); the last tier's levels are
  // smoothed from Lv 16's limit to it (principle 12), never under the row + MANPOWER_LIMIT_OVER
  MANPOWER_LIMIT_TOP: 39, // D-1103 point 2874 (was 38, point 1348; 36 before): 17 producers at the production buildings + 7 at the Morale buildings + 10 Prestige staff + 5 free; the endgame's 40 (full T5) goes past Lv 21 on the Prestige ladder
  // D-1161, the designer: "1-10, 11-20, 21-30, 31-40, 41+ instead" and "thrall rooms should be the same": the rooms' (and the Prison's
  // cells') price bands: a copy up to 10 costs the T1 price, 11-20 T2, 21-30 T3, 31-40 T4, past 40 the T4 price x extraRoomGrowth a copy past
  // it (was each tier's cap the manpower row at its peak: 8 / 18 / 27 / 34). The rooms at build stay the row at Lv 2 (3, D-1144)
  // the squad a quest asks, by its difficulty (D-1105, the designer: "easy always 2", "merc third slot is ALWAYS NECESSARY for
  // medium/hard/nightmare quests"): easy 2 (1 until the company's manpower reaches SQUAD_MANPOWER, point 925), medium and harder 3. The row's squad
  // column is its weekly quest's (derive.mjs keyRow). Was L => 1 / 2 / 3 from Lv 12, the War Room's Squads of three (D-0940, removed)
  // D-1103 point 925, the designer: "switch to 2 mercs should only happen once you have 5 manpower", "5 FILLED manpower", "its a one off
  // switch, once turned on, doesnt go back even if later manpower decrease": easy's squad is 2 from the first level whose manpower row
  // (the company's size, MANPOWER) holds SQUAD_MANPOWER, 1 before (was 2 from Lv 2, the engine's 2nd fighter at Lv 2, D-1106). The row's
  // Lv 1-6 are each a key, so the key at or below L is the row there (R9 checks it against the derived row)
  SQUAD_MANPOWER: 5,
  SQUAD: (d, L) => (d === 'easy' ? (T.manAt(L) >= T.SQUAD_MANPOWER ? 2 : 1) : 3), // T.manAt: the row's manpower (derive.mjs)
  // SQUAD_FIGHTER_LEVEL ({ 2: 3 }, D-1044) deleted (D-1050): a patch to pass a run; the engine's squad step follows SQUAD (squad 2 from Lv 2)
  // D-1103 point 1348, the designer: "Morale staff should be lumped to producers. Dont split them. Its up to player how many they want to put to
  // morale staff. The advantage of morale worker is free morale that automatically scales with level. The disadvantage is you csnt get
  // byproducts": the table counts the Morale staff among the producers (their Morale a goods made at a producer's WP); was 2 / 5 / 7 apart
  MORALE_STAFF: { 1: 0, 21: 0 },
  // the walkthrough's Morale workers, among the producers (D-1103 point 1348: in the game the player's choice): the designer's former
  // split 0 / 2 / 5 / 7 at Lv 6 / 11 / 16 / 21, all seven places at Lv 21. A worker gives every head its WP / manpower (a thrall z of it):
  // "A morale worker effect on morale/terror should be exactly (worker wp) / manpower"
  WALK_MORALE_STAFF: { 1: 0, 6: 0, 11: 2, 16: 5, 21: 7 },
  // moved, pass 1: Lv 11 3 -> 4. The row did not sum: at 3 staff the Prestige buildings and their toggles (a toggle's goods are its
  // net x W, D-1024) make 57.75 WP of Prestige at Lv 11 against the 89.1 the 70% Morale share left for it. The staff are the real
  // places, so the share is now DERIVED from them (below) and the Lv 11 staff move to 4 for a smooth 2 / 4 / 6 / 9.
  // Lv 1 0 (D-1045; D-1044 had moved it to 1): the Lv 1 row is all consumption (designer); the game's opening Librarian is paid by the opening.
  PRESTIGE_STAFF: { 1: 0, 6: 2, 11: 4, 16: 7, 21: 10 }, // D-1103 point 2874 (the designer: "4 at 11, 7 at 16, 10 at 21"): all ten Prestige places, the Guild Hall and the Colosseum open to mercs and thralls; was 6 / 9, one building left out (point 1268)
  // MORALE_SHARE was a tunable (100 / 75 / 80 / 70 / 65 / 60%): deleted, pass 1. Prestige WP = what its staff and toggles make; Morale
  // is the rest of the company's week (derive.mjs keyRow), so every row sums by construction.

  // ---- Morale (Claude's): completeness is a TARGET; the sizes are pinned at each tier's peak
  // MORALE_PEAK (0.75) retired (D-1055): mercs' and thralls' items are both sized from the T1 middle row x P(mid_t) / P(mid_1)
  // MORALE_EFFICIENCY (0.8, D-1044) deleted (D-1045): a symptom patch; the root was items sized at the tier peak with rations on top.
  POINTS_PER_WP: 10,                                         // Claude's (the display scale, x10 like gold; the designer: Morale and Prestige ARE WP)
  // the traits' Morale in old points (D-0298), written x the old point's size today (derive misc.traitScale)
  // D-1054: a trait's Morale = its old points x TRAIT_SHARE x the Morale to reach the merc's next level (morale.traitShare). D-0298's
  // +-1 / +-2 old points were set where a level's step was about 10 points, so about +-10% / +-20% (the coordinator's reading, a choice for
  // the designer); a constant sized at T1 (half a T1 item) blocked a gloomy merc for good (a Pessimist's -2 = Lv 2's whole threshold)
  // D-1102 point 10 (the designer: "seems like some traits are too OP, specifically the ones that increre or drop morale by 20%??? thats huge?????"
  // / "yes halve trait morale."): 0.1 -> 0.05, so +-1 / +-2 old points are +-5% / +-10% of the next level's Morale
  TRAIT_SHARE: 0.05,
  // D-1132 (D-1103 point 504, the designer: "if neede you can give 1-2 morale leeways to the leveling requirements"): a level asks the
  // walkthrough's merc's Morale less one everyday moodlet's (Beside a rival, the engine's moodletMoraleOf: a fixed 1 at every level since
  // D-1133, D-1103 point 516, so the cap does not bind), at most this (derive.mjs, R34)
  LEEWAY_MAX: 2,
  // D-1178: a captive's Resistance (D-1188: won over in the Training Pit's Obedience lesson, was the Warden's) keeps the old Forge need table's own written method (1★ a skill-3 worker in a bare building, 5★ a
  // skill-15 one with every step and upgrade); its inputs were the Forge's mods, frozen here as numbers when the Forge was removed
  OLD_FORGE_MODS: { tierStep: 0.05, upgrade: 0.25 },
  OLD_MORALE_POINTS: { traits: { Diligent: -1, Lazy: 1, Depressive: -2, Pessimist: -1, Optimist: 1, Sanguine: 2, Avatar: 2 } }, // D-1178: the Blessed relic trait is gone; D-1103 point 911: the avatar's +2 (it was only in params.ts, so the E-0447 re-apply dropped it)                                         // the display scale: 1 WP = 10 Morale = 10 Terror = 10 Prestige = 10 gold
  // RATION_WP (a token 0.025 WP) was a tunable: deleted, D-1045. The designer: "ration use is incredibly low? i thought the balancer says
  // we do soemthing like: 1.0 WP spent on consumption for merc, dividied by T1 needs shouldnt it be 0.2 per goods?" A tier-1 item (and the
  // ration that stands in for it) draws a merc's WP over the tier-1 basic needs, capped at the T1 peak's item: 0.2 at Lv 1, the peak's
  // size from Lv 5 on. A ration gives no Morale (D-0451).
  // BASIC_NEEDS (5) deleted (D-1139): the basic needs, a ration each, are read from the content (data BASIC_NEEDS)
  // the T1 item's anchor is the T1 middle row (Lv 3): X1 = its Morale goods a merc / the basic needs drawn there (D-1052, D-1053). The
  // designer, verbatim: "you can do the level 3 anchor, i think its fine." and "the idea is 1-6 starts with just food, water, wood. then
  // add herbs. then add linen (the order of herb/linen doesnt matter)"
  // the walkthrough's purchase plan (Claude's, D-1045): the basic need buildings one a level in this order; Medicine early (the Hunter's
  // Lodge's herbs, an early producer next to the Work Yard and the Farm), Clothing last (flax and a Tailor; the company starts with no linen)
  // the designer (D-1046): "start with 0 linen and make it "normal" for when starting out to be missing out of linen needs" and "to smooth
  // out early game, i think i also want to make herbs by default have zero stock": the basic needs the opening holds no good for
  OPENING_OUT: ['Clothing', 'Medicine'],
  // the walkthrough's makers (its plan, D-1050): the Work Yard (water, wood) stands from the start; each basic need's maker comes with its need building
  WALK_MAKERS: { start: 'Work Yard', Food: 'Farm', Drink: 'Work Yard', Hygiene: 'Work Yard', Medicine: "Hunter's Lodge", Clothing: 'Tailor (+ the Farm\'s flax)' },
  // D-1139 (Claude's plan): the walkthrough's makers of the T1 building materials. Every Halls and Yard cost pays half its goods part in clay
  // (D-1136) and nothing the company starts with makes it, so a sensible player buys the Work Yard's clay yield at Lv 1 (from week 2); stone
  // (the Works line) has no maker in T1's plan: no Works building before the stall, which sells it from Lv 3
  WALK_MATERIALS: { clay: { maker: 'Work Yard', at: 1 } },
  // D-1100 point 26, the designer: "medium is not doable at those levels anyways isnt it?" / "(1) easy through T1.": the weekly quest is easy
  // through T1 and medium from T2 (Lv 7); medium's odds assume a battle item the T1 walkthrough never buys (no Arsenal). Was 2 (D-1055)
  WALK_MEDIUM: 7,
  WALK_OFFICE: 2,                                           // the walkthrough's plan (D-1050): the Contracts Office is bought at Lv 2 (after the Library and the Mess Hall); side incomes count from there
  // the walkthrough's plan (Claude's, E-0383, R25: "the Market's stall only once the Market stands"): the Market is bought at Lv 2 (after the
  // Library, the Mess Hall and the Contracts Office), its stall from Lv 3; the Lv 1-2 shortfall is the opening's (R24)
  WALK_MARKET: 3,
  // D-1139 (D-1103 point 607, the designer: "with 7 we still want to require 5/7 instead for starters"): the T1 walkthrough turns on the
  // five basic needs' goods, one need building a level from Lv 1 (Food with the Library), so its merc reaches T2 on 5 of the 7 T1 goods;
  // Entertainment (smokeleaf) and Quarters (hides) are the two it leaves for later (no ration, no unmet penalty; R27: a path a player can
  // take, not the paper's). Was six with the Common Room's no-good room at Lv 6 (gone with the goods rework, D-1136)
  WALK_ORDER: ['Food', 'Drink', 'Medicine', 'Hygiene', 'Clothing'],
  // D-1103 point 1349, the designer (2026-12-10): "for opening i think do something like 4 / 6 / 8 / 10 / 12" (the T1 goods a merc draws at
  // Lv 1-5); "it should "break even" by level 3", "if its still shortfall at level 3 we should rduce the goods": from Lv 3 a level draws at
  // most its row's Morale (the company less Prestige and decay), Lv 1-2 may run under (the opening stock pays, R24); Lv 6 draws its row's,
  // "asking to do all 14 is unreasonable. player should be allowed to choose"
  T1_GOODS: { 1: 4 }, // point 1354: Lv 1's goods a merc (the designer's 4 / 6 / 8 / 10 / 12); Lv 6 draws its row's, the levels between on a step that only grows
  MACRO: [1, 6, 11, 16, 21], // the designer's macro rows
  T1_ASK: 10, // the goods' Morale (one size, any tier) the Lv 7 threshold asks at most: the designer's "yes lets keep 10/14" (point 1350; point 607's 5 of 7)
  UNMET_ITEMS: { Food: 1, Drink: 1, Hygiene: 0.5, Clothing: 0.5 }, // an unmet basic need costs this many tier-1 items' Morale (D-0546 kept its 2 : 1)
  // D-1103 point 1073 (the designer: "im not getting enough relics in my game. pls incrase its chance in the loot table." / "ok up to u"):
  // the relic tickets loot deals a tier, per merc on the manpower row (R63's target; Claude's pick 1.5, was 1: a spare to choose from)
  RELICS_PER_MERC: 1.5,
  ROOM_RELIC_SHARE: 0.05,                                    // an expected room relic gives this share of the Morale its level needs, at the tier the slots open (as the split's 5% at Lv 11)

  // ---- goods (designer: "(inputs + work) x (1 + bonus)"; every recipe equally effective; R79, R80)
  // D-1103 point 972, the designer: "actually with this change i think you can ditch the 5%": a good's value is exactly the WP that makes
  // it (was 0.05, "eg 5%/10%")
  PRODUCTION_BONUS: 0,
  // D-1103 points 972, 973, 977 (E-0447): the recipe split. A recipe takes a set of its inputs (one standard unit each) per RECIPE_YIELD
  // standard units made at 1 WP of work a unit, i.e. a quarter set of inputs per WP of the maker's work. The designer: "i think "n" is
  // correct, but it should instead be things like 0.25 wood -> 1 clothes instead of 1 wood -> 4 clothes" (written per unit made, R79's
  // consumption unit). 4: E-0447's best whole number (every production building about one worker at Lv 21, the Tailor two); Claude's,
  // the designer's "go ahead and implement eveyrthing" (point 977)
  RECIPE_YIELD: 4,
  // D-1103 point 1352 (the designer: "adjusting consumption i think is a good idea ... make sure nothing is too extreme ... i think 10% is
  // minimum (i.e 0.1 -> 1, cannot go lower)"; "The goal is around 1.0-1.1 for each EXEPT mage tower, scriptiorium, and shrine ... and tailor
  // ... until 2.0 is fine"; "can you make mine a bit lower and scriptorium a bit higher?"; "ok lets go with variant A"): a recipe's input
  // share is R80's quarter target x INPUT_SHARE_OF its input's maker x INPUT_SHARE_AT its own maker, never under INPUT_MIN of a unit a unit
  // made nor over one, so the merc company's Lv 21 workers sit at 1.0-1.1 a production building (recipes only; a toggle's draw is unchanged)
  // D-1103 point 1458 (the designer: "actually just put to 1.0"): the Mine 1.0, its Hygiene coal item gone to privy paper (parchment)
  // the T4 goods' pass (D-1103 point 1618, 2026-12-16): re-set for the six new goods, acid at the Alchemy Lab and the fifteen new toggles
  // the chains and elixir pass (D-1103 points 1819, 1821; 2026-12-20, agreed): goods of the Work Yard 1.05 -> 0.9; recipes at the Smithy 0.85 -> 0.65,
  // the Mage Tower 0.9 -> 0.7, the Kitchen 1 -> 1.2
  INPUT_SHARE_OF: { Farm: 0.5, Pasture: 0.6, Mine: 1.0, "Hunter's Lodge": 1.3, Kitchen: 0.9, 'Alchemy Lab': 0.4, 'Work Yard': 0.9, Workshop: 0.95, Scriptorium: 1.6, Smithy: 1.6, 'Mage Tower': 2, Atelier: 1.4, Shrine: 1.5, Brewery: 0.8 },
  INPUT_SHARE_AT: { 'Alchemy Lab': 1.55, Workshop: 1.05, Mine: 1.15, Scriptorium: 0.6, Pasture: 1.7, 'Mage Tower': 0.7, Atelier: 0.8, Brewery: 1.2, Shrine: 0.8, Smithy: 0.65, Kitchen: 1.2 },
  INPUT_MIN: 0.1,
  RAW_VALUE: { gems: 4 },  // the designer (D-1046): "maybe id change gems base value to 4 (so that when mining it just produces less per tile)"; gems are made since D-1139, so no gathered good reads it
  // R79's check (point 980: a need good keeps its consumption unit; replaced the linen rule's halving): a merc-week of a need good's item
  // draws over DRAW_MIN units (pass 1's 0.1; a merc item draws one unit, a thrall's dread item about 1.3)
  DRAW_MIN: 0.1,
  // R18's lower bound: one worker's toggle at its tier's middle level draws at least TOGGLE_MIN units (Claude's, D-1055; the upper 60 is the
  // same check's); was also the toggle goods' halving bound (D-1051), gone with the linen rule (point 977)
  TOGGLE_MIN: 0.2,
  // R36 (D-1103 point 1348, the designer's target completeness, 2026-11-18: "how much of maximum if we do all the previous tier morale stuffs
  // we need to complete to advance to next tier"; the 2026-11-18 baseline: the lower tiers 100% done, the current tier's 75% at its peak;
  // 2026-12-10: "I thought when you are at T20 you should be using like 90% of the moralr goods???", "Yes"): the share of a tier's own items
  // a merc has on at the tier's peak (own), and each lower tier's share then (lower): the designer, 2026-12-10, "100% only for t1. For the
  // others just put at 90%. So 90% and 75%", then "21 is 100% on all". own[t-1]: the tier's own at its peak; lower[t-1]: each lower tier's
  // share at tier t's peak (T1's own is the walkthrough's 5 of 7, point 607, not an input)
  // D-1103 point 1348, the designer: "I think we can just make all good 0.3", "I think is cleaner", then "No. Completeness is the goal but
  // ONLy for t21. The 0.3 should be derived from that": every need item draws one size at every tier, a merc's Morale goods at Lv 21 over all
  // the need items (derive.mjs mo.inc, R31), so Lv 21 holds them all; the completeness at other levels is what the table's goods buy (R36)
  // since "all good 0.3" (point 1348) only `lower` is read: how far a merc fills a lower tier before the next one, T2 to 90% at T3 (the
  // designer's 90%); `own` is what came before, shown for the record
  COMPLETENESS: { own: [null, 0.75, 0.75, 1], lower: [null, [1], [1, 0.9], [1, 1, 1]] },
  // R125, the designer's law (D-1103 point 980): "we want roughly even workers at the production buildings at T4": the band each production
  // building's places at Lv 21 sit in (Claude's, to confirm); the Tailor two (point 976), the Scriptorium its accepted 0.4 (point 977)
  LAW2_BAND: { each: [0.6, 1.45], Tailor: [1.6, 2.4], Scriptorium: [0.35, 1.45] },

  // ---- quests (designer's one quest table)
  // pack: the balanced pack's item tiers, one item a merc of the difficulty's squad (D-1104: medium one T1 a merc; D-1105: medium's squad
  // is always 3, so its pack is three T1 and the per-merc flag went); from: the tier it can be packed
  // D-1169 (D-1103 point 675, the designer: "players in general FIALS skill checks and only succeed at like 30%. therefore pls adjust teh budget so
  // that its assuming 70% of the time the skill check fails" ... "increase the quest MULTIPLIER appropriately"): the multipliers x about 1.22
  // (was 1.75 / 2 / 2.25 / 2.5), so the expected pay at REWARD_CHECK_PASS stays on the table
  QUEST: { easy: { mult: 2.15, pack: [], odds: 0.95, from: 1 }, medium: { mult: 2.45, pack: [1, 1, 1], odds: 0.8, from: 1 },
    hard: { mult: 2.75, pack: [1, 1, 3], odds: 0.7, from: 3 }, nightmare: { mult: 3.05, pack: [1, 3, 4], odds: 0.6, from: 4 } },
  RECRUIT_FACTOR: 2.5,                                       // D-1169 (D-1103 point 676): loot recruits a game = the manpower the rows add x this, less the ladder's (the designer: "like 2-3")
  REWARD_CHECK_PASS: 0.3,                                    // D-1169: the reward check's pass rate the pay is booked at (the designer's: "only succeed at like 30%")
  ITEM_WP: [1 / 3, 1 / 3, 1.3, 4.2],                         // a battle item's budget in merc WP by its tier, before the Arsenal's discount

  // ---- time and progress (designer)
  // purchases a week by tier. D-1103 point 979, the designer: "pls fix T2, T3, and T4 so ithe bought per week is roughlY: T1 is perfect at 2.
  // T2 should be increased to 2 (its a bit too slow). T3 increased to 1.5, T4 to 1. so weeks in tier goal is roguhly, 50, then 60, then 100,
  // then 300-400 (this is the "endgame")" (was 2 / 1.5 / 1 / 0.5; point 673's 2 / 2 / 1.5 / 1 had been withdrawn by point 675)
  // D-1103 point 1463 (the designer: "number of upgrades per week was set to be like 2 2 1.5 1 right? pls set it to just 2 everywhere.")
  PURCHASES: [2, 2, 2, 2],
  SIDE_PEG: 0.5,                                             // side incomes = this x the weekly quest's whole surplus over its 1x part (D-1058); the designer: "for now peg side income to be half or a third of quest surplus", "side income should NEVER exceed quest surplus"
  PROGRESS_SHARE: 0.25,                                      // a check target only
  BOUGHT: 0.8,                                               // the share of a tier's purchases bought by its peak (Claude's)
  GOODS_SHARE: 1 / 3,                                        // the goods part of a purchase's price (designer's example: "33 gold can be 20 gold + 1 wood"); Claude's
  UNLIMITED_COUNT: 3,                                        // the decay research's levels counted in the purchases (a worker place is counted from the producers row, D-1066)
  WP_TO_GOLD: 10,

  // ---- the Contracts Office (Claude's)
  // D-1103 point 1497: a Supply's pay by the good's tier, pinned (the designer, on the markup's rise: Supply pay "Keep it"); it was derived
  // as (1 + GOODS_MARKUP) / 2 (D-1085: halfway between a good's value and its stall price) from the old 1.5 / 2 / 3 / 4 markup
  SUPPLY_MULT: [1.25, 1.5, 2, 2.5],
  OFFERS: [1, 2, 2, 2], SUPPLY_SPREAD: 1 / 3, // D-1103 point 1120: offers a week by tier (1, 2 from the office's tier 2; was 1 / 2 / 3 / 5): standing 5 weeks, each filled place refilled next week; a Supply bundle is the derived size x (1 -/+ the spread)

  // ---- the Market (designer, D-1025)
  // D-1103 point 1497, the designer (2026-12-13): "i think market should just be standardized: 2x 3x 4x 5x. and it should close on winters."
  // (the Market made the game too easy: "this is like as if in rimworld you can just buy food whenever you need it"); was 1.5 / 2 / 3 / 4 (D-1085)
  GOODS_MARKUP: [2, 3, 4, 5],
  // E-0382 step 4, round 2: QUEST_MATERIAL_CAP, QUEST_DISCOUNT (D-1088) and MATERIAL_WEEKS (D-1056) retired: the drop slots are gone (D-1097, D-1098)

  // ---- the Prestige ladder (designer: an outside bonus, "rewarded every few weeks")
  RUNG_WEEKS: 3, // the old ladder's pace (a rung every 3 weeks); D-1103 point 1358 places the rungs by the manpower steps and SUB_RUNGS
  // D-1103 point 1358 ("add few things between manpower limit changes as sub rewards"; "a reward about every 3 weeks is w/e and up to u"):
  // the sub rungs between two main rungs, Claude's; one count for every span keeps the gaps from shrinking ("the delta never decreases")
  SUB_RUNGS: 2,
  // D-1103 point 1360 (the designer: "there is another +1 manpower and another +1 manpower for total 40. its reserved for T5 ... around
  // 4800 and 6000"): the Prestige of the main rungs past the table (manpower 39 and 40), the designer's, not reached by Lv 21
  // D-1103 point 1826 (the designer: the Gate, "a worker-less prestige building: each upgrade gives a fixed amount of prestige, nothing else";
  // "the extra free prestige given from this should be subtracted from the math"; "gate size: sounds correct"): its Prestige in all at tiers
  // 1-4. A step is the last buy of its tier (T1.5 / T2.5 / T3.5), so it is counted whole at the next tier's first row
  GATE_PRESTIGE: [10, 20, 30, 40],
  // D-1103 point 2874: the table reaches 39 at Lv 21 now, so one is left past it, 40 (the designer: "we keep manpower end of the ladder at 40"); was [4800, 6000]
  MANPOWER_BEYOND: [6000],
  // D-1103 point 1362 (the designer: "the one that gives you a 4* recruit at start should be its own prestige tier too, something you get at
  // week 3-4"): the weeks the first recruit's own rung is paid in; its span (the main rungs around the Prestige held midway) takes one more sub rung
  RECRUIT_WEEKS: [3, 4],
  // D-1103 point 1603: the Prestige tiers' names, one a level (the scenario's)
  STANDING_NAMES: ['Unknown', 'Obscure', 'Noticed', 'Mentioned', 'Familiar', 'Recognized', 'Well-Known', 'Reputable', 'Respected', 'Popular', 'Admired', 'Prominent', 'Renowned', 'Famous', 'Celebrated', 'Acclaimed', 'Illustrious', 'World-Famous', 'Fabled', 'Legendary', 'Legends Tier 1'],
  // D-1099 point 15, the designer: "we want most of the good recruits to be from lootboxes / quests. so lets aim for 300% at 21": the Inn's
  // and the Captive Market's ticket IR at the Lv 21 row (staff of the row's base WP, the no-toggle buildings' Effectiveness); k derived
  INN_IR_TOP: 4.5, // D-1103 point 1131 (the designer: "so it is still increased but by 50% instead of 100%"): the first value 3 x 1.5; point 1114 had doubled it to 6
  // D-1099 point 16, the designer: a quest's coin share by difficulty, "easy 70%, medium 60%, hard 50%, nightmare 40%" (its gold part and its
  // pull's gold); each card's gold part (P.loot.questGold) is derived so the total lands there
  COIN_SHARE: { easy: 0.7, medium: 0.6, hard: 0.5, nightmare: 0.4 },
  // D-1100 point 14, the designer: "boxs should appear as reward like 10% of the time or less": the most a difficulty's card (or a Supply)
  // deals a box at any level (R61); the box row's weight is fitted to it
  BOX_SHARE: 0.1,

  // ---- relics (Claude's methods, balance-numbers.md "Methods for the rest of the split")
  // the designer (D-1046): the relics' share at Lv 11 is one 1★ relic, at Lv 16 two 3★ (building + room); at Lv 21 two relics ("same with
  // 45%"), their 5★ is Claude's reading
  RELIC_VALUE_STAR: 4,                                       // D-1103 point 766 (the designer: "re-paper the relic effects, so that the OLD effect aim (45% i think) is assuming 4* value"): every anchor relic's share is met at this Value star
  RELIC_ANCHORS: { 11: { star: 1, n: 1 }, 16: { star: 3, n: 1 }, 21: { star: 5, n: 1 } }, // D-1103 point 711: one relic a merc carries the anchor's whole share (was n 2: building + room)

  // ---- thralls (pegged to mercs; D-0812)
  THRALLS_PER_MASTER: 4,
  // THRALL_UPKEEP_SHARE (D-1060's fixed 3/4) is no tunable since D-1103 point 1269: the share is derived from company parity (derive.mjs thralls)
  // Claude's (D-1062): the --check band of a tile's engine price around its intended one (was a hidden 2 in derive.mjs, T1 buildings only)
  TILE_STEP_GOLD: 1,                                         // Claude's (D-1066): a building's next tile costs this much more gold than the last (a formality price)

  // ---- minor consumptions the table ignores, kept small in the engine (designer: "wages and decay are also minor can ignore")
  // D-1112 (the designer: "the healing price goes up not linearly (but derived from the core wp table)"; "sacrifice early game ... so 1* can
  // start at 20 gold"; D-1113: "just make them smooth ish"): an injury's fee by star (1★ to 5★ in half stars) runs geometric, one steady
  // ratio a half star, from 1★ the designer's 20 gold to 5★ the weekly quest's injury cap at MAX_LEVEL; a down deals the highest star whose
  // fee is at most INJURY_CAP_SHARE x (1 - 1/mult) of the quest's whole reward (two thirds of a won quest's profit share: easy 29%, medium
  // 33%, hard 37%, nightmare 40%; Claude's, accepted)
  INJURY_FIRST: 20,
  INJURY_CAP_SHARE: 2 / 3,
  WAGE_SHARE: 0.1,                                           // wages take about this share of progress at the T2 middle level
  // ---- XP (the engine's weekly XP numbers stay; XP to next is derived from the weeks a level)
  // A set level's weeks (designer): D-1079, "you need to make leveling to level 3 a lot faster. I suggest: 1->2: one week. 2->3 two weeks.
  // 3->4: four weeks." (supersedes D-1046's two quests for Lv 1 and D-1077's 2.5 quests for Lv 2). T1's other levels share the rest of
  // the tier's weeks.
  LEVEL_WEEKS: { 1: 1, 2: 2, 3: 4 },
  WORK_XP: 15, WORK_XP_PER_LEVEL: 0.05, SKILL_XP_WORK: 10,
  // ---- the opening
  START_BUILDINGS: ['Gate', 'Dormitory', 'Work Yard', 'War Room'], STARTERS: 3,
  // D-1100 point 5, the designer: "wood is particularly important because it gates buildings, so you have to have a decent supply at first. i
  // suggest starting with 10 wood as starting point.": the starting wood is the larger of this and the derived lowest point (R26). In WP
  // since D-1103 point 977 (10 wood at 1 WP a wood; a wood is X1 now, so the floor is 10 / X1 units)
  START_WOOD: 10,
  // ---- the events (D-1129, balance.md R112, R113): the designer's paces, verbatim in D-1103 point 487: "(3) 1 every 24 weeks, can be less
  // -- it should "share" pool with the other events." (the escape attempt) and "on average maybe one raid every 18 weeks" (a faction in debt)
  ESCAPE_WEEKS: 24,
  DEBT_RAID_WEEKS: 18,
  // D-1153: the director's one random roll a week, the designer's targets, verbatim in D-1103 point 635: "yes one random event a week AT
  // MOST. sometimes can be no events too (liek 20% of the time or something?) -- also events should only start from like week 10."
  NO_EVENT_SHARE: 0.2,
  FIRST_EVENT_WEEK: 10,
  // D-1153: a raid left or lost takes this many times its pay, the designer's (D-1103 point 638): "losing a raid should be 2x its pay"
  RAID_TAKE: 1.4, // D-1103 point 2109: 30% less than point 638's 2
};
