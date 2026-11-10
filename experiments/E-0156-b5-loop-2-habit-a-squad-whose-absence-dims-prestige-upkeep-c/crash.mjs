import { readFileSync } from 'node:fs';
for (const f of process.argv.slice(2)) {
  const runs = JSON.parse(readFileSync(f, 'utf8'));
  const txt = readFileSync(f.replace(/\.json$/, '.txt'), 'utf8');
  const first = [...txt.matchAll(/first paid: 1@wk(\d+)/g)].map(m => +m[1]);
  console.log(f.split('/').pop(), 'first rung', first.join(' '));
  for (const r of runs) {
    const p = r.diag.prestige, u = r.diag.prestigeUse, out = [];
    for (let i = 1; i < Math.min(20, p.length); i++) if (p[i] < 0.6 * p[i - 1] && p[i-1] > 10) out.push(`wk${i + 1}:${p[i - 1]}->${p[i]}(use ${u[i]})`);
    console.log(' seed', r.seed, 'P wk1-12', p.slice(0, 12).join(','), out.length ? 'CRASH ' + out.join(' ') : '');
  }
}
