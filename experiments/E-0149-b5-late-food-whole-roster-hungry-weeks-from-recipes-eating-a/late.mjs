// E-0149: hungry and thirsty weeks over a whole run from a diag-bench JSON: weeks with half the roster or more short after week 50,
// all hungry/thirsty merc-weeks, Food/Drink leaves, no-medicine and unhealed weeks, starters alive, dismissals. node late.mjs a.json [b.json]
import { readFileSync } from 'node:fs';
for (const f of process.argv.slice(2)) {
  const runs = JSON.parse(readFileSync(f, 'utf8'));
  let mass = 0, mw = 0, lv = 0, med = 0, unh = 0, alive = 0, st = 0, dis = 0, seedsMass = 0;
  const rows = [];
  for (const r of runs) {
    const d = r.diag, n = d.levels ? null : null;
    const big = d.hunger.filter(h => h.week > 50 && (h.hungry + h.thirsty) >= 8);
    mass += big.length; if (big.length) seedsMass++;
    mw += d.hunger.reduce((a, h) => a + h.hungry + h.thirsty, 0);
    const leaves = d.fallen.filter(x => x.cause !== 'dismissed' && x.cause !== 'died' && x.cause !== 'injury');
    lv += leaves.length; med += r.rations.medOut; unh += r.rations.unhealed;
    alive += r.units?.alive ?? 0; st += r.units?.starters ?? 0; dis += r.units?.dismissed ?? 0;
    rows.push(`${r.seed}: mass-short wk>50 ${big.map(h => `${h.week}(${h.hungry}h/${h.thirsty}t)`).join(' ') || '-'} · leaves ${leaves.map(x => `${x.cause}@${x.week}`).join(' ') || '-'} · med ${r.rations.medOut}/${r.rations.unhealed} · starters ${r.units?.alive ?? '?'}/${r.units?.starters ?? '?'} lost ${d.fallen.filter(x => x.starter).map(x => `${x.cause}@${x.week}Lv${x.level}`).join(' ') || '-'}`);
  }
  console.log(`== ${f}\n${rows.join('\n')}\nall: weeks with 8+ short after wk 50 ${mass} (on ${seedsMass}/${runs.length} seeds) · short merc-weeks ${mw} · Food/Drink leaves ${lv} · no-medicine/unhealed ${med}/${unh} · starters alive ${alive}/${st} · dismissals ${dis}`);
}
