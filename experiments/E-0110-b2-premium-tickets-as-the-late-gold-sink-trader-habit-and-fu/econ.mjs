// B2 economy summary (E-0110 on): reads E-0107's diag-bench JSON (DIAG_OUT) and the bench text beside it (same name, .txt).
// node econ.mjs raw/run.json [more.json ...]
import { existsSync, readFileSync } from 'node:fs';

const r0 = x => Math.round(x), r1 = x => Math.round(x * 10) / 10, pct = x => `${Math.round(x * 100)}%`;
const q = (xs, p) => { const a = [...xs].sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(p * (a.length - 1)))] : NaN; };
const mean = xs => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN;

for (const file of process.argv.slice(2)) {
  const runs = JSON.parse(readFileSync(file, 'utf8'));
  const W = runs[0].weeks, N = runs.length, sw = runs.reduce((a, r) => a + r.weeks, 0);
  console.log(`\n=== ${file}: ${N} seeds x ${W} weeks`);
  // idle gold: over 2000 and the goal not short of gold (E-0107's metric)
  const idle = r => r.diag.goals.filter(g => g.gold > 2000 && !g.short.includes('gold')).length;
  const longestIdle = r => { let b = 0, c = 0; for (const g of r.diag.goals) { c = g.gold > 2000 && !g.short.includes('gold') ? c + 1 : 0; b = Math.max(b, c); } return b; };
  const at = (arr, w) => arr[Math.min(arr.length, w) - 1];
  const sum = k => { const o = {}; for (const r of runs) for (const [a, v] of Object.entries(r.diag[k])) o[a] = (o[a] ?? 0) + v; return o; };
  const sp = sum('spend'), inc = sum('income');
  const prem = r => Object.entries(r.diag.spend).filter(([k]) => k.includes('premium')).reduce((a, [, v]) => a + v, 0);
  console.log('seed  idleWk(longest)  peak  gold@30/60/120  rungs@30/60/120  premium g/wk  office g/wk');
  for (const r of runs) {
    const off = r.diag.income.offer ?? 0;
    console.log(`${String(r.seed).padStart(4)}  ${String(idle(r)).padStart(3)} (${longestIdle(r)})  ${String(Math.max(...r.diag.gold)).padStart(6)}  ${[30, 60, 120].filter(w => w <= W).map(w => at(r.diag.gold, w)).join('/')}  ${[30, 60, 120].filter(w => w <= W).map(w => at(r.diag.rungsAt, w)).join('/')}  ${r1(prem(r) / r.weeks)}  ${r1(off / r.weeks)}`);
  }
  const idleP = r => r.diag.goals.filter(g => g.gold > 2000 && !g.short.includes('gold') && g.short.includes('Prestige')).length;
  console.log(`idle gold behind Prestige (over 2000, goal short of Prestige, not of gold): ${runs.reduce((a, r) => a + idleP(r), 0)} of ${sw} (${pct(runs.reduce((a, r) => a + idleP(r), 0) / sw)}); by seed ${runs.map(idleP).join(' ')}`);
  console.log(`idle-gold seed-weeks ${runs.reduce((a, r) => a + idle(r), 0)} of ${sw} (${pct(runs.reduce((a, r) => a + idle(r), 0) / sw)}) · median gold @60/120 ${q(runs.map(r => at(r.diag.gold, 60)), .5)}/${q(runs.map(r => at(r.diag.gold, Math.min(120, W))), .5)} · rungs@120 median ${q(runs.map(r => at(r.diag.rungsAt, Math.min(120, W))), .5)}`);
  const tot = o => Object.values(o).reduce((a, b) => a + b, 0);
  console.log(`income ${r1(tot(inc) / sw)}/wk: ${Object.entries(inc).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `${k} ${r1(v / sw)} (${pct(v / tot(inc))})`).join(' · ')}`);
  const groups = {}; for (const [k, v] of Object.entries(sp)) { const g = k.startsWith('upgrade:toggle') ? 'upgrade:toggle' : k.startsWith('upgrade:yield') ? 'upgrade:yield' : k.startsWith('upgrade:special') ? 'upgrade:special' : k; groups[g] = (groups[g] ?? 0) + v; }
  console.log(`spend ${r1(tot(sp) / sw)}/wk: ${Object.entries(groups).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${k} ${r1(v / sw)} (${pct(v / tot(sp))})`).join(' · ')}`);
  // quests
  const qs = runs.flatMap(r => r.diag.quests);
  console.log(`quests: ${['easy', 'medium', 'hard'].map(d => { const x = qs.filter(z => z.diff === d); return `${d} ${x.length} win ${pct(x.filter(z => z.result === 'win').length / Math.max(1, x.length))} paid ${r0(mean(x.map(z => z.paid)))}`; }).join(' · ')}`);
  const bands = [];
  for (let a = 0; a < W; a += 30) {
    const x = qs.filter(z => z.week > a && z.week <= a + 30); if (!x.length) continue;
    const gl = runs.flatMap(r => r.diag.goals.filter(g => g.week > a && g.week <= a + 30));
    const wages = mean(gl.map(g => g.wages));
    bands.push(`${a + 1}-${a + 30}: pay/wages ${r1(q(x.map(z => z.paid), .5) / Math.max(1, wages))}, easy ${pct(x.filter(z => z.diff === 'easy').length / x.length)}, p90 ${r0(q(x.map(z => z.paid), .9))}`);
  }
  console.log(`quest bands: ${bands.join(' · ')}`);
  const fallen = runs.flatMap(r => r.diag.fallen);
  const early = fallen.filter(f => f.cause === 'hunger' && f.week <= 12).length;
  const winterHungry = runs.map(r => r.diag.hunger.filter(x => x.week >= 9 && x.week <= 11).reduce((a, x) => a + x.hungry, 0));
  console.log(`food: left over Food ${fallen.filter(f => f.cause === 'hunger').length} (weeks 1-12: ${early}) · first-winter hungry merc-weeks by seed ${winterHungry.join(' ')} · deaths ${fallen.filter(f => f.cause === 'injury').length}`);
  const txt = file.replace(/\.json$/, '.txt');
  if (existsSync(txt)) {
    const t = readFileSync(txt, 'utf8').split('\n');
    const i = t.findIndex(l => l.startsWith('Pass lines'));
    if (i >= 0) console.log(t[i] + '\n' + t[i + 1]);
    const walls = t.filter(l => l.includes('gap<4wk')).map(l => l.replace(/^\s+/, ''));
    walls.forEach((l, k) => console.log(`  s${runs[k]?.seed}: ${l}`));
  }
}
