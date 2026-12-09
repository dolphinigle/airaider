// Dumps the engine's own content tables as JSON on stdout (run by tools/balance/content.mjs through tsx), so the derivation covers
// every real good, recipe, building, research option and upgrade, and new entries are picked up on a re-run.
// BAL_V5 points it at another checkout's v5 (a builder's worktree), read-only.
import { resolve } from 'node:path';
const eng = resolve(process.env.BAL_V5 ?? resolve(import.meta.dirname, '../../v5'), 'src/engine');
const { P } = await import(`${eng}/params.ts`);
const D = await import(`${eng}/data/index.ts`);
const T = await import(`${eng}/base/tree.ts`);
const LOOT = await import(`${eng}/loot/table.ts`); // D-1098: the loot table parsed, and its values (the paper reads the engine's own)
const STOCK = await import(`${eng}/stock.ts`); // D-1128: the Food group the winter halt stops (calendar.ts haltsGood)
const FACT = await import(`${eng}/data/factions.ts`); // D-1128: the factions (one faction's share of the faction deals)
const WMAP = await import(`${eng}/data/worldmap.ts`); // D-1128: the biomes a base can settle on (D-1125: each touches two gatherers)
const EVD = await import(`${eng}/events/data.ts`); // D-1129: the director's event rows (their type, star, pool, gate) for the events block
const ROSTER = await import(`${eng}/roster/index.ts`); // D-1144: a skill's XP to next by level (the opening simulation)
const LADDER = await import(`${eng}/base/ladder.ts`); // D-1144: each rung's prize kind (the opening simulation's recruit prizes)
const { LEDGER, JOBS, RESEARCH, NEED_BUILDING } = D;

const buildings = LEDGER.buildings.map((b: any) => ({
  name: b.name, category: b.category, buildTier: T.buildTier(b.name), production: T.isProduction(b.name), housing: T.isHousing(b.name),
  prestige: T.isPrestigeBuilding(b.name), need: T.NEED_OF[b.name] ?? null, goldBranch: T.hasGoldBranch(b.name), baseGoods: b.base.goods,
  jobs: (JOBS[b.name] ?? []).map((j: any, k: number) => ({ name: j.name, skill: j.skill, max: j.max, who: j.who, kind: j.kind, base: T.baseSlots(b.name, k) })),
  holdsPrestige: !T.holdsNoPrestige(b.name) && !T.isPrestigeBuilding(b.name), // D-1103 point 1267: the people buildings' purchases hold none (their research still does); point 1289: a Prestige building's hold none, its research neither
  buildHalf: T.buildHalf(b.name), // D-1165: the half-tier its build is bought in (TX of its opening tier)
  nodes: T.treeOf(b.name).map((n: any) => ({ ...n, half: T.nodeHalf(b.name, n) })), // the structure only (prices are what the derivation writes, so the dump never reads them); D-1165: each node's half-tier (null: a worker slot)
}));
process.stdout.write(JSON.stringify({
  P, buildings, startResearch: [...D.START_RESEARCH], goods: LEDGER.goods, needs: LEDGER.needs, buildMaterials: LEDGER.buildMaterials, dreads: LEDGER.dreads, needBuilding: NEED_BUILDING, research: RESEARCH.sections,
  // D-1136 (FT-048): the building materials by line and tier (every material required, an even split), each building's line; the basic needs
  // (a ration each, data BASIC_NEEDS); Quarters' per-merc pools (optional picks, D-1103 point 540)
  materialLines: LEDGER.materialLines, costLine: Object.fromEntries(LEDGER.buildings.map((b: any) => [b.name, D.costLine(b.name)])), basicNeeds: [...D.BASIC_NEEDS], quarters: LEDGER.quarters,
  battleItems: D.BATTLE_ITEMS ?? [], foodGoods: [...STOCK.FOOD_GOODS], factionCount: FACT.FACTIONS.length,
  biomes: Object.entries(WMAP.BIOMES).filter(([, b]: [string, any]) => !b.water).map(([id, b]: [string, any]) => ({ id, name: b.name, up: b.up ?? null, down: b.down ?? null })),
  events: EVD.EVENTS.map((e: any) => ({ id: e.id, key: e.key, good: e.good, star: e.star, target: e.target, forecast: e.forecast, tier: e.tier ?? null, thralls: !!e.thralls, mood: e.mood ?? null, give: e.give ?? null })),
  // D-1144 (the opening simulation, balance.md section 5): a skill's XP to its next level, Lv 1-21, and the first rungs' prize kinds
  skillXpNeed: Array.from({ length: 21 }, (_, i) => { const x = ROSTER.skillXpNeed(i + 1); return Number.isFinite(x) ? x : null; }),
  rungKinds: Array.from({ length: 60 }, (_, k) => LADDER.rung(k).kind),
  loot: { rows: LOOT.lootTable(), odds: Object.fromEntries(['easy', 'medium', 'hard', 'nightmare'].map(d => [d, LOOT.difficultyOdds(d)])) },
}));
