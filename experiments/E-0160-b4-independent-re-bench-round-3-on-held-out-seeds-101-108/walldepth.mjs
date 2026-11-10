// E-0160: depth of the gold walls per seed from a diag-bench JSON: weeks whose goal is short of gold only, median gap (weeks of income), gold on hand, top labels
import { readFileSync } from 'node:fs';
const med = xs => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : NaN; };
for (const f of process.argv.slice(2)) for (const r of JSON.parse(readFileSync(f, 'utf8'))) {
  const g = r.diag.goals.filter(x => x.short.length === 1 && x.short[0] === 'gold');
  const lab = {}; for (const x of g) { const k = x.label.replace(/[0-9]+$/, ''); lab[k] = (lab[k] ?? 0) + 1; }
  console.log(f.split('/').pop(), r.seed, `gold-only ${g.length} wk · median gap ${Math.round(med(g.map(x => x.gap)) * 100) / 100} wk · gold on hand ${Math.round(med(g.map(x => x.gold)))} · ${Object.entries(lab).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k} ${v}`).join(', ')}`);
}
