// Summarise bench --dump files: node nostar-sum.mjs label=file.json ...
import { readFileSync } from 'node:fs';
const pct = (a, b) => (b ? `${Math.round((100 * a) / b)}%` : '-');
for (const arg of process.argv.slice(2)) {
  const [label, file] = arg.split('=');
  const runs = JSON.parse(readFileSync(file, 'utf8'));
  const won = {}, taken = {}, late = {}, lateT = {};
  let deaths = 0, left = 0, weeks = 0;
  const gold = [], rungs = [], stars = [], stars1 = [];
  for (const r of runs) {
    deaths += r.deaths.length; left += r.left.length; weeks += r.weeks.length;
    for (const w of r.weeks) if (w.q) {
      taken[w.q] = (taken[w.q] ?? 0) + 1; if (w.out === 'win') won[w.q] = (won[w.q] ?? 0) + 1;
      if (w.w > r.weeks.length / 2) { lateT[w.q] = (lateT[w.q] ?? 0) + 1; if (w.out === 'win') late[w.q] = (late[w.q] ?? 0) + 1; }
    }
    const last = r.weeks.at(-1);
    gold.push(last.gold); rungs.push(last.r);
    stars.push(r.star.reduce((a, x) => a + x, 0) / Math.max(1, r.star.length)); stars1.push(Math.max(...r.star));
  }
  const outs = new Set(runs.flatMap(r => r.weeks.map(w => w.out)).filter(Boolean));
  const d = ['easy', 'medium', 'hard'];
  console.log(`${label}: ${runs.length} seeds, ${weeks} weeks · outcomes seen ${[...outs].join('/')}`);
  console.log(`  won all weeks ${d.map(k => `${k} ${pct(won[k] ?? 0, taken[k] ?? 0)} of ${taken[k] ?? 0}`).join(' · ')}`);
  console.log(`  won 2nd half  ${d.map(k => `${k} ${pct(late[k] ?? 0, lateT[k] ?? 0)} of ${lateT[k] ?? 0}`).join(' · ')}`);
  console.log(`  deaths ${deaths} (${(100 * deaths / weeks).toFixed(1)} /100 wk) · left ${left}`);
  console.log(`  gold at end ${gold.join(', ')} (mean ${Math.round(gold.reduce((a, x) => a + x, 0) / gold.length)})`);
  console.log(`  rungs at end ${rungs.join(', ')} (mean ${(rungs.reduce((a, x) => a + x, 0) / rungs.length).toFixed(1)})`);
  console.log(`  mean merc best-skill star ${stars.map(x => x.toFixed(2)).join(', ')} (mean ${(stars.reduce((a, x) => a + x, 0) / stars.length).toFixed(2)}) · top merc ${stars1.join(', ')}`);
}
