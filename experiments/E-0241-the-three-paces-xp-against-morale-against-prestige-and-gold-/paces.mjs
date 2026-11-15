// E-0241: the three paces side by side from games.ts --dump files (their `pace` rows), by week band.
// node paces.mjs label=a.json,b.json ... [--bands 1-20,21-40,41-80,81-120]
import { readFileSync } from 'node:fs';
const argv = process.argv.slice(2);
const bi = argv.indexOf('--bands');
const bands = (bi >= 0 ? argv[bi + 1] : '1-20,21-40,41-80,81-120').split(',').map(b => b.split('-').map(Number));
const sets = argv.filter((a, i) => a.includes('=') && (bi < 0 || i !== bi + 1));
const pct = x => `${Math.round(100 * x)}%`;
const r1 = x => (Math.round(10 * x) / 10).toFixed(1);
const mean = xs => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const med = xs => { const a = [...xs].sort((p, q) => p - q); return a.length ? a[Math.floor(a.length / 2)] : NaN; };
for (const set of sets) {
  const [label, files] = set.split('=');
  const rows = []; const seen = new Set();
  for (const f of files.split(',')) for (const r of JSON.parse(readFileSync(f, 'utf8')).pace) { const k = `${r.seed}:${r.w}`; if (!seen.has(k)) { seen.add(k); rows.push(r); } }
  const bySeed = {}; for (const r of rows) (bySeed[r.seed] ??= []).push(r);
  for (const s of Object.values(bySeed)) s.sort((a, b) => a.w - b.w);
  // held runs (consecutive weeks a merc ends held), keyed by start week; levels gained between rows
  const runs = []; const lvUps = []; // lvUps: [w, levels gained, mercs]
  for (const [seed, rs] of Object.entries(bySeed)) {
    const open = new Map(); let prev = new Map();
    for (const r of rs) {
      const now = new Map(r.m.map(x => [x[0], x]));
      let g = 0; for (const x of r.m) { const p = prev.get(x[0]); if (p) g += Math.max(0, x[1] - p[1]); }
      lvUps.push([r.w, g, r.m.filter(x => prev.has(x[0])).length]);
      for (const x of r.m) if (x[3]) { if (!open.has(x[0])) open.set(x[0], { start: r.w, len: 0, lv: x[1] + 1 }); open.get(x[0]).len++; }
      for (const [id, run] of [...open]) if (!now.get(id)?.[3]) { runs.push({ ...run, ended: true }); open.delete(id); }
      prev = now;
    }
    for (const run of open.values()) runs.push({ ...run, ended: false });
  }
  const nSeeds = Object.keys(bySeed).length, maxW = Math.max(...rows.map(r => r.w));
  console.log(`\n${label}: ${nSeeds} seeds, to week ${maxW}`);
  console.log('band      merc-wk  meanLv topLv  support  lv/merc/wk  xp/wk bar  wk/bar | Morale need  gap  | full  HELD  frozen  held-fighters held-home | held runs: n  median mean  <=2wk  max  open | rungs end  /wk  Prest held inUse  gold end');
  for (const [a, b] of bands) {
    const rb = rows.filter(r => r.w >= a && r.w <= b); if (!rb.length) continue;
    const ms = rb.flatMap(r => r.m), live = ms.filter(x => x[10] > 0);
    const tops = rb.map(r => Math.max(0, ...r.m.map(x => x[1])));
    const lu = lvUps.filter(x => x[0] >= a && x[0] <= b);
    const gainers = live.filter(x => x[9] >= 0 && !x[2] && !x[4]); // XP still flowing (bar not full, not frozen)
    const xpW = mean(gainers.map(x => x[9])), bar = mean(live.map(x => x[10]));
    const f = live.filter(x => x[8]), h = live.filter(x => !x[8]);
    const rr = runs.filter(x => x.start >= a && x.start <= b), lens = rr.map(x => x.len);
    const ends = Object.values(bySeed).map(rs => rs.filter(r => r.w <= b).at(-1)).filter(Boolean);
    const starts = Object.values(bySeed).map(rs => rs.filter(r => r.w < a).at(-1));
    const rungsWk = mean(ends.map((e, i) => (e.r - (starts[i]?.r ?? 0)) / (e.w - (starts[i]?.w ?? 0))));
    console.log(`${`${a}-${b}`.padEnd(9)} ${String(ms.length).padStart(6)}  ${r1(mean(ms.map(x => x[1]))).padStart(6)} ${r1(mean(tops)).padStart(5)}  ${r1(mean(ms.map(x => x[7]))).padStart(7)}  ${mean(lu.map(x => x[1])) / mean(lu.map(x => x[2])) ? (lu.reduce((p, x) => p + x[1], 0) / Math.max(1, lu.reduce((p, x) => p + x[2], 0))).toFixed(3).padStart(10) : '-'}  ${r1(xpW).padStart(5)} ${String(Math.round(bar)).padStart(4)}  ${r1(bar / xpW).padStart(6)} | ${r1(mean(live.map(x => x[5]))).padStart(6)} ${r1(mean(live.map(x => x[6]))).padStart(4)} ${r1(mean(live.map(x => x[5] - x[6]))).padStart(5)} | ${pct(mean(live.map(x => x[2]))).padStart(4)} ${pct(mean(live.map(x => x[3]))).padStart(5)} ${pct(mean(live.map(x => x[4]))).padStart(6)}  ${pct(mean(f.map(x => x[3]))).padStart(13)} ${pct(mean(h.map(x => x[3]))).padStart(9)} | ${String(rr.length).padStart(12)}  ${String(med(lens)).padStart(6)} ${r1(mean(lens)).padStart(4)}  ${pct(lens.filter(l => l <= 2).length / Math.max(1, lens.length)).padStart(5)} ${String(Math.max(0, ...lens)).padStart(4)}  ${String(rr.filter(x => !x.ended).length).padStart(4)} | ${r1(mean(ends.map(e => e.r))).padStart(9)} ${rungsWk.toFixed(2).padStart(5)}  ${String(Math.round(mean(rb.map(r => r.ph)))).padStart(10)} ${String(Math.round(mean(rb.map(r => r.pu)))).padStart(5)}  ${String(Math.round(mean(ends.map(e => e.gold)))).padStart(8)}`);
  }
  // which level the held mercs wait for (merc-weeks held, by the next level)
  const byLv = {}; for (const r of rows) for (const x of r.m) if (x[3]) byLv[x[1] + 1] = (byLv[x[1] + 1] ?? 0) + 1;
  const tot = Object.values(byLv).reduce((a, b) => a + b, 0);
  console.log(`  held merc-weeks by the level waited for: ${Object.entries(byLv).sort((p, q) => p[0] - q[0]).map(([l, n]) => `Lv ${l} ${pct(n / tot)}`).join(' · ')} (of ${tot})`);
  const lens = runs.map(x => x.len);
  console.log(`  held runs all: ${runs.length}, median ${med(lens)} wk, mean ${r1(mean(lens))}, <=2 wk ${pct(lens.filter(l => l <= 2).length / Math.max(1, lens.length))}, >=6 wk ${pct(lens.filter(l => l >= 6).length / Math.max(1, lens.length))}; held weeks in runs of 6+: ${pct(lens.filter(l => l >= 6).reduce((a, b) => a + b, 0) / Math.max(1, lens.reduce((a, b) => a + b, 0)))}`);
}
// fighters against home mercs by band: mean level, support, weeks a bar (XP flowing), held, frozen
if (argv.includes('--roles')) for (const set of sets) {
  const [label, files] = set.split('='); const rows = []; const seen = new Set();
  for (const f of files.split(',')) for (const r of JSON.parse(readFileSync(f, 'utf8')).pace) { const k = `${r.seed}:${r.w}`; if (!seen.has(k)) { seen.add(k); rows.push(r); } }
  console.log(`\n${label} by role (fighter = a battle skill)`);
  for (const [a, b] of bands) {
    const ms = rows.filter(r => r.w >= a && r.w <= b).flatMap(r => r.m).filter(x => x[10] > 0);
    const line = xs => { const fl = xs.filter(x => x[9] >= 0 && !x[2] && !x[4]); return `n ${xs.length} Lv ${r1(mean(xs.map(x => x[1])))} support ${r1(mean(xs.map(x => x[7])))} xp/wk ${r1(mean(fl.map(x => x[9])))} wk/bar ${r1(mean(xs.map(x => x[10])) / mean(fl.map(x => x[9])))} held ${pct(mean(xs.map(x => x[3])))} frozen ${pct(mean(xs.map(x => x[4])))}`; };
    console.log(`  ${`${a}-${b}`.padEnd(8)} fighters: ${line(ms.filter(x => x[8]))} | home: ${line(ms.filter(x => !x[8]))}`);
  }
}
// level-ups by how long the merc had waited held before it (0 = levelled the week its bar filled), by band of the level-up week
if (argv.includes('--waits')) for (const set of sets) {
  const [label, files] = set.split('='); const rows = []; const seen = new Set();
  for (const f of files.split(',')) for (const r of JSON.parse(readFileSync(f, 'utf8')).pace) { const k = `${r.seed}:${r.w}`; if (!seen.has(k)) { seen.add(k); rows.push(r); } }
  const bySeed = {}; for (const r of rows) (bySeed[r.seed] ??= []).push(r);
  const ups = []; // [week, waited]
  for (const rs of Object.values(bySeed)) {
    rs.sort((a, b) => a.w - b.w); let prev = new Map(); const wait = new Map();
    for (const r of rs) {
      for (const x of r.m) { const p = prev.get(x[0]); if (p && x[1] > p[1]) { ups.push([r.w, wait.get(x[0]) ?? 0]); for (let k = 1; k < x[1] - p[1]; k++) ups.push([r.w, 0]); } }
      for (const x of r.m) wait.set(x[0], x[3] ? (wait.get(x[0]) ?? 0) + 1 : 0);
      prev = new Map(r.m.map(x => [x[0], x]));
    }
  }
  console.log(`\n${label}: level-ups by the weeks held before (0 = the week the bar filled)`);
  for (const [a, b] of bands) { const u = ups.filter(x => x[0] >= a && x[0] <= b); const n = u.length || 1;
    console.log(`  ${`${a}-${b}`.padEnd(8)} ${String(u.length).padStart(5)} level-ups · at once ${pct(u.filter(x => x[1] === 0).length / n)} · within 2 wk ${pct(u.filter(x => x[1] <= 2).length / n)} · waited 6+ wk ${pct(u.filter(x => x[1] >= 6).length / n)} · mean wait ${r1(mean(u.map(x => x[1])))} wk`); }
}
