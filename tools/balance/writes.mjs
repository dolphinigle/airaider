// Every key tools/balance-apply.mjs writes into params.ts, with its value and its source in the table (cite): one list, read by the apply
// and by `node tools/balance-table.mjs --trace` / `--check` (balance.md section 0: every number written into the game traces to a row).
import { T } from './tunables.mjs';

const LEVELS_FIRST = n => { for (let L = 1; L <= T.MAX_LEVEL; L++) if (T.SQUAD(L) >= n) return L; return T.MAX_LEVEL; };
export function writes(D, C) {
  const P0 = C.P;
  const r2 = x => Math.round(x * 100) / 100, r3 = x => Math.round(x * 1000) / 1000;
  const doc = block => `balance-numbers.md "${block}"`;
  const A = 'builder A (D-1019, D-1025, D-1035)', B = 'builder B (D-1022 to D-1026)';
  // keys the engine does not read yet: this pass's engine reads (listed by --dry-run under "Engine reads"); they are added to params.ts
  const price = D.cost.row.map(([wp, gold]) => [wp, gold]), h = D.prestige.purchase;

  const ops = [
    // ---- the opening
    { path: 'start.gold', value: D.start.gold, cite: `${doc('opening')}: the lowest point of T1's gold: two T1 purchases a week's gold part (as written) against the progress, Lv 1-6 (D-1053)` },
    { path: 'start.stock', value: D.start.stock, cite: `${doc('opening')}: each basic good's lowest point over T1 on the level ledger or the weekly whole-producer ledger, rounded up (its draw, wood with the purchases' goods part, less its maker's work and the quest's goods and materials; D-1050, D-1053, D-1054, D-1055)` },
    // ---- base: work, mods, prices
    { path: 'base.wpPerLevel', value: T.INCREMENT, cite: `${doc('key-table')}: base WP = 1 + INCREMENT x (skill - 1), the key table's increment (D-1051)` },
    { path: 'base.needStanding', value: 0, cite: `${doc('morale')}: Morale IS the WP spent on it, so an empty Morale building gives none` },
    { path: 'base.tierStepMod', value: D.eff.tierStep, cite: `${doc('effectiveness')}: a tier step, T1 to T4`, from: B },
    { path: 'base.toggleNet', value: D.eff.toggleNet, cite: `${doc('effectiveness')}: a toggle's net by its step's tier (D-1023, D-1024)`, from: B },
    { path: 'base.toggleShown', value: D.eff.toggleShown, cite: `${doc('effectiveness')}: a toggle shows twice its net (D-1024)`, from: B },
    { path: 'base.officeW', value: D.office.map(o => o.officeW), cite: `${doc('office')}: the office's side income at 0 Effectiveness by its tier (its toggles' W, D-1026)`, from: B },
    { path: 'base.relicModByStar', value: D.eff.relicByStar, cite: `${doc('effectiveness')}: a building relic's Effectiveness by star (1 to 5★): the quadratic through the anchors' relics' share / relics (D-1046)` },
    { path: 'base.costMaterials', value: D.costMaterials, cite: `${doc('prices')}: a tier's price is paid in the build materials one tier below (the goods ledger's guide; D-1043: clay is tier 2)` },
    { path: 'base.cost.build', value: price, cite: `${doc('prices')}: one price a tier, goods included ([WP of materials, gold])` },
    { path: 'base.cost.tierStep', value: price, cite: `${doc('prices')}: one price a tier (index 0: a tier-1 purchase)` },
    { path: 'base.cost.other', value: price, cite: `${doc('prices')}: one price a tier` },
    { path: 'base.cost.slot', value: price, cite: `${doc('prices')}: one price a tier` },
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
    { path: 'base.tile.autoGold', value: D.priceGold[1], cite: `${doc('prices')}: one T2 purchase` },
    { path: 'base.dormRooms', value: D.roomCaps, cite: `${doc('opening')}: rooms at build, then each tier's cap: the manpower row at Lv 2 and each peak` },
    { path: 'base.cells', value: D.roomCaps, cite: `${doc('opening')}: as the rooms (thralls are pegged to mercs)` },
    // ---- Morale and Terror
    { path: 'morale.pointsPerWp', value: T.POINTS_PER_WP, cite: `${doc('morale')}: Morale and Terror ARE WP, shown x10: an item's points = 10 x the WP it draws, staff give 10 a WP split over the units served` },
    { path: 'morale.levelWp', value: D.morale.inc.map(r3), cite: `${doc('morale')}: an item's whole draw at spending level t (D-1048): X1 = the T1 middle row's Morale goods a merc / the basic needs drawn there (4, D-1053); X_t = X1 x P(mid_t) / P(mid_1)` },
    { path: 'morale.dreadLevelWp', value: D.thralls.inc.map(r3), cite: `${doc('morale')}: a dread item's whole draw at spending level t, as a merc item's (D-1048): Y_t = a thrall's dread goods at tier t's peak (T less its staff service share, D-1067) / the dread options to tier t (2 / 4 / 4 / 4 items a need, D-1064: every option on at the peak draws the whole upkeep), the larger of that and Y_(t-1) (D-1048: a higher tier's item never draws less; D-1065); T = THRALL_UPKEEP_SHARE (¾) x a merc's Morale goods, staff service and wage (D-1060, D-1064)` },
    { path: 'morale.terrorForLevel', value: D.thralls.forLevel, cite: `${doc('morale')}: Terror to reach L = the greatest convex minorant of 10 x what a thrall gets on the row below, its dread goods and its share of the Morale staff's service (T; no master's service, D-1063; the staff serve thralls, D-1067), floored, its steps never shrinking (D-1062)` },
    { path: 'morale.unmetPenalty', value: D.morale.unmet, cite: `${doc('misc')}: UNMET_ITEMS of a tier-1 item's Morale (D-0546)` },
    { path: 'morale.roomRelicPerPoint', value: D.morale.roomRelicPerPoint, cite: `${doc('misc')}: ${Math.round(T.ROOM_RELIC_SHARE * 100)}% of Lv 16's Morale for its ${T.RELIC_ANCHORS[16].star}★ anchor relic` },
    { path: 'morale.cellRelicPerPoint', value: D.thralls.cellRelicPerPoint, cite: `${doc('misc')}: ${Math.round(T.ROOM_RELIC_SHARE * 100)}% of Lv 16's Terror for its ${T.RELIC_ANCHORS[16].star}★ anchor relic, a thrall's cell (D-1062)` },
    { path: 'morale.forLevel', value: D.morale.forLevel, cite: `${doc('morale')}: the Morale to reach L = the greatest convex minorant of 10 x what a merc on the row below gets on the walkthrough (Lv 1 at 0), floored, its steps never shrinking (D-1057)` },
    // the old points are tunables (T.OLD_MORALE_POINTS): rescaling the values in params (written at an earlier scale) froze them at x5 once forLevel moved
    { path: 'morale.traitMorale', value: T.OLD_MORALE_POINTS.traits, cite: `${doc('misc')}: the traits' old Morale points (D-0298); a point is morale.traitShare of the Morale to reach the merc's next level (D-1054)` },
    { path: 'morale.traitShare', value: T.TRAIT_SHARE, cite: `${doc('misc')}: TRAIT_SHARE, an old point's share of the next level's Morale: D-0298's points on a level step of about 10 (D-1054)` },
    { path: 'quest.materialShare', value: D.materialShare, cite: `${doc('quests')}: of the gold a quest pays after its 1x part, the share paid in its tier's build materials: the tree purchases' goods part less the goods drops' slice, over that gold, at the tier's middle row (D-1058)` },
    { path: 'quest.tierStart', value: T.TIER_START, cite: `${doc('quests')}: the level each tier starts at (TIER_START): a quest's materials are its level's tier's (D-1054)` },
    // ---- Prestige
    { path: 'prestige.buildingPerW', value: T.POINTS_PER_WP, cite: `${doc('prestige')}: Prestige IS WP, shown x10`, from: A },
    { path: 'prestige.buildingMaxW', value: r2(D.prestige.buildingMax / T.POINTS_PER_WP), cite: `${doc('prestige')}: a staffed Prestige building's work at Lv ${T.MAX_LEVEL} with every source (the unique bonus's scale)`, from: A },
    { path: 'prestige.bonusK.Library', value: D.misc.bonusK.Library, cite: `${doc('misc')}: the Prestige held at Lv 12` },
    { path: 'prestige.bonusK.Garden', value: D.misc.bonusK.Garden, cite: `${doc('misc')}: the goods made a week at Lv 12 (WP)` },
    { path: 'prestige.ladder.rungs', value: D.prestige.rungs, perLine: 10, cite: `${doc('prestige')}: a rung every ${T.RUNG_WEEKS} weeks: [the walkthrough's Prestige held at its week (T1 a step a level), the manpower that brings the limit to the row's at the level reached before the next rung pays] (D-1053)`, from: A },
    { path: 'prestige.manpower.base', value: D.prestige.manpowerBase, cite: `${doc('prestige')}: the Lv 1 row's manpower`, from: A },
    { path: 'prestige.purchase', value: h, cite: `${doc('time')}: the Prestige any Prestige-holding purchase of a tier holds (research by its build tier, a capped slot by its copy's tier)` },
    // ---- mercs
    { path: 'roster.maxLevel', value: T.MAX_LEVEL, cite: `${doc('key-table')}: the T4 peak row is a level a merc reaches (D-1031)` },
    { path: 'quest.goodsShare', value: D.questGoodsShare, cite: `${doc('quests')}: the 1x part of the expected pay in Morale goods: 1 / (mult x (odds + (1 - odds) x a loss's banked share)), D-1055` },
    { path: 'roster.questXp', value: D.questXp, cite: `${doc('time')}: a quest's XP = a home worker's week x its multiplier / the easy one's (a Lv 1 quester reaches Lv 2 after LV1_QUESTS easy quests)` },
    { path: 'roster.questXpPerLevel', value: D.questXpPerLevel, cite: `${doc('time')}: as a home worker's XP (WORK_XP_PER_LEVEL)` },
    { path: 'roster.xpToNext', value: D.xpToNext, cite: `${doc('time')}: weeks at the level x the XP a home worker earns a week (Lv 1 lasts LV1_QUESTS weeks, D-1046)` },
    { path: 'roster.skillXpToNext', value: D.skillXpToNext, cite: `${doc('time')}: weeks at the level x skillXpWork, so a Job skill keeps pace with the merc's level` },
    { path: 'roster.wagePerW', value: D.misc.wagePerW, cite: `${doc('misc')}: wages about ${Math.round(T.WAGE_SHARE * 100)}% of progress at the T2 middle level` },
    { path: 'roster.wagePerLevel', value: 0, cite: `${doc('misc')}: the wage follows base work alone` },
    { path: 'roster.traineeXp', value: D.misc.traineeXp, cite: `${doc('misc')}: merc XP a point of the Pit's output: a Trainer's week buys what a purchase buys, a level +INCREMENT base WP (D-1055)` },
    { path: 'roster.healFee', value: D.misc.healFee, cite: `${doc('misc')}: an injury's treatment, ${Math.round(T.HEAL_WEEKS * 100)}% of a merc's week: base (1 - INCREMENT), perLevel INCREMENT of it (D-1055)` },
    { path: 'food.fedShare', value: D.morale.fedShare, cite: `${doc('misc')}: fed = 1 / BASIC_NEEDS of the Food (Drink) item (one basic need of the Lv 1 row's five)` },
    { path: 'training.xpPerWp', value: D.misc.trainXpPerWp, cite: `${doc('misc')}: skill XP a point of the Trainer's output: a Trainer's week buys what a purchase buys, a skill level +INCREMENT base WP (D-1055)` },
    { path: 'captives.xpPerWp', value: D.misc.trainXpPerWp, cite: `${doc('misc')}: as the Training Ground` },
    { path: 'forge.need', value: D.misc.forgeNeed, cite: `${doc('misc')}: 1★ a skill-3 Forger in a bare Forge, 5★ a skill-15 one with every step and upgrade, at base WP 1 + INCREMENT x (skill - 1)` },
    { path: 'forge.traits.Blessed', value: { ...P0.forge.traits.Blessed, morale: T.OLD_MORALE_POINTS.blessed * D.misc.traitScale, terror: T.OLD_MORALE_POINTS.blessed * D.thralls.oldPoint }, cite: `${doc('misc')}: old Morale points x${D.misc.traitScale} (half a tier-1 item's Morale); on a cell relic the same rule in Terror, x${D.thralls.oldPoint} (half a tier-1 dread item's Terror; D-1063: the cell relic mirrors the room relic)` },
    // ---- quests, the office, the Market
    { path: 'quest.wpPerLevel', value: T.INCREMENT, cite: `${doc('key-table')}: the key table's increment`, from: A },
    { path: 'quest.mult', value: Object.fromEntries(Object.entries(T.QUEST).map(([d, q]) => [d, q.mult])), cite: `${doc('quests')}: the difficulty's multiplier`, from: A },
    { path: 'quest.pack', value: Object.fromEntries(Object.entries(T.QUEST).map(([d, q]) => [d, q.pack])), cite: `${doc('quests')}: the balanced pack's item tiers`, from: A },
    { path: 'quest.itemWp', value: T.ITEM_WP, cite: `${doc('items')}: a battle item's goods in a merc's WP by tier, before the Arsenal's discount`, from: A },
    { path: 'quest.goodsMarkup', value: T.GOODS_MARKUP, cite: `D-1025: the Market's goods markup by tier`, from: A },
    { path: 'quest.squadSize', value: [1, 2].map(n => [LEVELS_FIRST(n), n]), cite: `${doc('key-table')}: squad n once the n-th fighter reaches the first level whose row's squad is n (SQUAD; squad 3 is the War Room's upgrade, D-0940)` },
    { path: 'quest.unknownValue', value: { base: D.unknown.base, perHalfStar: D.unknown.perHalfStar, perLevel: D.unknown.perLevel }, cite: `${doc('misc')}: an Unknown's worth, about one purchase of its tier, at the star the relic anchors give each tier (T1 1★, then Lv 11 / 16 / 21's; a choice: the peak's star read at the tier's middle), UNKNOWN_PER_LEVEL a level (D-1055)` },
    { path: 'forge.cost', value: { ...P0.forge.cost, base: D.unknown.base, perLevel: D.unknown.perLevel, perStar: r2(D.unknown.perHalfStar ** 2) }, cite: `${doc('misc')}: forging a relic of a star costs what an Unknown of that star is worth (base, perLevel, a star = two half stars), D-1055; aimed (x${P0.forge.cost.aimed}) hand-set (D-0802)` },
    { path: 'contracts.byTier', value: P0.contracts.byTier.map((r, i) => ({ ...r, offers: T.OFFERS[i] })), cite: `${doc('office')}: offers a week by tier (OFFERS); the kinds and goods tiers are the design's (D-0644, D-1055)` },
    { path: 'items.tierStep', value: T.STEPS[6], cite: `${doc('effectiveness')}: the Arsenal's E = 1 + a tier step each (STEPS, the derivation's ARSENAL_E; D-1055)` },
    { path: 'captives.controlPerWp', value: T.THRALLS_PER_MASTER, cite: `${doc('morale')}: THRALLS_PER_MASTER, the designer's 1 master : 4 thralls (D-1060): Control = this x the masters' WP at the Torture Chamber's Effectiveness (D-1063); a master at the row with the Chamber's toggles on handles 4 (1 + E + tog) / (1 + E) thralls of its level (E the row's Effectiveness, tog its toggles' net), the group netting at least 4/3 of the mercs (D-1065)` },
    { path: 'captives.defiance', value: [0, ...D.thralls.defiance], cite: `${doc('morale')}: a thrall's Defiance by its earned level = the key table's Merc WP, base x (1 + the row's Effectiveness) (D-1063; index 0 unused)` },
    { path: 'quest.goldDropShare', value: D.goldDropShare, cite: `${doc('quests')}: a drop slot's gold share by tier: 1 - the goods share - the Unknown share (the Unknowns a week the rows need: recruits, from T2 D-0808's Materials, over the weekly quest's slots; D-1056)` },
    { path: 'quest.unknownKinds', value: D.unknownKinds, cite: `${doc('quests')}: the Unknown kinds' weights = the recruits and the Materials the rows need over T2-T4 (captives weighted as recruits: a choice), D-1057` },
    { path: 'quest.thrallSell', value: { ...P0.quest.thrallSell, perLevel: T.UNKNOWN_PER_LEVEL }, cite: `${doc('misc')}: a thrall sells at an Unknown's worth, rising UNKNOWN_PER_LEVEL a level as the Unknowns do (D-1057)` },
    { path: 'quest.innRowPerOutput', value: D.misc.innRowPerOutput, cite: `the designer (D-0668): "1star should be gone by wp 4, 1.5 by wp 8": one row a point of work (D-1057)` },
    { path: 'quest.worldBase', value: 1, cite: `${doc('misc')}: the world level = 1 + worldPerRung x rungs, never under the squad's level` },
    { path: 'quest.worldPerRung', value: D.misc.worldPerRung, cite: `${doc('misc')}: the game's rungs spread over its levels` },
    { path: 'quest.worldClampDown', value: 0, cite: `${doc('quests')}: the budget is read at the squad's level, never under it` },
    { path: 'contracts.surplusWp', value: D.surplusWp, cite: `${doc('office')}: S an offer by the board's level: SIDE_PEG x the weekly quest's whole surplus over its 1x part / the tier's offers (D-1058)`, from: A },
    { path: 'contracts.effTarget', value: D.effTarget, cite: `${doc('key-table')}: the Effectiveness row`, from: A },
    { path: 'contracts.supplyMult', value: T.SUPPLY_MULT, cite: `${doc('office')}: a Supply pays 1.5x`, from: A },
  ];
  return ops;
}
