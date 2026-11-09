import { readFileSync } from 'node:fs';
const med = xs => { const a = [...xs].sort((a, b) => a - b); return a[Math.floor((a.length - 1) / 2)]; };
for (const f of process.argv.slice(2)) {
  const R = JSON.parse(readFileSync(f)); const out = [];
  for (const [a, b] of [[1, 30], [31, 60], [61, 90], [91, 120]]) {
    const r = R.flatMap(x => x.diag.quests.filter(q => q.week >= a && q.week <= b).map(q => q.paid / Math.max(1, x.diag.goals[q.week - 1]?.wages ?? 1)));
    out.push(`${a}-${b} ${med(r).toFixed(1)}`);
  }
  const wl = R.map(x => { const w = x.diag.weekly.filter(y => y.w >= 9 && y.w <= 60); return w.reduce((s, y) => s + y.walled / Math.max(1, y.mercs), 0) / w.length; });
  const inc = R.map(x => Object.values(x.diag.income).reduce((a, b) => a + b, 0) / x.weeks);
  console.log(f.split('/')[1].slice(0, 6), 'quest pay / weekly wages by band:', out.join(' · '), '| walled wk9-60 median', Math.round(100 * med(wl)) + '%', '| gold in a week median', Math.round(med(inc)));
}
