// Round 2 of the recipe proposal (D-1103 points 972-975): units by consumption, the lifts a tier later, Morale re-derived, every
// building near one worker. Pen and paper: reads the repo's derivation and content (leather at T1 in the working tree); runs nothing
// of the game. calc.mjs calls round2() and puts its tab first on index.html.
import { C, D, T, G, book, rescale, moved, workers, toggles, PROD, PRESTIGE, CAPTIVE, ANCHORS } from './model.mjs';

const sum = xs => xs.reduce((a, x) => a + x, 0);
const f = (x, d = 2) => (x == null || Number.isNaN(x) ? '-' : Number(x).toFixed(d));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const table = (head, rows) => `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="n"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const wcell = x => { const c = x > 2.05 ? 'hot' : x > 1.25 ? 'warm' : x < 0.5 && x >= 0.05 ? 'cold' : ''; return `<span class="${c}">${f(x)}</span>`; };

export const N = 4;                                    // the recipe rule kept from round 1 (the designer: "i think 'n' is correct")
export const DECIDED = { rugs: 'Atelier' };            // the designer: "ok move rugs to atelier"
export const ASK = { glassware: 'Laboratory', bombs: 'Laboratory', dye: 'Atelier', lotions: 'Apothecary' }; // questions, not picks
const REASON = {
  rugs: 'Woven floor decor is an artisan\'s work (decided).',
  glassware: 'Glass is blown for flasks and retorts, a laboratory\'s own craft.',
  bombs: 'Black powder and fuses are mixed where the reagents are.',
  dye: 'Painters grind and mix their own pigments; the Atelier\'s Pigments toggle burns dye already.',
  lotions: 'Lotions and balms are what an apothecary sells.',
  fragrance: 'Perfume is mixed and sold by the apothecary.',
  jewelry: 'A jeweller works at an artisan\'s bench.',
  pottery: 'The potter\'s wheel is a craft bench (but the Atelier gets busy).',
  cushions: 'Stuffing and sewing cushions is decor work.',
  honey: 'Hives in the orchards (but the Farm gets busy).',
  cages: 'Hunters build their own cages (but the Lodge gets busy).',
  steel: 'Smelting at the mine (but the Mine gets busy).',
  poison: 'An apothecary keeps poisons (moves almost nothing).',
};
const CANDS = { glassware: 'Laboratory', bombs: 'Laboratory', dye: 'Atelier', lotions: 'Apothecary', fragrance: 'Apothecary', jewelry: 'Atelier', pottery: 'Atelier', cushions: 'Atelier', honey: 'Farm', cages: "Hunter's Lodge", steel: 'Mine', poison: 'Apothecary' };

export function round2() {
  const X = D.morale.inc, Y = D.thralls.inc;        // the item sizes X_t (merc) and Y_t (thrall dread), D-1048 / R38
  const r = L => D.rows[L - 1], mid = T.TIER_MID;
  const run = B => ANCHORS.map(L => workers(B, L));
  const by = (w, b) => w.rows.find(x => x.building === b).workers;

  // ---- workers: round 1 (bonus 5%), bonus 0, + rugs (decided), + the asked moves
  const B1 = moved(book(() => N, 0.05), { rugs: 'Tailor' }), B4 = book(() => N, 0), B4t = moved(B4, { rugs: 'Tailor' }), Bd = moved(B4, DECIDED), Ba = moved(B4, { ...DECIDED, ...ASK });
  const today0 = run(moved(book(() => 1, 0), { rugs: 'Tailor' })), todayB = run(moved(book(() => 1, 0.05), { rugs: 'Tailor' })), w1 = run(B1), w4 = run(B4t), wd = run(Bd), wa = run(Ba);
  // ---- the consumption units: a unit of a good is worth X_t of its own tier (gathered or made); the per-unit book is a rescale
  const Vt = g => X[G[g].tier - 1];
  const U = rescale(Bd, g => Vt(g) / Bd[g].value), wu = run(U);
  const cancel = Math.max(...wu.flatMap((w, i) => w.rows.map((x, j) => Math.abs(x.workers - wd[i].rows[j].workers))));
  const totals = ANCHORS.map((L, i) => ({ L, need: wd[i].total, have: r(L).producers + r(L).squad }));
  // ---- n recheck (bonus 0, with rugs; with the asked moves)
  const nScan = [3, 4, 5, 6].map(n => { const out = {}; for (const [k, mv] of [['decided', DECIDED], ['asked', { ...DECIDED, ...ASK }]]) { const ws = run(moved(book(() => n, 0), mv));
    out[k] = { maxNoT: ws.map(w => Math.max(...w.rows.filter(x => x.building !== 'Tailor').map(x => x.workers))), tailor: by(ws[2], 'Tailor'), dev: sum(ws[2].rows.filter(x => x.building !== 'Tailor').map(x => Math.abs(x.workers - 1))) }; } return { n, ...out }; });
  // ---- each candidate move alone (on top of rugs): workers it shifts
  const moves = Object.entries(CANDS).map(([g, to]) => { const ws = run(moved(B4, { ...DECIDED, [g]: to })), from = B4[g].sources[0].building;
    return { g, from, to, shift: [0, 1, 2].map(i => by(ws[i], to) - by(wd[i], to)), fromNow: by(ws[2], from), toNow: by(ws[2], to), tier: G[g].tier }; });

  // ---- Morale: the walkthrough's item counts at each tier's middle row (goods a merc = the row's, D.morale.drawn)
  const M = L => D.morale.drawn[L - 1];
  const oldItems = [2, 3, 4].map(t => (M(mid[t - 1]) - 5 * X[0]) / X[t - 1]); // today: the 5 basics at X1, the rest at X_t
  const keep = [5 * X[0]]; const newItems = [];                                 // new: keep what you had, add own-tier items
  for (const t of [2, 3, 4]) { const n = (M(mid[t - 1]) - keep[t - 2]) / X[t - 1]; newItems.push(n); keep.push(keep[t - 2] + n * X[t - 1]); }
  const liftAll3 = (5 + newItems[0]) * X[1];                                    // T3: basics and T2 items all lifted to X2
  // the alternative: the same number k of new items each tier (k = T2's), X solved
  const k = newItems[0], altX = [X[0], X[1]]; { let carried = 5 * X[0] + k * X[1]; for (const t of [3, 4]) { const x = (M(mid[t - 1]) - carried) / k; altX.push(x); carried += k * x; } }
  const shareRows = [3, 6, 9, 11, 14, 16, 19, 21].map(L => [`Lv ${L}`, `${Math.round(r(L).share * 100)}%`, f(M(L), 2), f(r(L).staffMerc, 2), `${Math.round(r(L).share * 100)}% (same)`]);

  // ---- draws a merc-week (units), consumption units: a good of tier g served at spending level s draws X_s / X_g units
  const lv = [3, 9, 14, 19], cap = L => { const t = L <= 6 ? 1 : L <= 11 ? 2 : L <= 16 ? 3 : 4; return t; };
  const drawGoods = [['wood', 1], ['vegetables', 1], ['linen', 1], ['planks', 2], ['furniture', 2], ['boots', 2], ['cushions', 3], ['bread', 3], ['luxury furniture', 4], ['fine clothes', 4]];
  const drawRows = drawGoods.map(([g, itemT]) => [esc(g) + ` (T${G[g].tier} good, T${itemT} item)`, ...lv.map(L => { const t = cap(L); if (t < itemT) return '-';
    const own = X[itemT - 1] / Vt(g), lifted = t > itemT ? X[Math.max(itemT, t - 1) - 1] / Vt(g) : null;
    return lifted != null && t - 1 > itemT ? `${f(own)} (lifted ${f(lifted)})` : f(own); })]);

  // ---- checks
  const itemTier = {}; for (const [tab, dr] of [[C.needs, false], [C.dreads, true]]) for (const i of Object.values(tab).flat()) for (const g of i.goods) { const cur = itemTier[g]; if (!cur || (cur.dread && !dr) || (cur.dread === dr && i.tier < cur.tier)) itemTier[g] = { tier: i.tier, dread: dr }; }
  const durable = new Set(C.P.base.durableGoods), material = new Set(Object.keys(C.buildMaterials));
  const r79 = Object.entries(itemTier).filter(([g]) => !durable.has(g) && !material.has(g)).map(([g, it]) => ({ g, units: (it.dread ? Y : X)[it.tier - 1] / Vt(g), it }));
  const r79min = r79.reduce((a, x) => (x.units < a.units ? x : a));
  const BASE = L => 1 + T.INCREMENT * (L - 1);
  const togs = C.buildings.flatMap(b => toggles(b.name).map(n => ({ b: b.name, n, g: n.consumes[0] })));
  const r18 = togs.flatMap(({ b, n, g }) => [2, 3, 4].filter(s => s >= n.tier).map(s => { const L = mid[s - 1], W = b === 'War Room' ? r(L).squad * BASE(L) : b === 'Contracts Office' ? D.office[s - 1].officeW : BASE(L); return { b, g, s, u: (T.TOGGLE_NET[s - 2] * W) / Vt(g) }; }));
  const r18min = r18.reduce((a, x) => (x.u < a.u ? x : a)), r18max = r18.reduce((a, x) => (x.u > a.u ? x : a)), r18bad = r18.filter(x => x.u < 0.2 || x.u > 60);
  const r19bad = togs.filter(({ n, g }) => G[g].tier > n.tier);
  const recs = Object.values(U).flatMap(x => x.sources.filter(s => s.recipe.length).map(s => ({ g: x.name, s, share: s.work / x.value })));
  const minShare = recs.reduce((a, x) => (x.share < a.share ? x : a));
  const sameVal = recs.filter(x => x.s.recipe.some(i => G[i].tier === G[x.g].tier)).length, higherIn = recs.filter(x => x.s.recipe.some(i => G[i].tier > G[x.g].tier));
  const r80 = Object.values(U).filter(x => new Set(x.sources.filter(s => s.recipe.length).map(s => +(s.work + sum(Object.entries(s.inputs).map(([i, q]) => q * U[i].value))).toFixed(9))).size > 1);

  // ---- the recipe table per unit (decided version: rugs at the Atelier)
  const q = x => (x >= 10 ? f(x, 1) : f(x, 2));
  const recipeRows = C.goods.flatMap(g => U[g.name].sources.map(s => [esc(g.name), `T${g.tier}`, esc(s.building), s.recipe.length ? `${s.recipe.map(i => `${q(s.inputs[i])} ${esc(i)}`).join(' + ')} + ${q(s.work)} WP → 1` : `${q(s.work)} WP → 1 (a tile-WP gathers ${f(1 / s.work, 2)})`, f(U[g.name].value, 3), s.recipe.length ? `${Math.round((100 * s.work) / U[g.name].value)}%` : '100%', f(U[g.name].value * 10, 1)]));

  // ---- the page tab
  const order = [...PROD].sort((a, z) => by(wd[2], z) - by(wd[2], a));
  const wRows = order.map(b => [esc(b), ...[0, 1, 2].map(i => wcell(by(w1[i], b))), ...[0, 1, 2].map(i => wcell(by(w4[i], b))), ...[0, 1, 2].map(i => `<b>${wcell(by(wd[i], b))}</b>`), ...[0, 1, 2].map(i => wcell(by(wa[i], b)))]);
  const tot = ws => ws.map(w => `<b>${f(w.total, 1)}</b>`);
  const mvRows = moves.map(m => [`${esc(m.g)} (T${m.tier}): ${esc(m.from)} → ${esc(m.to)}`, esc(REASON[m.g] ?? ''), ...m.shift.map(x => f(x)), `${esc(m.from)} ${f(m.fromNow)}, ${esc(m.to)} ${f(m.toNow)}`, ASK[m.g] ? 'in the set' : '']);
  const rugShift = [0, 1, 2].map(i => by(wd[i], 'Atelier') - by(w4[i], 'Atelier'));
  const nRows = nScan.map(x => [String(x.n) + (x.n === N ? ' (kept)' : ''), ...x.decided.maxNoT.map(v => f(v)), f(x.decided.tailor), f(x.decided.dev), ...x.asked.maxNoT.map(v => f(v)), f(x.asked.dev)]);
  const lt21 = order.filter(b => b !== 'Tailor' && by(wd[2], b) > 1.2).map(b => `${b} ${f(by(wd[2], b))}`).join(', ');
  const lo21 = order.filter(b => by(wd[2], b) < 0.85).map(b => `${b} ${f(by(wd[2], b))}`).join(', ');
  const la21 = order.filter(b => b !== 'Tailor' && by(wa[2], b) > 1.2).map(b => `${b} ${f(by(wa[2], b))}`).join(', ');

  const html = `
<section class="tab" data-name="Round 2">
<h2>Round 2: units by what a merc uses, lifts a tier later, about one worker a building</h2>
<p class="sub">Your rulings of 2026-12-04 (D-1103 points 972-975): the 5% chain bonus is gone, leather is T1, a unit is what one merc uses a week, the "more portions" lifts open a tier later, rugs move to the Atelier. Paper only: worked from the repo's balance paper and goods data, no game run.</p>
<h3>The answer</h3>
<ul>
<li><b>One unit = one merc's week of its tier's item.</b> A unit of any T1 good is worth <b>${f(X[0], 3)} WP</b>, T2 <b>${f(X[1], 3)}</b>, T3 <b>${f(X[2], 3)}</b>, T4 <b>${f(X[3], 3)}</b> (the item sizes, derived; unchanged, see Morale). So a merc eats 1 wood a week at T1, 1 furniture at T2, 1 cushion at T3, 1 luxury furniture at T4. A gathering tile makes <b>${f(1 / X[0], 2)} wood a WP</b> (you guessed about 3: derived, it is ${f(1 / X[0], 2)}).</li>
<li><b>Morale: the item sizes do not need to change.</b> The paper already sizes them without the lifts, and its walkthrough never lifts an item. With lifts a tier later, a merc keeps its old items and adds <b>${f(newItems[0], 2)} / ${f(newItems[1], 2)} / ${f(newItems[2], 2)}</b> new items at T2 / T3 / T4. The Morale share of each row and every Morale threshold stay as they are.</li>
<li><b>Workers at T4 (Lv 21), rugs moved:</b> the Tailor <b>${f(by(wd[2], 'Tailor'))}</b>, and every other building between ${f(Math.min(...wd[2].rows.map(x => x.workers)))} and ${f(Math.max(...wd[2].rows.filter(x => x.building !== 'Tailor').map(x => x.workers)))}. Over 1.2: ${esc(lt21)}. Under 0.85: ${esc(lo21)}.</li>
<li><b>If you also say yes to four more moves</b> (glassware and bombs to the Laboratory, dye to the Atelier, lotions to the Apothecary), the T4 makers fall to about one (Smithy ${f(by(wa[2], 'Smithy'))}, Alchemy Lab ${f(by(wa[2], 'Alchemy Lab'))}, Workshop ${f(by(wa[2], 'Workshop'))}) and the Laboratory rises to ${f(by(wa[2], 'Laboratory'))}. Still over 1.2: ${esc(la21)}. These are questions, not picks.</li>
<li><b>The totals reconcile exactly:</b> with the bonus gone, the goods need ${totals.map(t => f(t.need, 2)).join(' / ')} workers at Lv 11 / 16 / 21, against producers + squad ${totals.map(t => t.have).join(' / ')}. The 0.06 at Lv 21 is the Laboratory, which has no T2 toggle.</li>
<li><b>Unit size cancels out of every worker count:</b> the consumption units give the same workers as the round-1 units to ${cancel.toExponential(0)}.</li>
<li><b>Dropping the 5% bonus costs work:</b> the same goods take ${f(today0[0].total - todayB[0].total, 1)} / ${f(today0[1].total - todayB[1].total, 1)} / ${f(today0[2].total - todayB[2].total, 1)} more workers at Lv 11 / 16 / 21 (5 / 8 / 11%). The paper no longer has that hidden slack. Hard drawing 95% of the needs' goods in play (point 975) gives back 5%: a cushion, not a paper number.</li>
</ul>

<h3>1. Units by consumption</h3>
<p>Every good's unit is worth its own tier's item size, X<sub>t</sub> (the WP one merc's item draws a week at spending level t, <code>morale.levelWp</code>). Gathered or made, a T1 good is ${f(X[0], 3)} WP a unit. So a need item draws exactly 1 unit a merc-week of a good of its own tier, and more units of a lower-tier good lifted up.</p>
<p><b>Units a merc draws a week</b> at each tier's middle level (the walkthrough's levels), at the item's own size and, where allowed now, lifted one tier below the merc's tier:</p>
<div class="scroll">${table(['Good', 'Lv 3 (T1)', 'Lv 9 (T2)', 'Lv 14 (T3)', 'Lv 19 (T4)'], drawRows)}</div>
<p>Raw goods are plenty and cheap (a T1 wood is ${f(X[0], 2)} WP; a lifted wood at T4 is 7 units a merc-week). Processed goods are few and dear (one luxury furniture a merc-week, worth ${f(X[3], 2)} WP, ${f(X[3] / X[0], 1)}× a wood). A whole company of 34 at Lv 21 eats 34 luxury furniture a week if every merc runs that item.</p>
<p><b>Thralls:</b> their dread items are smaller (Y<sub>t</sub> ${Y.map(y => f(y, 3)).join(' / ')}), so a thrall draws about half a unit a week of its tier's good (${f(Y[0] / X[0], 2)} at T1, ${f(Y[3] / X[3], 2)} at T4).</p>

<h3>2. Morale with the lifts a tier later</h3>
<p>The lift ("Second / Fine / Lavish servings", <code>special:portions2-4</code>) now opens a tier later: at T3 a merc may raise its lower goods to the T2 size, at T4 to the T3 size, and the T4 size only with a faction blueprint (outside the table, like the T5 blueprints).</p>
<p><b>How the item sizes are set today:</b> X1 = the Lv 3 row's Morale goods a merc ÷ the 4 basic needs drawn there (R30); X<sub>t</sub> = X1 × the merc WP at the tier's middle ÷ at Lv 3 (R31, D-1048). Neither step reads the lift. And the paper's walkthrough past T1 keeps the five basics at X1 and spends the rest on items at X<sub>t</sub> (<code>derive.mjs</code> line 1086), which is exactly what the new rule allows. So the table's Morale goods a merc are met at every tier's middle without any lift, and <b>X<sub>t</sub> stays ${X.map(x => f(x, 3)).join(' / ')}</b> (rising ✓).</p>
${table(['Tier middle', 'Morale goods a merc (row)', 'Old walkthrough: items at X<sub>t</sub> on top of the basics', 'New walkthrough: new own-tier items, old items kept as they were'], [2, 3, 4].map((t, i) => [`Lv ${mid[t - 1]} (T${t})`, f(M(mid[t - 1]), 3), f(oldItems[i], 2), f(newItems[i], 2)]))}
<p>Old: at T3 and T4 the walkthrough's T2 items were lifted to the new size. New: a merc keeps its T2 items at the T2 size and adds 1.25 T3 items, then keeps those and adds 1.05 T4 items. The goods a merc draws are the same, so the Morale share of every row stays:</p>
${table(['Row', 'Morale share (old)', 'Morale goods a merc (WP)', 'Staff service a merc (WP)', 'Morale share (new)'], shareRows)}
<p><b>Points:</b> an item gives 10 × the WP it draws (<code>itemPoints</code>): ${X.map(x => f(10 * x, 1)).join(' / ')} Morale at sizes 1-4, unchanged. A lifted lower good now gives at most the size one tier below the merc's (a T1 good at T3 gives ${f(10 * X[1], 1)}, not ${f(10 * X[2], 1)}). The Morale thresholds (<code>morale.forLevel</code>) read the walkthrough's goods a merc, which do not move, so they stay.</p>
<p><b>What cannot work:</b> "keep everything and lift it all". At T3 the basics plus the T2 items, all lifted to the T2 size, draw ${f(liftAll3, 2)} WP a merc against the ${f(M(14), 2)} the Lv 14 row has, before any T3 item. Lifting everything is more than the row pays for, so the lift stays a choice, not the walkthrough's plan.</p>
<p><b>The other way to read your ruling</b> (a question): if every tier should add the same number of new items as T2 does (${f(k, 2)}), the sizes come out ${altX.map(x => f(x, 3)).join(' / ')}: still rising, but the T3 and T4 items about half today's. That is flatter Morale per item and smaller T3/T4 units. I kept today's sizes.</p>

<h3>3. Workers per building (every production and Prestige toggle on)</h3>
<div class="scroll">${table(['Building', 'Round 1 Lv 11', 'Lv 16', 'Lv 21', 'n=4, no bonus (rugs at Tailor) Lv 11', 'Lv 16', 'Lv 21', '<b>+ rugs to Atelier Lv 11</b>', '<b>Lv 16</b>', '<b>Lv 21</b>', '+ the 4 asked moves Lv 11', 'Lv 16', 'Lv 21'], [...wRows, ['<b>Total</b>', ...tot(w1), ...tot(w4), ...tot(wd), ...tot(wa)]])}</div>
<p>"Round 1" is round 1's proposal (with the 5% bonus). Rugs to the Atelier (already in the working-tree ledger) moves ${rugShift.map(x => f(x)).join(' / ')} of a worker from the Tailor to the Atelier at Lv 11 / 16 / 21 (the Guild Hall's Carpets toggle burns rugs). <b>At Lv 11 and 16</b> the Farm, Pasture, Hunter's Lodge and Work Yard carry 1.0-1.5 each and the T3/T4 makers less, since their goods are not drawn yet. The producers column (9 / 13) staffs the busiest buildings; the rest wait, as the table implies (Round 1 tab).</p>
<h3>The recipe rule, rechecked</h3>
<p>n = ${N} still holds: per WP of a good, the maker does 4 ÷ (4 + its inputs' standard cost) of it, the inputs the rest (a standard cost: 1 WP for a gathered input, a made input costed by the same rule). In consumption units the same split is written per unit, below. Workers at the busiest building other than the Tailor:</p>
${table(['n', 'Rugs only Lv 11', 'Lv 16', 'Lv 21', 'Tailor Lv 21', 'Lv 21 total distance from 1', 'With the 4 moves Lv 11', 'Lv 16', 'Lv 21', 'Distance from 1'], nRows)}
<p>With the moves, n = 5 is a hair better at Lv 21 (and worse nowhere much). Not worth changing your "n is correct".</p>

<h3>4. Moves (rugs decided; the rest are questions)</h3>
<p>Each move alone, on top of rugs: workers it shifts to the new building at Lv 11 / 16 / 21, and both buildings at Lv 21 after.</p>
<div class="scroll">${table(['Move', 'Why it makes sense', 'Lv 11', 'Lv 16', 'Lv 21', 'At Lv 21 after', 'Set'], mvRows)}</div>
<p>The four in "the set" are the ones that take the over-1 makers to about one without pushing anything else over 1.2. The gatherers (Pasture ${f(by(wa[2], 'Pasture'))}, Work Yard ${f(by(wa[2], 'Work Yard'))}) stay a bit over. A move that helps them (honey to the Farm) pushes the Farm over instead.</p>

<h3>5. Every recipe, per unit made (rugs at the Atelier)</h3>
<p>Value a unit is the tier's size. "Maker's share" is the part of the unit's WP that is the maker's own work.</p>
<div class="scroll">${table(['Good', 'Tier', 'Made at', 'Recipe per unit', 'Value a unit (WP)', "Maker's share", 'Gold a unit (×10, before markup)'], recipeRows)}</div>

<h3>6. The checks (done twice: once in the derivation, once from the written per-unit recipes)</h3>
<ul>
<li><b>Totals:</b> goods workers = producers + squad at Lv 11 / 16 / 21 (${totals.map(t => `${f(t.need, 2)} vs ${t.have}`).join('; ')}).</li>
<li><b>Unit size cancels:</b> per-unit (consumption) recipes vs round-1 recipes, largest difference in any building's workers ${cancel.toExponential(1)}.</li>
<li><b>R79 (a need good's draw over 0.1 units a merc-week):</b> the lowest is ${esc(r79min.g)} at ${f(r79min.units, 2)} units (${r79min.it.dread ? 'a thrall dread item' : 'a merc item'}). Every merc item draws 1 unit or more. R79's halving never fires: the consumption rule replaces it.</li>
<li><b>R18 (a toggle draws 0.2-60 units a worker):</b> lowest ${f(r18min.u, 2)} (${esc(r18min.b)}, ${esc(r18min.g)}, step T${r18min.s}), highest ${f(r18max.u, 1)} (${esc(r18max.b)}, ${esc(r18max.g)}, step T${r18max.s}); ${r18bad.length} out of range.</li>
<li><b>R19 (a toggle draws its own tier or lower):</b> ${r19bad.length ? esc(r19bad.map(x => x.b + ' ' + x.g).join(', ')) : 'all hold'} (leather at T1 is under the Torture Chamber's T2 Whips).</li>
<li><b>R80 (every recipe of a good equally effective):</b> ${r80.length ? 'differs for ' + esc(r80.map(x => x.name).join(', ')) : 'every good\'s recipes make the same value a unit'}; a cheaper recipe takes more work. Smallest maker's share ${Math.round(minShare.share * 100)}% (${esc(minShare.g)}). Every share is positive.</li>
<li><b>Value rises down the chain:</b> almost no recipe takes an input of a higher tier than its product. ${sameVal} recipes take an input of their own tier, worth the same a unit as the product (leather and hides are both T1). With tiers as the unit, that is as far as "processed is dearer" goes.${higherIn.length ? ' One exception: ' + esc([...new Set(higherIn.map(x => x.g))].join(', ')) + ' (T1) can be made from coal, a gathered T2 good, so a coal unit is worth more than an iron unit (question 2 fixes it).' : ''}</li>
<li><b>Points and thresholds:</b> unchanged (section 2).</li>
</ul>

<h3>7. What the implementation needs (nothing done here)</h3>
<ul>
<li><b>Paper (<code>tools/balance</code>):</b> <code>PRODUCTION_BONUS</code> 0 (point 972); a recipe-share rule (n = 4) and the unit rule (value a unit = X<sub>t</sub> of the good's tier) in <code>derive.mjs</code> lines 506-542, replacing R79's halving; R30, R31 unchanged; the T1 opening simulation re-derived (it reads the bonus, line 837); the worker places (R10, line 587-606) re-derived (fewer: the gatherers lose their extra places).</li>
<li><b><code>data/balance.json</code>:</b> all 111 goods: value a unit, each recipe's inputs a unit and work a unit (the table above); <code>productionBonus</code> 0. The engine reads them already (<code>base/tree.ts</code> goodValue, unitWork, inputUnits); tiles, toggles, need draws, rations, Market prices, Supplies and material costs all go through <code>goodValue</code> and need no code change.</li>
<li><b>Params in units that must be rescaled to keep their WP:</b> <code>start.stock</code> (vegetables 13, water 9, wood 12, clay 3 → ×${f(1 / X[0], 2)}: 34 / 24 / 32 / 8); <code>base.seedUnits</code> 3 → 8 (or keep 3 and let a seed cost 1.1 WP); <code>morale.levelWp</code> unchanged.</li>
<li><b>Code with a unit floor:</b> <code>events/director.ts</code> line 177 sizes an event's goods by <code>max(0.5, goodValue)</code>; a T1 unit is ${f(X[0], 2)}, so T1 event gifts come out ${Math.round((1 - X[0] / 0.5) * 100)}% short. Drop the floor or set it under X1.</li>
<li><b>The lifts:</b> <code>special:portions2/3</code> already sit a tier later in <code>base/tree.ts</code> line 208. <code>portions4</code> must move behind a faction blueprint like the T5 one (<code>special:T5</code>, D-1128), and the paper's purchase count must leave it out as it leaves T5 out (derive.mjs, where it skips <code>special:T5</code>).</li>
<li><b>Ledger:</b> <code>docs/production-chains.html</code> rugs Tailor → Atelier (and any asked move you approve), then <code>npm run port-data</code>; leather T1 is in the working tree already.</li>
<li><b>Loot and the Market:</b> they price goods by <code>goodValue</code> (loot/index.ts line 62, contracts line 104), so their WP and gold do not change. Only their unit counts do (T1 loot drops come as 2.6× the units).</li>
<li><b>Tests</b> that pin unit counts (goods, the opening, the Market) will need their numbers moved.</li>
</ul>

<h3>Flagged picks (mine)</h3>
<ul>
<li>Item sizes X<sub>t</sub> unchanged; the walkthrough keeps old items and adds new ones (2.46 / 1.25 / 1.05 a merc). The other reading (the same number of new items each tier) is a question below.</li>
<li>Raw T2 goods (coal, fertilizer) take the T2 unit (${f(X[1], 3)} WP), as "every good's unit by its own tier" says: a coal tile makes ${f(1 / X[1], 2)} a WP.</li>
<li>The recipe split stays n = 4 in WP terms; the per-unit numbers above are that split in consumption units.</li>
<li>The four moves in "the set" are my shortlist; each is your call.</li>
</ul>
<h3>Questions</h3>
<ol>
<li>Item sizes stay ${X.map(x => f(x, 2)).join(' / ')} WP, and a merc adds 2.5 / 1.25 / 1 new items a tier. OK, or should every tier add the same number of new items (T3/T4 items about half today's)?</li>
<li>Coal and fertilizer are T2 goods: a unit of either is ${f(X[1], 2)} WP (a T2 unit) though they are gathered. OK, or should every gathered good be a T1-size unit?</li>
<li>Glassware and bombs to the Laboratory?</li>
<li>Dye to the Atelier?</li>
<li>Lotions to the Apothecary?</li>
<li>Pasture and Work Yard sit about 1.3 at T4: accept, or look for a gatherer move?</li>
<li>Scriptorium stays about 0.4 (only toggles burn its goods): accept?</li>
<li>Seeds for a yield upgrade: keep 3 units (cheaper, about 1.1 WP) or 8 units (today's 3 WP)?</li>
</ol>
</section>`;
  return { html, data: { X, Y, newItems, oldItems, altX, totals, cancel, wd: wd.map(w => w.rows), wa: wa.map(w => w.rows), moves, nScan, r79min, r18min, r18max, r18bad, r19bad, minShare, sameVal } };
}
