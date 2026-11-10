// E-0177: Fable's acceptance lines for the world level (D-0521) from the bench dumps. `node summarize.mjs <tag> [base]`
// reads raw/<tag>-s1-3x240.json and raw/<tag>-s4-8x120.json (bench --dump). 8 x 120: every seed's weeks 1-120; late: seeds 1-3,
// weeks 121-240. Odds are the shown odds for the safe squad a player would send (the bench's boardOdds), as the week began.
import { readFileSync } from 'node:fs';

const tag = process.argv[2], baseTag = process.argv[3] ?? 'base', MED = { base: 1 }; // the medium card's offset on the world (today: the squad + 1)
const load = t => ['s1-3x240', 's4-8x120'].flatMap(f => { try { return JSON.parse(readFileSync(new URL(`raw/${t}-${f}.json`, import.meta.url), 'utf8')); } catch { return []; } }).sort((a, b) => a.seed - b.seed);
const runs = load(tag), base = baseTag !== tag ? load(baseTag) : null;
const BAND = 30, mean = xs => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const pct = x => (Number.isFinite(x) ? `${Math.round(x * 100)}%` : '-'), r1 = x => (Number.isFinite(x) ? (Math.round(x * 10) / 10).toFixed(1) : '-');
const best = w => Math.max(0, ...Object.values(w.o));
const longest = (ws, f) => { let b = 0, c = 0; for (const w of ws) { c = f(w) ? c + 1 : 0; b = Math.max(b, c); } return b; };

function row(ws, t) {
  const board = ws.filter(w => w.med != null), takes = ws.filter(w => w.q && w.o[w.q] != null), easy = board.filter(w => w.o.easy != null);
  return {
    taken: mean(takes.map(w => w.o[w.q])), took: board.filter(w => best(w) >= 0.6).length / Math.max(1, board.length),
    easy: mean(easy.map(w => w.o.easy)), easyU70: easy.filter(w => w.o.easy < 0.7).length / Math.max(1, easy.length),
    bestU40: board.filter(w => best(w) < 0.4).length / Math.max(1, board.length),
    hard: ws.filter(w => w.q === 'hard').length / Math.max(1, ws.filter(w => w.q).length),
    pay: mean(ws.map(w => w.g)), sqw: mean(board.map(w => w.band - (w.med - (MED[t] ?? 0)))), n: ws.length,
  };
}
const sel = (rs, a, b) => rs.flatMap(r => r.weeks.filter(w => w.w > a && w.w <= b));
const head = 'band     | taken | took | easy | easy<70 | best<40 | hard | band-world | pay/wk | vs base';
const line = (label, r, b) => `${label.padEnd(9)}| ${pct(r.taken).padEnd(6)}| ${pct(r.took).padEnd(5)}| ${pct(r.easy).padEnd(5)}| ${pct(r.easyU70).padEnd(8)}| ${pct(r.bestU40).padEnd(8)}| ${pct(r.hard).padEnd(5)}| ${r1(r.sqw).padEnd(11)}| ${String(Math.round(r.pay)).padEnd(7)}| ${b ? pct(r.pay / b.pay) : '-'}`;

console.log(`=== ${tag}${base ? ` against ${baseTag}` : ''}: pooled by band (1-120: seeds 1-8; 121-240: seeds 1-3)`);
console.log(head);
for (let a = 0; a < 240; a += BAND) {
  const rs = a < 120 ? runs : runs.filter(r => r.seed <= 3), bs = base && (a < 120 ? base : base.filter(r => r.seed <= 3));
  const ws = sel(rs, a, a + BAND);
  if (!ws.length) continue;
  console.log(line(`${a + 1}-${a + BAND}`, row(ws, tag), bs && row(sel(bs, a, a + BAND), baseTag)));
}
// per seed, weeks 1-120 (and 121-240 for seeds 1-3)
const spread = (r, to) => { const bs = []; for (let a = 0; a < to; a += BAND) bs.push(row(r.weeks.filter(w => w.w > a && w.w <= a + BAND), tag).taken); const f = bs.filter(Number.isFinite); return Math.max(...f) - Math.min(...f); };
const sp = runs.map(r => Math.round(spread(r, 120) * 100));
console.log(`\nper seed ${runs.map(r => r.seed).join(' ')} (weeks 1-120):`);
console.log(`  taken-odds spread across bands ${sp.join(' ')} pts (>= 8 on ${sp.filter(x => x >= 8).length} of ${sp.length}; line: 6 of 8)`);
console.log(`  longest run best<40%: ${runs.map(r => longest(r.weeks.filter(w => w.w <= 120 && w.med != null), w => best(w) < 0.4)).join(' ')} wk (240 wk on 1-3: ${runs.filter(r => r.seed <= 3).map(r => longest(r.weeks.filter(w => w.med != null), w => best(w) < 0.4)).join(' ')}; line: none over 4)`);
const rungs = rs => rs.map(r => r.weeks.find(w => w.w === 120)?.r ?? r.weeks.at(-1)?.r);
console.log(`  rungs at week 120: ${rungs(runs).join(' ')}${base ? ` · base ${rungs(base).join(' ')} · ratio ${rungs(runs).map((x, i) => pct(x / rungs(base)[i])).join(' ')} (line: within 10%)` : ''}`);
const deaths = (rs, to, seeds) => rs.filter(r => r.seed <= seeds).reduce((a, r) => a + r.deaths.filter(w => w <= to).length, 0);
const d8 = deaths(runs, 120, 8), d3 = deaths(runs, 240, 3);
console.log(`  deaths: ${d8} in 8 x 120 (${r1(d8 / 9.6)} per 100 wk) · ${d3} in 3 x 240 (${r1(d3 / 7.2)} per 100 wk)${base ? ` · base ${deaths(base, 120, 8)} / ${deaths(base, 240, 3)}` : ''} (line: <= 2.5 per 100 wk)`);
if (process.argv.includes('--per-seed')) for (const r of runs) {
  console.log(`  seed ${r.seed}`);
  const b = base?.find(x => x.seed === r.seed);
  for (let a = 0; a < r.weeks.length; a += BAND) console.log('  ' + line(`${a + 1}-${a + BAND}`, row(r.weeks.filter(w => w.w > a && w.w <= a + BAND), tag), b && row(b.weeks.filter(w => w.w > a && w.w <= a + BAND), baseTag)));
}
