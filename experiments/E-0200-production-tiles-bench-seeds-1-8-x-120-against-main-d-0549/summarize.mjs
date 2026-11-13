// E-0200 (E-0194's, plus the D-0549 tile metrics at the end): `node summarize.mjs <tag> <baseline>` reads raw/<tag>.json
// and raw/<baseline>.json (the rungs-within-10% line against the baseline's own week-120 rungs), e.g. `node summarize.mjs new-s1-8 base-s1-8`.
// Adds to E-0183's: idle gold measured as gold over 2 weeks of income (the trailing 8-week mean quest pay), quest wins by band, the opening.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
const dir = new URL('./raw/', import.meta.url).pathname;
const tag = process.argv[2] ?? 'normal';
const load = f => existsSync(dir + f) ? JSON.parse(readFileSync(dir + f, 'utf8')) : [];
const bySeed = new Map();
for (const f of readdirSync(dir).filter(f => f === `${tag}.json`))
  for (const r of load(f)) if (!bySeed.has(r.seed) || bySeed.get(r.seed).weeks.length < r.weeks.length) bySeed.set(r.seed, r);
const runs = [...bySeed.values()].sort((a, b) => a.seed - b.seed);
const BASE_RUNGS = Object.fromEntries(load(`${process.argv[3] ?? 'base-s1-8'}.json`).map(r => [r.seed, (r.weeks.find(w => w.w === 120) ?? r.weeks.at(-1)).r]));
const pct = x => Number.isFinite(x) ? `${Math.round(x * 100)}%` : '-';
const mean = xs => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN;
const sum = xs => xs.reduce((a, b) => a + b, 0);
// income: the trailing 8-week mean quest pay (the week itself included)
for (const r of runs) r.weeks.forEach((w, i) => { const t = r.weeks.slice(Math.max(0, i - 7), i + 1); w.inc = mean(t.map(x => x.g)); });
const idle2 = w => w.gold > Math.max(2000, 2 * w.inc) && w.gl !== 3;
const maxW = Math.max(...runs.map(r => r.weeks.length));
const out = [];
out.push(`E-0200 ${tag}: seeds ${runs.map(r => `${r.seed}x${r.weeks.length}`).join(' ')}`);
out.push('band     n   gate(25-40)  fWalled(<50)  needHands  hungry>12(0)  wage/pay(25-30 late)  gold>2000  idle>2000(<5 late)  idle>2wkInc  goalShortGold(>60 wk13-120)  questWin  deaths/100wk');
for (let a = 0; a < maxW; a += 30) {
  const ws = runs.flatMap(r => r.weeks.slice(a, a + 30));
  const deaths = sum(runs.filter(r => r.weeks.length > a).map(r => r.deaths.filter(w => w > a && w <= a + 30).length));
  const idle = ws.filter(w => w.gold > 2000 && w.gl !== 3).length;
  const span = ws.filter(w => w.w >= 13), qs = ws.filter(w => w.q);
  out.push([`${a + 1}-${a + 30}`.padEnd(8), String(ws.length).padStart(3),
    pct(mean(ws.map(w => w.at))).padStart(11), pct(mean(ws.map(w => w.fw))).padStart(13),
    pct(sum(ws.map(w => w.nh)) / Math.max(1, sum(ws.map(w => w.h)))).padStart(10),
    String(sum(ws.filter(w => w.w > 12).map(w => w.hu))).padStart(13),
    pct(sum(ws.map(w => w.wg)) / Math.max(1, sum(ws.map(w => w.g)))).padStart(21),
    pct(ws.filter(w => w.gold > 2000).length / ws.length).padStart(10),
    pct(idle / ws.length).padStart(19),
    pct(ws.filter(idle2).length / ws.length).padStart(12),
    pct(span.filter(w => w.gl === 3).length / Math.max(1, span.length)).padStart(28),
    pct(qs.filter(w => w.out === 'win').length / Math.max(1, qs.length)).padStart(9),
    (Math.round(deaths / ws.length * 1000) / 10).toString().padStart(13)].join(' '));
}
const late = runs.flatMap(r => r.weeks.filter(w => w.w > 120));
if (late.length) out.push(`after week 120 (seeds ${runs.filter(r => r.weeks.length > 120).map(r => r.seed).join(',')}): gold>2000 ${pct(late.filter(w => w.gold > 2000).length / late.length)} · idle (>2000, goal not short of gold) ${pct(late.filter(w => w.gold > 2000 && w.gl !== 3).length / late.length)} · idle (> max(2000, 2 wk income)) ${pct(late.filter(idle2).length / late.length)} · median gold / week income ${(() => { const x = late.map(w => w.gold / Math.max(1, w.inc)).sort((a, b) => a - b); return Math.round(x[x.length >> 1] * 10) / 10; })()} · wages/quest pay ${pct(sum(late.map(w => w.wg)) / Math.max(1, sum(late.map(w => w.g))))} · hungry merc-weeks ${sum(late.map(w => w.hu))}`);
out.push('seed  rungs@120 (vs baseline)  firstRung(2-4)  starters@120  goalShortGold wk13-120  fWalled wk1-120  deaths/100wk  hungry>12 (weeks)  hungry wk9-12');
for (const r of runs) {
  const w120 = r.weeks.find(w => w.w === 120) ?? r.weeks.at(-1);
  const first = r.weeks.find(w => w.r >= 1)?.w ?? '-';
  const span = r.weeks.filter(w => w.w >= 13 && w.w <= 120), early = r.weeks.filter(w => w.w <= 120);
  const hw = r.weeks.filter(w => w.w > 12 && w.hu > 0);
  out.push([String(r.seed).padEnd(5), `${w120.r} (${BASE_RUNGS[r.seed] ? pct(w120.r / BASE_RUNGS[r.seed]) : '-'} of ${BASE_RUNGS[r.seed] ?? '-'})`.padStart(16), String(first).padStart(15), `${w120.st}/3`.padStart(13),
    pct(span.filter(w => w.gl === 3).length / Math.max(1, span.length)).padStart(23), pct(mean(early.map(w => w.fw))).padStart(16),
    (Math.round(r.deaths.length / r.weeks.length * 1000) / 10).toString().padStart(13),
    `${sum(hw.map(w => w.hu))} (${hw.map(w => `wk${w.w}:${w.hu}/${w.m}`).join(' ') || '-'})`.padStart(18),
    String(sum(r.weeks.filter(w => w.w >= 9 && w.w <= 12).map(w => w.hu))).padStart(14)].join(' '));
}
const w120s = runs.map(r => r.weeks.find(w => w.w === 120) ?? r.weeks.at(-1));
const firstOk = runs.filter(r => { const f = r.weeks.find(w => w.r >= 1)?.w; return f >= 2 && f <= 4; }).length;
const d120 = sum(runs.map(r => r.deaths.filter(w => w <= 120).length)) / sum(runs.map(r => Math.min(120, r.weeks.length))) * 100;
const dAll = sum(runs.map(r => r.deaths.length)) / sum(runs.map(r => r.weeks.length)) * 100;
const within = runs.filter((r, i) => BASE_RUNGS[r.seed] && Math.abs(w120s[i].r / BASE_RUNGS[r.seed] - 1) <= 0.1).length;
const ratio = mean(runs.filter(r => BASE_RUNGS[r.seed]).map(r => (r.weeks.find(w => w.w === 120) ?? r.weeks.at(-1)).r / BASE_RUNGS[r.seed]));
out.push(`lines: rungs within 10% ${within}/${runs.length} (mean ${pct(ratio)}) · first rung wk 2-4 ${firstOk}/${runs.length} (>=6 of 8) · starters alive at 120 ${sum(w120s.map(w => w.st))}/${runs.length * 3} (>=14/24) · deaths wk 1-120 ${Math.round(d120 * 10) / 10}/100wk, all weeks ${Math.round(dAll * 10) / 10} (<=2.5) · goal short of gold >60% of wk 13-120 on ${runs.filter(r => { const s = r.weeks.filter(w => w.w >= 13 && w.w <= 120); return s.filter(w => w.gl === 3).length > 0.6 * s.length; }).length}/${runs.length} seeds · hungry merc-weeks wk 1-12 ${sum(runs.flatMap(r => r.weeks.filter(w => w.w <= 12).map(w => w.hu)))}`);
console.log(out.join('\n'));
// E-0193: the wage bill, weeks 1-120 summed over the seeds, and the level-ups (the history tally) in the same weeks
const wg120 = sum(runs.flatMap(r => r.weeks.filter(w => w.w <= 120).map(w => w.wg)));
console.log(`wages wk 1-120: ${Math.round(wg120)} over ${runs.length} seeds (${Math.round(wg120 / runs.length)} a seed)`);

// E-0194 (D-0546): the merc-weeks carrying each unmet-need penalty by band (share of merc-weeks), and the Food/Drink leaves
const NEEDS = ['Food', 'Drink', 'Hygiene', 'Clothing'];
if (runs.some(r => r.weeks.some(w => w.un))) {
  console.log('unmet penalty merc-weeks by band (count, share of merc-weeks):');
  for (let a = 0; a < maxW; a += 30) {
    const ws = runs.flatMap(r => r.weeks.slice(a, a + 30)), mw = sum(ws.map(w => w.m));
    console.log(`  ${`${a + 1}-${a + 30}`.padEnd(8)} merc-weeks ${mw}: ${NEEDS.map(n => { const c = sum(ws.map(w => w.un?.[n] ?? 0)); return `${n} ${c} (${pct(c / Math.max(1, mw))})`; }).join(' · ')}`);
  }
  const after = runs.flatMap(r => r.weeks.filter(w => w.w > 20)), mw = sum(after.map(w => w.m));
  console.log(`  after wk 20: merc-weeks ${mw}: ${NEEDS.map(n => { const c = sum(after.map(w => w.un?.[n] ?? 0)); return `${n} ${pct(c / Math.max(1, mw))}`; }).join(' · ')} (line: each under 40%)`);
}
if (runs.some(r => r.left)) console.log(`Food/Drink leaves: ${sum(runs.map(r => r.left?.length ?? 0))} (${runs.filter(r => r.left?.length).map(r => `seed ${r.seed}: wk ${r.left.join(',')}`).join('; ') || 'none'})`);

// E-0200 (D-0549): tiles' share of the gold spent at home, boosts' gold, and the production work no tile took, by band
if (runs.some(r => r.weeks.some(w => w.tg != null))) {
  console.log('tiles and boosts (gold so far at week 120; share of the gold spent at home, wages apart):');
  for (const r of runs) {
    const ws = r.weeks.filter(w => w.w <= 120), w120 = ws.at(-1), spent = sum(ws.map(w => w.sp ?? 0));
    console.log(`  seed ${r.seed}: tiles ${w120.tg} g (${pct(w120.tg / Math.max(1, spent))}) · boosts ${w120.bg} g (${pct(w120.bg / Math.max(1, spent))}) · spent ${Math.round(spent)} g`);
  }
  const all = runs.flatMap(r => r.weeks.filter(w => w.w <= 120)), spentAll = sum(all.map(w => w.sp ?? 0)), tgAll = sum(runs.map(r => (r.weeks.filter(w => w.w <= 120).at(-1)?.tg ?? 0)));
  console.log(`  all seeds: tiles ${pct(tgAll / Math.max(1, spentAll))} of gold spent (aim 8-15%)`);
  console.log('unused production work by band (work no tile took / the workers\' work; mean a week a seed):');
  for (let a = 0; a < maxW; a += 30) {
    const ws = runs.flatMap(r => r.weeks.slice(a, a + 30));
    console.log(`  ${`${a + 1}-${a + 30}`.padEnd(8)} unused ${(sum(ws.map(w => w.uw ?? 0)) / Math.max(1, ws.length)).toFixed(2)} of ${(sum(ws.map(w => w.rw ?? 0)) / Math.max(1, ws.length)).toFixed(2)} (${pct(sum(ws.map(w => w.uw ?? 0)) / Math.max(1, sum(ws.map(w => w.rw ?? 0))))})`);
  }
}

// E-0200 slice 4 (D-0552): per gated good the first week it was made on each seed (or never), the work left unused by gates, and
// the top goals that waited on goods (their materials)
if (runs.some(r => r.weeks.some(w => w.mk))) {
  const GATED = { flax: 2, flowers: 4, fruit: 6, wool: 3, honey: 6, beasts: 8, hides: 3, fish: 4, 'iron ore': 4, gems: 8, rope: 3, salt: 3, pottery: 4, 'practice weapons': 5, parchment: 6, games: 5,
    leather: 3, bandages: 3, boots: 4, 'belts and clasps': 5, cloak: 6, 'fine clothes': 10, 'fine boots': 10, cages: 4, 'iron tools': 5, steel: 7, glassware: 8, 'steel tools': 9, jewelry: 11,
    soap: 3, dye: 4, salve: 4, ink: 5, spirits: 5, liqueur: 7, potion: 8, medicines: 9, bread: 3, tea: 3, cheese: 4, beer: 4, wine: 7, sweets: 8, feast: 10, 'strong fertilizer': 7 };
  console.log('gated goods: first week made per seed 1-8 (- never; hides counts either building):');
  for (const [g, lv] of Object.entries(GATED)) {
    const firsts = runs.map(r => r.weeks.find(w => w.mk?.includes(g))?.w ?? '-');
    console.log(`  ${g} (${lv}): ${firsts.join(' ')}`);
  }
  const all = runs.flatMap(r => r.weeks);
  console.log(`work unused in buildings held back by a gate: ${(sum(all.map(w => w.gu ?? 0)) / Math.max(1, all.length)).toFixed(2)} a week a seed, ${pct(sum(all.map(w => w.gu ?? 0)) / Math.max(1, sum(all.map(w => w.rw ?? 0))))} of the production work`);
  const waits = {};
  for (const w of all) if (w.gs) for (const m of w.gs.m) waits[m] = (waits[m] ?? 0) + 1;
  console.log(`goal short of goods, seed-weeks by material: ${Object.entries(waits).sort((a, b) => b[1] - a[1]).map(([m, n]) => `${m} ${n}`).join(' · ') || 'none'}`);
}
