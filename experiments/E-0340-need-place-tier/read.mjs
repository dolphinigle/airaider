// E-0340: the readings per round from a bench --dump (seeds 1-6 x 120): Morale by week band, Morale-walled share, mercs who
// left, the hands free for goods and Prestige (all Job hands less the workers in Morale buildings) in weeks 1-20, workers in
// Morale buildings by band, rungs at 60 / 120, quests won, gold at 120. Usage: node read.mjs label=file.json ...
import { readFileSync } from 'node:fs';
const mean = xs => (xs.length ? xs.reduce((a, x) => a + x, 0) / xs.length : 0);
const f1 = x => (Math.round(x * 10) / 10).toFixed(1), f2 = x => (Math.round(x * 100) / 100).toFixed(2);
const bands = [[1, 20], [21, 40], [41, 80], [81, 120]];
for (const arg of process.argv.slice(2)) {
  const [label, file] = arg.split('='), runs = JSON.parse(readFileSync(file, 'utf8'));
  const ws = runs.flatMap(r => r.weeks), inB = ([a, b]) => ws.filter(w => w.w >= a && w.w <= b);
  const taken = ws.filter(w => w.q), won = taken.filter(w => w.out === 'win');
  const at = w => runs.map(r => r.weeks.find(x => x.w === w)?.r ?? r.weeks.at(-1).r);
  console.log(`${label}: ${runs.length} seeds`);
  console.log(`  Morale (mean of mercs) by band ${bands.map(b => `${b[0]}-${b[1]} ${f1(mean(inB(b).map(w => w.mo)))}`).join(' · ')}`);
  console.log(`  at the Morale gate by band ${bands.map(b => `${b[0]}-${b[1]} ${Math.round(100 * mean(inB(b).map(w => w.at)))}%`).join(' · ')}; fighters walled ${Math.round(100 * mean(ws.map(w => w.fw)))}%`);
  console.log(`  workers in Morale buildings by band ${bands.map(b => `${b[0]}-${b[1]} ${f2(mean(inB(b).map(w => w.mh)))}`).join(' · ')}`);
  console.log(`  hands free for goods and Prestige wk 1-20 ${f2(mean(inB([1, 20]).map(w => w.h - w.mh)))} of mercs ${f2(mean(inB([1, 20]).map(w => w.m)))}`);
  console.log(`  left ${runs.reduce((a, r) => a + r.left.length, 0)} · deaths ${runs.reduce((a, r) => a + r.deaths.length, 0)}`);
  console.log(`  rungs at 60 ${f1(mean(at(60)))} (${at(60).join(', ')}) · at 120 ${f1(mean(at(120)))} (${at(120).join(', ')})`);
  console.log(`  quests won ${won.length} of ${taken.length} (${Math.round(100 * won.length / Math.max(1, taken.length))}%) · gold at 120 ${Math.round(mean(runs.map(r => r.weeks.at(-1).gold)))} (${runs.map(r => r.weeks.at(-1).gold).join(', ')})`);
}
