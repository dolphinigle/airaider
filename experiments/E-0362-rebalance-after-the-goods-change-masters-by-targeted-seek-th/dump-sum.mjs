// E-0362: per game from bench --dump files: hungry merc-weeks (hu), fighters Morale-walled share (fw, mean), goods decayed / home WP made (dw / hw, E-0357's measure), rungs at 60 / 120.
//   node dump-sum.mjs label=raw/g1-2-60.json ...
import { readFileSync } from 'node:fs';
for (const arg of process.argv.slice(2)) {
  const [label, file] = arg.split('=');
  for (const r of JSON.parse(readFileSync(file, 'utf8'))) {
    const w = r.weeks, band = (a, b) => w.filter(x => x.w >= a && x.w <= b), sum = (xs, k) => xs.reduce((s, x) => s + (x[k] ?? 0), 0);
    const dec = (a, b) => { const x = band(a, b); return x.length ? `${Math.round((100 * sum(x, 'dw')) / Math.max(1e-9, sum(x, 'hw')))}%` : '-'; };
    console.log(`${label} seed ${r.seed ?? '?'}: hungry ${sum(w, 'hu')} · fighters walled ${Math.round((100 * sum(w, 'fw')) / w.length)}% · decayed/made wk 1-60 ${dec(1, 60)}, 61-120 ${dec(61, 120)} · rungs wk60 ${w[59]?.r ?? '-'} wk120 ${w[119]?.r ?? '-'}`);
  }
}
