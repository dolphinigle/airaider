// Marginal goods WP of switching one item on, in a basket with every goods item of its need up to its tier on (split baskets, D-0302 + D-0791).
import { P } from '/home/irvan/airaider-rebal/v5/src/engine/params';
import { NEEDS, DREADS } from '/home/irvan/airaider-rebal/v5/src/engine/data';
import { goodValue, itemDrawShare, needItems } from '/home/irvan/airaider-rebal/v5/src/engine/base/tree';
const Q = P.morale.basketQ, f3 = (x: number) => x.toFixed(3);
for (const need of [...NEEDS, ...DREADS]) {
  const fct = (DREADS as readonly string[]).includes(need) ? P.morale.dreadFactor : 1;
  const all = needItems(need).filter(i => i.goods.length);
  const wp = (its: typeof all) => its.reduce((a, i) => a + (Q * fct / its.length) * itemDrawShare(i.goods[0]!, i.tier) * goodValue(i.goods[0]!), 0);
  const parts: string[] = [];
  for (const T of [2, 3, 4]) {
    const its = all.filter(i => i.tier <= T);
    for (const it of its.filter(i => i.tier === T)) {
      const without = its.filter(i => i !== it), d = wp(its) - (without.length ? wp(without) : 0);
      parts.push(`${it.label}(T${T}) ${d >= 0 ? '+' : ''}${f3(d)} WP for +${P.morale.itemPoints[T - 1]! * fct}`);
    }
  }
  console.log(`${need}: ${parts.join(' | ')}`);
}
