// E-0151: the opening's Medicine and wood from diag-bench JSONs (weeks 1-12). node med.mjs a.json ...
import { readFileSync } from 'node:fs';
for (const f of process.argv.slice(2)) {
  const runs = JSON.parse(readFileSync(f, 'utf8'));
  let med = 0, unh = 0, hz = 0, w0 = 0, early = 0, wk1 = 0;
  for (const r of runs) { med += r.rations.medOut; unh += r.rations.unhealed; hz += r.diag.stock.slice(0, 12).filter(s => (s.herbs ?? 0) < 0.05).length; if (r.diag.stock.slice(0, 8).some(s => (s.wood ?? 0) < 0.5)) w0++; const fr = r.diag.rungsAt.findIndex(x => x > 0) + 1; if (fr >= 2 && fr <= 4) early++; if (fr === 1) wk1++; }
  console.log(`${f.split('/').pop()}: no-medicine ${med} unhealed ${unh} herbs-0 wk ${hz} · seeds with wood<0.5 in wk 1-8 ${w0}/${runs.length} · first rung wk 2-4 ${early}/${runs.length}, wk 1 ${wk1} · worst ${runs.filter(r => r.rations.medOut >= 4).map(r => `${r.seed}:${r.rations.medOut}/${r.rations.unhealed}`).join(' ')} · rungs wk12 ${runs.reduce((a, r) => a + r.diag.rungsAt[11], 0)} · gold wk12 mean ${Math.round(runs.reduce((a, r) => a + r.diag.gold[11], 0) / runs.length)}`);
}
