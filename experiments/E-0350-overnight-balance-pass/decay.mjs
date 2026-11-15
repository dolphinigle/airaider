// E-0350: from games.ts --dump files (pace rows): decay against income by band (gold lost / gold in at the resolution; goods lost / goods made,
// in WP), gold and stock WP held, their slope over weeks 100-120 by seed (a hoard levelling off reads near 0), the top stocks at weeks 60 and 120,
// roster size at weeks 10 / 20 / 40 and the first week a Trader works, by seed. node decay.mjs a.json,b.json,c.json
import { readFileSync } from 'node:fs';
const rows = [], seen = new Set();
for (const f of process.argv[2].split(',')) for (const r of JSON.parse(readFileSync(f, 'utf8')).pace) { const k = `${r.seed}:${r.w}`; if (!seen.has(k)) { seen.add(k); rows.push(r); } }
const by = {}; for (const r of rows) (by[r.seed] ??= []).push(r); for (const s of Object.values(by)) s.sort((a, b) => a.w - b.w);
const sum = xs => xs.reduce((a, b) => a + b, 0), mean = xs => sum(xs) / Math.max(1, xs.length), pc = x => `${(100 * x).toFixed(1)}%`;
for (const [a, b] of [[1, 30], [31, 60], [61, 90], [91, 120]]) {
  const rb = rows.filter(r => r.w >= a && r.w <= b); if (!rb.length) continue;
  console.log(`wk ${a}-${b}: gold decay ${pc(sum(rb.map(r => r.dg ?? 0)) / Math.max(1, sum(rb.map(r => Math.max(0, r.gi ?? 0)))))} of gold in (${mean(rb.map(r => r.dg ?? 0)).toFixed(1)} a week) · goods decay ${pc(sum(rb.map(r => r.dw ?? 0)) / Math.max(1e-9, sum(rb.map(r => r.mw ?? 0))))} of goods made, WP (${mean(rb.map(r => r.dw ?? 0)).toFixed(2)} WP a week) · gold held ${Math.round(mean(rb.map(r => r.gold)))} · stock ${Math.round(mean(rb.map(r => r.sw ?? 0)))} WP`);
}
const slope = (rs, k) => { const xs = rs.filter(r => r.w >= 100); if (xs.length < 5) return NaN; const mx = mean(xs.map(r => r.w)), my = mean(xs.map(r => r[k])); return sum(xs.map(r => (r.w - mx) * (r[k] - my))) / sum(xs.map(r => (r.w - mx) ** 2)); };
for (const [seed, rs] of Object.entries(by)) {
  const at = w => rs.find(r => r.w === w);
  const top = w => { const st = at(w)?.st; return st ? Object.entries(st).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([g, n]) => `${g} ${n}`).join(', ') : '-'; };
  console.log(`seed ${seed}: mercs wk 10 / 20 / 40 ${[10, 20, 40].map(w => at(w)?.m.length ?? '-').join(' / ')} · first Trader at work wk ${rs.find(r => r.tr)?.w ?? '-'} · Guild Vaults levels at 120 ${at(120)?.dl ?? '-'} (first bought wk ${rs.find(r => r.dl)?.w ?? '-'}) · gold 60 / 120 ${at(60)?.gold ?? '-'} / ${at(120)?.gold ?? '-'}, slope wk 100-120 ${slope(rs, 'gold').toFixed(1)} a wk · stock WP 120 ${Math.round(at(120)?.sw ?? 0)}, slope ${slope(rs, 'sw').toFixed(1)} · top 60: ${top(60)} · top 120: ${top(120)}`);
}
