// The balance's TUNABLES: the head of the derivation (docs/design/balance.md section 3 step 3, balance-numbers.md "Which numbers are
// tunable"). Tune a number HERE, never a derived one; `node tools/balance-table.mjs` re-derives everything and lists the indicators.
// Each line says who set it. "moved" notes are the paper tuning of balance pass 1 (E-0376).

export const T = {
  // ---- the production table (designer's walkthrough, 2026-11-18)
  // the designer (D-1051): "a core issue i think is that the 1.0 multiplier on level is making issues everywhere. eg it made the T1-T6 morale table skews too much, etc., Id suggest redoing balancing by trying this: base WP is 1, each additional level adds 0.5?"
  INCREMENT: 0.5,                                            // base WP a level: base = 1 + INCREMENT x (L - 1)
  EFF: { 1: 0, 2: 0, 6: 0.1, 11: 0.5, 16: 1.2, 21: 2.4 },    // target Effectiveness at the rows, linear between (designer: 10 / 50 / 120 / 250; D-1079: Lv 21 240 until a T5 step, the tier steps stop at 30%: flagged)
  // the split of each row's target over its sources (designer 2026-11-18), a typical production building at its tier's peak
  // D-1079 (the designer: "didnt i tell u the 10% boost should be from upgrading???", "at T6, you should be doing all the T1 stuffs PLUS
  // UPGRADING IT TO T2 but not purchase any of the T2 upgrades. same with level 11, 16"): the step to T2 is bought in T1, to T3 in T2, to T4
  // in T3 (no tier-1 step: the Fittings upgrade is gone)
  STEPS: { 1: 0, 6: 0.1, 11: 0.2, 16: 0.3, 21: 0.3 },        // tier steps, +10% each, T2-T4
  TOGGLES: { 1: 0, 6: 0, 11: 0.25, 16: 0.7, 21: 1.35 },      // toggles, NET (one at 25, two at 35, three at 45; D-1023, D-1024)
  RELICS: { 1: 0, 6: 0, 11: 0.05, 16: 0.2, 21: 0.45 },       // relics, building + room
  GOLD_LEVELS: { 1: 0, 16: 0, 21: 0.3 },                     // gold levels, T4 only, three at +10%
  TOGGLE_NET: [0.25, 0.35, 0.45],                            // a toggle's net by its step (its own tier, +1, +2); it shows TOGGLE_SHOWN x the net
  TOGGLE_SHOWN: 2,
  GOLD_LEVEL_PCT: 0.1, GOLD_LEVEL_GROWTH: 1.5,               // D-1023; "increase exponentially"
  TIER_START: [1, 7, 12, 17], TIER_PEAK: [6, 11, 16, 21], TIER_MID: [3, 9, 14, 19], // fixed: a threshold row is its tier's PEAK; prices are pinned at the middle (designer: "pick elvel 3")
MAX_LEVEL: 21,                                             // the T4 peak row is a level a merc reaches (roster.maxLevel 20 -> 21, D-1031)
  // designer, 2026-11-19: "level soft cap should remain 20. 21 is achievable with grind": levels to 20 come at the derived pace; the
  // step from 20 to 21 takes GRIND times Lv 20's weeks (Claude's: 2, the simplest multiple; the tier's purchases are done by Lv 20)
  SOFT_CAP: 20, GRIND: 2,

  // ---- manpower and its split (designer: 26 at Lv 16 = 3 / 12 / 5 / 6, 33 at Lv 21 = 3 / 14 / 7 / 9; the rest Claude's)
  // D-1070, the designer: "ok i think +1 manpower at 16 and 21 with this change" (the Apothecary): 27 = 3 / 13 / 5 / 6, 34 = 3 / 15 / 7 / 9
  // the designer (D-1046): "11 merc at lv 6 is a tad too high i think, i think 8 isprobably better. so progression early is nicer, e.g., 3 -> 4 -> 5 -> 6 -> 7 -> 8"
  // D-1073, the designer: "the initial manpower should be 4 i think?" (Lv 1 3 -> 4: the starting limit, three starters and room for one hire)
  MANPOWER: { 1: 4, 2: 4, 3: 5, 4: 6, 5: 7, 6: 8, 11: 18, 16: 27, 21: 34 },
  // D-1081, the designer: "game should start with 5 manpower, and unlock 8 early. the prestige to unlock 8 manpower was too late. then after 8
  // you can slow down.", "early on, having large manpower doesnt help, you are starved for rss anyways, so its a good carrot to dangle": the
  // LIMIT the rungs give runs ahead of the company early (MANPOWER stays the company's size, the economy's row); past Lv 4 the limit is
  // the larger of this and MANPOWER. 8 by Lv 4 (week 7) is Claude's reading of "early"
  MANPOWER_LIMIT: { 1: 5, 2: 6, 3: 7, 4: 8 },
  SQUAD: L => (L === 1 ? 1 : L < 12 ? 2 : 3),                // 3 from T3 (Lv 12), the War Room's Squads of three
  // SQUAD_FIGHTER_LEVEL ({ 2: 3 }, D-1044) deleted (D-1050): a patch to pass a run; the engine's squad step follows SQUAD (squad 2 from Lv 2)
  MORALE_STAFF: { 1: 0, 7: 0, 11: 2, 16: 5, 21: 7 },         // a bought place from T2 (designer: 0 at Lv 6); 7 places
  // moved, pass 1: Lv 11 3 -> 4. The row did not sum: at 3 staff the Prestige buildings and their toggles (a toggle's goods are its
  // net x W, D-1024) make 57.75 WP of Prestige at Lv 11 against the 89.1 the 70% Morale share left for it. The staff are the real
  // places, so the share is now DERIVED from them (below) and the Lv 11 staff move to 4 for a smooth 2 / 4 / 6 / 9.
  // Lv 1 0 (D-1045; D-1044 had moved it to 1): the Lv 1 row is all consumption (designer); the game's opening Scribe is paid by the opening.
  PRESTIGE_STAFF: { 1: 0, 2: 1, 6: 2, 11: 4, 16: 6, 21: 9 }, // 9 places (D-1017)
  PRESTIGE_BUILDINGS: 8,
  // MORALE_SHARE was a tunable (100 / 75 / 80 / 70 / 65 / 60%): deleted, pass 1. Prestige WP = what its staff and toggles make; Morale
  // is the rest of the company's week (derive.mjs keyRow), so every row sums by construction.

  // ---- Morale (Claude's): completeness is a TARGET; the sizes are pinned at each tier's peak
  // MORALE_PEAK (0.75) retired (D-1055): mercs' and thralls' items are both sized from the T1 middle row x P(mid_t) / P(mid_1)
  // MORALE_EFFICIENCY (0.8, D-1044) deleted (D-1045): a symptom patch; the root was items sized at the tier peak with rations on top.
  POINTS_PER_WP: 10,                                         // Claude's (the display scale, x10 like gold; the designer: Morale and Prestige ARE WP)
  // the traits' and the Blessed relic's Morale in old points (D-0298, D-0427), written x the old point's size today (derive misc.traitScale)
  // D-1054: a trait's Morale = its old points x TRAIT_SHARE x the Morale to reach the merc's next level (morale.traitShare). D-0298's
  // +-1 / +-2 old points were set where a level's step was about 10 points, so about +-10% / +-20% (the coordinator's reading, a choice for
  // the designer); a constant sized at T1 (half a T1 item) blocked a gloomy merc for good (a Pessimist's -2 = Lv 2's whole threshold)
  TRAIT_SHARE: 0.1,
  OLD_MORALE_POINTS: { traits: { Diligent: -1, Lazy: 1, Depressive: -2, Pessimist: -1, Optimist: 1, Sanguine: 2 }, blessed: 1 },                                         // the display scale: 1 WP = 10 Morale = 10 Terror = 10 Prestige = 10 gold
  // RATION_WP (a token 0.025 WP) was a tunable: deleted, D-1045. The designer: "ration use is incredibly low? i thought the balancer says
  // we do soemthing like: 1.0 WP spent on consumption for merc, dividied by T1 needs shouldnt it be 0.2 per goods?" A tier-1 item (and the
  // ration that stands in for it) draws a merc's WP over the tier-1 basic needs, capped at the T1 peak's item: 0.2 at Lv 1, the peak's
  // size from Lv 5 on. A ration gives no Morale (D-0451).
  BASIC_NEEDS: 5,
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
  WALK_MEDIUM: 2,                                           // the walkthrough's plan (D-1055): the War Room's Medium quests upgrade is bought at Lv 1 (with the Library, the Mess Hall and the Farm), so the weekly quest is medium from Lv 2, easy before (the board deals no medium card before it, D-0991)
  WALK_OFFICE: 2,                                           // the walkthrough's plan (D-1050): the Contracts Office is bought at Lv 2 (after the Library and the Mess Hall); side incomes count from there
  WALK_ORDER: ['Food', 'Drink', 'Medicine', 'Hygiene', 'Clothing', 'Entertainment'], // Entertainment: the Common Room's room (no draw), T1's sixth option                                            // Food, Drink, Hygiene, Clothing, Medicine: the five rations
  UNMET_ITEMS: { Food: 1, Drink: 1, Hygiene: 0.5, Clothing: 0.5 }, // an unmet basic need costs this many tier-1 items' Morale (D-0546 kept its 2 : 1)
  ROOM_RELIC_SHARE: 0.05,                                    // an expected room relic gives this share of the Morale its level needs, at the tier the slots open (as the split's 5% at Lv 11)

  // ---- goods (designer: 1 wood = 1 WP; "(inputs + work) x (1 + bonus)"; every recipe equally effective)
  PRODUCTION_BONUS: 0.05,
  RAW_VALUE: { gems: 4 },  // the designer (D-1046): "maybe id change gems base value to 4 (so that when mining it just produces less per tile)"                                             // a raw good's base value in WP where it is not 1 (none needed: no indicator asked for one)
  // The linen rule (designer: a draw far off means the unit is too big; "make a unit smaller: its makers yield more units a WP, recipes
  // ask more units"): a consumed need good's unit is halved until one merc-week of its own tier's item draws more than DRAW_MIN units.
  // Durables (bowls, tools) and build materials keep the natural unit: they are worn, not eaten, and build prices stay readable.
  // moved, pass 1: 0.5 -> 0.1. A tier's kind budget is split over 23 to 58 options, so one item draws about 0.2 WP a merc-week; at 0.5
  // ("about one a merc-week") a feast became 1/64 of a standard one, its recipe 0.016 honey, and a T4 battle item 490 spirit essence.
  // At 0.1 the units are 1, 1/2, 1/4 or 1/8, a merc draws 0.1 to 0.2 a week (the company of 15 to 33 a few units) and an item 15 to 60.
  DRAW_MIN: 0.1,
  // a toggle's good: its unit is halved until one worker's toggle at its tier's middle level draws TOGGLE_MIN units (the toggle table's lower
  // bound, Claude's: the same check flags a toggle under 0.2 or over 60 units a week; D-1055, was a hidden constant in derive.mjs)
  TOGGLE_MIN: 0.2,
  SIZE_OVERRIDE: {},                                         // a good's unit size set by hand (none)

  // ---- quests (designer's one quest table)
  QUEST: { easy: { mult: 1.75, pack: [], odds: 0.95, from: 1 }, medium: { mult: 2, pack: [1], odds: 0.8, from: 1 },
    hard: { mult: 2.25, pack: [1, 1, 3], odds: 0.7, from: 3 }, nightmare: { mult: 2.5, pack: [1, 3, 4], odds: 0.6, from: 4 } }, // pack: the balanced pack's item tiers; from: the tier it can be packed
  ITEM_WP: [1 / 3, 1 / 3, 1.3, 4.2],                         // a battle item's budget in merc WP by its tier, before the Arsenal's discount

  // ---- time and progress (designer)
  PURCHASES: [2, 1.5, 1, 0.5],                               // purchases a week by tier
  SIDE_PEG: 0.5,                                             // side incomes = this x the weekly quest's whole surplus over its 1x part (D-1058); the designer: "for now peg side income to be half or a third of quest surplus", "side income should NEVER exceed quest surplus"
  PROGRESS_SHARE: 0.25,                                      // a check target only
  BOUGHT: 0.8,                                               // the share of a tier's purchases bought by its peak (Claude's)
  GOODS_SHARE: 1 / 3,                                        // the goods part of a purchase's price (designer's example: "33 gold can be 20 gold + 1 wood"); Claude's
  UNLIMITED_COUNT: 3,                                        // the decay research's levels counted in the purchases (a worker place is counted from the producers row, D-1066)
  WP_TO_GOLD: 10,

  // ---- the Contracts Office (Claude's)
  // SUPPLY_MULT (1.5) deleted, D-1085: a Supply pays halfway between a good's value and its stall price, (1 + GOODS_MARKUP) / 2 by the good's
  // tier (Claude's rule: at T1's 1.5x markup a 1.5x Supply bought at the stall and sold at no loss), derive.mjs D.supplyMult
  OFFERS: [1, 2, 3, 5], SUPPLY_SPREAD: 1 / 3, // offers a week by tier; a Supply bundle is the derived size x (1 -/+ the spread)

  // ---- the Market (designer, D-1025)
  // E-0380, the designer's example for a card's drop half: "e.g., 40% material, 30% recruit ticket, etc, and "make 100%" using gold": the
  // material slots' share of the drop half is at most this (flagged: the example's number); the producers make the rest of the purchases'
  // goods part (D-1048 point 5), out of the Morale goods
  QUEST_MATERIAL_CAP: 0.4,
  // D-1088, the designer (2026-11-20): "when quest reward gives non gold, it should give it a "discount". for example, say it gives 3 wood.
  // ordinarily it would cost 30 wood. should be discounted, the discount multiplier lets use 2/3 for now, we can tune it later when during my
  // playtest i feel off. for recruits and captives, it should be 1/2. for everything else (including items, etc) use 2/3." A drop in kind
  // takes this x its worth from the card's value (the designer's targets, to be tuned in play)
  QUEST_DISCOUNT: { goods: 2 / 3, material: 2 / 3, item: 2 / 3, recruit: 1 / 2, captive: 1 / 2 },
  // D-1085, the designer: "fix market markup: T1 goods markup should be 1.5, T2 2x, T3 3x T4 4x." (was 2 / 3 / 4 / 5, D-1025)
  GOODS_MARKUP: [1.5, 2, 3, 4],

  // ---- the Prestige ladder (designer: an outside bonus, "rewarded every few weeks")
  RUNG_WEEKS: 3,
  // D-1099 point 15, the designer: "we want most of the good recruits to be from lootboxes / quests. so lets aim for 300% at 21": the Inn's
  // and the Captive Market's ticket IR at the Lv 21 row (staff of the row's base WP, the no-toggle buildings' Effectiveness); k derived
  INN_IR_TOP: 3,

  // ---- relics (Claude's methods, balance-numbers.md "Methods for the rest of the split")
  // the designer (D-1046): the relics' share at Lv 11 is one 1★ relic, at Lv 16 two 3★ (building + room); at Lv 21 two relics ("same with
  // 45%"), their 5★ is Claude's reading
  RELIC_ANCHORS: { 11: { star: 1, n: 1 }, 16: { star: 3, n: 2 }, 21: { star: 5, n: 2 } },
  // UNKNOWN_STAR ([1, 3, 4, 5]) deleted (D-1055): the star expected at each tier is derived from RELIC_ANCHORS
  // the designer (D-0808): "material should be like, one every 2-4 weeks, not that rare. but should only start showing up once you build the Forge."
  MATERIAL_WEEKS: 3,                                         // Claude's midpoint of the designer's 2-4 weeks: a Material drop every 3 weeks from T2 (D-1056)
  UNKNOWN_PER_LEVEL: 0.15,                                   // an Unknown's worth rises 15% a level (kept; D-1055's 0.25 was fitted to interim prices, reverted D-1057); its base and star step are fitted to "one purchase of its tier"                      // an Unknown's worth rises 15% a level (kept); its base and star step are fitted to "one purchase of its tier"

  // ---- thralls (pegged to mercs; D-0812)
  THRALLS_PER_MASTER: 4,
  // the designer (D-1060), verbatim: "ok good. lets put z = 3/4 then. so this PEGS one thing right, where a thrall UPKEEP is only 3/4 what a
  // merc upkeep would be? this is the key PEG?": a thrall's upkeep T = this x a merc's upkeep at the same row (its Morale goods + its wage)
  THRALL_UPKEEP_SHARE: 0.75,
  // Claude's (D-1062): the --check band of a tile's engine price around its intended one (was a hidden 2 in derive.mjs, T1 buildings only)
  TILE_STEP_GOLD: 1,                                         // Claude's (D-1066): a building's next tile costs this much more gold than the last (a formality price)

  // ---- minor consumptions the table ignores, kept small in the engine (designer: "wages and decay are also minor can ignore")
  HEAL_WEEKS: 0.5,                                           // an injury's treatment costs this share of a merc's week (it is inside the quest's pay)
  WAGE_SHARE: 0.1,                                           // wages take about this share of progress at the T2 middle level
  // ---- XP (the engine's weekly XP numbers stay; XP to next is derived from the weeks a level)
  // A set level's weeks (designer): D-1079, "you need to make leveling to level 3 a lot faster. I suggest: 1->2: one week. 2->3 two weeks.
  // 3->4: four weeks." (supersedes D-1046's two quests for Lv 1 and D-1077's 2.5 quests for Lv 2). T1's other levels share the rest of
  // the tier's weeks.
  LEVEL_WEEKS: { 1: 1, 2: 2, 3: 4 },
  WORK_XP: 15, WORK_XP_PER_LEVEL: 0.05, SKILL_XP_WORK: 10,
  // ---- the opening
  START_BUILDINGS: ['Dormitory', 'Work Yard', 'War Room'], STARTERS: 3,
};
