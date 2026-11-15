// E-0350 part A: a typical base's weekly goods demand by good, now and under the proposed rule (an item draws Q·f·dur × B[tier] / value(good)).
// Bases (rough, from E-0250 / E-0290 bench medians): wk 20: 10 mercs, every need's items to T2 on, no thralls; wk 60: 17 mercs to T3, 12 thralls to T3;
// wk 120: 19 mercs to T4, 12 thralls to T4. Every owned item on for every unit (the auto-player's habit). Run from v5/: npx tsx ../experiments/E-0350-*/demand.ts [b1,b2,b3,b4]
import { P } from '../../v5/src/engine/params';
import { NEEDS, DREADS } from '../../v5/src/engine/data';
import { goodValue, needItems } from '../../v5/src/engine/base/tree';
const B = (process.argv[2] ?? '1,2.5,5.5,14').split(',').map(Number);
const Q = P.morale.basketQ, dur = (g: string): number => (P.base.durableGoods.includes(g) ? P.base.durableRate : 1);
const bases = [{ w: 20, m: 10, mt: 2, t: 0, tt: 0 }, { w: 60, m: 17, mt: 3, t: 12, tt: 3 }, { w: 120, m: 19, mt: 4, t: 12, tt: 4 }];
console.log(`budget B ${B.join(' / ')} WP a basket share by item tier`);
for (const b of bases) {
  const now: Record<string, number> = {}, nw: Record<string, number> = {};
  const add = (o: Record<string, number>, g: string, x: number): void => { o[g] = (o[g] ?? 0) + x; };
  for (const [needs, n, T, f] of [[NEEDS, b.m, b.mt, 1], [DREADS, b.t, b.tt, P.morale.dreadFactor]] as const) {
    if (!n) continue;
    for (const need of needs) {
      const on = needItems(need).filter(i => i.goods.length && i.tier <= T); if (!on.length) continue;
      for (const i of on) { const g = i.goods[0]!, u = n * Q * f / on.length * dur(g); add(now, g, u); add(nw, g, u * B[i.tier - 1]! / goodValue(g)); }
    }
  }
  const wp = (o: Record<string, number>): number => Object.entries(o).reduce((a, [g, x]) => a + x * goodValue(g), 0);
  console.log(`\nwk ${b.w} (${b.m} mercs to T${b.mt}, ${b.t} thralls to T${b.tt}): WP of goods a week now ${wp(now).toFixed(1)} -> ${wp(nw).toFixed(1)}`);
  const gs = Object.keys(now).sort((x, y) => Math.abs(nw[y]! - now[y]!) * goodValue(y) - Math.abs(nw[x]! - now[x]!) * goodValue(x));
  console.log('  ' + gs.slice(0, 14).map(g => `${g} ${now[g]!.toFixed(2)} -> ${nw[g]!.toFixed(2)}`).join(' · '));
}
