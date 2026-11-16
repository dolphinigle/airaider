// E-0356: the comparison table from compare.ts's --json files: `node table.mjs raw/ol3.json raw/ol4.json ...` (from this folder).
// Per seed and week: at the limit -> one over, for quest gold paid so far, gold held, the mercs' mean working level and rungs paid;
// a cell is marked * when the one-over company did better or as well.
import { readFileSync } from 'node:fs';

for (const f of process.argv.slice(2)) {
  const d = JSON.parse(readFileSync(f, 'utf8'));
  console.log(`\n${f}`);
  console.log('| seed | wk | quest gold | gold | work Lv | rungs | wins | weeks over |');
  console.log('|---|---|---|---|---|---|---|---|');
  let worse = 0, cells = 0;
  for (const [seed, { at, over }] of Object.entries(d)) {
    for (const wk of ['20', '60']) {
      const a = at.rows[wk], b = over.rows[wk];
      if (!a || !b) continue;
      const cell = (x, y, dp = 0) => { cells++; const bad = y < x - 1e-9; if (bad) worse++; return `${x.toFixed(dp)} → ${y.toFixed(dp)}${bad ? '' : ' *'}`; };
      console.log(`| ${seed} | ${wk} | ${cell(a.qgold, b.qgold)} | ${cell(a.gold, b.gold)} | ${cell(a.work, b.work, 1)} | ${cell(a.rungs, b.rungs)} | ${a.wins}/${a.quests} → ${b.wins}/${b.quests} | ${b.overWeeks} |`);
    }
  }
  console.log(`one-over worse in ${worse} of ${cells} cells`);
}
