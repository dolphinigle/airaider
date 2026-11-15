// E-0270: the Inn's star odds at work 1..10 with the Wanted notice's penalty of 0..3 rows (roster starRow, rowMeanStar; no rng).
// Run from v5/: npx tsx ../experiments/E-0270-*/odds.ts
import { starRow, rowMeanStar } from '../../v5/src/engine/roster/index';
const star = (k: number): string => `${1 + Math.floor(k / 2)}${k % 2 ? '½' : ''}★`;
const odds = (st: number): string => starRow(st).map((x, k) => (x >= 0.05 ? `${star(k)} ${Math.round(x * 10) / 10}%` : '')).filter(Boolean).join(' · ');
const r2 = (x: number): string => (Math.round(x * 100) / 100).toFixed(2);
console.log('| work | mean ★ open | −1 row | −2 rows | −3 rows |');
console.log('|---|---|---|---|---|');
for (let w = 1; w <= 10; w++) {
  const st = w - 1, m = (n: number): number => rowMeanStar(Math.max(0, st - n));
  console.log(`| ${w} | ${r2(m(0))} | ${r2(m(1))} (−${r2(m(0) - m(1))}) | ${r2(m(2))} (−${r2(m(0) - m(2))}) | ${r2(m(3))} (−${r2(m(0) - m(3))}) |`);
}
console.log('');
for (const w of [1, 4, 8]) for (const n of [0, 2]) console.log(`work ${w}${n ? `, looking (−${n})` : ', open'}: ${odds(Math.max(0, w - 1 - n))}`);
