// E-0250: treatment fees (D-0662) from bench dumps: fees paid a week and the weeks with a fee, gold on hand, quest gold and wages a week,
// by band; and the opening (weeks 3-10). node fees.mjs label=b120.json ...
import { readFileSync } from 'node:fs';
const mean = xs => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const BANDS = [[1, 20], [21, 40], [41, 80], [81, 120], [3, 10]];
for (const a of process.argv.slice(2)) {
  const [label, f] = a.split('='), runs = JSON.parse(readFileSync(f, 'utf8'));
  console.log(`${label}: band: fee a week (total over the band, a seed; weeks with a fee) · gold held · quest gold / wages a week`);
  for (const [lo, hi] of BANDS) {
    const ws = runs.flatMap(r => r.weeks.filter(w => w.w >= lo && w.w <= hi));
    if (!ws.length) continue;
    const tr = ws.map(w => w.tr ?? 0), paid = tr.filter(x => x > 0);
    console.log(`  wk ${lo}-${hi}: ${mean(tr).toFixed(1)} (${Math.round(tr.reduce((a, b) => a + b, 0) / runs.length)}; ${paid.length} of ${ws.length} wk, mean fee ${Math.round(mean(paid))}) · gold ${Math.round(mean(ws.map(w => w.gold)))} (min ${Math.min(...ws.map(w => w.gold))}) · quest ${Math.round(mean(ws.map(w => w.g ?? 0)))} / wages ${Math.round(mean(ws.map(w => w.wg ?? 0)))}`);
  }
  console.log(`  fees a seed over the game: ${runs.map(r => r.weeks.reduce((a, w) => a + (w.tr ?? 0), 0)).join(', ')}`);
}
