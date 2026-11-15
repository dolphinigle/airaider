// E-0350 part A: the proposed rule's effect. Under each budget B (WP a basket share of a tier-t item), an item draws Q·f·dur × B[t] / value(good) units.
// "now" is B = value (units Q·f·dur). Prints the per-tier budget, then a merc's (thrall's) weekly WP draw per need with every item up to tier T on.
// Run from v5/: npx tsx ../experiments/E-0350-*/rule.ts
import { P } from '../../v5/src/engine/params';
import { NEEDS, DREADS } from '../../v5/src/engine/data';
import { goodValue, needItems } from '../../v5/src/engine/base/tree';
const Q = P.morale.basketQ, dur = (g: string): number => (P.base.durableGoods.includes(g) ? P.base.durableRate : 1);
const items = [...NEEDS, ...DREADS].flatMap(n => needItems(n).filter(i => i.goods.length).map(i => ({ ...i, g: i.goods[0]!, v: goodValue(i.goods[0]!) })));
// the measured mean value of the consumed (non-durable) goods of each tier's items, needs and dreads
const mean = (xs: number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;
const measured = [1, 2, 3, 4].map(t => mean(items.filter(i => i.tier === t && dur(i.g) === 1).map(i => i.v)));
const median = [1, 2, 3, 4].map(t => { const a = items.filter(i => i.tier === t && dur(i.g) === 1).map(i => i.v).sort((x, y) => x - y); return a[Math.floor(a.length / 2)]!; });
console.log(`frame ${P.base.goodValueWp.join(' / ')} · measured mean ${measured.map(x => x.toFixed(2)).join(' / ')} · median ${median.join(' / ')}`);
const B: Record<string, number[]> = { frame: P.base.goodValueWp, mean: measured, median };
for (const need of [...NEEDS, ...DREADS]) {
  const f = (DREADS as readonly string[]).includes(need) ? P.morale.dreadFactor : 1;
  const rows = needItems(need).filter(i => i.goods.length);
  const line: string[] = [];
  for (let T = 1; T <= 4; T++) {
    const on = rows.filter(i => i.tier <= T); if (!on.length) { line.push(`T${T} -`); continue; }
    const wp = (b: number[] | null): number => on.reduce((a, i) => a + (Q * f / on.length) * dur(i.goods[0]!) * (b ? b[i.tier - 1]! : goodValue(i.goods[0]!)), 0);
    const pts = on.reduce((a, i) => a + P.morale.itemPoints[i.tier - 1]! * f, 0);
    line.push(`T${T} ${on.length} items ${pts} pts: now ${wp(null).toFixed(2)} · frame ${wp(B.frame!).toFixed(2)} · mean ${wp(B.mean!).toFixed(2)} · median ${wp(B.median!).toFixed(2)}`);
  }
  console.log(`${need}${f > 1 ? ' (a thrall)' : ''}: ${line.join(' | ')}`);
}
console.log('\nunits a week per unit with the item alone on (÷ n items on), now -> frame / median:');
for (const i of items) { const f = (DREADS as readonly string[]).includes(i.need) ? P.morale.dreadFactor : 1, u = Q * f * dur(i.g);
  console.log(`  ${i.need} T${i.tier} ${i.label} (${i.g}, ${i.v} WP): ${u.toFixed(3)} -> ${(u * B.frame![i.tier - 1]! / i.v).toFixed(3)} / ${(u * B.median![i.tier - 1]! / i.v).toFixed(3)}`); }
