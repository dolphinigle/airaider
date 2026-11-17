// E-0365 (D-0927 to D-0933): the paper tables before any bench, from P and the ported data (no game played).
//   cd v5 && npx tsx ../experiments/E-0365-*/paper-x.ts [x1,x2,x3,x4 ...]   (candidates beside the X in P)
// 1. X per tier: a merc's basket with every need to tier T on, points, the step cost of a point, the share of the anchor level's spine,
//    a thrall's dreads; the split basket's numbers (main) beside it.
// 2. Morale per WP by step (D-0932): a good at its own tier, then each step up its spending bar.
// 3. Max spending (D-0929 point 4): per need, each good at tier 4: WP a unit-week, units, points.
// 4. The chain premium (D-0930): each good's depth, frame, value, premium; every recipe's cost against its good's value (D-0915).
// 5. Prestige by step (D-0933): Prestige held a rung asks, the step, hand-weeks of a Prestige hand at the spine.
import { P } from '../../v5/src/engine/params';
import { GOODS, LEDGER } from '../../v5/src/engine/data';
import { chainDepth, goodValue, inputShare, needItems, unitWork } from '../../v5/src/engine/base/tree';
import { rungAt } from '../../v5/src/engine/base/ladder';

const SPINE_ANCHOR = [3.41, 4.75, 5.81, 6.23]; // balance.md section 5: the spine at Lv 9 / 14 / 18 / 20
const NEEDS = Object.keys(LEDGER.needs), DREADS = Object.keys(LEDGER.dreads);
type It = { need: string; tier: number; good: boolean; dur: boolean; goods: string[] };
const items = (needs: string[]): It[] => needs.flatMap(n => needItems(n).map(i => ({ need: n, tier: i.tier, good: !!i.goods.length, dur: !!i.goods[0] && P.base.durableGoods.includes(i.goods[0]), goods: i.goods })));
const M = items(NEEDS), T = items(DREADS);
const r = (x: number, d = 2): string => x.toFixed(d), pct = (x: number): string => `${(100 * x).toFixed(0)}%`;
const wp = (on: It[], X: number[]): number => on.filter(i => i.good).reduce((a, i) => a + X[i.tier - 1]! * (i.dur ? P.base.durableRate : 1), 0);
function wpSplit(on: It[], needs: string[], mult = 1): number {
  const B = [1, 1.5, 3.5, 7], Q = 0.15;
  return needs.reduce((a, n) => { const g = on.filter(i => i.need === n && i.good); return a + (g.length ? (Q * mult * g.reduce((b, i) => b + B[i.tier - 1]!, 0)) / g.length : 0); }, 0);
}
const pts = (on: It[], f = 1): number => on.reduce((a, i) => a + P.morale.itemPoints[i.tier - 1]! * f, 0);

function xTable(X: number[]): void {
  console.log(`\n### X = ${X.join(' / ')} WP a week an item\n`);
  console.log('| tier | X | goods items (merc) | merc basket, every need to T | points | step WP a point | share of anchor spine | split basket (main) | thrall dreads to T | thrall ÷ merc | split thrall (main) |');
  console.log('|---|---|---|---|---|---|---|---|---|---|---|');
  let prevW = 0, prevP = 0;
  for (let t = 1; t <= 4; t++) {
    const on = M.filter(i => i.tier <= t), w = wp(on, X), p = pts(on), tOn = T.filter(i => i.tier <= t), tw = wp(tOn, X);
    console.log(`| T${t} | ${r(X[t - 1]!, 3)} | ${on.filter(i => i.good && i.tier === t).length} | ${r(w)} | ${p} | ${r((w - prevW) / (p - prevP), 4)} | ${pct(w / SPINE_ANCHOR[t - 1]!)} | ${r(wpSplit(on, NEEDS))} | ${r(tw)} | ${pct(tw / w)} | ${r(wpSplit(tOn, DREADS, 2))} |`);
    prevW = w; prevP = p;
  }
  console.log('\nMorale per WP by step (D-0932; a merc item; a dread item gives twice the points for the same WP):\n');
  console.log('| from its own tier | at its tier: WP, points, points a WP | step to T2: extra WP, points a WP | to T3 | to T4 |');
  console.log('|---|---|---|---|---|');
  for (let own = 1; own <= 4; own++) {
    const cells = [2, 3, 4].map(t => (t <= own ? '-' : `+${r(X[t - 1]! - X[t - 2]!, 3)}, ${r(1 / (X[t - 1]! - X[t - 2]!), 1)}`));
    console.log(`| T${own} | ${r(X[own - 1]!, 3)}, ${own}, ${r(own / X[own - 1]!, 1)} | ${cells.join(' | ')} |`);
  }
}

xTable(P.morale.itemWp);
for (const a of process.argv.slice(2)) xTable(a.split(',').map(Number));

console.log('\n### Max spending: every good of a need at tier 4 (D-0929 point 4)\n');
console.log('| need | good (own tier) | WP a unit-week | units a unit-week | points |');
console.log('|---|---|---|---|---|');
const X4 = P.morale.itemWp[3]!;
for (const need of [...NEEDS, ...DREADS]) for (const i of needItems(need)) for (const g of i.goods) {
  const f = DREADS.includes(need) ? P.morale.dreadFactor : 1, dur = P.base.durableGoods.includes(g) ? P.base.durableRate : 1;
  console.log(`| ${need} | ${g} (T${i.tier}) | ${r(X4 * dur, 3)} | ${r((X4 * dur) / goodValue(g), 3)} | ${P.morale.itemPoints[3]! * f} |`);
}

console.log(`\n### The chain premium (D-0930): value = frame x (1 + ${P.base.chainPremium})^depth\n`);
console.log('| good | tier | depth | frame (the work in it at frame prices) | value | premium | dearest recipe at values (inputs x share + own work) | ≤ value |');
console.log('|---|---|---|---|---|---|---|---|');
let over = 0;
const goods = Object.keys(GOODS).sort((a, b) => chainDepth(a) - chainDepth(b) || (GOODS[a]!.tier - GOODS[b]!.tier) || a.localeCompare(b));
for (const g of goods) {
  const frame = P.base.goodValueWp[GOODS[g]!.tier - 1]!, v = goodValue(g);
  let dear = 0;
  for (const src of GOODS[g]!.sources) for (const rc of src.recipes.length ? src.recipes : [[]]) dear = Math.max(dear, rc.reduce((a, x) => a + goodValue(x), 0) * inputShare(g, rc) + unitWork(g, rc));
  const ok = dear <= v + 1e-9; if (!ok) over++;
  console.log(`| ${g} | ${GOODS[g]!.tier} | ${chainDepth(g)} | ${r(frame)} | ${r(v)} | +${pct(v / frame - 1)} | ${r(dear)} | ${ok ? 'yes' : '**no**'} |`);
}
console.log(`\nRecipes dearer than their good: ${over}.`);

console.log('\n### Prestige by step (D-0933): what each further rung asks\n');
console.log('| rung | Prestige held it asks | the step from the rung below | of a Prestige hand at Lv 10 / 15 (spine 4.31 / 5.32 x 31 Prestige a WP) | research cost then (Morale / Prestige section, n-th node) |');
console.log('|---|---|---|---|---|');
for (const k of [1, 5, 10, 20, 30, 40, 50, 60]) {
  const h = rungAt(k), step = h - rungAt(k - 1), n = Math.min(6, Math.floor(k / 8));
  console.log(`| ${k} | ${Math.round(h)} | +${Math.round(step)} | ${r(step / (4.31 * P.prestige.buildingPerW))} / ${r(step / (5.32 * P.prestige.buildingPerW))} hands | ${5 + n} / ${5 + 5 * n} |`);
}
