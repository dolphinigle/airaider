// E-0364: what the bench's games measured, per milestone week, from E-0362's dumps (no game is played here).
// usage: node measured.mjs <dump.json> [<dump.json> ...]   (dumps: experiments/E-0362-.../raw/cA-6-120.json, cA-1-240.json)
// A dump week (bench.ts --dump): m mercs, mp [manpower used, limit, full, blocked, thralls, masters], h hands in a Job, nh hands in
// a Gatherers / Workshops / Morale building, mh workers in a Morale building, rw the production buildings' workers' work (no
// Effectiveness), uw the part of it no tile took, hw goods made in WP (goodValue), g quest gold, wg wages, mo mean Morale,
// r rungs paid, med the world level, band the board squad's fighting level, sc gold spent by category, gold held.
import fs from 'node:fs';

const MILESTONES = [1, 5, 10, 20, 30, 40, 60, 90, 120, 150, 180, 210, 240];
const win = w => (w <= 5 ? [w, w] : w <= 10 ? [w - 2, w + 2] : [w - 4, w + 5]); // a small window round the week, so one odd week does not set the row
const median = a => { const s = [...a].sort((x, y) => x - y); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : NaN; };
const mean = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const r = (x, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : '-');

for (const file of process.argv.slice(2)) {
  const runs = JSON.parse(fs.readFileSync(file, 'utf8'));
  console.log(`\n## ${file.split('/').pop()} (${runs.length} seed${runs.length > 1 ? 's' : ''}, ${runs[0].weeks.length} weeks; each cell the median over seeds of the mean over the window)`);
  console.log('| wk | mercs | thralls | hands | prod hands | work a prod hand (WP) | of it no tile took | goods made (WP) | goods made a prod hand | quest gold | questers (est) | quest gold a goer | wages | wage a merc | Morale | rungs | world Lv | squad Lv | gold in | Market goods (g) | upgrades+builds (g) |');
  console.log('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const wk of MILESTONES) {
    if (wk > runs[0].weeks.length) continue;
    const [a, b] = win(wk);
    const per = f => median(runs.map(run => mean(run.weeks.filter(x => x.w >= a && x.w <= b).map(f).filter(Number.isFinite))));
    const prod = x => Math.max(0, x.nh - x.mh);
    const sum = (run, f) => run.weeks.filter(x => x.w >= a && x.w <= b).reduce((s, x) => s + (f(x) || 0), 0);
    const ratio = (f, g) => median(runs.map(run => sum(run, f) / Math.max(1e-9, sum(run, g))));
    // the squad's size by the engine's rule is not in the dump; the quest's goers are the mercs not in a Job and not idle: estimate from P.quest.squadSize by week band
    const goers = wk < 3 ? 1 : wk < 14 ? 2 : 3;
    console.log(`| ${wk} | ${r(per(x => x.m))} | ${r(per(x => x.mp?.[4] ?? 0))} | ${r(per(x => x.h))} | ${r(per(prod))} | ${r(ratio(x => x.rw, prod), 2)} | ${r(100 * ratio(x => x.uw, x => x.rw), 0)}% | ${r(per(x => x.hw))} | ${r(ratio(x => x.hw, prod), 2)} | ${r(per(x => x.g), 0)} | ${goers} | ${r(per(x => x.g) / goers, 0)} | ${r(per(x => x.wg), 0)} | ${r(ratio(x => x.wg, x => x.m), 1)} | ${r(per(x => x.mo))} | ${r(per(x => x.r))} | ${r(per(x => x.med))} | ${r(per(x => x.band))} | ${r(per(x => x.g + 0), 0)} | ${r(per(x => x.sc?.mktGoods ?? 0), 0)} | ${r(per(x => (x.sc?.upgrades ?? 0) + (x.sc?.builds ?? 0)), 0)} |`);
  }
}
