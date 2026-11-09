// BT-011 rung delay: for each seed and rung k, the week the ignoring player first held k rungs over the normal player's week.
// node ratio.mjs normal.json ignore.json
import { readFileSync } from 'node:fs';
const [a, b] = process.argv.slice(2).map(f => JSON.parse(readFileSync(f, 'utf8')));
const firstWeek = (r, k) => { const i = r.diag.rungsAt.findIndex(x => x >= k); return i < 0 ? null : i + 1; };
const med = xs => { const s = [...xs].sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) / 2)] : NaN; };
const bands = [[1, 5], [6, 10], [11, 15], [16, 20], [21, 30], [31, 40], [41, 60]];
const rows = [];
for (const [lo, hi] of bands) {
  const ratios = [], perSeed = [];
  let missing = 0;
  for (const n of a) {
    const ig = b.find(x => x.seed === n.seed); if (!ig) continue;
    const rs = [];
    for (let k = lo; k <= hi; k++) { const wn = firstWeek(n, k), wi = firstWeek(ig, k); if (wn == null) continue; if (wi == null) { missing++; continue; } rs.push(wi / wn); }
    if (rs.length) { perSeed.push(Math.round(med(rs) * 100) / 100); ratios.push(...rs); }
  }
  rows.push(`rungs ${lo}-${hi}: ignore/normal week ratio median ${Math.round(med(ratios) * 100) / 100} (by seed ${perSeed.join(' ')}) · ignore earlier on ${ratios.filter(x => x < 1).length} of ${ratios.length} · reached by normal, not by ignore ${missing}`);
}
console.log(rows.join('\n'));
const end = a.map(n => `${n.diag.rungsAt.at(-1)}/${b.find(x => x.seed === n.seed)?.diag.rungsAt.at(-1)}`);
console.log(`rungs at the end normal/ignore by seed: ${end.join(' ')}`);
