// E-0148: the opening (weeks 1-W) from a diag-bench JSON, per seed: water/vegetables/wood/herbs stock, gold, thirsty and hungry mercs,
// the week's home spend by kind, the goal. Summary per run: thirsty/hungry merc-weeks, leaves over Drink/Food, first rung week,
// weeks with water at 0, no-medicine weeks. node opening.mjs a.json [--weeks 12] [--detail]
import { readFileSync } from 'node:fs';
const args = process.argv.slice(2), W = Number(args[args.indexOf('--weeks') + 1] || 12), detail = args.includes('--detail');
const r1 = x => Math.round(x * 10) / 10;
for (const f of args.filter(a => a.endsWith('.json'))) {
  const runs = JSON.parse(readFileSync(f, 'utf8'));
  console.log(`== ${f}`);
  let thT = 0, huT = 0, leaveT = 0, dryT = 0, early = 0;
  for (const r of runs) {
    const d = r.diag, hw = d.hunger.filter(h => h.week <= W);
    const th = hw.reduce((a, h) => a + h.thirsty, 0), hu = hw.reduce((a, h) => a + h.hungry, 0);
    const lv = d.fallen.filter(x => x.week <= W && x.cause !== 'dismissed' && x.cause !== 'died');
    const dry = d.stock.slice(0, W).filter(s => (s.water ?? 0) <= 0.05).length;
    const first = d.rungsAt.findIndex(x => x > 0) + 1;
    thT += th; huT += hu; leaveT += lv.length; dryT += dry; if (first >= 2 && first <= 4) early++;
    console.log(`seed ${r.seed}: first rung wk ${first || '-'} · thirsty/hungry merc-wk ${th}/${hu} · water-0 weeks ${dry} · left ${lv.map(x => `${x.cause}@${x.week}${x.starter ? '(starter)' : ''}`).join(' ') || '-'} · dismissed ${d.fallen.filter(x => x.week <= W && x.cause === 'dismissed').map(x => `${x.week}${x.starter ? 'S' : ''}`).join(' ') || '-'}`);
    if (detail) for (let i = 0; i < W && i < d.stock.length; i++) {
      const s = d.stock[i], h = d.hunger[i] ?? {}, g = d.goals[i] ?? {}, sp = d.spendWeek[i] ?? {};
      console.log(`   wk ${i + 1}: gold ${d.gold[i]} · water ${s.water} veg ${s.vegetables} wood ${s.wood} herbs ${s.herbs} linen ${s.linen} · thirsty ${h.thirsty} hungry ${h.hungry} · spent ${Object.entries(sp).filter(([k]) => k !== 'wages').map(([k, v]) => `${k} ${Math.round(v)}`).join(', ') || '-'} · goal ${g.label ?? '-'} short ${(g.short ?? []).join('/')}`);
    }
  }
  console.log(`all: thirsty ${thT} hungry ${huT} merc-wk · leaves ${leaveT} · water-0 weeks ${dryT} · first rung in wk 2-4 ${early}/${runs.length}`);
}
