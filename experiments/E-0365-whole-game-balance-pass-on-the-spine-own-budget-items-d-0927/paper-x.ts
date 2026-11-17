// E-0365 (D-0927): X per tier on paper, before any bench. Each item draws its own tier's X WP a week whatever else is on.
// Prints, for the X in P (and any candidate passed as argv "x1,x2,x3,x4[,dreadDraw]"): a merc's basket with every need to tier T
// on, its points, the step cost of a Morale point, the share of the anchor level's and the tier-N merc's spine, the upkeep by level
// (cheapest items first, as a player adds them), and a thrall's dreads against a merc's basket. The split basket's numbers (main,
// basketQ 0.15 x itemWp 1 / 1.5 / 3.5 / 7 over the items on) are printed beside it.
//   cd v5 && npx tsx ../experiments/E-0365-*/paper-x.ts [x1,x2,x3,x4[,dd] ...]
import { P } from '../../v5/src/engine/params';
import { LEDGER } from '../../v5/src/engine/data';
import { needItems } from '../../v5/src/engine/base/tree';

const SPINE_ANCHOR = [3.41, 4.75, 5.81, 6.23]; // balance.md section 5: the spine at Lv 9 / 14 / 18 / 20
const SPINE_MID = [2.25, 4.75, 5.32, 6.23];   // a tier-N merc (Lv 5 / 12 / 16 / 20)
const BUDGET = [0.25, 0.30, 0.35, 0.40];       // the guide's share of the anchor level's spine
const NEEDS = Object.keys(LEDGER.needs), DREADS = Object.keys(LEDGER.dreads);
type It = { need: string; tier: number; good: boolean; dur: boolean };
const items = (needs: string[]): It[] => needs.flatMap(n => needItems(n).map(i => ({ need: n, tier: i.tier, good: !!i.goods.length, dur: !!i.goods[0] && P.base.durableGoods.includes(i.goods[0]) })));
const M = items(NEEDS), T = items(DREADS);
const r = (x: number, d = 2): string => x.toFixed(d), pct = (x: number): string => `${(100 * x).toFixed(0)}%`;

/** WP a week of a set of items: own budget (each item its X) or the split (Q x mean itemWp over the need's goods items). */
function wp(on: It[], X: number[], mult = 1): number { return on.filter(i => i.good).reduce((a, i) => a + X[i.tier - 1]! * (i.dur ? P.base.durableRate : 1) * mult, 0); }
function wpSplit(on: It[], needs: string[], mult = 1): number {
  const B = [1, 1.5, 3.5, 7], Q = 0.15;
  return needs.reduce((a, n) => { const g = on.filter(i => i.need === n && i.good); return a + (g.length ? (Q * mult * g.reduce((b, i) => b + B[i.tier - 1]!, 0)) / g.length : 0); }, 0);
}
const pts = (on: It[], f = 1): number => on.reduce((a, i) => a + P.morale.itemPoints[i.tier - 1]! * f, 0);

function report(X: number[], dd: number): void {
  console.log(`\n### X = ${X.join(' / ')} WP a week an item; thrall dreadDraw ${dd}\n`);
  console.log('| tier | X | X ÷ tier-N merc spine | items with goods (merc) | merc basket, every need to T | points | step WP a point | share of anchor spine | budget | split basket (main) | thrall dreads to T | thrall ÷ merc | split thrall (main) |');
  console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  let prevW = 0, prevP = 0;
  for (let t = 1; t <= 4; t++) {
    const on = M.filter(i => i.tier <= t), w = wp(on, X), p = pts(on), tOn = T.filter(i => i.tier <= t), tw = wp(tOn, X, dd);
    console.log(`| T${t} | ${r(X[t - 1]!, 4)} | ${pct(X[t - 1]! / SPINE_MID[t - 1]!)} | ${on.filter(i => i.good && i.tier === t).length} | ${r(w)} | ${p} | ${r((w - prevW) / (p - prevP), 4)} | ${pct(w / SPINE_ANCHOR[t - 1]!)} | ${pct(BUDGET[t - 1]!)} | ${r(wpSplit(on, NEEDS))} | ${r(tw)} | ${pct(tw / w)} | ${r(wpSplit(tOn, DREADS, 2))} |`);
    prevW = w; prevP = p;
  }
  // upkeep by level: tier-1 items first, then within each tier gate the cheapest a point (all items of a tier cost the same a point)
  let on = M.filter(i => i.tier === 1); const steps: { p: number; w: number }[] = [{ p: pts(on), w: wp(on, X) }];
  for (const t of [2, 3, 4]) for (const i of M.filter(x => x.tier === t).sort((a, b) => Number(a.good) - Number(b.good))) { on = [...on, i]; steps.push({ p: pts(on), w: wp(on, X) }); }
  const up = [9, 10, 12, 14, 15, 16, 18, 19, 20].map(L => { const need = P.morale.forLevel[L]!; const s = steps.find(x => x.p >= need) ?? steps[steps.length - 1]!; return `Lv${L} ${r(s.w)}`; });
  console.log(`\nUpkeep by level (goods WP a week, the Morale the level needs from items alone): ${up.join(' · ')}`);
}

const args = process.argv.slice(2);
report(P.morale.itemWp, P.morale.dreadDraw);
for (const a of args) { const v = a.split(',').map(Number); report(v.slice(0, 4), v[4] ?? P.morale.dreadDraw); }
