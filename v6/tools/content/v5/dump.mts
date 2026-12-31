// Writes v5's final tables and prices once, as v5's own engine says them. Read by the converters; never run by the game or its checks.
//   V5=/mnt/work/airaider/airaider-data/v5-paper/v5 $V5/node_modules/.bin/tsx dump.mts > lists.json
// V5 is a copy with the paper's numbers written in (README.md here): v5 itself has older ones.
const eng = `${process.env.V5}/src/engine`;
const { P } = await import(`${eng}/params.ts`);
const D = await import(`${eng}/data/index.ts`);
const C = await import(`${eng}/data/content.ts`);
const T = await import(`${eng}/base/tree.ts`);
const R = await import(`${eng}/base/rules.ts`);
const S = await import(`${eng}/stock.ts`);
const ROSTER = await import(`${eng}/roster/index.ts`);
const ITEMS = await import(`${eng}/data/battleItems.ts`);
const FACTIONS = await import(`${eng}/data/factions.ts`);
const { default: balance } = await import(`${eng}/data/balance.json`);

const COPIES_SHOWN = 12;
const cost = (c: any) => ({ gold: c.gold, prestige: c.prestige, goods: Object.fromEntries(R.materialUnits(c).filter((m: any) => m.units > 0).map((m: any) => [m.good, m.units])) });
const buildings = D.LEDGER.buildings.map((b: any) => ({
  name: b.name, category: b.category, note: b.note, prestigeBonus: b.prestigeBonus, goods: T.goodsOf(b.name), start: b.base.goods,
  production: T.isProduction(b.name), effectiveness: T.hasEff(b.name), need: T.NEED_OF[b.name] ?? null, control: b.base.text === 'Control',
  jobs: D.JOBS[b.name], build: cost(T.buildCost(b.name)),
  goldLevels: T.hasGoldBranch(b.name) ? Array.from({ length: COPIES_SHOWN }, (_, k) => cost(T.goldLevelCost(b.name, k))) : null,
  upgrades: T.treeOf(b.name).map((n: any) => ({
    ...n, costs: Array.from({ length: Math.min(n.max ?? COPIES_SHOWN, COPIES_SHOWN) }, (_, k) => ({ tier: T.copyTier(n, k), ...cost(T.nodeCost(b.name, n, k)) })),
  })),
}));
const needs = [...C.NEEDS, ...C.DREADS].map((need: string) => ({
  need, building: C.NEED_BUILDING[need], thralls: T.isDread(need), basic: C.BASIC_NEEDS.includes(need), leaves: C.LEAVE_NEEDS.includes(need), items: T.needItems(need),
}));
const content = Object.fromEntries(Object.entries(C).filter(([, v]) => typeof v !== 'function'));
const skillXp = Array.from({ length: 30 }, (_, k) => ROSTER.skillXpNeed(k + 1));

process.stdout.write(JSON.stringify({
  params: P, goods: D.LEDGER.goods, balance: balance.goods, foods: [...S.FOOD_GOODS], workOrder: T.WORK_ORDER, buildings, research: D.RESEARCH.sections, needs,
  comforts: D.LEDGER.quarters.pools, content, skillXp, battleItems: ITEMS.BATTLE_ITEMS, battleItemsFree: ITEMS.ARSENAL_FREE, factions: FACTIONS.FACTIONS,
}, (_, v) => (typeof v === 'number' && !Number.isInteger(v) ? Number(v.toPrecision(12)) : v), 1));
