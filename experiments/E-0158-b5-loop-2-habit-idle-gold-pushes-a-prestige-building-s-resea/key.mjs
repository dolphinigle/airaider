// B2 (E-0135 on): the economy key numbers of one diag-bench run, side by side across runs.
// node key.mjs raw/a.json [raw/b.json ...]   (each .json needs its .txt beside it, the bench's own report)
import { readFileSync, existsSync } from 'node:fs';

const r0 = x => Math.round(x), r1 = x => Math.round(x * 10) / 10, pct = x => `${Math.round(x * 100)}%`;
const q = (xs, p) => { const a = [...xs].sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(p * (a.length - 1)))] : NaN; };
const mean = xs => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN;

for (const file of process.argv.slice(2)) {
  const runs = JSON.parse(readFileSync(file, 'utf8')).filter(r => !process.env.SEEDS || process.env.SEEDS.split(',').includes(String(r.seed))), N = runs.length, W = runs[0].weeks, sw = runs.reduce((a, r) => a + r.weeks, 0);
  const txtFile = file.replace(/\.json$/, '.txt'), txt = existsSync(txtFile) ? readFileSync(txtFile, 'utf8') : '';
  console.log(`\n=== ${file} (${N} x ${W})`);
  const pass = txt.match(/Pass lines[\s\S]*?growth to the end: \w+/)?.[0];
  if (pass) console.log(pass.replace(/\n\s*/g, ' '));
  const rungs = [...txt.matchAll(/(\d+) rungs paid by week/g)].map(m => +m[1]);
  const first = [...txt.matchAll(/first paid: 1@wk(\d+)/g)].map(m => +m[1]);
  console.log(`rungs by end ${rungs.join(' ')} (median ${q(rungs, 0.5)}) · first rung wk ${first.join(' ')}`);
  const left = runs.map(r => r.left), drink = txt.match(/left over Food (\d+), over Drink (\d+)/);
  console.log(`left over Food/Drink: ${drink ? `${drink[1]} / ${drink[2]}` : left.join(' ')} · deaths ${runs.map(r => r.deaths).join(' ')}`);
  const sum = k => { const o = {}; for (const r of runs) for (const [a, v] of Object.entries(r.diag[k])) o[a] = (o[a] ?? 0) + v; return o; };
  for (const k of ['income', 'spend']) {
    const o = sum(k), tot = Object.values(o).reduce((a, b) => a + b, 0);
    console.log(`gold ${k} ${r0(tot / sw)}/wk: ${Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([a, v]) => `${a} ${r0(v / sw)} (${pct(v / tot)})`).join(' · ')}`);
  }
  const marks = [10, 30, 60, 90, 120, 180, 240].filter(m => m <= W);
  console.log(`gold on hand median at wk ${marks.join('/')}: ${marks.map(m => q(runs.map(r => r.diag.gold[m - 1]), 0.5)).join(' / ')} · peaks ${runs.map(r => Math.max(...r.diag.gold)).join(' ')}`);
  let idle = 0, richNotShort = 0, short = 0;
  for (const r of runs) for (const g of r.diag.goals) { const sg = g.short.includes('gold'); if (sg) short++; if (g.gold > 2000 && !sg) idle++; if (g.gold > 1000 && !sg) richNotShort++; }
  console.log(`idle gold (>2000, goal not short of gold) ${idle} of ${sw} (${pct(idle / sw)}) · >1000 not short ${pct(richNotShort / sw)} · goal short of gold ${pct(short / sw)}`);
  const qs = runs.flatMap(r => r.diag.quests);
  for (let a = 0; a < W; a += 30) {
    const x = qs.filter(z => z.week > a && z.week <= a + 30), paid = x.map(z => z.paid);
    const wages = runs.reduce((s, r) => s + r.diag.goals.filter(g => g.week > a && g.week <= a + 30).reduce((t, g) => t + g.wages, 0), 0) / (N * 30);
    const tk = x.flatMap(z => z.tickets.map(t => Number(t.split(' ')[1])));
    const st = [1, 2, 3].map(s => pct(x.filter(z => z.star === s).length / Math.max(1, x.length)));
    const m = mean(paid), sdv = Math.sqrt(mean(paid.map(p => (p - m) ** 2)));
    console.log(`wk ${a + 1}-${a + 30}: ${x.length} q · easy/med/hard ${['easy', 'medium', 'hard'].map(d => pct(x.filter(z => z.diff === d).length / x.length)).join('/')} · won ${pct(x.filter(z => z.result === 'win').length / x.length)} · quest★ 1/2/3 ${st.join('/')} · pay p50 ${r0(q(paid, .5))} p90 ${r0(q(paid, .9))} CV ${r1(sdv / m)} · p50/wages ${r1(q(paid, .5) / wages)} · tickets ${r1(tk.length / x.length)}/q, 1.5★+ ${pct(tk.filter(s => s >= 1.5).length / Math.max(1, tk.length))}, 2★+ ${pct(tk.filter(s => s >= 2).length / Math.max(1, tk.length))}`);
  }
  const bySt = [1, 2, 3].map(s => { const x = qs.filter(z => z.star === s); return x.length ? `${s}★ ${x.length} won ${pct(x.filter(z => z.result === 'win').length / x.length)} paid ${r0(mean(x.map(z => z.paid)))} (budget ${r0(mean(x.map(z => z.budget)))}) odds ${pct(mean(x.filter(z => z.odds != null).map(z => z.odds)))}` : ''; }).filter(Boolean);
  console.log(`by quest star: ${bySt.join(' · ')} · deaths per 100 wk ${r1(qs.reduce((a, z) => a + (z.deaths ?? 0), 0) / sw * 100)}`);
  const av = [...txt.matchAll(/gold in a week by avenue: quest ([\d.]+) \((\d+)%\) · requests ([\d.]+) \((\d+)%\)/g)].map(m => `${r0(+m[1])}/${r0(+m[3])}`);
  if (av.length) console.log(`quest/office gold a week by seed: ${av.join(' ')}`);
  const bo = runs.map(r => r.boosts?.copies ?? r.boosts ?? '?');
  const boostLines = [...txt.matchAll(/seed \d+: (\d+) boosts, (\d+) g \((\d+)% of gold spent at home\)/g)].map(m => `${m[1]}/${m[2]}g`);
  console.log(`boosts copies/gold by seed: ${boostLines.join(' ') || bo.join(' ')}`);
  const units = txt.match(/all seeds: star-ups (\d+) \((\d+) g\) · starting roster alive (\d+\/\d+) · dismissals ([\d.]+) a run/);
  if (units) console.log(`star-ups ${units[1]} (${units[2]} g) · starters alive ${units[3]} · dismissals ${units[4]} a run`);
}
