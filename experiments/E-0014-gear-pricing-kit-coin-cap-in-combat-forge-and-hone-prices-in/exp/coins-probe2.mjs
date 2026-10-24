import { squad, mercAt } from './sim/mercs.mjs';
import { mercUnit } from './sim/engine.mjs';
import { P } from './sim/params.mjs';
const N = +(process.argv[2] || 150), s0 = +(process.argv[3] || 0);
const F = { 'A 12+1.5K': K => Math.floor(12 + 1.5 * K), 'B 13+1.5K': K => Math.floor(13 + 1.5 * K), 'C 12+1.6K': K => Math.floor(12 + 1.6 * K), 'D 11+1.7K': K => Math.floor(11 + 1.7 * K), 'E 13+1.4K': K => Math.floor(13 + 1.4*K) };
const rows = [];
for (let L = 1; L <= 12; L++) {
  const des = [], rec = [];
  for (let s = 1 + s0; s <= N + s0; s++) { for (const d of squad(s, L, 'designed')) des.push(...Object.values(mercUnit(d, P).coins)); rec.push(...Object.values(mercUnit(mercAt(s * 7 + 3, L), P).coins)); }
  const minCap = a => { for (let c = 5; c < 60; c++) if (a.filter(x => x > c).length / a.length <= 0.10) return c; };
  const st = (a, c) => { const over = a.filter(x => x > c); return `${(100 * over.length / a.length).toFixed(1).padStart(4)}% (max −${over.length ? Math.max(...over) - c : 0})`; };
  console.log(`L${String(L).padStart(2)} min cap for ≤10%: designed ${minCap(des)} recruits ${minCap(rec)} | ` + Object.entries(F).map(([k, f]) => `${k}=${f(L)}: ${st(des, f(L))} / ${st(rec, f(L))}`).join(' | '));
}
