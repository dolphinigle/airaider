// E-0241: the bench dump's extra lines: hard's shown odds in weeks 41-80, rungs at 60 / 120, first rung, gold at 60 / 120, quest gold a week, wages a week by band. node lines.mjs label=b120.json ...
import { readFileSync } from 'node:fs';
const mean = xs => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
for (const a of process.argv.slice(2)) {
  const [label, f] = a.split('='), runs = JSON.parse(readFileSync(f, 'utf8'));
  const odds = runs.flatMap(r => r.weeks.filter(w => w.w >= 41 && w.w <= 80 && w.o?.hard != null).map(w => w.o.hard));
  const at = (r, w) => r.weeks[Math.min(w, r.weeks.length) - 1];
  const band = (lo, hi, k) => Math.round(mean(runs.flatMap(r => r.weeks.filter(w => w.w >= lo && w.w <= hi).map(w => w[k] ?? 0))));
  console.log(`${label}: hard odds wk 41-80 ${(100 * mean(odds)).toFixed(1)}% · rungs 60 ${runs.map(r => at(r, 60).r).join(',')} (${mean(runs.map(r => at(r, 60).r)).toFixed(1)}) · 120 ${runs.map(r => at(r, 120).r).join(',')} (${mean(runs.map(r => at(r, 120).r)).toFixed(1)}) · first rung wk ${runs.map(r => r.weeks.find(w => w.r >= 1)?.w).join(',')} · gold 60 ${Math.round(mean(runs.map(r => at(r, 60).gold)))} · 120 ${runs.map(r => at(r, 120).gold).join(',')} (${Math.round(mean(runs.map(r => at(r, 120).gold)))})`);
  console.log(`  quest gold / wages a week by band: ${[[1, 20], [21, 40], [41, 80], [81, 120]].map(([lo, hi]) => `${lo}-${hi} ${band(lo, hi, 'g')} / ${band(lo, hi, 'wg')}`).join(' · ')}`);
}
