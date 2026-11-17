// E-0363 (D-0921: "balance budgeting principle is WP/week"): the budgets per tier in WP a week, from the data and P alone.
//   cd v5 && npx tsx ../experiments/E-0363-*/paper-wp.ts
// 1. X per tier: the WP a week one merc (one thrall) spends on one item of that tier (the item alone in its need), and each row's
//    draw = X / value; the full basket of a need to tier T (the split basket: the items share the need's Q).
// 2. Production Effectiveness by building tier: tier steps, output toggles (cumulative to that tier), the relic's cap, against a
//    budget of +30% a tier past the first (the sources' typical sum).
// 3. Other systems in WP a week: a worker's work, a tile's and a yield's price in weeks of that tile, quest pay per merc-week by difficulty.
import { P } from '../../v5/src/engine/params';
import { NEEDS, DREADS, LEDGER } from '../../v5/src/engine/data';
import { goodValue, needItems, treeOf, isProduction, nodeCost } from '../../v5/src/engine/base/tree';

const f = (x: number, d = 3) => (Number.isFinite(x) ? x.toFixed(d).replace(/\.?0+$/, '') : '-');
const Q = P.morale.basketQ;
console.log('## 1. X per tier (WP a week per unit on one item, alone in its need; units = X / value)\n');
console.log('| tier | X merc (Q x itemWp) | X thrall (x dreadFactor) | Morale points (merc / thrall) | points per WP | units a week of a good worth the frame |');
console.log('|---|---|---|---|---|---|');
for (const t of [1, 2, 3, 4]) {
  const x = Q * P.morale.itemWp[t - 1]!, pts = P.morale.itemPoints[t - 1]!, fr = P.base.goodValueWp[t - 1]!;
  console.log(`| T${t} | ${f(x)} | ${f(x * P.morale.dreadFactor)} | ${pts} / ${pts * P.morale.dreadFactor} | ${f(pts / x, 2)} | ${f(x / fr)} |`);
}
console.log('\nEvery row of a tier draws X / value of its good, so every option of a tier costs the same WP (durables at P.base.durableRate of it). Rows by need:\n');
console.log('| need | tier | rows (good: units a week per unit alone) | full basket of the need to this tier (WP a week, points) |');
console.log('|---|---|---|---|');
for (const need of [...NEEDS, ...DREADS]) {
  const fct = (DREADS as readonly string[]).includes(need) ? P.morale.dreadFactor : 1, items = needItems(need);
  for (const t of [1, 2, 3, 4]) {
    const rows = items.filter(i => i.tier === t);
    if (!rows.length) continue;
    const cells = rows.map(i => i.goods.length ? i.goods.map(g => `${g} ${f((Q * fct * P.morale.itemWp[t - 1]! * (P.base.durableGoods.includes(g) ? P.base.durableRate : 1)) / goodValue(g))}`).join(', ') : `${i.label} (no goods)`);
    const upto = items.filter(i => i.tier <= t && i.goods.length);
    const wp = upto.reduce((a, i) => a + ((Q * fct) / upto.length) * P.morale.itemWp[i.tier - 1]! * (P.base.durableGoods.includes(i.goods[0]!) ? P.base.durableRate : 1), 0);
    const pts = items.filter(i => i.tier <= t).reduce((a, i) => a + P.morale.itemPoints[i.tier - 1]! * fct, 0);
    console.log(`| ${need} | T${t} | ${cells.join(' · ')} | ${f(wp)} WP, ${pts} pts |`);
  }
}

console.log('\n## 2. Production Effectiveness by building tier (sources available to that tier, cumulative)\n');
console.log(`Sources: tier steps +${P.base.tierStepMod * 100}% each (T2-T4), each running output toggle +${P.base.toggleMod * 100}% (draws half its extra output in goods), a building relic up to +${P.base.relicModCap * 100}%, output boosts +${P.base.boost.pct * 100}% a copy (gold, endless). Budget (proposed): +30% a tier past the first from steps and toggles (T2 30%, T3 60%, T4 90%), the relic and boosts on top.\n`);
console.log('| building | T2: steps + toggles | T3 | T4 | off the budget |');
console.log('|---|---|---|---|---|');
for (const b of LEDGER.buildings.filter(x => isProduction(x.name))) {
  const t = treeOf(b.name), cells: string[] = [], off: string[] = [];
  for (const k of [2, 3, 4]) {
    const tg = t.filter(n => n.kind === 'toggle' && !n.item && n.tier <= k).length, v = P.base.tierStepMod * (k - 1) + P.base.toggleMod * tg, bud = 0.3 * (k - 1);
    cells.push(`${Math.round(v * 100)}% (${tg} toggle${tg === 1 ? '' : 's'})`);
    if (Math.abs(v - bud) > 0.2 + 1e-9) off.push(`T${k} ${Math.round(v * 100)} vs ${Math.round(bud * 100)}`);
  }
  console.log(`| ${b.name} | ${cells.join(' | ')} | ${off.join('; ') || '-'} |`);
}

console.log('\n## 3. Other systems in WP a week (1 WP = P.base.wpToGold = ' + P.base.wpToGold + ' gold)\n');
const W = (lv: number) => P.base.wpBase + P.base.wpPerLevel * (lv - 1);
console.log('| what | tier 1 | tier 2 | tier 3 | tier 4 |');
console.log('|---|---|---|---|---|');
console.log(`| a worker's work (skill 1 / 5 / 9 / 14) | ${f(W(1), 2)} | ${f(W(5), 2)} | ${f(W(9), 2)} | ${f(W(14), 2)} |`);
console.log(`| first bought tile (gold; weeks of that tile at 1 WP a week) | ${P.base.tile.gold.map(g => `${g} (${f(g / P.base.wpToGold, 1)} wk)`).join(' | ')} |`);
const b = 'Workshop', tr = treeOf(b);
console.log(`| a yield node (Prestige / gold; weeks of one tile) | ${[1, 2, 3, 4].map(k => { const y = tr.find(n => n.kind === 'yield' && n.tier === k) ?? treeOf('Alchemy Lab').find(n => n.kind === 'yield' && n.tier === k); if (!y) return '-'; const c = nodeCost(y.tier === k && tr.includes(y) ? b : 'Alchemy Lab', y, 0); return `${c.prestige} / ${c.gold} + ${f(c.wp, 1)} WP (${f((c.gold + c.wp * P.base.wpToGold) / P.base.wpToGold, 1)} wk)`; }).join(' | ')} |`);
console.log(`| a tier step (Prestige; T2-T4) | - | ${P.prestige.tierStep.slice(1).join(' | ')} |`);
const qd = P.quest.budgetDifficulty;
console.log(`\nQuest pay per merc-week in WP (budget = size x difficulty x W(level) x level and star terms; per merc: difficulty x W): easy ${qd.easy} W, medium ${qd.medium} W, hard ${qd.hard} W, nightmare ${qd.nightmare} W, against 1 W for the same merc at home; the auto-player counts ${0.7} of it as gold. The Market sells goods at ${P.quest.marketMarkup} x value (${P.quest.marketMarkup} WP of gold a WP of goods); Supply buyers pay ${P.contracts?.supplyMult ?? '1.5'} x, at most ${P.contracts?.maxMult ?? '1.9'} x.`);
