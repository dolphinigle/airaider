// per-seed summary for the walk: node walk-seeds.mjs [iter] [seeds]
import { walk, params, ITER } from './walk.mjs';
const it = +(process.argv[2] ?? ITER.length), n = +(process.argv[3] ?? 12);
for (let s = 1; s <= n; s++) {
  const w = walk(params(it), s); const r = (k) => w.rows[k - 1];
  const stall = w.rows.findIndex((x, i) => i > 0 && w.rows.slice(i, i + 10).every((y) => !y.ev));
  console.log(`seed ${s}: noProg ${w.stats.noProg} maxStreak ${w.stats.maxStreak} bigGap ${w.stats.maxBigGap} | top@30 ${r(30).top} @90 ${r(90).top} @170 ${r(170).top} @240 ${r(240).top} | gold@120 ${r(120).gold} @240 ${r(240).gold} | first 10-wk big drought at wk ${stall + 1} ${stall >= 0 ? r(stall + 1).blocked : ''}`);
}
