// E-0350 part A: the consumption budget audit. Every need item, dread item and building toggle from the ledger as the engine reads it:
// its tier, its good(s), the units it draws, the good's value (goodValue: WP to make it, inputs down the chain included, base/tree.ts),
// the lowest building step at which the base can make the good (makeTier, below), the effect, and WP of goods per point of effect;
// then the proposed rule's draw. Run from v5/: npx tsx ../experiments/E-0350-*/audit.ts [--md]
import { P } from '../../v5/src/engine/params';
import { LEDGER, GOODS, BUILDINGS, NEEDS, DREADS } from '../../v5/src/engine/data';
import { goodValue, needItems, buildTier } from '../../v5/src/engine/base/tree';

// the lowest building step at which some source makes the good: max(the source's Build tier, the step its yield opens at,
// the inputs' own makeTier along the cheapest alternative), min over sources; chain = making steps down that path
const memo = new Map<string, { tier: number; chain: number; via: string }>();
export function makeTier(g: string, seen = new Set<string>()): { tier: number; chain: number; via: string } {
  if (memo.has(g)) return memo.get(g)!;
  if (seen.has(g)) return { tier: 99, chain: 99, via: 'loop' };
  seen.add(g);
  const def = GOODS[g]; let best = { tier: 99, chain: 99, via: 'none' };
  for (const src of def?.sources ?? []) {
    const b = BUILDINGS[src.building]; if (!b) continue;
    const base = b.base.goods.includes(g), up = b.upgrades.find(u => u.kind === 'yield' && u.good === g);
    const step = Math.max(buildTier(src.building), base ? 1 : up ? up.tier : 1);
    const alts = src.recipes.length ? src.recipes : [[]];
    for (const alt of alts) {
      const ins = alt.map(x => makeTier(x, new Set(seen)));
      const t = Math.max(step, ...ins.map(x => x.tier)), c = 1 + Math.max(0, ...ins.map(x => x.chain));
      if (t < best.tier || (t === best.tier && c < best.chain)) best = { tier: t, chain: c, via: `${src.building} T${step}${alt.length ? ` (${alt.join('+')})` : ''}` };
    }
  }
  memo.set(g, best); return best;
}
const FR = [1, 2.5, 5.5, 14], // the proposed budget a basket share by item tier (the tier means of today's item values)
   Q = P.morale.basketQ, dur = (g: string): number => (P.base.durableGoods.includes(g) ? P.base.durableRate : 1);
const r2 = (x: number): string => x.toFixed(2), r3 = (x: number): string => x.toFixed(3);
const md = process.argv.includes('--md');
const rows: string[][] = [];
// need and dread items: Q (2Q for a thrall's dread, dreadFactor) split evenly over the items the unit gets; points = itemPoints[tier] (x dreadFactor for a dread)
for (const need of [...NEEDS, ...DREADS]) {
  const items = needItems(need), dread = (DREADS as readonly string[]).includes(need);
  const f = dread ? P.morale.dreadFactor : 1;
  for (const it of items) {
    for (const g of it.goods.length ? it.goods : ['-']) {
      if (g === '-') { rows.push([dread ? 'dread' : 'need', need, it.label, String(it.tier), '(service)', '-', '-', '-', '-', String(P.morale.itemPoints[it.tier - 1]! * f), '-', '-']); continue; }
      const v = goodValue(g), mt = makeTier(g), units = (Q * f) * dur(g); // a unit's draw of the item when it is the only item on (÷ n items when n are on)
      const pts = P.morale.itemPoints[it.tier - 1]! * f, wpPerPt = (units * v) / pts;
      // proposed: the item draws its tier's WP budget of its good: units = Q·f·dur × FR[tier] / value
      const newUnits = units * FR[it.tier - 1]! / v;
      rows.push([dread ? 'dread' : 'need', need, it.label, String(it.tier), g, r2(v), `T${mt.tier}${mt.tier > it.tier ? ' !' : ''}`, String(mt.chain), r3(units), `${pts} ${dread ? 'Terror' : 'Morale'}`, r3(wpPerPt), r3(newUnits)]);
    }
  }
}
// building toggles (production, Prestige, and the need buildings' output toggles): units = toggleInputShare x extra WP / value, extra = raw x toggleMod x eff:
// per WP of the building's raw work, 0.5 x 0.25 / value units; the effect +25% of the building's output; WP of goods per % = 0.5 x raw x 0.25 / 25 (the same for every good)
for (const b of LEDGER.buildings) for (const u of b.upgrades) if (u.kind === 'toggle') {
  const isItem = Object.values(LEDGER.needs).concat(Object.values(LEDGER.dreads)).some(rs => rs.some(r => r.label === u.name && r.tier === u.tier));
  if (isItem) continue;
  for (const g of u.consumes) {
    const v = goodValue(g), mt = makeTier(g), units = P.base.toggleInputShare * P.base.toggleMod / v;
    rows.push(['toggle', b.name, u.name, String(u.tier), g, r2(v), `T${mt.tier}${mt.tier > u.tier ? ' !' : ''}`, String(mt.chain), `${r3(units)}/WP`, '+25% output', `${r3(P.base.toggleInputShare * P.base.toggleMod / 25)}/WP`, 'same']);
  }
}
const head = ['kind', 'need / building', 'item', 'tier', 'good', 'value WP', 'made from', 'chain', 'units a week (alone)', 'effect', 'WP per point', 'proposed units'];
if (md) { console.log(`| ${head.join(' | ')} |`); console.log(`|${head.map(() => '---').join('|')}|`); for (const r of rows) console.log(`| ${r.join(' | ')} |`); }
else for (const r of rows) console.log(r.join('\t'));
