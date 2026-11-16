import { P } from '/home/irvan/airaider/v5/src/engine/params';
import { GOODS, NEEDS, DREADS } from '/home/irvan/airaider/v5/src/engine/data';
import { goodValue, unitWork, needItems } from '/home/irvan/airaider/v5/src/engine/base/tree';
const memo = new Map<string, number>();
// cheapest path: own work (as the tiles pay it) + the cheapest recipe at any source
function minCost(g: string, seen: string[] = []): number {
  if (memo.has(g)) return memo.get(g)!;
  const d = GOODS[g]; if (!d || seen.includes(g)) return goodValue(g);
  let best = Infinity;
  for (const s of d.sources) {
    if (!s.recipes.length) best = Math.min(best, 0);
    for (const r of s.recipes) best = Math.min(best, r.reduce((a, x) => a + minCost(x, [...seen, g]), 0));
  }
  if (best === Infinity) best = 0;
  const v = best + unitWork(g); memo.set(g, v); return v;
}
const used = new Set<string>();
for (const n of [...NEEDS, ...DREADS]) for (const i of needItems(n)) for (const g of i.goods) used.add(g);
const frame = (g: string) => P.base.goodValueWp[GOODS[g]!.tier - 1]!;
console.log('good\ttier\tframe\tvalue\tminCost\tunitWork\tsrcs\trecipes\tperish\tmarket g/unit\tmake g/unit\tmarket/make\titem?');
const rows = Object.values(GOODS).map(g => ({ g, v: goodValue(g.name), m: minCost(g.name) }));
for (const { g, v, m } of rows.sort((a, b) => a.g.tier - b.g.tier || a.v - b.v)) {
  const mk = 2 * frame(g.name) * 10, make = m * 10;
  console.log([g.name, g.tier, frame(g.name), v, m, unitWork(g.name), g.sources.map(s => s.building + (s.gathered ? '(g)' : '')).join('+'), g.sources.map(s => s.recipes.map(r => r.join('&')).join(' | ')).join(' ; '), (g as any).perishable ? 'P' : '', mk, make, (mk / make).toFixed(2), used.has(g.name) ? 'item' : ''].join('\t'));
}
const below = rows.filter(r => 2 * frame(r.g.name) < r.m * 1.0001);
console.log('\nMarket price (2x frame) at or below cheapest making cost:', below.map(r => `${r.g.name} ${(2 * frame(r.g.name) / r.m).toFixed(2)}`).join(', '));
console.log('count below 1.5x make:', rows.filter(r => 2 * frame(r.g.name) / r.m < 1.5).length, 'of', rows.length);
