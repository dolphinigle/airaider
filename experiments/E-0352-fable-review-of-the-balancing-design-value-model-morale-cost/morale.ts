import { P } from '/home/irvan/airaider/v5/src/engine/params';
import { NEEDS } from '/home/irvan/airaider/v5/src/engine/data';
import { needItems } from '/home/irvan/airaider/v5/src/engine/base/tree';
const Q = P.morale.basketQ, B = P.morale.itemWp, pts = P.morale.itemPoints, dur = (g: string) => P.base.durableGoods.includes(g) ? P.base.durableRate : 1;
type It = { need: string; tier: number; label: string; good: string | null };
const all: It[] = [];
for (const n of NEEDS) for (const i of needItems(n)) all.push({ need: n, tier: i.tier, label: i.label, good: i.goods[0] ?? null });
// current rule: a need's WP = Q x mean over goods items on of (budget x durable rate)
const needWp = (its: It[]) => { const g = its.filter(i => i.good); return g.length ? Q * g.reduce((a, i) => a + B[i.tier - 1]! * dur(i.good!), 0) / g.length : 0; };
const baseWp = (on: It[]) => NEEDS.reduce((a, n) => a + needWp(on.filter(i => i.need === n)), 0);
const points = (on: It[]) => on.reduce((a, i) => a + pts[i.tier - 1]!, 0);
console.log('== every item to tier T on, one merc, a week (current split rule) ==');
let prev = { wp: 0, p: 0 };
for (const T of [1, 2, 3, 4]) {
  const on = all.filter(i => i.tier <= T), wp = baseWp(on), p = points(on);
  console.log(`T${T}: items ${on.length} (goods ${on.filter(i => i.good).length}) points ${p} WP ${wp.toFixed(3)} avg WP/pt ${(wp / p).toFixed(4)} step WP/pt ${((wp - prev.wp) / (p - prev.p)).toFixed(4)}`);
  prev = { wp, p };
}
// greedy: the cheapest next item by marginal WP per point, tiers opening in order is NOT forced (shows the shape a free chooser sees)
console.log('\n== the order a player adds items within tier gates (tier by tier, cheapest marginal first): cumulative ==');
let on: It[] = all.filter(i => i.tier === 1);
const marks = [5, 18, 27, 35, 42, 44, 60, 73, 87, 95, 125, 165];
let mi = 0; const out: string[] = [];
const log = () => { while (mi < marks.length && points(on) >= marks[mi]!) { out.push(`Morale ${marks[mi]} (Lv ${P.morale.forLevel.indexOf(marks[mi]!)}): ${baseWp(on).toFixed(2)} WP/merc-wk with ${on.length} items`); mi++; } };
log();
for (const T of [2, 3, 4]) {
  let rest = all.filter(i => i.tier === T);
  while (rest.length) {
    const cur = baseWp(on);
    rest.sort((a, b) => (baseWp([...on, a]) - cur) / pts[T - 1]! - (baseWp([...on, b]) - cur) / pts[T - 1]!);
    const it = rest.shift()!; const d = baseWp([...on, it]) - cur; on = [...on, it];
    console.log(`T${T} ${it.need}/${it.label}: +${pts[T - 1]} pts, ${d >= 0 ? '+' : ''}${d.toFixed(3)} WP (${(d / pts[T - 1]!).toFixed(4)} WP/pt) -> ${points(on)} pts ${baseWp(on).toFixed(3)} WP`);
    log();
  }
}
console.log(out.join('\n'));
console.log('\nmax points from items', points(all), '; ceiling of a merc\'s six baskets if every share were tier 4:', (6 * Q * B[3]!).toFixed(2));
// the additive alternative: an item draws its own budget whatever else is on
const add = (b: number[], T: number) => all.filter(i => i.tier <= T && i.good).reduce((a, i) => a + b[i.tier - 1]! * dur(i.good!), 0);
for (const [name, b] of [['hold totals', [0.15, 0.0712, 0.0794, 0.181]], ['rising', [0.15, 0.04, 0.09, 0.22]], ['rising, no durable rate', [0.15, 0.04, 0.085, 0.2]]] as [string, number[]][]) {
  const d = name.includes('no durable') ? ((g: string) => 1) : dur;
  const tot = (T: number) => all.filter(i => i.tier <= T && i.good).reduce((a, i) => a + b[i.tier - 1]! * d(i.good!), 0);
  console.log(`additive ${name} ${b.join(' / ')} WP an item a merc-week: totals T1-T4 ${[1, 2, 3, 4].map(T => tot(T).toFixed(2)).join(' / ')}; WP per point by tier ${b.map((x, k) => (x / pts[k]!).toFixed(3)).join(' / ')}`);
}
// one-off node price per point
const c = P.base.cost.other!, pr = P.prestige.otherNode;
console.log('\nitem node one-off by tier (gold-equivalent = gold + 10 x WP), per point:', [1, 2, 3, 4].map(T => `T${T} ${c[T - 1]![1] + 10 * c[T - 1]![0]} g + ◆${pr[T - 1]} -> ${((c[T - 1]![1] + 10 * c[T - 1]![0]) / pts[T - 1]!).toFixed(0)} g/pt`).join(' | '));
console.log('items by tier:', [1, 2, 3, 4].map(T => all.filter(i => i.tier === T).length).join(' / '));
// by roster size: weekly WP at each tier, against the roster's bare work
for (const n of [8, 12, 16, 20]) console.log(`${n} mercs: weekly basket WP T1-T4 ${[1, 2, 3, 4].map(T => (n * baseWp(all.filter(i => i.tier <= T))).toFixed(1)).join(' / ')}`);
// a level's return against its upkeep for a home worker
const W = (L: number) => 1 + 0.35 * (L - 1), wage = (L: number) => Math.round(2 * W(L) * (1 + 0.06 * (L - 1)));
for (const [L, T] of [[9, 1], [14, 2], [18, 3], [20, 4]] as [number, number][]) console.log(`Lv ${L}: W ${W(L).toFixed(2)} wage ${wage(L)} g (${(wage(L) / 10).toFixed(1)} WP) basket T${T} ${baseWp(all.filter(i => i.tier <= T)).toFixed(2)} WP`);
