// E-0241: per seed, per 10-week block: median Morale, mean level / support, held share (week-ends) from games.ts dumps. node timeline.mjs a.json,b.json [block]
import { readFileSync } from 'node:fs';
const [files, blk = '10'] = process.argv.slice(2); const B = Number(blk);
const rows = files.split(',').flatMap(f => JSON.parse(readFileSync(f, 'utf8')).pace);
const seeds = [...new Set(rows.map(r => r.seed))].sort((a, b) => a - b);
const med = xs => { const a = [...xs].sort((p, q) => p - q); return a.length ? a[Math.floor(a.length / 2)] : NaN; };
const maxW = Math.max(...rows.map(r => r.w));
console.log('block   ' + seeds.map(s => `seed ${s}: Mo med / Lv / sup / held`.padEnd(34)).join(''));
for (let a = 1; a <= maxW; a += B) {
  const cells = seeds.map(s => { const ms = rows.filter(r => r.seed === s && r.w >= a && r.w < a + B).flatMap(r => r.m); if (!ms.length) return ''.padEnd(34);
    return `${med(ms.map(x => x[5])).toFixed(1)} / ${(ms.reduce((p, x) => p + x[1], 0) / ms.length).toFixed(1)} / ${(ms.reduce((p, x) => p + x[7], 0) / ms.length).toFixed(1)} / ${Math.round(100 * ms.filter(x => x[3]).length / ms.length)}%`.padEnd(34); });
  console.log(`${a}-${a + B - 1}`.padEnd(8) + cells.join(''));
}
