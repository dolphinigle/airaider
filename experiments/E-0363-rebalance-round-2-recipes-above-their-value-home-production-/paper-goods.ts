// E-0363 paper budget (the coordinator's brief, after the designer: "it didnt do any paper balancing for the new goods?"). Read-only,
// from the ported data and P alone. Run from v5/: npx tsx ../experiments/E-0363-*/paper-goods.ts [--md]
//   A. every good: tier, frame, goodValue, then each recipe at each source: its inputs' value, its own unit work (D-0894: frame less
//      the recipe's inputs, at least P.base.minUnitWork), the recipe's cost, the value it adds per WP of work, the floor, its uses.
//   B. the goods that moved in the goods build: the yield node and the tier step that open them, priced in gold + goods + Prestige,
//      against what one tile of them adds a week (a tile takes at most 1 WP of work and adds goodValue - inputs a unit).
//   C. the tier means: goodValue of each tier's goods, of the consumed need/dread item goods, against P.morale.itemWp.
import { P } from '../../v5/src/engine/params';
import { GOODS, LEDGER, NEEDS, DREADS, BUILDINGS } from '../../v5/src/engine/data';
import * as T from '../../v5/src/engine/base/tree';
const { goodValue, unitWork, needItems, treeOf, nodeCost } = T;
const share = (g: string, r: string[]): number => ((T as Record<string, unknown>).inputShare ? (T as unknown as { inputShare: (g: string, r: string[]) => number }).inputShare(g, r) : 1); // E-0363: 1 on the old tree

const f = (x: number, d = 2) => (Number.isFinite(x) ? x.toFixed(d).replace(/\.?0+$/, '') : '-');
const frame = (g: string) => P.base.goodValueWp[(GOODS[g]?.tier ?? 1) - 1]!;
const md = process.argv.includes('--md');
const uses = new Map<string, string[]>();
const use = (g: string, u: string) => { const a = uses.get(g) ?? []; if (!a.includes(u)) a.push(u); uses.set(g, a); };
for (const n of [...NEEDS, ...DREADS]) for (const i of needItems(n)) for (const g of i.goods) use(g, `${n} T${i.tier}`);
for (const b of LEDGER.buildings) for (const t of treeOf(b.name)) if (t.kind === 'toggle' && !t.item) for (const g of t.consumes ?? []) use(g, `${b.name} toggle`);
for (const [g, d] of Object.entries(GOODS)) for (const s of d.sources) for (const r of s.recipes) for (const x of r) use(x, `-> ${g}`);
for (const [t, ms] of P.base.costMaterials.entries()) for (const g of ms) use(g, `build cost T${t + 1}`);

const row = (cells: (string | number)[]) => (md ? `| ${cells.join(' | ')} |` : cells.join('\t'));
console.log('A. goods by tier: value, and each recipe (inputs + own work = cost; added per WP of work = (value - inputs) / own work)');
if (md) console.log('| T | good | frame | value | recipe @ source | inputs | share | own | cost | added/WP | flag | uses |\n|---|---|---|---|---|---|---|---|---|---|---|---|');
else console.log(row(['T', 'good', 'frame', 'value', 'recipe @ source', 'inputs', 'share', 'own', 'cost', 'added/WP', 'flag', 'uses']));
for (const [g, d] of Object.entries(GOODS).sort((a, b) => a[1].tier - b[1].tier || a[0].localeCompare(b[0]))) {
  const v = goodValue(g);
  for (const s of d.sources) for (const r of s.recipes.length ? s.recipes : [[]]) {
    const sh = share(g, r), inp = r.reduce((a, x) => a + goodValue(x), 0) * sh, own = unitWork(g, r), cost = inp + own;
    const flags = [own <= P.base.minUnitWork + 1e-9 && r.length ? (sh < 1 - 1e-9 ? `FLOOR, inputs x${f(sh)}` : 'FLOOR') : '', v > frame(g) + 1e-9 ? `value ${f(v / frame(g))}x frame` : '', cost > v + 1e-9 ? 'dearer recipe' : ''].filter(Boolean).join('; ');
    console.log(row([d.tier, g, frame(g), f(v), `${r.join('+') || 'gathered'} @ ${s.building}`, f(inp), f(sh), f(own), f(cost), f((v - inp) / own), flags, (uses.get(g) ?? []).join(', ')]));
  }
}

console.log('\nB. the moved goods: what opens them and what one tile adds (a skill-4 worker is about 2 WP a week; a tile takes at most 1)');
const moved: [string, string][] = [['salt', 'Workshop'], ['meat', 'Pasture'], ['meat', "Hunter's Lodge"], ['parchment', 'Workshop'], ['mushrooms', "Hunter's Lodge"], ['clay', 'Work Yard'], ['fish', "Hunter's Lodge"], ['iron ore', 'Mine'], ['pottery', 'Workshop'], ['wool', 'Pasture'], ['bread', 'Kitchen'], ['cheese', 'Kitchen'], ['roast', 'Kitchen'], ['gloves', 'Tailor'], ['fragrance', 'Alchemy Lab']];
if (md) console.log('| good @ building | yield tier | yield node (Prestige / gold / goods WP) | its tier steps to get there (Prestige / gold / goods WP) | a tile adds a week (WP) | weeks of one tile to pay the yield node (gold + goods at 10 g a WP) |\n|---|---|---|---|---|---|');
for (const [g, b] of moved) {
  const y = treeOf(b).find(n => n.kind === 'yield' && n.good === g);
  const base = BUILDINGS[b]?.base.goods.includes(g);
  const tier = y?.tier ?? 1;
  const yc = y ? nodeCost(b, y, 0) : null;
  const steps = treeOf(b).filter(n => n.kind === 'tier' && n.tier <= tier).map(n => nodeCost(b, n, 0));
  const sum = steps.reduce((a, c) => ({ p: a.p + c.prestige, g: a.g + c.gold, w: a.w + c.wp }), { p: 0, g: 0, w: 0 });
  const r = GOODS[g]!.sources.find(x => x.building === b)!.recipes, rec = r.length ? r.reduce((a, x) => (x.reduce((s, i) => s + goodValue(i), 0) < a.reduce((s, i) => s + goodValue(i), 0) ? x : a)) : [];
  const added = goodValue(g) - rec.reduce((a, x) => a + goodValue(x), 0); // per unit; a 1-WP tile makes 1 / own units
  const perTile = added / unitWork(g, rec);
  const ycG = yc ? yc.gold + yc.wp * P.base.wpToGold + (yc.seed ? yc.seed.units * goodValue(yc.seed.good) * P.base.wpToGold : 0) : 0;
  const cells = [`${g} @ ${b}`, base ? 'starts' : `T${tier}`, yc ? `${yc.prestige} / ${yc.gold} / ${f(yc.wp)}${yc.seed ? ` + ${yc.seed.units} ${yc.seed.good}` : ''}` : '-', steps.length ? `${sum.p} / ${sum.g} / ${f(sum.w)}` : '-', f(perTile), yc ? f(ycG / (perTile * P.base.wpToGold), 1) : '-'];
  console.log(md ? `| ${cells.join(' | ')} |` : cells.join('\t'));
}

console.log('\nC. tier means of goodValue (all goods; the consumed need/dread item goods) against itemWp', P.morale.itemWp);
for (const t of [1, 2, 3, 4]) {
  const all = Object.entries(GOODS).filter(([, d]) => d.tier === t).map(([g]) => goodValue(g));
  const items = [...NEEDS, ...DREADS].flatMap(n => needItems(n).filter(i => i.tier === t).flatMap(i => i.goods.filter(g => !P.base.durableGoods.includes(g)).map(goodValue)));
  const floor = Object.entries(GOODS).filter(([, d]) => d.tier === t).filter(([g, d]) => d.sources.every(s => s.recipes.length && s.recipes.every(r => unitWork(g, r) <= P.base.minUnitWork + 1e-9))).map(([g]) => g);
  console.log(`T${t}: frame ${P.base.goodValueWp[t - 1]} · mean value of its ${all.length} goods ${f(all.reduce((a, x) => a + x, 0) / all.length)} · of its consumed item goods ${f(items.reduce((a, x) => a + x, 0) / items.length)} · itemWp ${P.morale.itemWp[t - 1]} · at the floor on every recipe (${floor.length}): ${floor.join(', ')}`);
}
