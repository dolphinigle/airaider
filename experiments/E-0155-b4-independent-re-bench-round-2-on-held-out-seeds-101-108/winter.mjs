// E-0144: the first winter (weeks 9-11) and the opening from a diag-bench JSON: Food (vegetables) stock at the winter's start and its
// low, Market goods gold in weeks 8-12, hungry/thirsty merc-weeks, Morale median at weeks 5 and 12 (diag.levels), first rung week.
// node winter.mjs a.json [b.json ...]
import { readFileSync } from 'node:fs';
const med = xs => { const s = [...xs].sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) / 2)] : NaN; };
const r1 = x => Math.round(x * 10) / 10;
for (const f of process.argv.slice(2)) {
  const runs = JSON.parse(readFileSync(f, 'utf8'));
  console.log(`== ${f}`);
  for (const r of runs) {
    const d = r.diag, w = i => d.stock[i] ?? {};
    const low = Math.min(...[8, 9, 10, 11].map(i => w(i).vegetables ?? 0));
    const mkt = [7, 8, 9, 10, 11].reduce((a, i) => a + (d.spendWeek[i]?.['market goods'] ?? 0), 0);
    const hun = d.hunger.filter(h => h.week >= 9 && h.week <= 12).reduce((a, h) => a + h.hungry, 0), thi = d.hunger.filter(h => h.week >= 9 && h.week <= 12).reduce((a, h) => a + h.thirsty, 0);
    const mo = k => d.levels[k] ? r1(med(d.levels[k].morale)) : '-';
    const first = d.rungsAt.findIndex(x => x > 0) + 1;
    console.log(`seed ${r.seed}: first rung wk ${first || '-'} · Food stock at winter start ${r1(r.winterFood[0] ?? NaN)}, low wk 9-12 ${r1(low)} · Market goods gold wk 8-12 ${Math.round(mkt)} · hungry/thirsty merc-wk 9-12 ${hun}/${thi} · Morale median wk 5 ${mo(5)} wk 12 ${mo(12)} wk 20 ${mo(20)} · left ${r.left}`);
  }
}
