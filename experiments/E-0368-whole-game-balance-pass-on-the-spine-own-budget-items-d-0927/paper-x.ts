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
  console.log('\nMorale per WP by step (D-0936: the price is flat; a dread item gives twice the points for the same WP):\n');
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

// D-0937, D-0951 (E-0365): the competent spine: the Job skill's star rises as the player finds better workers (2★ to Lv 9, 3★ Lv 10-14,
// 3.5★ from Lv 15 for most workers; a key Job's 4★ beside it), each grown by home work from Lv 1 (E-0364's model, engine XP rules); the 2★ worker never replaced is the floor
const starCap = (star: number): number => (star >= 5 ? P.roster.maxLevel : Math.max(P.roster.starCap.floor, Math.round(P.roster.starCap.perStar * star + P.roster.starCap.plus)));
const rate = (star: number, lv: number): number => { const past = lv - starCap(star); return past >= 0 ? P.roster.pastCapXp[Math.min(past, P.roster.pastCapXp.length - 1)]! : 1; };
function grow(star: number): number[] {
  const out: number[] = [0, 1]; let lv = 1, xp = 0, sl = 1, sx = 0;
  for (let w = 1; w <= 2000 && lv < P.roster.maxLevel; w++) {
    xp += P.roster.workXp * (1 + P.roster.workXpPerLevel * (lv - 1)); sx += P.roster.skillXpWork * rate(star, sl);
    while (lv < P.roster.maxLevel && xp >= P.roster.xpToNext[lv]!) { xp -= P.roster.xpToNext[lv]!; lv++; out[lv] = sl; }
    while (sl < lv && sx >= P.roster.skillXpToNext[sl]!) { sx -= P.roster.skillXpToNext[sl]!; sl++; }
    if (sl >= lv) sx = Math.min(sx, P.roster.skillXpToNext[sl]! * P.roster.xpBank);
    out[lv] = sl;
  }
  return out;
}
const G2 = grow(2), byStar = new Map([2, 3, 3.5, 4, 5].map(st => [st, grow(st)]));
const competentStar = (L: number): number => (L <= 9 ? 2 : L <= 14 ? 3 : 3.5); // D-0951: most workers 3-3.5★; a few key Jobs 4★ (keyCol)
const Wsk = (k: number): number => P.base.wpBase + P.base.wpPerLevel * (k - 1);
const EFF = (L: number): number => 1 + (L <= 9 ? 0.10 : L <= 14 ? 0.25 : L <= 18 ? 0.40 : 0.50);
const spineFloor = (L: number): number => Wsk(G2[L]!) * EFF(L), spineGood = (L: number): number => Wsk(byStar.get(competentStar(L))![L]!) * EFF(L);
console.log('\n### The spine with better workers (D-0937, D-0951): the competent column against the 2★ floor\n');
console.log('| Lv | floor: 2★ skill, spine | competent: star, skill, spine | a key Job at 4★: skill, spine | goods for the level + wage, of the floor spine | of the competent spine |');
console.log('|---|---|---|---|---|---|');
for (const L of [5, 9, 10, 12, 14, 15, 16, 17, 18, 19, 20]) {
  const st = competentStar(L), up = P.morale.itemWp[0]! * P.morale.forLevel[L]! + Math.round(P.roster.wagePerW * Wsk(L) * (1 + P.roster.wagePerLevel * (L - 1))) / P.base.wpToGold;
  const k4 = byStar.get(4)![L]!;
  console.log(`| ${L} | ${G2[L]}, ${r(spineFloor(L))} | ${st}★, ${byStar.get(st)![L]}, ${r(spineGood(L))} | ${L >= 15 ? `${k4}, ${r(Wsk(k4) * EFF(L))}` : '-'} | ${pct(up / spineFloor(L))} | ${pct(up / spineGood(L))} |`);
}
const SPINE = [1.10, 1.49, 1.49, 1.87, 2.25, 2.64, 2.64, 3.03, 3.41, 4.31, 4.75, 4.75, 4.75, 4.75, 5.32, 5.32, 5.81, 5.81, 6.23, 6.23];
console.log('\n### Morale by level (D-0936): the Morale a level needs and the WP a merc-week of goods that buys it at the flat price\n');
const c = P.morale.itemWp[0]!;
console.log(`A point costs ${c} WP a merc-week at every tier and step. The goods' WP below ignores service points and relics (they lower it).\n`);
console.log('| Lv | Morale needed | the step from the level below | x the Lv 4 step | WP a merc-week of goods | share of its spine | with its wage (gold ÷ 10), of its spine |');
console.log('|---|---|---|---|---|---|---|');
const f = P.morale.forLevel, s4 = f[4]! - f[3]!;
const wageOf = (L: number): number => Math.round(P.roster.wagePerW * (P.base.wpBase + P.base.wpPerLevel * (L - 1)) * (1 + P.roster.wagePerLevel * (L - 1))) / P.base.wpToGold;
for (let L = 2; L <= 20; L++) { const st = f[L]! - f[L - 1]!; console.log(`| ${L} | ${f[L]} | +${r(st, 1)} | ${r(st / s4, 1)} | ${r(c * f[L]!)} | ${pct((c * f[L]!) / SPINE[L - 1]!)} | ${pct((c * f[L]! + wageOf(L)) / SPINE[L - 1]!)} |`); }
console.log(`\n### Prestige by rung (D-0936): the price of a Prestige point is flat (1 WP of a Prestige hand's work holds ${P.prestige.buildingPerW}); each further rung asks more\n`);
console.log('| rung | Prestige held it asks | the step from the rung below | WP a week of Prestige work that holds it | Prestige hands at Lv 10 / 15 (spine 4.31 / 5.32) | the step in hands at Lv 10 |');
console.log('|---|---|---|---|---|---|');
for (const k of [1, 5, 10, 20, 30, 40, 50, 60]) {
  const h = rungAt(k), step = h - rungAt(k - 1), n = Math.min(6, Math.floor(k / 8));
  console.log(`| ${k} | ${Math.round(h)} | +${Math.round(step)} | ${r(h / P.prestige.buildingPerW, 1)} | ${r(h / (4.31 * P.prestige.buildingPerW), 1)} / ${r(h / (5.32 * P.prestige.buildingPerW), 1)} | ${r(step / (4.31 * P.prestige.buildingPerW))} |`); void n;
}
