// E-0164: per seed of a diag-bench JSON: Food/Drink leaves, hungry+thirsty merc-weeks (all, weeks 1-12, first winter 9-12), weeks
// after 50 with 8+ short, the most short in one week. node hunger.mjs a.json [b.json ...]
import { readFileSync } from 'node:fs';
for (const f of process.argv.slice(2)) {
  const runs = JSON.parse(readFileSync(f, 'utf8')); let L = 0, H = 0;
  console.log(`== ${f}`);
  for (const x of runs) {
    const h = x.diag.hunger, sum = z => z.reduce((a, b) => a + b.hungry + b.thirsty, 0);
    const tot = sum(h), op = sum(h.filter(z => z.week <= 12)), win = sum(h.filter(z => z.week >= 9 && z.week <= 12));
    const big = h.filter(z => z.week > 50 && (z.hungry >= 8 || z.thirsty >= 8)).length;
    L += x.left; H += tot;
    console.log(`seed ${x.seed}: left ${x.left} · hungry+thirsty merc-wk ${tot} (wk 1-12 ${op}, wk 9-12 ${win}) · 8+ short weeks after 50 ${big} · deaths ${x.deaths}`);
  }
  console.log(`total: left ${L}, hungry+thirsty merc-wk ${H}`);
}
