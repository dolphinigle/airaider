#!/usr/bin/env node
// Writes the derived balance numbers (tools/balance/derive.mjs) into the game: v5/src/engine/params.ts, each number citing its
// block of docs/design/balance-numbers.md, and the generated goods table v5/src/engine/data/balance.json. Re-runnable: it reads the
// engine's own tree first, so a tree with new entries (toggles, steps, upgrades) is priced by tier and kind with no edit here.
//   node tools/balance-apply.mjs --dry-run     print what would change (a summary, then the diff); writes nothing
//   node tools/balance-apply.mjs               write params.ts and data/balance.json
//   node tools/balance-apply.mjs --prune       also delete the old keys the numbers replace (only once the engine no longer reads them)
//   BAL_V5=/path/to/v5 ...                     another checkout's v5 (with --dry-run: read-only)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadContent, V5 } from './balance/content.mjs';
import { derive } from './balance/derive.mjs';
import { apply, index, prune } from './balance/params-edit.mjs';
import { T } from './balance/tunables.mjs';

const args = process.argv.slice(2), dry = args.includes('--dry-run'), C = loadContent({ fresh: true }), D = derive(C), P0 = C.P;
const r2 = x => Math.round(x * 100) / 100, r3 = x => Math.round(x * 1000) / 1000;
const doc = block => `balance-numbers.md "${block}"`;
const A = 'builder A (D-1019, D-1025, D-1035)', B = 'builder B (D-1022 to D-1026)';
// keys the engine does not read yet: this pass's engine reads (listed by --dry-run under "Engine reads"); they are added to params.ts
const price = D.cost.row.map(([wp, gold]) => [wp, gold]), h = D.prestige.purchase;

const ops = [
  // ---- the opening
  { path: 'start.gold', value: D.start.gold, cite: `${doc('opening')}: the Lv 1-2 purchase shortfall's gold part` },
  { path: 'start.stock', value: D.start.stock, cite: `${doc('opening')}: ${T.RATION_WEEKS} weeks of rations (${D.morale.rationWp} WP a merc a need), the wood with the shortfall's goods part` },
  // ---- base: work, mods, prices
  { path: 'base.wpPerLevel', value: T.INCREMENT, cite: `${doc('key-table')}: base WP = 1 + 1.0 x (skill - 1), the key table's increment` },
  { path: 'base.needStanding', value: 0, cite: `${doc('morale')}: Morale IS the WP spent on it, so an empty Morale building gives none` },
  { path: 'base.tierStepMod', value: D.eff.tierStep, cite: `${doc('effectiveness')}: a tier step, T1 to T4`, from: B },
  { path: 'base.toggleNet', value: D.eff.toggleNet, cite: `${doc('effectiveness')}: a toggle's net by its step's tier (D-1023, D-1024)`, from: B },
  { path: 'base.toggleShown', value: D.eff.toggleShown, cite: `${doc('effectiveness')}: a toggle shows twice its net (D-1024)`, from: B },
  { path: 'base.officeW', value: D.office.map(o => o.officeW), cite: `${doc('office')}: the office's side income at 0 Effectiveness by its tier (its toggles' W, D-1026)`, from: B },
  { path: 'base.relicModCoef', value: D.eff.relicCoef, cite: `${doc('effectiveness')}: the building relic's curve, coef x score^power, through its share at Lv 11 / 16 / 21`, from: B },
  { path: 'base.relicModPower', value: D.eff.relicPower, cite: `${doc('effectiveness')}: the building relic's curve`, from: B },
  { path: 'base.cost.build', value: price, cite: `${doc('prices')}: one price a tier, goods included ([WP of materials, gold])` },
  { path: 'base.cost.tierStep', value: price, cite: `${doc('prices')}: one price a tier (index 0: a tier-1 purchase)` },
  { path: 'base.cost.other', value: price, cite: `${doc('prices')}: one price a tier` },
  { path: 'base.cost.slot', value: price, cite: `${doc('prices')}: one price a tier` },
  { path: 'base.cost.need', value: price.map(() => [0, 0]), cite: `${doc('time')}: a need's items and servings are consumption, not purchases: they unlock free (D-1031)` },
  { path: 'base.slotCopyGrowth', value: 1, cite: `${doc('prices')}: a slot copy costs its tier's price, nothing on top (an unlimited slot's copies open a tier each, D-1031)` },
  { path: 'base.roomCopyStep', value: 0, cite: `${doc('prices')}: a room costs its tier's price` },
  { path: 'base.goldBranch.fromTier', value: 4, cite: `${doc('effectiveness')}: gold levels open in T4 only`, from: B },
  { path: 'base.goldBranch.pct', value: D.eff.goldLevelPct, cite: `${doc('effectiveness')}: a gold level (D-1023)` },
  { path: 'base.goldBranch.baseGold', value: D.goldLevel.first, cite: `${doc('effectiveness')}: the first gold level costs one T4 purchase` },
  { path: 'base.goldBranch.growth', value: D.goldLevel.growth, cite: `${doc('effectiveness')}: each next gold level` },
  { path: 'base.goldBranch.prestige', value: D.goldLevel.prestige, cite: `${doc('effectiveness')}: off production a gold level holds the T4 Prestige price` },
  { path: 'base.goldBranch.prestigeStep', value: D.goldLevel.prestigeStep, cite: `${doc('effectiveness')}: each next half of it more` },
  { path: 'base.tile.gold', value: [1, 2, 3, 4].map(() => D.tileGold), cite: `${doc('misc')}: the tiles a level asks cost one T1 purchase at Lv ${T.TIER_MID[0]}; each next x tile.growth` },
  { path: 'base.tile.autoGold', value: D.priceGold[1], cite: `${doc('prices')}: one T2 purchase` },
  { path: 'base.dormRooms', value: D.roomCaps, cite: `${doc('opening')}: rooms at build, then each tier's cap: the manpower row at Lv 2 and each peak` },
  { path: 'base.cells', value: D.roomCaps, cite: `${doc('opening')}: as the rooms (thralls are pegged to mercs)` },
  // ---- Morale and Terror
  { path: 'morale.pointsPerWp', value: T.POINTS_PER_WP, cite: `${doc('morale')}: Morale and Terror ARE WP, shown x10: an item's points = 10 x the WP it draws, staff give 10 a WP split over the units served` },
  { path: 'morale.levelWp', value: D.morale.inc.map(r3), cite: `${doc('morale')}: the WP a merc-week an item draws for each spending level from its own tier up (a tier-1 good at level 3 draws the first three)` },
  { path: 'morale.dreadLevelWp', value: D.thralls.inc.map(r3), cite: `${doc('morale')}: the same for a thrall's dread items (a thrall's Terror WP = a merc's Morale WP, a quarter of a master's week in it)` },
  { path: 'morale.rationWp', value: D.morale.rationWp, cite: `${doc('opening')}: a ration's draw: the five basic needs take a Lv 1 merc's whole week` },
  { path: 'morale.unmetPenalty', value: D.morale.unmet, cite: `${doc('misc')}: a tier-1 item's Morale (Hygiene and Clothing half)` },
  { path: 'morale.dreadFactor', value: 1, cite: `${doc('morale')}: Terror is WP x10 as Morale is (the dread items' own sizes carry the difference)` },
  { path: 'morale.roomRelicPerPoint', value: D.morale.roomRelicPerPoint, cite: `${doc('misc')}: ${Math.round(T.ROOM_RELIC_SHARE * 100)}% of Lv 11's Morale for a ${T.RELIC_STAR[11]}★ relic` },
  { path: 'morale.forLevel', value: D.morale.forLevel, cite: `${doc('morale')}: the Morale to reach level L = 10 x a merc's Morale WP on the row below` },
  { path: 'morale.traitMorale', value: Object.fromEntries(Object.entries(P0.morale.traitMorale).map(([k, v]) => [k, Math.abs(v) < D.misc.traitScale ? v * D.misc.traitScale : v])), cite: `${doc('misc')}: old Morale points x${D.misc.traitScale}` },
  // ---- Prestige
  { path: 'prestige.buildingPerW', value: T.POINTS_PER_WP, cite: `${doc('prestige')}: Prestige IS WP, shown x10`, from: A },
  { path: 'prestige.buildingMaxW', value: r2(D.prestige.buildingMax / T.POINTS_PER_WP), cite: `${doc('prestige')}: a staffed Prestige building's work at Lv ${T.MAX_LEVEL} with every source (the unique bonus's scale)`, from: A },
  { path: 'prestige.bonusK.Library', value: D.misc.bonusK.Library, cite: `${doc('misc')}: the Prestige held at Lv 12` },
  { path: 'prestige.bonusK.Garden', value: D.misc.bonusK.Garden, cite: `${doc('misc')}: the goods made a week at Lv 12 (WP)` },
  { path: 'prestige.ladder.rungs', value: D.prestige.rungs, perLine: 10, cite: `${doc('prestige')}: a rung every ${T.RUNG_WEEKS} weeks on the table's timeline: [Prestige held, manpower added]`, from: A },
  { path: 'prestige.manpower.base', value: D.prestige.manpowerBase, cite: `${doc('prestige')}: the Lv 1 row's manpower`, from: A },
  { path: 'prestige.purchase', value: h, cite: `${doc('time')}: the Prestige any Prestige-holding purchase of a tier holds (research by its build tier, a capped slot by its copy's tier)` },
  { path: 'prestige.tierStep', value: h, cite: `${doc('time')}: one Prestige price a tier` },
  { path: 'prestige.otherNode', value: h, cite: `${doc('time')}: one Prestige price a tier` },
  { path: 'prestige.slotBase', value: h[0], cite: `${doc('time')}: until a capped slot reads prestige.purchase by its tier` },
  { path: 'prestige.relicSlotNode', value: h[1], cite: `${doc('time')}: a T2 purchase` },
  { path: 'prestige.research', value: { moraleBase: h[0], moraleStep: 0, prestigeBase: h[0], prestigeStep: 0, otherBase: h[0], otherPerDepth: 0, otherPerBought: 0 }, cite: `${doc('time')}: a research holds its tier's Prestige price, no ramp (until it reads prestige.purchase by build tier: the T1 price)` },
  // ---- mercs
  { path: 'roster.maxLevel', value: T.MAX_LEVEL, cite: `${doc('key-table')}: the T4 peak row is a level a merc reaches (D-1031)` },
  { path: 'roster.xpToNext', value: D.xpToNext, cite: `${doc('time')}: weeks at the level x the XP a merc earns a week (the squad's quest XP and the rest's work XP)` },
  { path: 'roster.skillXpToNext', value: D.skillXpToNext, cite: `${doc('time')}: weeks at the level x skillXpWork, so a Job skill keeps pace with the merc's level` },
  { path: 'roster.wagePerW', value: D.misc.wagePerW, cite: `${doc('misc')}: wages about ${Math.round(T.WAGE_SHARE * 100)}% of progress at the T2 middle level` },
  { path: 'roster.wagePerLevel', value: 0, cite: `${doc('misc')}: the wage follows base work alone` },
  { path: 'roster.traineeXp', value: D.misc.traineeXp, cite: `${doc('misc')}: merc XP a point of the Pit's output: a Trainer's week buys what a purchase buys` },
  { path: 'roster.healFee', value: D.misc.healFee, cite: `${doc('misc')}: an injury's treatment, ${Math.round(T.HEAL_WEEKS * 100)}% of a merc's week` },
  { path: 'food.fedShare', value: D.morale.fedShare, cite: `${doc('misc')}: fed = a ration's worth of the Food (Drink) item` },
  { path: 'training.xpPerWp', value: D.misc.trainXpPerWp, cite: `${doc('misc')}: skill XP a point of the Trainer's output: a Trainer's week buys what a purchase buys` },
  { path: 'captives.xpPerWp', value: D.misc.trainXpPerWp, cite: `${doc('misc')}: as the Training Ground` },
  { path: 'forge.need', value: D.misc.forgeNeed, cite: `${doc('misc')}: 1★ a skill-3 Forger in a bare Forge, 5★ a skill-15 one with every step and upgrade, at base WP 1 a level` },
  { path: 'forge.traits.Blessed', value: { ...P0.forge.traits.Blessed, morale: P0.forge.traits.Blessed.morale < D.misc.traitScale ? P0.forge.traits.Blessed.morale * D.misc.traitScale : P0.forge.traits.Blessed.morale }, cite: `${doc('misc')}: old Morale points x${D.misc.traitScale}` },
  // ---- quests, the office, the Market
  { path: 'quest.wpPerLevel', value: T.INCREMENT, cite: `${doc('key-table')}: the key table's increment`, from: A },
  { path: 'quest.mult', value: Object.fromEntries(Object.entries(T.QUEST).map(([d, q]) => [d, q.mult])), cite: `${doc('quests')}: the difficulty's multiplier`, from: A },
  { path: 'quest.pack', value: Object.fromEntries(Object.entries(T.QUEST).map(([d, q]) => [d, q.pack])), cite: `${doc('quests')}: the balanced pack's item tiers`, from: A },
  { path: 'quest.itemWp', value: T.ITEM_WP, cite: `${doc('items')}: a battle item's goods in a merc's WP by tier, before the Arsenal's discount`, from: A },
  { path: 'quest.goodsMarkup', value: T.GOODS_MARKUP, cite: `D-1025: the Market's goods markup by tier`, from: A },
  { path: 'quest.unknownValue', value: { base: D.unknown.base, perHalfStar: D.unknown.perHalfStar, perLevel: D.unknown.perLevel }, cite: `${doc('misc')}: an Unknown's worth, about one purchase of its tier for the star expected there (1★ T1, 3★ T2, 4★ T3, 5★ T4)` },
  { path: 'quest.innRowPerOutput', value: D.misc.innRowPerOutput, cite: `${doc('misc')}: the Inn's row keeps its pace by level at base WP 1 a level` },
  { path: 'quest.worldBase', value: 1, cite: `${doc('misc')}: the world level = 1 + worldPerRung x rungs, never under the squad's level` },
  { path: 'quest.worldPerRung', value: D.misc.worldPerRung, cite: `${doc('misc')}: the game's rungs spread over its levels` },
  { path: 'quest.worldClampDown', value: 0, cite: `${doc('quests')}: the budget is read at the squad's level, never under it` },
  { path: 'contracts.surplusWp', value: D.surplusWp, cite: `${doc('office')}: S an offer by the board's level: 1/2 the weekly quest's expected surplus / the tier's offers`, from: A },
  { path: 'contracts.effTarget', value: D.effTarget, cite: `${doc('key-table')}: the Effectiveness row`, from: A },
  { path: 'contracts.supplyMult', value: T.SUPPLY_MULT, cite: `${doc('office')}: a Supply pays 1.5x`, from: A },
];

// the old keys the numbers above replace: delete each once the engine no longer reads it (--prune removes those still in the file)
const OLD = [
  ['base.goodValueWp', 'data/balance.json: a good\'s value'], ['base.chainPremium', 'data/balance.json (PRODUCTION_BONUS)'], ['base.minUnitWork', 'data/balance.json: a recipe\'s work'],
  ['base.toggleMod', 'base.toggleNet'], ['base.toggleInputShare', 'base.toggleNet (the draw is the net x W)'], ['base.relicModPerPoint', 'base.relicModCoef'], ['base.relicModCap', 'none (D-1022: no cap)'],
  ['morale.itemPoints', 'morale.levelWp x morale.pointsPerWp'], ['morale.itemWp', 'morale.levelWp'], ['morale.servicePerWp', 'morale.pointsPerWp, split over the units served'],
  ['prestige.buildingMax', 'prestige.buildingMaxW'], ['prestige.manpower.perRung', 'prestige.ladder.rungs'], ['prestige.ladder.first', 'prestige.ladder.rungs'], ['prestige.ladder.linear', 'prestige.ladder.rungs'], ['prestige.ladder.quad', 'prestige.ladder.rungs'], ['prestige.ladder.afterFirst', 'prestige.ladder.rungs'], ['prestige.ladder.round', 'prestige.ladder.rungs'],
  ['prestige.slotBase', 'prestige.purchase'], ['prestige.research', 'prestige.purchase by build tier'],
  ['contracts.payPerWp', 'contracts.surplusWp'], ['contracts.payCap', 'contracts.surplusWp'], ['contracts.loanFeeMult', 'the merc\'s week + S'], ['contracts.relicMult', 'the floor + S'], ['contracts.captiveMult', 'the floor + S'],
  ['quest.budgetDifficulty', 'quest.mult'], ['quest.budgetLevelCap', 'none'], ['quest.budgetPerLevel', 'none'], ['quest.budgetPerStar', 'none (D-1019)'], ['quest.warRoomStarPerTier', 'none (D-1019)'], ['quest.warRoomEffPerStep', 'none (D-1019)'], ['quest.starFoeFactor', 'none (D-1019)'],
  ['items.share', 'quest.itemWp'], ['slots.skillCapTenths', 'none (D-1022)'], ['slots.attrCapTenths', 'none (D-1022)'], ['slots.askTypes.equip', 'none (D-1022)'],
];
// what the engine must READ for the new keys to act (none is in a builder's brief: the write phase's own small edits)
const ENGINE_READS = [
  'data/balance.json: tree.ts goodValue(g) = goods[g].value; unitWork(g, recipe) = that source\'s work; each input\'s units a unit = that source\'s inputs[input] (replaces the one inputShare a recipe: tiles.ts, week.ts, views.ts, research.ts)',
  'morale.levelWp / dreadLevelWp / pointsPerWp: an item of own tier t at spending level T draws sum(levelWp[t-1 .. T-1]) WP of its good a unit-week and gives pointsPerWp x that (tree.ts itemDrawShare, week.ts points, wp.ts itemPoints); a no-goods room gives pointsPerWp x levelWp[its tier - 1]',
  'morale.rationWp: a ration (a basic need with no building) draws rationWp / the good\'s value (week.ts draws)',
  'morale.pointsPerWp for staff: a need building\'s service = its output x pointsPerWp / the units it serves (wp.ts servicePoints; replaces servicePerWp a merc)',
  'base.cost.need: a need\'s (dread\'s) item and servings nodes cost this row and hold no Prestige (tree.ts nodeCost)',
  'prestige.purchase: a research holds purchase[buildTier - 1] (actions.ts research price); a capped slot copy holds purchase[its tier - 1]',
  'an unlimited slot\'s copies open a tier each (tree.ts copyTiers [1, 2, 3, 4] for max == null), so slotCopyGrowth 1 is right',
  'roster.maxLevel 21: check nothing assumes 20 (the XP and Morale arrays are written to 21)',
];

const file = join(V5, 'src/engine/params.ts'), before = readFileSync(file, 'utf8');
let { text, report } = apply(before, ops);
let pruned = { removed: [], kept: [] };
if (args.includes('--prune')) { pruned = prune(text, OLD.map(o => o[0])); text = pruned.text; }

// the generated goods table: every good's value and every recipe's inputs and work, from the derivation
const balance = {
  note: 'GENERATED by tools/balance-apply.mjs from tools/balance (docs/design/balance-numbers.md "goods"). Never edit by hand: move a tunable and re-run.',
  productionBonus: T.PRODUCTION_BONUS,
  goods: Object.fromEntries(Object.values(D.goods).map(g => [g.name, { value: r3(g.value), size: g.size, sources: g.sources.map(s => ({ building: s.building, recipe: s.recipe, inputs: s.inputs, work: s.work })) }])),
  itemValueWp: D.items.tierWp,
};
const dataFile = join(V5, 'src/engine/data/balance.json'), dataText = `${JSON.stringify(balance, null, 1)}\n`, dataBefore = existsSync(dataFile) ? readFileSync(dataFile, 'utf8') : null;

const count = s => report.filter(r => r.state === s).length;
console.log(`# balance-apply ${dry ? '(dry run)' : ''} on ${V5}`);
console.log(`params.ts: ${count('set')} changed, ${count('new')} new keys, ${count('same')} already right, ${count('missing')} missing; ${D.indicators.length} indicators left`);
for (const r of report.filter(x => x.state === 'missing')) console.log(`  MISSING ${r.path}: expected from ${r.from}; not written`);
for (const r of report.filter(x => x.state === 'new')) console.log(`  NEW     ${r.path} (the engine does not read it until its read is built)`);
for (const r of report.filter(x => x.state === 'set')) console.log(`  SET     ${r.path}: ${r.old.length > 70 ? `${r.old.slice(0, 67)}...` : r.old} -> ${JSON.stringify(r.value).slice(0, 90)}`);
console.log(`data/balance.json: ${dataBefore == null ? 'new file' : dataBefore === dataText ? 'already right' : 'changed'} (${Object.keys(balance.goods).length} goods)`);
const left = index(text).entries, still = OLD.filter(([p]) => left.has(p));
console.log(`\nOld keys the numbers replace (${args.includes('--prune') ? `${pruned.removed.length} pruned` : 'delete once the engine stops reading them, or --prune'}):`);
for (const [p, by] of OLD) console.log(`  ${pruned.removed.includes(p) ? 'pruned ' : still.some(s => s[0] === p) ? 'present' : 'gone   '} ${p} -> ${by}`);
for (const [p, why] of pruned.kept) console.log(`  KEPT ${p}: ${why}`);
console.log('\nEngine reads the new keys need:');
for (const x of ENGINE_READS) console.log(`  - ${x}`);

if (dry) {
  if (!args.includes('--no-diff')) {
    const dir = mkdtempSync(join(tmpdir(), 'bal-apply-')), tmp = join(dir, 'params.ts');
    writeFileSync(tmp, text);
    console.log('\n# diff of params.ts');
    try { execFileSync('diff', ['-u', '--label', 'params.ts', '--label', 'params.ts (applied)', file, tmp], { encoding: 'utf8' }); console.log('(no change)'); } catch (e) { console.log(e.stdout); }
  }
} else {
  if (text !== before) writeFileSync(file, text);
  if (dataText !== dataBefore) writeFileSync(dataFile, dataText);
  console.log('\nwritten.');
}
