// E-0230: rungs at week 60 and 120 and gold at 60 by seed from bench --dump files: node rungs.mjs label=file.json ...
import { readFileSync } from 'node:fs';
for (const arg of process.argv.slice(2)) {
  const [label, file] = arg.split('='), runs = JSON.parse(readFileSync(file, 'utf8'));
  const at = (r, w) => r.weeks[Math.min(w, r.weeks.length) - 1];
  const r60 = runs.map(r => at(r, 60).r), r120 = runs.map(r => at(r, 120).r), g60 = runs.map(r => at(r, 60).gold);
  const first = runs.map(r => (r.weeks.find(w => w.r >= 1) ?? {}).w);
  const mean = xs => Math.round((10 * xs.reduce((a, x) => a + x, 0)) / xs.length) / 10;
  console.log(`${label}: rungs at 60 ${r60.join(', ')} (mean ${mean(r60)}) · at 120 ${r120.join(', ')} (mean ${mean(r120)}) · first rung wk ${first.join(', ')} · gold at 60 ${g60.join(', ')}`);
}
