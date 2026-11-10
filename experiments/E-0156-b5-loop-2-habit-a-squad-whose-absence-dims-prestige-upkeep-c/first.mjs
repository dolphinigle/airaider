// E-0156: first rung week and opening Prestige crashes (held under 60% of the week before, over 10) per arm
import { readFileSync } from 'node:fs';
for (const f of process.argv.slice(2)) {
  const runs = JSON.parse(readFileSync(f, 'utf8')), txt = readFileSync(f.replace(/\.json$/, '.txt'), 'utf8');
  const first = runs.map(r => { const i = r.diag.rungsAt.findIndex(x => x >= 1); return i < 0 ? 99 : i + 1; });
  const tfirst = [...txt.matchAll(/first paid: 1@wk(\d+)/g)].map(m => +m[1]);
  let crash = 0; const cs = [];
  for (const r of runs) { const p = r.diag.prestige; for (let i = 1; i < p.length; i++) if (p[i - 1] > 10 && p[i] < 0.6 * p[i - 1]) { crash++; cs.push(`${r.seed}@${i + 1}`); } }
  const inb = tfirst.filter(w => w >= 2 && w <= 4).length;
  const r12 = runs.map(r => r.diag.rungsAt.at(-1));
  console.log(f.split('/').pop(), `first rung (txt) in wk 2-4 ${inb}/${tfirst.length} · outside: ${runs.map((r, i) => tfirst[i] < 2 || tfirst[i] > 4 ? `${r.seed}:${tfirst[i] ?? '-'}` : '').filter(Boolean).join(' ')} · rungs by wk12 sum ${r12.reduce((a, b) => a + b, 0)} · crashes ${crash} ${cs.join(' ')} · deaths ${runs.reduce((a, r) => a + r.deaths, 0)} left ${runs.reduce((a, r) => a + r.left, 0)} · gold wk12 sum ${runs.reduce((a, r) => a + r.diag.gold.at(-1), 0)}`);
}
