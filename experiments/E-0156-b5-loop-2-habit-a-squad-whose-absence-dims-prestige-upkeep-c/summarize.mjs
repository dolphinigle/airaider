// E-0132/3/4 (from E-0107's): read diag-bench.ts's JSON (DIAG_OUT) and print the B1 diagnosis tables.
// node summarize.mjs raw/normal-8x120.json [more.json ...]
import { readFileSync } from 'node:fs';

const r0 = x => Math.round(x), r1 = x => Math.round(x * 10) / 10, pct = x => `${Math.round(x * 100)}%`;
const q = (xs, p) => { const a = [...xs].sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(p * (a.length - 1)))] : NaN; };
const mean = xs => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN;
const sd = xs => { const m = mean(xs); return Math.sqrt(mean(xs.map(x => (x - m) ** 2))); };

for (const file of process.argv.slice(2)) {
  const runs = JSON.parse(readFileSync(file, 'utf8'));
  const W = runs[0].weeks, N = runs.length, sw = runs.reduce((a, r) => a + r.weeks, 0);
  console.log(`\n================ ${file}: ${N} seeds x ${W} weeks`);

  // (1) gold on hand
  const marks = [5, 10, 12, 20, 30, 45, 60, 90, 120, 150, 180, 210, 240].filter(m => m <= W);
  console.log('\n-- gold on hand by seed at week ' + marks.join(' / '));
  for (const r of runs) console.log(`seed ${r.seed}: ${marks.map(m => r.diag.gold[m - 1]).join(' / ')} · peak ${Math.max(...r.diag.gold)} (wk ${r.diag.gold.indexOf(Math.max(...r.diag.gold)) + 1})`);
  console.log('median: ' + marks.map(m => q(runs.map(r => r.diag.gold[m - 1]), 0.5)).join(' / '));

  // gold by source and sink, per seed-week
  const sum = k => { const o = {}; for (const r of runs) for (const [a, v] of Object.entries(r.diag[k])) o[a] = (o[a] ?? 0) + v; return o; };
  for (const k of ['income', 'spend']) {
    const o = sum(k), tot = Object.values(o).reduce((a, b) => a + b, 0);
    console.log(`\n-- gold ${k} (all seeds, per seed-week; share): total ${r1(tot / sw)} a week`);
    console.log(Object.entries(o).sort((a, b) => b[1] - a[1]).map(([a, v]) => `${a} ${r1(v / sw)} (${pct(v / tot)})`).join(' · '));
  }
  // by 30-week band, the big lines
  console.log('\n-- by 30-week band (mean over seeds, gold a week): income | spend lines');
  for (let a = 0; a < W; a += 30) {
    // diag income/spend are totals; bands need weeks: approximate from quests (pay) and wages via quest recs, gold curve
    const qs = runs.flatMap(r => r.diag.quests.filter(x => x.week > a && x.week <= a + 30));
    const pay = qs.reduce((s, x) => s + x.paid, 0) / (N * 30);
    const wages = runs.reduce((s, r) => s + r.diag.goals.filter(g => g.week > a && g.week <= a + 30).reduce((t, g) => t + g.wages, 0), 0) / (N * 30);
    const spent = runs.reduce((s, r) => s + r.diag.goals.filter(g => g.week > a && g.week <= a + 30).reduce((t, g) => t + g.spent, 0), 0) / (N * 30);
    console.log(`wk ${a + 1}-${a + 30}: quest pay ${r0(pay)} · wages ${r0(wages)} · home spend (bench goldSpent) ${r0(spent)} · gold on hand at end med ${q(runs.map(r => r.diag.gold[Math.min(W, a + 30) - 1]), 0.5)}`);
  }

  // piles: gold > 20 x wages and nothing spent; what the goal was then
  const pileGoals = {}; let pileWeeks = 0;
  for (const r of runs) for (const g of r.diag.goals) if (g.gold > 20 * Math.max(1, g.wages) && g.spent === 0) { pileWeeks++; const k = `${g.label} [${g.short.join('+') || 'affordable'}]`; pileGoals[k] = (pileGoals[k] ?? 0) + 1; }
  console.log(`\n-- gold-pile weeks (gold > 20 x wages, nothing spent): ${pileWeeks} of ${sw}; goal then: ${Object.entries(pileGoals).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} ${v}`).join(' · ') || '-'}`);
  const rich = {}; let richWeeks = 0;
  for (const r of runs) for (const g of r.diag.goals) if (g.gold > 1000) { richWeeks++; const k = `${g.label} [${g.short.join('+') || 'affordable'}]`; rich[k] = (rich[k] ?? 0) + 1; }
  console.log(`-- weeks with gold > 1000: ${richWeeks} of ${sw}; goal then: ${Object.entries(rich).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} ${v}`).join(' · ') || '-'}`);
  const walls = {}; for (const r of runs) for (const g of r.diag.goals) { const k = g.short.join('+') || 'none'; walls[k] = (walls[k] ?? 0) + 1; }
  console.log(`-- goal short of (all weeks): ${Object.entries(walls).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${pct(v / sw)}`).join(' · ')}`);

  // quests
  const qs = runs.flatMap(r => r.diag.quests);
  console.log(`\n-- quests: ${qs.length} (${r1(qs.length / sw * 100)} per 100 weeks)`);
  for (const d of ['easy', 'medium', 'hard']) {
    const x = qs.filter(z => z.diff === d); if (!x.length) continue;
    const paid = x.map(z => z.paid), rel = x.map(z => z.paid / Math.max(1, z.budget));
    const tk = x.flatMap(z => z.tickets);
    console.log(`${d}: ${x.length} · win ${pct(x.filter(z => z.result === 'win').length / x.length)} · shown odds mean ${pct(mean(x.filter(z => z.odds != null).map(z => z.odds)))} · paid mean ${r0(mean(paid))} sd ${r0(sd(paid))} p10/50/90 ${r0(q(paid, .1))}/${r0(q(paid, .5))}/${r0(q(paid, .9))} · paid/budget ${r1(mean(rel))} · goods ${r1(mean(x.map(z => z.goodsWp)))} WP · tickets ${r1(tk.length / x.length)} a quest (${['recruit', 'captive', 'material'].map(k => `${k} ${tk.filter(t => t.startsWith(k)).length}`).join(', ')}; 2★+ ${tk.filter(t => Number(t.split(' ')[1]) >= 2).length})`);
  }
  for (let a = 0; a < W; a += 30) {
    const x = qs.filter(z => z.week > a && z.week <= a + 30); if (!x.length) continue;
    const paid = x.map(z => z.paid);
    const wages = runs.reduce((s, r) => s + r.diag.goals.filter(g => g.week > a && g.week <= a + 30).reduce((t, g) => t + g.wages, 0), 0) / Math.max(1, runs.reduce((s, r) => s + r.diag.goals.filter(g => g.week > a && g.week <= a + 30).length, 0));
    console.log(`  wk ${a + 1}-${a + 30}: ${x.length} quests (easy ${x.filter(z => z.diff === 'easy').length}, medium ${x.filter(z => z.diff === 'medium').length}, hard ${x.filter(z => z.diff === 'hard').length}) · paid p10/50/90 ${r0(q(paid, .1))}/${r0(q(paid, .5))}/${r0(q(paid, .9))} (CV ${r1(sd(paid) / mean(paid))}) · median pay / weekly wages ${r1(q(paid, .5) / Math.max(1, wages))} · level med ${q(x.map(z => z.level), .5)} · size ${r1(mean(x.map(z => z.size)))}`);
  }
  console.log('  taken: shown odds bin -> won');
  for (const [lo, hi] of [[0, .5], [.5, .7], [.7, .9], [.9, 1.01]]) {
    const x = qs.filter(z => z.odds != null && z.odds >= lo && z.odds < hi);
    if (x.length) console.log(`   ${pct(lo)}-${pct(Math.min(1, hi))}: ${x.length} taken, mean shown ${pct(mean(x.map(z => z.odds)))}, won ${pct(x.filter(z => z.result === 'win').length / x.length)}`);
  }
  const res = {}; for (const z of qs) res[z.result] = (res[z.result] ?? 0) + 1;
  console.log(`  outcomes ${Object.entries(res).map(([k, v]) => `${k} ${v}`).join(', ')} · injuries ${r1(qs.reduce((a, z) => a + z.injuries, 0) / sw * 100)} per 100 wk · run deaths ${qs.reduce((a, z) => a + z.deaths, 0)}`);
  const fallen = runs.flatMap(r => r.diag.fallen);
  const fc = c => fallen.filter(f => f.cause === c);
  console.log(`  deaths (injury) ${fc('injury').length} = ${r1(fc('injury').length / sw * 100)} per 100 wk (weeks ${fc('injury').map(f => f.week).join(',') || '-'}) · left over Food ${fc('hunger').length} (weeks ${fc('hunger').map(f => f.week).join(',') || '-'}) · dismissed ${fc('dismissed').length}`);

  // (2) ladder
  console.log('\n-- Prestige ladder: rungs by week 4 / 12 / 30 / 60 / 120 / 240, first rung week, median weeks between rungs by band');
  for (const r of runs) {
    const at = w => r.diag.rungsAt[Math.min(r.weeks, w) - 1] ?? '-';
    const first = r.diag.rungsAt.findIndex(x => x > 0) + 1;
    const when = []; let k = 0; r.diag.rungsAt.forEach((x, i) => { while (x > k) { k++; when.push(i + 1); } });
    const gaps = b => { const g = []; for (let i = 1; i < when.length; i++) if (when[i] > b[0] && when[i] <= b[1]) g.push(when[i] - when[i - 1]); return g.length ? q(g, .5) : '-'; };
    const zero = (() => { let best = 0, cur = 0; for (let i = 1; i < r.diag.rungsAt.length; i++) { cur = r.diag.rungsAt[i] === r.diag.rungsAt[i - 1] ? cur + 1 : 0; best = Math.max(best, cur); } return best; })();
    console.log(`seed ${r.seed}: ${[4, 12, 30, 60, 120, 240].filter(w => w <= W).map(at).join(' / ')} · first wk ${first} · gap med wk1-30 ${gaps([0, 30])}, 31-60 ${gaps([30, 60])}, 61-120 ${gaps([60, 120])}${W > 120 ? `, 121-240 ${gaps([120, 240])}` : ''} · longest no-rung run ${zero} wk · Prestige ${marks.map(m => r.diag.prestige[m - 1]).join('/')}`);
  }

  // (3) levels and Morale
  console.log('\n-- merc level / Morale-level distribution (all seeds pooled): p10/med/p90 (max), Morale med, thralls med, pens med');
  for (const m of Object.keys(runs[0].diag.levels).map(Number).sort((a, b) => a - b)) {
    const L = runs.flatMap(r => r.diag.levels[m]?.lv ?? []), M = runs.flatMap(r => r.diag.levels[m]?.mlv ?? []), Mo = runs.flatMap(r => r.diag.levels[m]?.morale ?? []);
    console.log(`wk ${m}: level ${q(L, .1)}/${q(L, .5)}/${q(L, .9)} (${Math.max(...L)}) · Morale-level ${q(M, .1)}/${q(M, .5)}/${q(M, .9)} · Morale ${q(Mo, .5)} · mercs ${r1(L.length / N)} · thralls ${q(runs.map(r => r.diag.levels[m]?.thralls ?? 0), .5)} · pens ${q(runs.map(r => r.diag.levels[m]?.pens ?? 0), .5)} · level above Morale-level ${pct(L.filter((l, i) => l > M[i]).length / Math.max(1, L.length))}`);
  }
  console.log('-- hunger: weeks with a hungry merc (streak >= 1) by band; first winter (wk 9-11) hungry-merc-weeks; max streak');
  for (const r of runs) {
    const h = r.diag.hunger, band = (a, b) => h.filter(x => x.week >= a && x.week <= b && x.hungry > 0).length;
    console.log(`seed ${r.seed}: wk1-12 ${band(1, 12)} · 13-60 ${band(13, 60)} · 61-${W} ${band(61, W)} · first winter ${h.filter(x => x.week >= 9 && x.week <= 11).reduce((a, x) => a + x.hungry, 0)} · max streak ${Math.max(0, ...h.map(x => x.max))} · Food stock at winters ${r.winterFood.slice(0, 5).map(x => r1(x)).join('/')}`);
  }

  // (5) relics
  console.log('\n-- relics: first owned / first placed week, owned and placed at the end; forges; pens');
  for (const r of runs) {
    const fo = r.diag.relicsOwned.findIndex(x => x > 0) + 1, fp = r.diag.relicsPlaced.findIndex(x => x > 0) + 1;
    console.log(`seed ${r.seed}: first relic owned wk ${fo || '-'}, placed wk ${fp || '-'} · owned ${r.diag.relicsOwned.at(-1)}, placed ${r.diag.relicsPlaced.at(-1)} · forged ${r.forged} (first wk ${r.firstForge ?? '-'}, ${r.forgeGold} g) · pens: XP ${r.pens?.xp}, sold ${r.pens?.sold}, buyer ${r.pens?.buyer}, upgraded ${r.pens?.upgraded}, tickets bought ${r.pens?.bought}`);
  }

  // (6) idle and unstaffed
  console.log('\n-- idle at End week (no Job, not away): mean mercs / thralls by band, share of weeks with 2+ idle mercs');
  for (let a = 0; a < W; a += 30) {
    const x = runs.flatMap(r => r.diag.idle.filter(z => z.week > a && z.week <= a + 30));
    console.log(`wk ${a + 1}-${a + 30}: mercs ${r1(mean(x.map(z => z.mercs)))} · thralls ${r1(mean(x.map(z => z.thralls)))} · 2+ idle mercs ${pct(x.filter(z => z.mercs >= 2).length / Math.max(1, x.length))}`);
  }
  const un = {}; for (const r of runs) for (const [b, v] of Object.entries(r.diag.unstaffed)) { const u = (un[b] ??= { built: 0, empty: 0 }); u.built += v.built; u.empty += v.empty; }
  console.log('-- buildings with Jobs and nobody working at End week (share of built weeks), worst first:');
  console.log(Object.entries(un).filter(([, v]) => v.empty > 0).sort((a, b) => b[1].empty / b[1].built - a[1].empty / a[1].built).map(([b, v]) => `${b} ${pct(v.empty / v.built)} of ${v.built}`).join(' · '));

  // ---- E-0132 additions (new baseline: boosts, star-ups, rations, lean tickets, BT-012)
  console.log('\n-- idle gold behind other walls (gold > 2000 and the goal not short of gold), per seed: weeks, peak gold, goals then');
  for (const r of runs) {
    const idle = r.diag.goals.filter(g => g.gold > 2000 && !g.short.includes('gold'));
    const gs = {}; for (const g of idle) { const k = `${g.label} [${g.short.join('+') || 'affordable'}]`; gs[k] = (gs[k] ?? 0) + 1; }
    console.log(`seed ${r.seed}: ${idle.length} wk · peak ${Math.max(...r.diag.gold)} · ${Object.entries(gs).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k} ${v}`).join(' · ') || '-'}`);
  }
  const idleAll = runs.reduce((a, r) => a + r.diag.goals.filter(g => g.gold > 2000 && !g.short.includes('gold')).length, 0);
  const idle1k = runs.reduce((a, r) => a + r.diag.goals.filter(g => g.gold > 1000 && !g.short.includes('gold')).length, 0);
  console.log(`all: ${idleAll} of ${sw} seed-weeks (${pct(idleAll / sw)}); over 1000 and not short of gold ${idle1k} (${pct(idle1k / sw)})`);

  console.log('\n-- home spend by sink, 30-week bands (mean gold a seed-week): top sinks and their share of the band');
  for (let a = 0; a < W; a += 30) {
    const o = {}; let n = 0;
    for (const r of runs) for (const sw2 of r.diag.spendWeek.slice(a, a + 30)) { n++; for (const [k, v] of Object.entries(sw2)) o[k] = (o[k] ?? 0) + v; }
    const tot = Object.values(o).reduce((x, y) => x + y, 0);
    console.log(`wk ${a + 1}-${a + 30}: ${r0(tot / Math.max(1, n))} a week · ${Object.entries(o).sort((x, y) => y[1] - x[1]).slice(0, 9).map(([k, v]) => `${k} ${r0(v / Math.max(1, n))} (${pct(v / Math.max(1, tot))})`).join(' · ')}`);
  }

  console.log('\n-- boosts and Skill Star-ups per seed: copies/gold, first week; star-ups count/gold/first week; starting roster alive; dismissals');
  for (const r of runs) console.log(`seed ${r.seed}: boosts ${r.boosts?.copies} (${r.boosts?.gold} g, first wk ${r.boostFirst ?? '-'}) · star-ups ${r.units?.starUps} (${r.units?.gold} g, first wk ${r.units?.firstWeek ?? '-'}, to ${[...new Set(r.units?.to ?? [])].sort((x, y) => x - y).map(x => `${x}★×${r.units.to.filter(y => y === x).length}`).join(' ')}) · starters alive ${r.units?.alive}/${r.units?.starters} · dismissed ${r.units?.dismissed}`);

  console.log('\n-- rations per seed: weeks each ration good at 0 (all, wk 1-12), first week at 0; no-medicine weeks; unhealed weeks; leaves');
  for (const r of runs) {
    const goods = Object.keys(r.diag.stock[0] ?? {});
    const cell = g => { const z = r.diag.stock.map((x, i) => [i + 1, x[g] ?? 0]).filter(([, v]) => v <= 1e-9); return `${g} ${z.length}/${z.filter(([w]) => w <= 12).length}${z.length ? `@${z[0][0]}` : ''}`; };
    console.log(`seed ${r.seed}: ${goods.map(cell).join(', ')} · no medicine ${r.rations?.medOut} · unhealed ${r.rations?.unhealed} · left Food ${r.rations?.food} Drink ${r.rations?.drink} (winter ${r.rations?.winterLeft}) · hungry/thirsty merc-weeks wk1-12 ${r.diag.hunger.filter(x => x.week <= 12).reduce((a, x) => a + x.hungry, 0)}/${r.diag.hunger.filter(x => x.week <= 12).reduce((a, x) => a + (x.thirsty ?? 0), 0)}, first winter ${r.diag.hunger.filter(x => x.week >= 9 && x.week <= 11).reduce((a, x) => a + x.hungry + (x.thirsty ?? 0), 0)}`);
  }
  const woodEarly = runs.filter(r => r.diag.stock.slice(0, 8).some(x => (x.wood ?? 0) <= 1e-9)).length;
  console.log(`wood at 0 before week 9 on ${woodEarly} of ${N} seeds`);
  const mg = {}; for (let a = 0; a < W; a += 30) { let v = 0, n = 0; for (const r of runs) for (const x of r.diag.spendWeek.slice(a, a + 30)) { n++; v += x['market goods'] ?? 0; } mg[`${a + 1}-${a + 30}`] = r0(v / Math.max(1, n)); }
  console.log(`Market goods gold a seed-week by band: ${Object.entries(mg).map(([k, v]) => `${k} ${v}`).join(' · ')}`);

  console.log('\n-- quest tickets by band: per quest, star distribution (stars are the lean budget / unit label), leans per ticket, by kind');
  for (let a = 0; a < W; a += 30) {
    const x = qs.filter(z => z.week > a && z.week <= a + 30); if (!x.length) continue;
    const tk = x.flatMap(z => z.tickets.map((t, i) => ({ kind: t.split(' ')[0], star: Number(t.split(' ')[1]), leans: z.leans?.[i] ?? 0 })));
    const st = {}; for (const t of tk) st[t.star] = (st[t.star] ?? 0) + 1;
    console.log(`wk ${a + 1}-${a + 30}: ${r1(tk.length / x.length)} a quest · ${['recruit', 'captive', 'material'].map(k => `${k} ${tk.filter(t => t.kind === k).length}`).join(', ')} · stars ${Object.entries(st).sort((p, q2) => Number(p[0]) - Number(q2[0])).map(([k, v]) => `${k}★ ${pct(v / tk.length)}`).join(' ')} · leans ${r1(mean(tk.map(t => t.leans)))}`);
  }
}
