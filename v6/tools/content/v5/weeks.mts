// Weeks of goods as v5's own plan makes them, thrown at random from a fixed seed. Work's tests must come to the same (V5WeeksTests).
//   V5=/mnt/work/airaider/airaider-data/v5-paper/v5 $V5/node_modules/.bin/tsx weeks.mts > ../../../packages/simulation/Work.Tests/v5-weeks.json
const eng = `${process.env.V5}/src/engine`;
const Tiles = await import(`${eng}/base/tiles.ts`);
const Tree = await import(`${eng}/base/tree.ts`);
const Cal = await import(`${eng}/calendar.ts`);
const { P } = await import(`${eng}/params.ts`);

const WEEKS = 240;
let seed = 20270101;
const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const below = (n: number) => Math.floor(next() * n);
const chance = (x: number) => next() < x;
const hundredths = (most: number) => below(most * 100) / 100;
const key = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

const calendar = { seasons: P.calendar.seasons };
const weekOf = (winter: boolean) => { for (let week = 1; ; week++) if (Cal.isHalt({ week, calendar } as any) === winter) return week; };
const buildings = Tree.WORK_ORDER.filter((name: string) => Tree.isProduction(name) && name !== 'Embassy');

const cases = Array.from({ length: WEEKS }, (_, number) => {
  const name = buildings[number % buildings.length], winter = chance(0.15), auto = below(3);
  const nodes = Object.fromEntries(Tree.treeOf(name).map((n: any) => [n.id, 1]));
  const b: any = { name, tier: 4, eff: 1, nodes, toggles: {}, tiles: [], targets: {}, floors: {}, prio: {}, autoOff: [], autoLv: auto, auto: auto > 0 };
  const s: any = { week: weekOf(winter), calendar, stock: {}, base: { buildings: { [name]: b }, prestige: { entries: [] }, lastFlows: {} } };
  const goods: string[] = Tiles.unlockedGoods(s, b), keys = goods.flatMap(g => Tiles.tileKeys(name, g));
  const inputs = [...new Set(keys.flatMap(k => Tiles.tileRecipe(name, k) ?? []))] as string[];
  for (const g of new Set([...goods, ...inputs])) {
    s.stock[g] = chance(0.2) ? 0 : chance(0.3) ? hundredths(3) : hundredths(60);
    s.base.lastFlows[g] = { used: 0.01 + hundredths(20) }; // of everything a little, so that no two goods are as short as each other: then v5 goes by its list, ours by tier
  }
  b.tiles = Array.from({ length: 2 + below(7) }, () => (chance(0.1) ? null : keys[below(keys.length)]));
  for (const g of goods) {
    if (!auto && chance(0.25)) b.targets[g] = below(60);
    if (auto === 2 && chance(0.3)) b.floors[g] = below(40);
    if (auto === 2 && chance(0.3)) b.prio[g] = 1 + below(P.base.tile.autoPrioMax);
  }
  if (auto) b.autoOff = keys.filter(() => chance(0.15));
  const workers = Array.from({ length: 1 + below(4) }, (_, k) => { const skill = 1 + below(13); return { id: `${k}`, skill, power: P.base.wpBase + P.base.wpPerLevel * (skill - 1) }; });
  const eff = (10 + below(13)) / 10;
  const before = [...b.tiles], paint = auto ? Tiles.autoPaint(s, b, { workers, eff }).tiles : b.tiles;
  const plan = Tiles.planTiles(s, b, { goods: paint, workers, eff });
  const way = (k: string | null) => (k ? [key(Tiles.tileGood(k)), ...(Tiles.tileRecipe(name, k) ?? []).map(key)].join(' ') : null);
  const byKey = (o: Record<string, number>) => Object.fromEntries(Object.entries(o).map(([g, n]) => [key(g), n]));
  return {
    building: key(name), winter, auto, effectiveness: Math.round(eff * 100), levels: workers.map(w => w.skill), tiles: before.map(way), stock: byKey(s.stock),
    used: Object.fromEntries(Object.entries(s.base.lastFlows).map(([g, f]: any) => [key(g), f.used])), until: byKey(b.targets), atLeast: byKey(b.floors), priority: byKey(b.prio), never: b.autoOff.map(way),
    painted: plan.tiles.map((t: any) => way(t.key)), makes: plan.tiles.map((t: any) => Number(t.units.toFixed(4))), wasted: Number(plan.unused.toFixed(4)),
  };
});
process.stdout.write(`[\n${cases.map(one => ` ${JSON.stringify(one)}`).join(',\n')}\n]\n`);
