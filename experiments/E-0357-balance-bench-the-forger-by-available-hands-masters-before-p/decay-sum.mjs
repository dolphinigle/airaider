// E-0357: the decay figures per game from bench --dump files (needs the dump's hw, E-0357): goods decayed as a share of goods made
// (weeks 1-30, 31-120), hard's shown odds wk 41-80, gold at 60 and 120, weeks with a hungry merc, Guild Vaults levels at the end.
//   node decay-sum.mjs label=raw/x.json ...
import { readFileSync } from 'node:fs';
const pct = x => `${Math.round(100 * x)}%`;
for (const arg of process.argv.slice(2)) {
  const [label, file] = arg.split('=');
  for (const r of JSON.parse(readFileSync(file, 'utf8'))) {
    const band = (a, b) => { const ws = r.weeks.filter(w => w.w >= a && w.w <= b); const d = ws.reduce((x, w) => x + (w.dw ?? 0), 0), m = ws.reduce((x, w) => x + (w.hw ?? 0), 0); return ws.length && m ? pct(d / m) : '-'; };
    const hard = r.weeks.filter(w => w.w >= 41 && w.w <= 80 && w.o?.hard != null).map(w => w.o.hard);
    const at = n => r.weeks.find(w => w.w === n)?.gold ?? '-';
    console.log(`${label} seed ${r.seed}: decayed/made wk1-30 ${band(1, 30)} wk31-120 ${band(31, 120)} · hard odds wk41-80 ${hard.length ? (100 * hard.reduce((a, x) => a + x, 0) / hard.length).toFixed(1) + '%' : '-'} · gold wk60 ${at(60)} wk120 ${at(120)} · hungry weeks ${r.weeks.filter(w => w.hu > 0).length} · gold decay a week wk91-120 ${Math.round(r.weeks.filter(w => w.w > 90).reduce((a, w) => a + w.dg, 0) / Math.max(1, r.weeks.filter(w => w.w > 90).length))} · Vaults ${r.weeks.at(-1).va} (first wk ${r.weeks.find(w => w.va > 0)?.w ?? '-'}) · rungs ${r.weeks.at(-1).r}`);
  }
}
