// probe: battle-flip coin counts of designed-squad mercs by level (static: each equipped card once)
import { squad, mercAt } from './sim/mercs.mjs';
import { mercUnit } from './sim/engine.mjs';
import { P } from './sim/params.mjs';
const N = +(process.argv[2] || 60), mode = process.argv[3] || 'designed';
for (let L = 1; L <= 12; L++) {
  const cs = [], mx = [];
  for (let s = 1; s <= N; s++) {
    const ds = mode === 'designed' ? squad(s, L, 'designed') : [mercAt(s, L)];
    for (const d of ds) { const u = mercUnit(d, P); const c = Object.values(u.coins); cs.push(...c); mx.push(Math.max(...c)); }
  }
  cs.sort((a, b) => a - b); mx.sort((a, b) => a - b);
  const q = (a, p) => a[Math.min(a.length - 1, Math.floor(p * a.length))];
  console.log(`L${String(L).padStart(2)} flips n=${cs.length} mean ${(cs.reduce((a, b) => a + b) / cs.length).toFixed(1)} p50 ${q(cs, .5)} p90 ${q(cs, .9)} p95 ${q(cs, .95)} p99 ${q(cs, .99)} max ${cs.at(-1)} | merc max p50 ${q(mx, .5)} p90 ${q(mx, .9)} p95 ${q(mx, .95)}`);
}
