import { readFileSync } from 'node:fs';
const runs = process.argv.slice(2).flatMap(f => JSON.parse(readFileSync(f)).map(r => ({ seed: r.seed, held: r.diag.prestige })));
const at = (L, k) => k === 0 ? L.first : Math.max(1, Math.round(L.first + L.linear * k + L.quad * k * k + L.afterFirst));
function sched(L, held) { let k = 0, mx = 0; return held.map(h => { mx = Math.max(mx, h); while (at(L, k) <= mx && k < 900) k++; return k; }); }
const base = { first: 32, linear: 11, quad: 0.5, afterFirst: 16 };
for (const v of [{}, { quad: 0.4 }, { quad: 0.3 }, { quad: 0.25 }, { linear: 14, quad: 0.3 }, { linear: 16, quad: 0.25 }, { linear: 20, quad: 0.2 }, {linear:13,quad:0.35}]) {
  const L = { ...base, ...v };
  const rows = runs.map(r => { const s = sched(L, r.held); const pays = []; s.forEach((x, i) => { if (i && x > s[i - 1]) pays.push(i + 1); });
    const gap = (a, b) => { const p = pays.filter(w => w > a && w <= b); let g = 0; for (let i = 1; i < p.length; i++) g = Math.max(g, p[i] - p[i - 1] - 1); return g; };
    return `s${r.seed}: r30 ${s[29]} r60 ${s[59]} r120 ${s[119]} r240 ${s[239]} wk/rung121-240 ${(120 / Math.max(1, s[239] - s[119])).toFixed(1)} gap1-120 ${gap(0, 120)} gap121-240 ${gap(120, 240)}`; });
  console.log(JSON.stringify(v), '\n  ' + rows.join('\n  '));
}
