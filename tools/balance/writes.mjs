// Every key tools/balance-apply.mjs writes into params.ts, with its value and its source in the table (cite): one list, read by the apply
// and by `node tools/balance-table.mjs --trace` / `--check` (balance.md section 0: every number written into the game traces to a row).
import { T } from './tunables.mjs';
import { quest } from './derive.mjs';

export function writes(D, C) {
  const P0 = C.P;
  const r2 = x => Math.round(x * 100) / 100, r3 = x => Math.round(x * 1000) / 1000;
  const doc = block => `balance-numbers.md "${block}"`;
  const A = 'builder A (D-1019, D-1025, D-1035)', B = 'builder B (D-1022 to D-1026)';
  // keys the engine does not read yet: this pass's engine reads (listed by --dry-run under "Engine reads"); they are added to params.ts
  const price = D.cost.row.map(([wp, gold]) => [wp, gold]), h = D.prestige.purchase;

  const ops = [
    // ---- the opening
    // start.gold and start.stock are the designer's since D-1103 point 1277 ("current starting rss feels fine. just need to round them to a
    // good number"): the paper's opening simulation still derives its own (shown, R118), never written
    // ---- base: work, mods, prices
    { path: 'base.wpPerLevel', value: T.INCREMENT, cite: `${doc('key-table')}: base WP = 1 + INCREMENT x (skill - 1), the key table's increment (D-1051)` },
    { path: 'base.needStanding', value: 0, cite: `${doc('morale')}: Morale IS the WP spent on it, so an empty Morale building gives none` },
    { path: 'base.tierStepMod', value: D.eff.tierStep, cite: `${doc('effectiveness')}: a tier step, T1 to T4`, from: B },
    { path: 'base.toggleNet', value: D.eff.toggleNet, cite: `${doc('effectiveness')}: a toggle's net by its step's tier (D-1023, D-1024)`, from: B },
    { path: 'base.toggleShown', value: D.eff.toggleShown, cite: `${doc('effectiveness')}: a toggle shows twice its net (D-1024)`, from: B },
    // base.costMaterials is gone (D-1136, FT-048): the engine reads the materials by line and tier from the ledger (data costMaterials)
    { path: 'base.cost.half', value: D.cost.half, cite: `${doc('prices')}: D-1165 (D-1103 point 662): one price a half-tier T1 to T4.5, the key table's at the half's middle week (point 669: a half lasts as long as its purchases take; rows ${D.halfMid.map(x => Math.round(x * 100) / 100).join(' / ')}, lerp between), goods included ([WP of materials, gold], split as a tier's price)` },
    { path: 'base.cost.tierStep', value: D.cost.tierStep, cite: `${doc('prices')}: D-1103 point 620: a tier step at its tier's peak row's price (Lv ${D.stepLevels.join(' / ')}), between the tier prices (index 0: the T1 -> T2 step)` },
    { path: 'base.cost.slot', value: price, cite: `${doc('prices')}: one price a tier, the key table's at the tier's middle row (a worker slot keeps its own ladder, D-1066, D-1165)` },
    { path: 'base.goldBranch.fromTier', value: 4, cite: `${doc('effectiveness')}: gold levels open in T4 only`, from: B },
    { path: 'base.goldBranch.pct', value: D.eff.goldLevelPct, cite: `${doc('effectiveness')}: a gold level (D-1023)` },
    { path: 'base.goldBranch.baseGold', value: D.goldLevel.first, cite: `${doc('effectiveness')}: the first gold level costs one T4 purchase` },
    { path: 'base.goldBranch.growth', value: D.goldLevel.growth, cite: `${doc('effectiveness')}: each next gold level` },
    { path: 'base.goldBranch.prestige', value: D.goldLevel.prestige, cite: `${doc('effectiveness')}: off production a gold level holds the T4 Prestige price` },
    { path: 'base.goldBranch.prestigeStep', value: D.goldLevel.prestigeStep, cite: `${doc('effectiveness')}: each next half of it more` },
    { path: 'base.tile.goldBase', value: D.tile.base, cite: `${doc('misc')}: D-1066's formality price: a tile's own week of work at Lv 1 (1 base WP x WP_TO_GOLD)` },
    { path: 'base.tile.goldStep', value: D.tile.step, cite: `${doc('misc')}: D-1066: TILE_STEP_GOLD more a tile` },
    { path: 'base.slotCopyTiers', value: D.slotCopyTiers, cite: `D-1066, the designer: "actually for worker slot it should be T1 T1 T1 T2 T2 T3 T3 T4 T4 T5..." (T5 not made: T4, as the designer's "just put T4"): the tiers of the levels in base.cost.slotCopy` },
    { path: 'base.cost.slotCopy', value: D.cost.slotCopy, cite: `${doc('prices')}: D-1066 ("T1 early, T1 mid, T1 late, ..."): the key table's price at Lv ${D.slotCopyLevels.join(' / ')} ([WP of materials, gold], split as a tier's price)` },
    { path: 'base.tile.gateByTier', value: T.SKILL_GATE, cite: `${doc('misc')}: D-1167: a good's skill gate by its tier, the designer's (SKILL_GATE; D-1164's tier peaks replaced)` },
    // base.tile.autoGold: no longer derived (was one T2 purchase): the designer's prices for a building's own Auto tiles (100) and Auto tiles II (1000), D-1103 point 1224
    { path: 'base.cost.room', value: D.cost.room, cite: `${doc('manpower')}: D-1103 point 930 ("dorm prices go progressively up instead of on ladders", D-1066's way): room k (a hold slot of base.housing.beds) at the key table's price at the level the manpower row first passes its beds, Lv ${D.roomLevels.join(' / ')}, the last for every further room ([WP of materials, gold], split as a tier's price; x base.housing.price)` },
    // ---- Morale and Terror
    { path: 'morale.pointsPerWp', value: T.POINTS_PER_WP, cite: `${doc('morale')}: Morale and Terror ARE WP, shown x10: an item's points = 10 x the WP it draws, staff give 10 a WP split over the units served` },
    { path: 'morale.levelWp', value: D.morale.inc.map(r3), cite: `${doc('morale')}: an item's draw a merc-week, one size at every tier: a merc's Lv 21 Morale goods over every need item (D-1103 point 1348: "Completeness is the goal but ONLy for t21. The 0.3 should be derived from that"); the completeness elsewhere is what the table's goods buy` },
    { path: 'morale.thrallWeight', value: D.thralls.z, cite: `${doc('morale')}: the thrall share z, derived from company parity (D-1103 point 1269): the lowest of a thrall company's parity with a merc company at Lv 11 / 16 / 21 (${D.thralls.parityAt.map(r3).join(' / ')}), rounded down to the hundredth (point 1337); a thrall's weight in the Morale staff's service, a merc's 1` },
    { path: 'morale.dreadLevelWp', value: D.thralls.inc.map(r3), cite: `${doc('morale')}: a dread item's draw a thrall-week, every tier a thrall's dread goods at Lv 21 over every dread option (D-1103 point 1348, pegged to the mercs' one size); T = the thrall share z (${D.thralls.z}, D-1103 point 1269) x a merc's Morale goods and wage (D-1064)` },
    { path: 'morale.terrorForLevel', value: D.thralls.forLevel, cite: `${doc('morale')}: Terror to reach L = the greatest convex minorant of 10 x what a thrall gets on the row below, its dread goods and its share of the Morale staff's service (T; no master's service, D-1063; the staff serve thralls, D-1067), floored, its steps never shrinking (D-1062)` },
    { path: 'morale.unmetPenalty', value: D.morale.unmet, cite: `${doc('misc')}: UNMET_ITEMS of a tier-1 item's Morale (D-0546)` },
    { path: 'morale.roomRelicPerPoint', value: D.morale.roomRelicPerPoint, cite: `${doc('misc')}: ${Math.round(T.ROOM_RELIC_SHARE * 100)}% of Lv 16's Morale for its ${T.RELIC_ANCHORS[16].star}★ anchor relic, the Morale mod a star (D-1238: reuses the held relic's Morale rule, D-1179)` },
    { path: 'morale.cellRelicPerPoint', value: D.thralls.cellRelicPerPoint, cite: `${doc('misc')}: ${Math.round(T.ROOM_RELIC_SHARE * 100)}% of Lv 16's Terror for its ${T.RELIC_ANCHORS[16].star}★ anchor relic, the Morale mod a star on a thrall, as Terror (D-1238)` },
    { path: 'morale.forLevel', value: D.morale.forLevel, cite: `${doc('morale')}: the Morale to reach L = the greatest convex minorant of 10 x what a merc on the row below gets on the walkthrough less one everyday moodlet's Morale at its level (at most ${T.LEEWAY_MAX}: the leeway, D-1103 point 504; D-1132) (Lv 1 at 0), floored, its steps never shrinking (D-1057)` },
    // the old points are tunables (T.OLD_MORALE_POINTS): rescaling the values in params (written at an earlier scale) froze them at x5 once forLevel moved
    { path: 'morale.traitMorale', value: T.OLD_MORALE_POINTS.traits, cite: `${doc('misc')}: the traits' old Morale points (D-0298); a point is morale.traitShare of the Morale to reach the merc's next level (D-1054)` },
    { path: 'morale.traitShare', value: T.TRAIT_SHARE, cite: `${doc('misc')}: TRAIT_SHARE, an old point's share of the next level's Morale: D-0298's points on a level step of about 10 (D-1054)` },
    { path: 'quest.tierStart', value: T.TIER_START, cite: `${doc('quests')}: the level each tier starts at (TIER_START): a quest's materials are its level's tier's (D-1054)` },
    // ---- Prestige
    { path: 'prestige.buildingPerW', value: T.POINTS_PER_WP, cite: `${doc('prestige')}: Prestige IS WP, shown x10`, from: A },
    { path: 'prestige.buildingMaxW', value: r2(D.prestige.buildingMax / T.POINTS_PER_WP), cite: `${doc('prestige')}: a staffed Prestige building's work at Lv ${T.MAX_LEVEL} with every source (the unique bonus's scale)`, from: A },
    { path: 'prestige.ladder.rungs', value: D.prestige.rungs, perLine: 10, cite: `${doc('prestige')}: D-1103 point 1358: [Prestige held, manpower]: a main rung (+1) at each +1 of the key table's manpower at the Prestige held then (convex), ${T.SUB_RUNGS} sub rungs evenly between; no gap shrinks`, from: A },
    { path: 'prestige.ladder.recruitRung', value: D.prestige.recruitRung, cite: `${doc('prestige')}: D-1103 point 1362: the first recruit's own rung (the firstStar recruit Unknown), paid in week ${T.RECRUIT_WEEKS.join('-')}` },
    { path: 'prestige.standings', value: D.prestige.standingRungs.map((k, i) => [k, T.STANDING_NAMES[i]]), cite: `${doc('prestige')}: D-1103 points 1358, 1364: the start, a change on the first recruit's rung, and one on the first main rung paid at or after Lv ${T.STANDING_LEVELS.join(' / ')}` },
    { path: 'prestige.manpower.base', value: D.prestige.manpowerBase, cite: `${doc('prestige')}: the Lv 1 row's manpower`, from: A },
    { path: 'prestige.purchase', value: h, cite: `${doc('time')}: the Prestige any Prestige-holding purchase of a tier holds (research by its build tier, a capped slot by its copy's tier)` },
    // ---- mercs
    { path: 'roster.maxLevel', value: T.MAX_LEVEL, cite: `${doc('key-table')}: the T4 peak row is a level a merc reaches (D-1031)` },
    // D-1094, D-1096 (captives.md section 1, build agent 2): the skill XP table's WP(L) is the key table's Merc WP (the Defiance row's numbers);
    // organic skill XP reads the key table's weeks at each level (D.weeks). Character XP, the Trainee XP and the old skill bar are gone
    { path: 'roster.mercWp', value: [0, ...D.thralls.defiance], cite: `${doc('key-table')}: the key table's Merc WP by level, base x (1 + the row's Effectiveness) (D-1094 point 30; index 0 unused)` },
    { path: 'roster.levelWeeks', value: [0, ...D.weeks.slice(0, T.MAX_LEVEL - 1).map(r2)], cite: `${doc('time')}: the key table's weeks at each level: a week of a Job gives the bar at the merc's level / this (D-1094 point 30)` },
    { path: 'roster.wagePerW', value: D.misc.wagePerW, cite: `${doc('misc')}: wages about ${Math.round(T.WAGE_SHARE * 100)}% of progress at the T2 middle level` },
    { path: 'roster.wagePerLevel', value: 0, cite: `${doc('misc')}: the wage follows base work alone` },
    { path: 'roster.injuryFee', value: D.misc.injuryFee, cite: `${doc('misc')}: geometric from T.INJURY_FIRST to the weekly quest's injury cap (injuryCapShare x (1 - 1/mult) x its reward) at T.MAX_LEVEL (D-1112, D-1113)` },
    { path: 'roster.injuryCapShare', value: T.INJURY_CAP_SHARE, cite: `${doc('misc')}: INJURY_CAP_SHARE (D-1112)` },
    { path: 'food.fedShare', value: D.morale.fedShare, cite: `${doc('misc')}: fed = 1 / the basic needs (data BASIC_NEEDS, five) of the Food (Drink) item (one basic need of the Lv 1 row's five)` },
    // relics.md section 8, D-1178: the Forge is gone; a captive's Resistance (D-1188: the Pit's win-over, was the Warden's) keeps the old Forge need table's numbers (P.captives.resistance)
    { path: 'captives.resistance', value: D.misc.forgeNeed, cite: `${doc('misc')}: 1★ a skill-3 worker in a bare building, 5★ a skill-15 one with every step and upgrade, at base WP 1 + INCREMENT x (skill - 1) (the old Forge need table)` },
    // ---- quests, the office, the Market
    { path: 'quest.wpPerLevel', value: T.INCREMENT, cite: `${doc('key-table')}: the key table's increment`, from: A },
    { path: 'quest.mult', value: Object.fromEntries(Object.entries(T.QUEST).map(([d, q]) => [d, q.mult])), cite: `${doc('quests')}: the difficulty's multiplier`, from: A },
    { path: 'quest.pack', value: Object.fromEntries(Object.entries(T.QUEST).map(([d, q]) => [d, q.pack])), cite: `${doc('quests')}: the balanced pack's item tiers`, from: A },
    { path: 'quest.itemWp', value: T.ITEM_WP, cite: `${doc('items')}: a battle item's goods in a merc's WP by tier, before the Arsenal's discount`, from: A },
    { path: 'quest.goodsMarkup', value: T.GOODS_MARKUP, cite: `D-1025, D-1085: the Market's goods markup by tier`, from: A },
    { path: 'quest.squadManpower', value: T.SQUAD_MANPOWER, cite: `${doc('key-table')}: the easy squad is 2 for good once the company's manpower in use reaches this (SQUAD_MANPOWER, D-1103 point 925; medium and harder ask 3, D-1105)` },
    // D-1103 point 1164: the office's second offer is its own upgrade (Second Offer, special, tier 2; the engine's boardSize adds it), so the
    // tier's base offers are OFFERS less the offer upgrades open by then, read from the content (was OFFERS whole: it wrote 2 from T2)
    { path: 'prestige.bonusGold', value: D.prestige.bonusGold, cite: `${doc('prestige')}: the Port's X, the gold the table's company takes in by Lv 21 (each level's quest gold and side incomes x its weeks; D-1103 point 1279)` },
    { path: 'hold.entranceRungs', value: D.prestige.entranceRungs, cite: `${doc('prestige')}: D-1103 point 895: the Entrance's art steps, the first rung priced at or over the Prestige held at T2's, T3's and T4's first rows, T4's half boundary and Lv 21` },
    { path: 'contracts.byTier', value: P0.contracts.byTier.map((r, i) => ({ ...r, offers: T.OFFERS[i] - (C.buildings.find(b => b.name === 'Contracts Office')?.nodes ?? []).filter(n => /Offer$/.test(n.label ?? '') && n.kind === 'special' && n.tier <= i + 1).length })), cite: `${doc('office')}: offers a week by tier (OFFERS) less the office's offer upgrades (D-1103 point 1164: Second Offer at T2); the kinds and goods tiers are the design's (D-0644, D-1055)` },
    { path: 'items.tierStep', value: T.STEPS[6], cite: `${doc('effectiveness')}: the Arsenal's E = 1 + a tier step each (STEPS, the derivation's ARSENAL_E; D-1055)` },
    { path: 'captives.controlPerWp', value: T.THRALLS_PER_MASTER, cite: `${doc('morale')}: THRALLS_PER_MASTER, the designer's 1 master : 4 thralls (D-1060): Control = this x the masters' WP at the Torture Chamber's Effectiveness (D-1063); a master at the row with the Chamber's toggles on handles 4 (1 + E + tog) / (1 + E) thralls of its level (E the row's Effectiveness, tog its toggles' net), the group netting at least 4/3 of the mercs (D-1065)` },
    { path: 'captives.defiance', value: [0, ...D.thralls.defiance], cite: `${doc('morale')}: a thrall's Defiance by its earned level = the key table's Merc WP, base x (1 + the row's Effectiveness) (D-1063; index 0 unused)` },
    // relics.md section 1 (D-1096 point 51, D-1099 point 9): the value at each Value star's row: the easy quest's whole reward at Lv 1, 6, 11, 16, and at 5★ a whole nightmare quest's gold (its gold half, D-1097 point 14) at Lv 21
    { path: 'relic.valueRows', value: D.valueRows, cite: `D-1096 point 51, D-1099 points 9 and 26, E-0383 (R75, Claude's reading): a Value star's row: the easy quest's whole reward at Lv 1 / 6 / 11 / 16, and 5★ a full nightmare reward at Lv ${T.MAX_LEVEL}, its whole budget (the paper's quest())` },
    { path: 'loot.easyReward', value: Array.from({ length: T.MAX_LEVEL }, (_, i) => Math.round(quest('easy', i + 1).budget * T.WP_TO_GOLD)), cite: `D-1097 points 8, 15: the easy quest's whole reward (gold) at each level, Lv 1 to ${T.MAX_LEVEL}: an item's value is this at its level (the paper's quest('easy', L))` },
    { path: 'quest.unknownKinds', value: D.unknownKinds, cite: `${doc('loot')}: the Unknown kinds' weights = each kind's share of the tickets loot deals a game (E-0382 step 4)` },
    // ---- loot (E-0382 step 4: tools/balance/loot.mjs, the engine's own table)
    { path: 'loot.ticketWeights', value: Object.fromEntries(Object.entries(D.lootWeights).filter(([k]) => ['recruit', 'captive', 'relic', 'box'].includes(k)).map(([k, v]) => [k, Number(v.toPrecision(3))])), cite: `${doc('loot')}: D-1098 point 37, D-1099 points 9 and 11: each ticket row's weight fitted so loot deals the tickets a game the rows need: recruits = (the Lv ${T.MAX_LEVEL} manpower less the starters) x RECRUIT_FACTOR (${T.RECRUIT_FACTOR}, D-1169) less the ladder's recruits; captives = half (the manpower the rows add less the ladder's recruits); relics (D-1179) = RELICS_PER_MERC (${T.RELICS_PER_MERC}, D-1103 point 1073) relics a merc on the manpower row at each anchor's star from T1, less the ladder's relic Unknowns, each tier (the Reliquary's outside, as the Inn's: D-1103 point 710); the box row's so no difficulty deals a box in more than ${Math.round(T.BOX_SHARE * 100)}% of its quests at any level (R61, D-1100 point 14)` },
    { path: 'prestige.ladder.boxes', value: D.loot.boxes.map(b => ({ after: b.after, at: b.at, star: b.star, worth: b.worth })), cite: `${doc('loot')}: D-1099 point 4: a box of each star at the key table's star row (Lv 1 / 6 / 11 / 16 / 21), after the last rung the paper pays by that level's reach, worth a week of progress at that level (D-1099 point 23: the row's progress x WP_TO_GOLD)` },
    { path: 'prestige.ladder.prizeBoxes', value: D.loot.prizeBoxes, cite: `${doc('loot')}: D-1099 points 23, 25: each recruit prize past the first two unit tickets (D-1028) is a box: [rung, star by the landing level's tier row, a week of progress at that level x WP_TO_GOLD]` },
    { path: 'loot.skillXpScale', value: D.skillXpScale, cite: `D-1100 point 29: a Skill XP item's value (and XP) = the easy reward at its level x its form's scale; the scale makes each form's 4★ worth the lowest nightmare loot part at Lv 17, nightmare's first level (budget x (1 - COIN_SHARE.nightmare) x (1 - variance)), so every nightmare draw fits a 4★, never above the old x5 ("reduce": Random keeps x5) (R66; the paper's skillXpScale)` },
    { path: 'loot.questGold', value: D.loot.questGold, cite: `D-1100 (D-1099 point 16), the designer's: a reward pays this share of its budget in gold and gives the rest to the loot engine (easy 70%, medium 60%, hard 50%, nightmare 40%; a request easy's); the pull's own gold comes on top` },
    { path: 'roster.ticketIrPerWp', value: D.loot.ticketIrPerWp, cite: `${doc('loot')}: D-1099 points 13 to 15, D-1100 point 12: k = INN_IR_TOP (+${Math.round(T.INN_IR_TOP * 100)}% at Lv 21: D-1099 point 15's +300% x 1.5, D-1103 point 1131) / (the Lv 21 row's base WP x the building's whole Effectiveness, 1 + EFF, 1 at 100%, D-1101 point 6; no toggles, D-1103 point 1069)` },
    { path: 'broker.scale', value: D.loot.routeScale, cite: `${doc('loot')}: D-1173, the captive route's factor on every request (by the Hall's hardest open difficulty, T2 / T3 / T4): the route earns ROUTE_SHARE of the weekly quest's surplus (derive.mjs lo.route)` },
    { path: 'broker.reroll', value: D.loot.reroll, cite: `${doc('loot')}: a reroll is a formality price: D-1066's tile base, a Lv 1 merc's week (1 base WP x WP_TO_GOLD)` },
    { path: 'quest.innRowPerOutput', value: D.misc.innRowPerOutput, cite: `the designer (D-0668): "1star should be gone by wp 4, 1.5 by wp 8": one row a point of work (D-1057)` },
    { path: 'quest.worldBase', value: 1, cite: `${doc('misc')}: the world level before any rung is paid; then worldByRung, never under the squad's level` },
    { path: 'quest.worldByRung', value: D.misc.worldByRung, cite: `${doc('misc')}: the world level after k rungs paid, the table's level where the paper pays rung k (D-1103 point 1380)` },
    { path: 'quest.worldClampDown', value: 0, cite: `${doc('quests')}: the budget is read at the squad's level, never under it` },
    { path: 'contracts.surplusWp', value: D.surplusWp, cite: `${doc('office')}: S an offer by the board's level: SIDE_PEG x the weekly quest's whole surplus over its 1x part / the tier's offers (D-1058)`, from: A },
    { path: 'contracts.stepTarget', value: D.stepTarget, cite: `${doc('key-table')}: the tier steps row (D-1103 point 1014: a worker-less building's Effectiveness)`, from: A },
    { path: 'contracts.effTarget', value: D.effTarget, cite: `${doc('key-table')}: the Effectiveness row`, from: A },
    // ---- factions (D-1132, balance.md R106: one Embassy worker holds a step on the full row, the Embassy's toggles in)
    { path: 'factions.decayCurve', value: D.factions.curve, cite: `${doc('factions')}: D-1103 point 1239: the decay a week is one curve of favour, straight lines between these (favour, decay) points; at each value step (one Embassy worker's WP at its row, the row's Merc WP (its toggles in) + ${D.factions.free0} of one at its free step's row) / favourWp, whole favour; from 20 to 40 the free lane's upkeep alone (${D.factions.free0} of a worker at its first row / favourWp, whole), the value step at 40 its own point; none at 20 or lower and 100 at 1000, the designer's (D-1103 points 366, 370, 379, 382, 500, 1231, 1239, 1248, 1252; D-1132)` },
    { path: 'factions.value', value: D.factions.value, perLine: 1, cite: `${doc('factions')}: a value step's WP a week = one Embassy worker's WP at its jump row, the row's Merc WP (D-1103 points 366, 370, 500; D-1132)` },
    // ---- events (D-1129, balance.md R110, R112, R113, R117): the director's star scheme, the escape's and the debtors' paces, Dread Fog's pay
    ...['outputHuge', 'outputDisaster'].map(k => ({ path: `events.weights.bad.${k}`, value: D.events.scheme.bad[k], cite: `${doc('events')}: R110` })),
    ...['outputHuge', 'freeTicketRare', 'freeTicketTop'].map(k => ({ path: `events.weights.good.${k}`, value: D.events.scheme.good[k], cite: `${doc('events')}: R110` })),
    ...['outputHuge', 'outputDisaster'].map(k => ({ path: `events.minWeek.bad.${k}`, value: D.events.scheme.gate.bad[k], cite: `${doc('events')}: R110` })),
    { path: 'events.minWeek.good.outputHuge', value: D.events.scheme.gate.good.outputHuge, cite: `${doc('events')}: R110` },
    { path: 'events.minWeek.good.refugees', value: D.events.scheme.gate.good.refugees, cite: `${doc('events')}: R110` },
    { path: 'events.weights.bad.escape', value: D.events.escapeW, cite: `${doc('events')}: R112` },
    { path: 'events.noEventShare', value: T.NO_EVENT_SHARE, cite: `the designer's target (D-1103 point 635, D-1153): "sometimes can be no events too (liek 20% of the time or something?)"` },
    { path: 'events.firstWeek', value: T.FIRST_EVENT_WEEK, cite: `the designer's target (D-1103 point 635, D-1153): "events should only start from like week 10"` },
    { path: 'threats.debtChance', value: D.events.debtChance, cite: `${doc('events')}: R113` },
    { path: 'threats.raidFromHeld', value: D.events.raidFromHeld, cite: `${doc('events')}: R114, the Prestige held on the table at Lv 6, the T1 peak (D-1103 point 637, D-1153)` },
    { path: 'threats.raidTake', value: T.RAID_TAKE, cite: `the designer's target (D-1103 point 638, D-1153): "losing a raid should be 2x its pay"` },
    { path: 'events.dreadFogRewards', value: D.events.dreadFogRewards, cite: `${doc('events')}: R117, rewards +(1 / dreadFogHp - 1): half HP is x 2 the threat (R101: HP x damage), so x 2 the pay a budget keeps the share (D-1129)` },
    { path: 'contracts.supplyMult', value: D.supplyMult, cite: `${doc('office')}: a Supply pays halfway between a good's value and its stall price, (1 + the goods markup) / 2 by the good's tier (D-1085)`, from: A },
  ];
  return ops;
}
