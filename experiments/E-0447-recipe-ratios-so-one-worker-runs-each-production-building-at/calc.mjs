#!/usr/bin/env node
// Paper script for the recipe-ratio proposal (one worker per production building at T4). Pen and paper: reads the repo's balance
// derivation (tools/balance) and the engine's content through it; runs nothing of the game. Rerun:
//   flock /tmp/airaider-heavy.lock node calc.mjs        -> writes data.json and index.html beside this file
// The model is model.mjs (per building: the row's Morale goods spread over the need options as derive.mjs's places do, the Prestige
// toggles' goods, the production toggles' goods, each traced up its recipe chain; workers = work / one worker's gross WP).
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { round2 } from './round2.mjs';
import { moved } from './model.mjs';
import { C, D, T, book as bookNow, workers, outsideToggles, chainWork, srcOf, PROD, CAPTIVE, G, tierOf, ANCHORS } from './model.mjs';

const here = dirname(fileURLToPath(import.meta.url));
// round 1 is kept as published: rugs at the Tailor (the ledger has since moved them to the Atelier, D-1103)
const book = (y, ...a) => moved(bookNow(y, ...a), { rugs: 'Tailor' });
const K = 4;                       // the proposal: every made recipe turns one set of inputs into K units (Claude's pick, to confirm)
const GATH = ['Farm', 'Pasture', "Hunter's Lodge", 'Work Yard', 'Mine'];
const sum = xs => xs.reduce((a, x) => a + x, 0);
const f = (x, d = 2) => (x == null || Number.isNaN(x) ? '-' : Number(x).toFixed(d));

const B0 = book(() => 1), B1 = book(() => K);
// check: today's book is data/balance.json's values (via derive)
const mism = Object.entries(D.goods).filter(([g, x]) => Math.abs(x.v0 - B0[g].value) > 1e-6).map(([g]) => g);
if (mism.length) throw new Error(`today's values differ from the derivation: ${mism.join(', ')}`);

// ---------------------------------------------------------------- A. today, and C. the proposal, at Lv 11 / 16 / 21
const run = (B, opts = {}) => ANCHORS.map(L => workers(B, L, opts));
const today = run(B0), prop = run(B1), todayOut = run(B0, { outside: true }), propOut = run(B1, { outside: true }),
  propOutCap = run(B1, { outside: true, captives: true }), todayTop = run(B0, { spread: 'top' }), propTop = run(B1, { spread: 'top' });
const staffed = w => sum(w.rows.map(r => (r.workers < 0.05 ? 0 : Math.max(1, Math.round(r.workers)))));
const nearest = w => sum(w.rows.map(r => Math.round(r.workers)));
const gathShare = w => sum(w.rows.filter(r => GATH.includes(r.building)).map(r => r.demand)) / sum(w.rows.map(r => r.demand));

// the candidates for the one number (B: the lever scanned)
const cands = [1, 2, 3, 3.5, 4, 5, 6].map(k => { const ws = run(book(() => k)); const w21 = ws[2];
  return { k, max: ws.map(w => Math.max(...w.rows.map(r => r.workers))), maxNoT: ws.map(w => Math.max(...w.rows.filter(r => r.building !== 'Tailor').map(r => r.workers))),
    min21: Math.min(...w21.rows.map(r => r.workers)), staffed21: staffed(w21), total: ws.map(w => w.total), gath21: gathShare(w21) }; });

// a per-building yield solved to the one-worker target (shown only: why it is not the proposal)
const perB = (() => { const target = b => (b === 'Tailor' ? 2 : 1); const kb = Object.fromEntries(PROD.map(b => [b, K])); let w;
  for (let it = 0; it < 60; it++) { w = workers(book((g, r, I, bld) => kb[bld] ?? K), 21);
    for (const r of w.rows) if (!GATH.includes(r.building)) kb[r.building] = Math.min(64, Math.max(1, kb[r.building] * (target(r.building) / Math.max(r.workers, 0.01)) ** 0.7)); }
  return { kb, rows: w.rows }; })();

// worked chain examples (10 WP of the good drawn): work by building at k = 1, 2, 4
const examples = ['leather', 'boots', 'fine boots', 'medicines'].map(g => ({ good: g, ks: [1, 2, 4].map(k => { const B = book(() => k); const at = chainWork(B, g, 10); return { k, value: B[g].value, at, total: sum(Object.values(at)) }; }) }));

// ---------------------------------------------------------------- R79 unit sizes, as derive.mjs sizes them (lines 515-535), for a book
const itemTier = {};
for (const [tab, isDread] of [[C.needs, false], [C.dreads, true]]) for (const i of Object.values(tab).flat()) for (const g of i.goods) {
  const cur = itemTier[g]; if (!cur || (cur.dread && !isDread) || (cur.dread === isDread && i.tier < cur.tier)) itemTier[g] = { tier: i.tier, dread: isDread }; }
const BASE = L => 1 + T.INCREMENT * (L - 1);
const togWp = {};
for (const b of C.buildings) for (const n of b.nodes) if (n.kind === 'toggle' && !n.item && n.consumes?.[0]) {
  const L = T.TIER_MID[n.tier - 1], W = b.name === 'War Room' ? D.rows[L - 1].squad * BASE(L) : BASE(L), wp = T.TOGGLE_NET[Math.max(0, n.tier - 2)] * W;
  togWp[n.consumes[0]] = Math.min(togWp[n.consumes[0]] ?? Infinity, wp); }
const durable = new Set(C.P.base.durableGoods), material = new Set(Object.keys(C.buildMaterials));
const sizeOf = (B, g) => { const it = itemTier[g], V = B[g].value, exempt = durable.has(g) || material.has(g); let s = 1;
  if (it && !exempt) { const budget = (it.dread ? D.thralls.inc : D.morale.inc)[it.tier - 1]; while (budget / (s * V) <= T.DRAW_MIN && s > 1 / 4096) s /= 2; }
  if (!exempt && togWp[g] != null) while (togWp[g] / (s * V) < T.TOGGLE_MIN && s > 1 / 4096) s /= 2;
  return s; };
const sizeChk = Object.keys(D.goods).filter(g => Math.abs(sizeOf(B0, g) - D.goods[g].size) > 1e-9);
if (sizeChk.length) console.error('unit-size replica differs from derive.mjs for', sizeChk.join(', '));

// ---------------------------------------------------------------- the recipe table (every recipe, standard units)
const frac = x => { const r = Math.round(x * 100) / 100; return Number.isInteger(r) ? String(r) : String(r); };
const recipeRows = [];
for (const g of C.goods) {
  const a = B0[g.name], b = B1[g.name];
  a.sources.forEach((s, i) => { const p = b.sources[i];
    recipeRows.push({ good: g.name, tier: g.tier, building: s.building, gathered: !s.recipe.length,
      today: s.recipe.length ? `${s.recipe.map(x => `1 ${x}`).join(' + ')} → 1` : 'gathered: 1 WP → 1',
      proposed: p.recipe.length ? `${p.recipe.map(x => `1 ${x}`).join(' + ')} → ${frac(p.yield)}` : 'gathered: 1 WP → 1',
      v0: a.value, v1: b.value, w0: s.work, w1: p.work, in1: p.inPerUnit, size0: sizeOf(B0, g.name), size1: sizeOf(B1, g.name) }); });
}
const valueByTier = [1, 2, 3, 4].map(t => { const made = C.goods.filter(g => g.tier === t && B0[g.name].sources.some(s => s.recipe.length));
  const v0 = made.map(g => B0[g.name].value), v1 = made.map(g => B1[g.name].value);
  return { t, n: made.length, min0: Math.min(...v0), max0: Math.max(...v0), avg0: sum(v0) / v0.length, min1: Math.min(...v1), max1: Math.max(...v1), avg1: sum(v1) / v1.length }; });

// the paper's own places (derive.mjs D.placesAt: the Morale goods only, divided by the net merc WP)
const paperPlaces = D.placesAt; // T1..T4 peaks
const outsideTbl = ANCHORS.map(L => outsideToggles(L));

const data = { K, today, prop, todayOut, propOut, propOutCap, todayTop, propTop, cands, perB, examples, recipeRows, valueByTier, paperPlaces, outsideTbl,
  staffed: { today: today.map(staffed), prop: prop.map(staffed), propOut: propOut.map(staffed) }, nearest: { today: today.map(nearest), prop: prop.map(nearest) },
  gath: { today: today.map(gathShare), prop: prop.map(gathShare) } };
writeFileSync(join(here, 'data.json'), JSON.stringify(data, null, 1));

// ================================================================ the page
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const table = (head, rows, cls = '') => `<table class="${cls}"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${i ? ' class="n"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const wcell = x => { const c = x > 2.05 ? 'hot' : x > 1.25 ? 'warm' : x < 0.5 && x >= 0.05 ? 'cold' : ''; return `<span class="${c}">${f(x)}</span>`; };
const byB = (w, b) => w.rows.find(r => r.building === b);
const order = [...PROD].sort((a, z) => byB(today[2], z).workers - byB(today[2], a).workers);
const L21 = 2;

const todayRows = order.map(b => [esc(b), ...[0, 1, 2].flatMap(i => { const r = byB(today[i], b); return [f(r.morale + r.prestige, 1), f(r.toggles, 1), wcell(r.workers)]; }),
  f(byB(todayOut[2], b).workers)]);
const totalsRow = (ws, label) => [label, ...ws.flatMap(w => [f(sum(w.rows.map(r => r.morale + r.prestige)), 0), f(sum(w.rows.map(r => r.toggles)), 0), `<b>${f(w.total, 1)}</b>`])];

const propRows = order.map(b => [esc(b), ...[0, 1, 2].flatMap(i => [wcell(byB(today[i], b).workers), wcell(byB(prop[i], b).workers)]), f(byB(propTop[2], b).workers), f(byB(propOut[2], b).workers)]);

const rowFacts = ANCHORS.map((L, i) => { const w = today[i]; return [`Lv ${L} (T${w.t} peak)`, f(w.base, 1), `${Math.round(w.eff * 100)}%`, `${Math.round(w.tog * 100)}% (${w.t - 1} on at ${Math.round(w.net * 100)}%)`, f(w.p, 2), f(w.gross, 2), f(w.base * w.tog, 2), f(w.mGoods, 1), f(w.pGoods, 1), `${w.producers} + ${w.squad}`, f(w.pStaff, 0)]; });

const fitRows = ANCHORS.map((L, i) => [`Lv ${L}`, f(today[i].total, 1), f(prop[i].total, 1), String(data.staffed.today[i]), String(data.staffed.prop[i]), String(today[i].producers), String(today[i].producers + today[i].squad), f(propOut[i].total, 1), f(propOutCap[i].total, 1)]);

const candRows = cands.map(c => [c.k === 1 ? '1 (today)' : String(c.k), ...c.max.map(x => f(x)), ...c.maxNoT.map(x => f(x)), f(c.min21), String(c.staffed21), `${Math.round(c.gath21 * 100)}%`, f(c.total[2], 1)]);

const exRows = examples.flatMap(e => e.ks.map(x => [x.k === 1 ? `<b>${esc(e.good)}</b>` : '', x.k === 1 ? '1 (today)' : String(x.k), f(x.value, 3), Object.entries(x.at).sort((a, z) => z[1] - a[1]).map(([b, w]) => `${esc(b)} ${f(w, 2)}`).join(', '), f(x.total, 2)]));

const recipeTbl = recipeRows.map(r => [esc(r.good), `T${r.tier}`, esc(r.building), esc(r.today), `<b>${esc(r.proposed)}</b>`, f(r.v0, 3), `<b>${f(r.v1, 3)}</b>`, f(r.w0, 3), `<b>${f(r.w1, 3)}</b>`, f(r.v1 * 10, 1), r.size0 === r.size1 ? (r.size0 === 1 ? '1' : `1/${1 / r.size0}`) : `${r.size0 === 1 ? '1' : `1/${1 / r.size0}`} → ${r.size1 === 1 ? '1' : `1/${1 / r.size1}`}`]);

const vtRows = valueByTier.map(v => [`T${v.t} made goods (${v.n})`, `${f(v.min0)} to ${f(v.max0)} (avg ${f(v.avg0)})`, `${f(v.min1)} to ${f(v.max1)} (avg ${f(v.avg1)})`]);

const outRows = outsideTbl[0].map((o, j) => [esc(o.building) + (CAPTIVE.has(o.building) ? ' (captives)' : ''), esc(outsideTbl[2][j].goods.join(', ')), ...outsideTbl.map(t => f(t[j].wp, 1))]);
const outTot = (i, cap) => sum(outsideTbl[i].filter(o => cap || !CAPTIVE.has(o.building)).map(o => o.wp));

const perBRows = PROD.filter(b => !GATH.includes(b)).map(b => [esc(b), f(perB.kb[b], 1), f(byB({ rows: perB.rows }, b).workers)]);

const paperRows = order.map(b => [esc(b), ...[1, 2, 3].map(i => f(paperPlaces[i][b] ?? 0)), ...[0, 1, 2].map(i => f(byB(today[i], b).workers))]);

const fin = today[2].rows, finT = sum(fin.map(r => r.final)), inT = sum(fin.map(r => r.input));
const gathIn = sum(fin.filter(r => GATH.includes(r.building)).map(r => r.input)), gathAll = sum(fin.filter(r => GATH.includes(r.building)).map(r => r.demand));
const splitRows = order.map(b => { const r = byB(today[2], b), q = byB(prop[2], b); return [esc(b), f(r.final, 0), f(r.input, 0), `${Math.round((100 * r.input) / Math.max(1e-9, r.demand))}%`, f(q.final, 0), f(q.input, 0)]; });

const t21 = today[2], p21 = prop[2];
const worst = order.slice(0, 6).map(b => `${b} ${f(byB(t21, b).workers, 1)}`).join(', ');
const lows = order.filter(b => byB(t21, b).workers < 0.6).map(b => `${b} ${f(byB(t21, b).workers, 2)}`).join(', ');
const pTight = [...PROD].filter(b => b !== 'Tailor' && byB(p21, b).workers > 1.25).map(b => `${b} ${f(byB(p21, b).workers, 2)}`).join(', ');
const pLow = [...PROD].filter(b => byB(p21, b).workers < 0.75).map(b => `${b} ${f(byB(p21, b).workers, 2)}`).join(', ');

const R2 = round2();
writeFileSync(join(here, 'data2.json'), JSON.stringify(R2.data, null, 1));
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Recipe ratios: one worker per building</title>
<style>
:root { --paper:#f6f0e1; --panel:#fffaf0; --ink:#2b2418; --muted:#6b5f4a; --rule:#d9cdb3; --accent:#8a4b12; --hot:#b3261e; --warm:#9a6a00; --cold:#2f5f8a; }
* { box-sizing: border-box; }
body { margin:0; background:var(--paper); color:var(--ink); font:15px/1.5 Georgia, "Iowan Old Style", serif; }
.wrap { max-width:1180px; margin:0 auto; padding:24px 18px 80px; }
h1 { font-size:1.9rem; margin:0 0 4px; } h2 { font-size:1.35rem; margin:26px 0 8px; border-bottom:2px solid var(--rule); padding-bottom:4px; }
h3 { font-size:1.1rem; margin:18px 0 6px; }
.sub { color:var(--muted); margin:0 0 16px; }
.tabs { display:flex; flex-wrap:wrap; gap:6px; margin:16px 0 0; border-bottom:2px solid var(--rule); }
.tabs button { font:inherit; font-size:1rem; padding:8px 16px; border:1px solid var(--rule); border-bottom:none; background:#efe6d0; color:var(--ink); border-radius:6px 6px 0 0; cursor:pointer; }
.tabs button.on { background:var(--panel); font-weight:bold; color:var(--accent); }
.tab { display:none; background:var(--panel); border:1px solid var(--rule); border-top:none; padding:8px 20px 24px; }
.tab.on { display:block; }
table { border-collapse:collapse; margin:10px 0 14px; font-size:.92rem; width:auto; max-width:100%; }
th, td { border:1px solid var(--rule); padding:4px 8px; vertical-align:top; }
th { background:#efe6d0; text-align:left; font-weight:bold; }
td.n { text-align:right; font-variant-numeric:tabular-nums; }
.scroll { overflow-x:auto; }
.hot { color:var(--hot); font-weight:bold; } .warm { color:var(--warm); font-weight:bold; } .cold { color:var(--cold); }
.box { background:#fbf3df; border-left:4px solid var(--accent); padding:10px 14px; margin:12px 0; }
.pick { background:#fff1c9; padding:0 4px; border-radius:3px; }
code { font-family:ui-monospace, Menlo, monospace; font-size:.85em; background:#efe6d0; padding:0 3px; border-radius:3px; }
ol li, ul li { margin:4px 0; }
.legend span { margin-right:14px; }
</style></head><body><div class="wrap">
<h1>Recipe ratios: one worker per production building at T4</h1>
<p class="sub">A paper proposal (no game run, no bench). Read from the repo's balance paper (<code>tools/balance</code>) and the engine's goods data on ${new Date().toISOString().slice(0, 10)}. Numbers re-run with <code>node calc.mjs</code>.</p>
<div class="tabs" id="tabs"></div>

${R2.html}
<section class="tab" data-name="Round 1">
<h2>The answer</h2>
<p><b>Yes, it works, and one number does most of it.</b> At the T4 peak (Lv 21, 250% Effectiveness, every toggle on) the goods the table asks for need <b>${f(t21.total, 1)} workers</b> today, for <b>16</b> goods buildings. So the total already fits "about one worker per building". What does not fit is how the work is spread.</p>
<div class="box"><b>Today at T4:</b> ${esc(worst)} workers, while ${esc(lows)}. The five gatherers carry ${Math.round(data.gath.today[2] * 100)}% of all the work with 5 of the 16 buildings.</div>
<p><b>Why:</b> every recipe today is "1 of each input → 1 unit, with 1 WP of work". So the maker adds only 1 WP to a good, and the gatherers do the rest. ${Math.round((100 * gathIn) / gathAll)}% of the gatherers' work is inputs for other buildings, not goods anyone eats. A recipe ratio moves exactly that work.</p>
<h3>The rule</h3>
<div class="box"><b>Every recipe turns one set of inputs into ${K} units, at 1 WP of work a unit.</b> For example: 1 hides → ${K} leather; 1 leather → ${K} boots; 1 bandages + 1 salve + 1 potion + 1 potion → ${K} medicines. A gathered good stays 1 WP of work a unit. The value rule stays: a made good is worth (its inputs ÷ ${K} + 1 WP of work) × 1.05. One new number (<span class="pick">${K}, my pick</span>), nothing else changes.</div>
<h3>What it gives</h3>
<ul>
<li><b>T4 (Lv 21):</b> every building between ${f(Math.min(...p21.rows.map(r => r.workers)))} and ${f(Math.max(...p21.rows.filter(r => r.building !== 'Tailor').map(r => r.workers)))} workers, and the <b>Tailor ${f(byB(p21, 'Tailor').workers)}</b> (two workers: it makes all of Clothing, plus the boots, gloves and hats other buildings' toggles burn). The gatherers' share falls from ${Math.round(data.gath.today[2] * 100)}% to ${Math.round(data.gath.prop[2] * 100)}%.</li>
<li><b>Staffing:</b> one worker in each of the 16 buildings plus the Tailor's second = <b>${data.staffed.prop[2]} workers</b> (today the same goods take ${data.staffed.today[2]} whole workers, with Farm and Work Yard at 3).</li>
<li>A few stay a bit over one (${esc(pTight)}) and a few under (${esc(pLow)}). Recipes cannot fix those: it is which goods the needs and toggles draw (see Levers).</li>
<li><b>T2 and T3:</b> the same rule takes the worst building from ${f(Math.max(...today[0].rows.map(r => r.workers)))} to ${f(Math.max(...prop[0].rows.map(r => r.workers)))} at Lv 11 and from ${f(Math.max(...today[1].rows.map(r => r.workers)))} to ${f(Math.max(...prop[1].rows.map(r => r.workers)))} at Lv 16.</li>
</ul>
<h3>Does everything fit?</h3>
<p>The goods need ${f(p21.total, 1)} workers at Lv 21. The table has <b>${t21.producers} producers</b> at home and counts the <b>squad's ${t21.squad}</b> as goods makers too (R1). So 17 staffed workers fit only when the squad's week counts as work at home, which is how the table reads it. With the squad on a quest every week you are about ${f(p21.total - t21.producers, 1)} workers short at T4, ${f(prop[1].total - prop[1].producers, 1)} at T3 and ${f(prop[0].total - prop[0].producers, 1)} at T2. That is the squeeze you already ruled the Hard game's (question 42, E-0445), and it is the main reason T2 feels tight: there the squad is a quarter of the company's work.</p>
<p><b>One more thing that does not fit:</b> if <i>every</i> toggle is on, the War Room, Contracts Office, Inn, Reliquary, Training Ground and Embassy toggles draw goods that no row of the table makes: ${f(outTot(0, false), 0)} / ${f(outTot(1, false), 0)} / ${f(outTot(2, false), 0)} WP a week at Lv 11 / 16 / 21, about ${f(propOut[0].total - prop[0].total, 1)} / ${f(propOut[1].total - prop[1].total, 1)} / ${f(propOut[2].total - prop[2].total, 1)} more workers.</p>
<h3>Your calls (details on the Questions tab)</h3>
<ol>
<li>Recipes make ${K} from one set of inputs (my pick; 3 is close behind, your example 2 still leaves Farm, Work Yard and Tailor near 2 workers)?</li>
<li>Made goods get cheaper a unit (T4 goods go from about ${f(valueByTier[3].avg0, 0)} WP to about ${f(valueByTier[3].avg1, 1)} WP a unit). Fine, or keep today's unit sizes with more work a unit (the same balance)?</li>
<li>The Tailor as the one two-worker building at T4?</li>
<li>The Laboratory and Scriptorium stay under half a worker (few of their goods are drawn). Accept, or give their goods more uses?</li>
<li>The quest buildings' toggles: count their goods in the table, or treat them as an extra the player pays for?</li>
</ol>
</section>

<section class="tab" data-name="Today">
<h2>A. Today: workers each building needs</h2>
<p>For each production building: the WP of work its goods need a week at the tier's peak row, and how many workers that is. Every toggle on (production and Prestige buildings). <span class="legend"><span class="hot">red</span> over 2 workers, <span class="warm">amber</span> over 1.25, <span class="cold">blue</span> under 0.5.</span></p>
<h3>The rows read</h3>
<div class="scroll">${table(['Row', 'Base WP', 'Effectiveness (net)', 'Toggles net (on)', 'Merc WP (net)', 'One worker\'s work with toggles on (gross)', 'Its toggles\' goods a week', 'Morale goods (row)', 'Prestige toggles\' goods (row)', 'Producers + squad', 'Prestige staff'], rowFacts)}</div>
<p>One worker's work at a building is the gross: base WP × (1 + Effectiveness + toggles' net), because a toggle shows twice its net (R18). Its own toggles then burn base × net of other buildings' goods, which those buildings must make. That is why the table's merc WP is the net.</p>
<h3>Per building</h3>
<div class="scroll">${table(['Building', 'Lv 11: needs + Prestige goods (WP)', 'Lv 11: other toggles\' goods (WP)', 'Lv 11 workers', 'Lv 16: needs + Prestige', 'Lv 16: toggles', 'Lv 16 workers', 'Lv 21: needs + Prestige', 'Lv 21: toggles', 'Lv 21 workers', 'Lv 21 workers, quest buildings\' toggles on too'], [...todayRows, totalsRow(today, '<b>Total</b>').concat(['<b>' + f(todayOut[2].total, 1) + '</b>'])])}</div>
<h3>Against the table's producers</h3>
${table(['Row', 'Workers the goods need', 'Whole workers to staff it (one per building that has work, rounded)', 'Producers (table)', 'Producers + squad'], ANCHORS.map((L, i) => [`Lv ${L}`, f(today[i].total, 1), String(data.staffed.today[i]), String(today[i].producers), String(today[i].producers + today[i].squad)]))}
<ul>
<li><b>The totals match the table</b> (producers + squad, less about 5-10% that the 5% chain bonus saves on deep goods). The table is consistent.</li>
<li><b>The spread does not.</b> At T4 the gatherers need 1.4 to 2.7 workers each and seven makers need under 0.6. To keep up a player must keep moving workers.</li>
<li><b>At T2 (Lv 11)</b> the even spread puts work in 14 buildings for 9 producers at home. Whole workers cannot cover that without moving them; a T2 company serves fewer goods than the paper's even spread and builds fewer buildings.</li>
</ul>
<h3>The quest buildings' toggles (outside every row)</h3>
<p>These buildings have toggles that burn goods, but no row of the table makes those goods. WP a week with every toggle on (one worker's base WP each; the War Room's is the squad's, the Contracts Office's its office work):</p>
${table(['Building', 'Goods (at T4)', 'Lv 11', 'Lv 16', 'Lv 21'], [...outRows, ['<b>Total, without the captive buildings</b>', '', ...[0, 1, 2].map(i => `<b>${f(outTot(i, false), 1)}</b>`)], ['<b>Total, all</b>', '', ...[0, 1, 2].map(i => `<b>${f(outTot(i, true), 1)}</b>`)]])}
<h3>How this compares with the paper's own places (R10)</h3>
<p>The paper's worker places (<code>derive.mjs</code> <code>D.placesAt</code>, lines 587-606) count only the Morale goods and divide by the net merc WP. That places the toggle goods in the wrong buildings and leaves out the Prestige toggles' goods (6 / 36 / 134 WP at Lv 11 / 16 / 21: 0.7 / 1.9 / 3.5 workers).</p>
<div class="scroll">${table(['Building', 'Paper T2', 'Paper T3', 'Paper T4', 'This page Lv 11', 'Lv 16', 'Lv 21'], [...paperRows, ['<b>Total</b>', ...[1, 2, 3].map(i => `<b>${f(Object.values(paperPlaces[i]).reduce((a, x) => a + x, 0), 1)}</b>`), ...[0, 1, 2].map(i => `<b>${f(today[i].total, 1)}</b>`)]])}</div>
</section>

<section class="tab" data-name="Levers">
<h2>B. The levers</h2>
<h3>1. The recipe ratio (k inputs → n outputs)</h3>
<p>A made good's value is (its inputs a unit + its work a unit) × 1.05 (R80). With "1 set of inputs → n units" at 1 WP of work a unit, the inputs a unit are 1/n of the set. So for a good whose inputs are worth I:</p>
<ul>
<li>value a unit = (I ÷ n + 1) × 1.05: it falls as n rises ("one tile produces less", your words);</li>
<li>the maker's share of the good's work = 1 ÷ (I ÷ n + 1); the suppliers' share = the rest. Raising n moves work from the suppliers (in the end the gatherers) to the maker;</li>
<li>the WP a need or toggle draws stays the same (an item draws a fixed WP, R31; a toggle its net × base WP, R18). So the number of units drawn rises as the value falls, and the total work stays almost the same.</li>
</ul>
<p><b>Is the total kept?</b> For a one-step good, exactly: the work is the value ÷ 1.05 whatever n is. For deeper goods the 5% chain bonus is earned on less of the value (less of it passes through several steps), so the total work rises a little: +${f(100 * (prop[0].total / today[0].total - 1), 1)}% at Lv 11, +${f(100 * (prop[1].total / today[1].total - 1), 1)}% at Lv 16, +${f(100 * (prop[2].total / today[2].total - 1), 1)}% at Lv 21 (${f(prop[2].total - today[2].total, 2)} of a worker). The chain bonus itself (<code>PRODUCTION_BONUS</code> 5%) does not move.</p>
<h3>Worked examples: 10 WP of a good, work by building</h3>
<div class="scroll">${table(['Good', 'n', 'Value a unit (WP)', 'Work by building (WP)', 'Total work'], exRows)}</div>
<h3>Where the work sits today (Lv 21): on the good itself, or on inputs for others</h3>
<div class="scroll">${table(['Building', 'Today: on its own goods (WP)', 'Today: inputs for other buildings', 'Inputs share', `With n = ${K}: own goods`, `With n = ${K}: inputs`], splitRows)}</div>
<p>The gatherers are busy making inputs (${Math.round((100 * gathIn) / gathAll)}% of their work), which is the work a ratio moves. A building whose own goods are few (Laboratory, Scriptorium, Atelier, Shrine) cannot get busy from ratios alone: there is not enough of its goods drawn.</p>
<h3>2. The other levers that move one building's work</h3>
<ul>
<li><b>Which good a need item or toggle draws.</b> Moving a toggle from one building's good to another's moves its whole draw. Strong, but it is content: the toggles table is ruled (D-1103 point 596, "it looks good now"; R19), and the need items are the ledger's.</li>
<li><b>How many goods a building makes.</b> A building that makes more of the drawn goods gets more work. Content again (production chains page).</li>
<li><b>A toggle's draw size.</b> Net 25 / 35 / 45% of base WP (R18) is one global rule for every toggle; changing it moves every building at once and the Effectiveness split (R17) with it. Not a per-building lever.</li>
<li><b>Gold levels</b> (+10% a level, per good, T4) add work to one good's tiles: a player's fix for a tight building, not a balance rule.</li>
</ul>
<p><b>The best fit with the fewest rule changes is the ratio:</b> it is one number, it keeps R80's "every recipe equally effective", it needs no content change, and the engine already reads the inputs a unit and the work a unit from <code>data/balance.json</code> (<code>base/tree.ts</code> <code>inputUnits</code>, <code>unitWork</code>), so no engine change.</p>
<h3>Choosing n: every candidate on the same paper</h3>
<p>Workers at the busiest building at each row, the busiest leaving out the Tailor, the least busy at Lv 21, and whole workers to staff Lv 21.</p>
<div class="scroll">${table(['n', 'Busiest Lv 11', 'Lv 16', 'Lv 21', 'Busiest but Tailor Lv 11', 'Lv 16', 'Lv 21', 'Least busy Lv 21', 'Staffed Lv 21', 'Gatherers\' share Lv 21', 'Total Lv 21'], candRows)}</div>
<p>The busiest one-worker building is lowest at n ≈ 3.5. Of the whole numbers, ${K} beats 3 at all three rows; past 5 the makers (Smithy, Alchemy Lab) get too busy. Your example n = 2 still leaves the Farm, Work Yard and Tailor near 2 and the Hunter's Lodge and Pasture at 1.4.</p>
<h3>Why not a different n for each building</h3>
<p>Solving each maker's n so that it needs exactly one worker gives silly ratios where few of a building's goods are drawn (shown for interest only):</p>
${table(['Building', 'n it would need', 'Workers then (Lv 21)'], perBRows)}
<p>That is a patch per building, not a rule, and the Scriptorium still does not reach one worker. The low buildings are a content question, not a ratio one.</p>
</section>

<section class="tab" data-name="Proposal">
<h2>C. The proposal</h2>
<div class="box"><b>Rule:</b> every recipe turns one set of its inputs (one standard unit of each) into <b>${K}</b> standard units, at 1 WP of work a unit. A gathered unit stays 1 WP of work. Value a unit = (inputs ÷ ${K} + 1) × 1.05 at the good's dearest recipe; a cheaper recipe of the same good keeps the same value with more work a unit (R80 unchanged). Unit sizes are then re-derived by the linen rule (R79) as today.</div>
<h3>Workers per building, today → proposed</h3>
<div class="scroll">${table(['Building', 'Lv 11 today', `Lv 11 n=${K}`, 'Lv 16 today', `Lv 16 n=${K}`, 'Lv 21 today', `<b>Lv 21 n=${K}</b>`, `Lv 21 n=${K}, each merc on its tier's items only`, `Lv 21 n=${K}, quest buildings' toggles on too`], [...propRows, ['<b>Total</b>', ...[0, 1, 2].flatMap(i => [`<b>${f(today[i].total, 1)}</b>`, `<b>${f(prop[i].total, 1)}</b>`]), `<b>${f(propTop[2].total, 1)}</b>`, `<b>${f(propOut[2].total, 1)}</b>`]])}</div>
<p>The "each merc on its tier's items only" column is a second scenario (the paper's default spreads the Morale goods over every option up to the tier). Buildings move by up to a third between scenarios: that is the variance you expected.</p>
<h3>Two workers where, and why</h3>
<ul><li><b>Tailor (${f(byB(p21, 'Tailor').workers)} at Lv 21):</b> it makes every Clothing good (9 of the 10 Clothing items, all but mail) and the boots, gloves, fine boots and hats that the Work Yard's and Farm's toggles burn, plus velvet and rugs for the Guild Hall. It is the one high-demand place.</li>
<li>Just over one: ${esc(pTight)}. One worker each runs 20-35% short there in the paper's spread; a gold level, a relic or a slightly different item mix covers it. If you want strict, these are the next second workers.</li></ul>
<h3>The fit check</h3>
${table(['Row', 'Workers needed today', `With n = ${K}`, 'Staffed today (whole)', `Staffed with n = ${K}`, 'Producers (table)', 'Producers + squad', `With n = ${K} and the quest buildings' toggles`, '... and the captive buildings\' too'], fitRows)}
<ul>
<li><b>Lv 21:</b> 16 buildings at one worker + the Tailor's second = ${data.staffed.prop[2]}, for ${f(p21.total, 1)} workers' worth of goods. The table's 15 producers + 3 squad = 18. It fits when the squad's week counts as home work (R1). With the squad away every week, 15 at home make about ${Math.round((100 * 15) / p21.total)}% of the goods (the settled Hard squeeze, question 42).</li>
<li><b>Lv 16:</b> ${f(prop[1].total, 1)} workers' worth for 13 producers + 3 squad. Every T3 building has some work, so one worker in each that has work is ${data.staffed.prop[1]} workers for 13 producers: a few low buildings must share a worker or wait. This is what the table's producers column implies at T3: not every building gets a full worker yet.</li>
<li><b>Lv 11:</b> ${f(prop[0].total, 1)} workers' worth for 9 producers + 3 squad, spread over 14 buildings in the paper's even spread (${data.staffed.prop[0]} workers to give each one). At T2 a company runs fewer goods and fewer buildings than that spread; the producers column (9) says about nine buildings fully staffed.</li>
<li>Nothing in the table changes: the producers column already matches the goods (R10); the proposal only moves where the work is.</li>
</ul>
<h3>What happens to values</h3>
${table(['Made goods', 'Value a unit today (WP)', `With n = ${K}`], vtRows)}
<p>Every price, draw and cost is in WP, so nothing gets cheaper or dearer in WP: a unit is just smaller. A need item draws more units; a Market price a unit falls; a building cost asks more units of a made material. The Market's tier markup (1.5 / 2 / 3 / 4×) still separates the tiers in gold.</p>
<h3>Every recipe (standard units; value and work a unit in WP)</h3>
<div class="scroll">${table(['Good', 'Tier', 'Made at', 'Recipe today', `Proposed (n = ${K})`, 'Value today', 'Value proposed', 'Work a unit today', 'Work a unit proposed', 'Gold a unit proposed (×10, before markup)', 'Unit size (R79) today → proposed'], recipeTbl)}</div>
<p>"Gathered" rows are unchanged. A Pasture good fed on a crop counts as a recipe (1 vegetables → ${K} milk). Where a good has several recipes, the dearest one sets the value and the others take more work a unit, as today.</p>
</section>

<section class="tab" data-name="Math">
<h2>The derivation, step by step</h2>
<ol>
<li><b>The row.</b> At Lv L: base WP = 1 + 0.5 (L − 1) (R2, <code>tunables.mjs</code> INCREMENT); Effectiveness E (R16, <code>EFF</code>); toggles' net tog (R17, <code>TOGGLES</code> line 17: 0.25 / 0.7 / 1.35 = one at 25%, two at 35%, three at 45%); merc WP p = base (1 + E). Producers, squad, Prestige staff: R8, R11 (<code>MANPOWER</code>, <code>PRESTIGE_STAFF</code>); from <code>derive.mjs</code> keyRow (lines 164-199).</li>
<li><b>A worker at a production building</b> works base × (1 + E + tog), because each toggle shows twice its net (R18; engine <code>base/wp.ts</code> toggleShown line 53), and burns base × tog of its toggles' goods (<code>toggleUnits</code> line 56: net × base work ÷ value). Lv 21: 11 × (1 + 2.5 + 1.35) = 53.35 WP out, 14.85 WP of toggle goods in, 38.5 net = the table's merc WP.</li>
<li><b>The Morale goods</b> mGoods = (producers + squad) × p − the Prestige toggles' goods (keyRow line 194; R1). Spread evenly over every need option up to the row's tier, each option's first good, as the paper's own places do (<code>derive.mjs</code> workAt, lines 593-601; R10). Lv 21: 559.4 WP over 66 options.</li>
<li><b>The Prestige toggles' goods</b> pGoods = Prestige staff × base × tog (keyRow line 169; R7). Spread over the 8 Prestige buildings' toggles up to the tier (Lv 21: the 9th staff at the Colosseum, the table's "second Gladiator place"; Lv 11 and 16: the staff spread evenly, my choice).</li>
<li><b>The production toggles' goods:</b> each worker at building Y burns base × net of each of Y's toggles' goods up to the tier (the toggles table, R19). These goods' work lands on other buildings, so workers depend on workers: solved as a fixed point, n<sub>X</sub> × gross = (Morale + Prestige work at X) + Σ<sub>Y</sub> n<sub>Y</sub> × (toggle work Y causes at X).</li>
<li><b>Up the chain.</b> A good's work at its building = units × its work a unit (<code>data/balance.json</code>, <code>base/tree.ts</code> unitWork line 77); each input is made upstream at units ÷ yield (inputUnits line 81), through the good's first building and its first recipe with inputs, as derive.mjs does (line 595).</li>
<li><b>Values</b> (R80; <code>derive.mjs</code> std line 506-511 and work line 540): gathered = 1 WP; made = (Σ inputs ÷ n + 1) × (1 + PRODUCTION_BONUS) at the dearest recipe (<code>tunables.mjs</code> line 132: 0.05); another recipe's work = value ÷ 1.05 − its inputs ÷ n. Today n = 1, and this page's today values equal <code>data/balance.json</code>'s for all ${Object.keys(D.goods).length} goods (checked in calc.mjs).</li>
<li><b>Unit sizes</b> (R79, R18; <code>derive.mjs</code> lines 515-535): a need good's unit halves until a merc-week of its item draws over 0.1 units, a toggle good's until one worker's toggle at its tier's middle draws 0.2. Re-derived for the proposal with the same rule.</li>
<li><b>Whole workers</b> = one per building that has work, else the nearest whole number (R10 rounds to the nearest whole person).</li>
<li><b>Candidates for n</b> (Levers tab): the same model for n = 1, 2, 3, 3.5, 4, 5, 6; n = ${K} is the whole number nearest the n (about 3.5) at which the busiest one-worker building is least busy at Lv 21, and it is lower than n = 3 at Lv 11 and 16 too.</li>
</ol>
<h3>What re-derives if the rule goes in (no hand edits)</h3>
<ul>
<li><code>data/balance.json</code>: every made good's value, inputs a unit (1/n) and work a unit (balance-apply writes it; the engine reads it already).</li>
<li>Through the values: unit sizes (R79), the toggles' units (R18), the battle items' units, the starting stock in units, the Market prices a unit, the material units in costs. All in WP, so the WP rows do not move.</li>
<li><code>derive.mjs</code>'s worker places bought (R10) fall: the paper counts a place per extra whole worker in a building, and the gatherers lose theirs. A few fewer T2-T4 purchases, so the tier prices and pace re-derive slightly.</li>
<li>One code line in the paper: R80's value and work formula (<code>derive.mjs</code> lines 511 and 540) gain the ÷ n; one new tunable <code>RECIPE_YIELD</code>; R80's text gains "÷ n".</li>
</ul>
<h3>Where my model differs from the paper</h3>
<ul>
<li>It adds the Prestige toggles' goods and puts every toggle's goods in the building that makes them. The paper's places leave the Prestige goods out (see Today) and divide by the net merc WP instead.</li>
<li>It leaves out the purchases' goods part (building materials), which the table pays from quest goods and the Market (R1, keyRow lines 176-185), and the thralls' own goods.</li>
<li>The Embassy is a production building, but it makes favour (R106 already sizes it at one worker); it is not counted in the 16.</li>
</ul>
</section>

<section class="tab" data-name="Questions">
<h2>D. My picks, the rulings it touches, and your questions</h2>
<h3>Numbers that are my choice</h3>
<ul>
<li><b>n = ${K}</b> (<code>RECIPE_YIELD</code>): the whole number nearest the best n (about 3.5) on this paper. 3 is close; your example 2 is not enough.</li>
<li>The Prestige staff spread evenly over the 8 buildings at Lv 11 and 16 (the table does not say which buildings they work).</li>
<li>"One worker's base WP" as the work the Inn's, Reliquary's, Training Ground's and Embassy's toggles are charged on (the engine's rule for a staffed building).</li>
<li>Reading a building at 1.25+ workers as "tight" (a display line only).</li>
</ul>
<h3>Rulings it touches</h3>
<ul>
<li><b>R80</b> ("a made good is (its inputs + 1 WP of work) × 1.05; every recipe is equally effective"; you: "if the ingredients are cheaper, then it should 'produce less'"): kept in spirit and form; the inputs a unit become 1/n of a set. Every recipe of a good still makes the same value.</li>
<li><b>R79</b> (the linen rule): kept; units re-derive.</li>
<li><b>R10</b> ("Producers are what the goods need"): kept; the places bought re-derive (fewer).</li>
<li><b>R1</b> and <b>question 42</b> (the squad's week is goods; the squeeze is the Hard game's, settled 2026-12-04): untouched. The fit at T4 holds on R1's reading.</li>
<li><b>R19 / D-1103 point 596</b> (the toggles table "looks good now"): untouched; I do not move any toggle's good.</li>
</ul>
<h3>Questions (each a line)</h3>
<ol>
<li>Recipes make ${K} from one set of inputs ("1 hides → ${K} leather"), yes or a different number?</li>
<li>Made goods become smaller units (worth about 1.3 to ${f(valueByTier[3].max1, 1)} WP instead of 2 to ${f(valueByTier[3].max0, 0)}): fine, or keep today's unit sizes with ${K} WP of work a unit instead (the same balance, "1 hides + ${K} WP → 1 leather")?</li>
<li>The Tailor as T4's one two-worker building: fine?</li>
<li>${esc(pTight)} sit 20-35% over one worker on paper: accept as variance, or should they count as two?</li>
<li>Laboratory and Scriptorium need under half a worker at T4 (few of their goods are drawn): accept, or give their goods more uses (a content change)?</li>
<li>The War Room, Contracts Office, Inn, Reliquary, Training Ground and Embassy toggles burn ${f(outTot(2, false), 0)} WP of goods a week at T4 with no row making them (the War Room's part is open question 20): count them in the table, or leave them an extra cost?</li>
<li>The paper's worker places (R10) leave out the Prestige toggles' goods (about 3.5 workers at T4): add them? (A missing formula line, I think.)</li>
</ol>
<h3>What looks wrong in today's paper (T2 / T3)</h3>
<ul>
<li><b>Home producers vs goods.</b> The goods need ${f(today[0].total, 1)} / ${f(today[1].total, 1)} / ${f(today[2].total, 1)} workers at Lv 11 / 16 / 21 against ${today[0].producers} / ${today[1].producers} / ${today[2].producers} producers at home: ${Math.round((100 * today[0].producers) / today[0].total)}% / ${Math.round((100 * today[1].producers) / today[1].total)}% / ${Math.round((100 * today[2].producers) / today[2].total)}% covered with the squad questing. The squad is a third of the producers at T2, a fifth at T4, so T2 is the tightest. Correct by R1 and settled (question 42), but it is the biggest reason T2 feels short.</li>
<li><b>The quest buildings' toggles</b> add ${f(todayOut[0].total - today[0].total, 1)} / ${f(todayOut[1].total - today[1].total, 1)} / ${f(todayOut[2].total - today[2].total, 1)} workers' worth at Lv 11 / 16 / 21 if they are on; no row makes their goods.</li>
<li><b>The spread:</b> even with enough workers, the work sits in the gatherers (Farm ${f(byB(today[0], 'Farm').workers)}, Work Yard ${f(byB(today[0], 'Work Yard').workers)}, Hunter's Lodge ${f(byB(today[0], "Hunter's Lodge").workers)} at Lv 11) and in fractions across 14 buildings, so a T2 player keeps moving workers to keep up.</li>
<li><b>The paper's places (R10)</b> leave out the Prestige toggles' goods and put the toggle goods in the wrong buildings (Today tab).</li>
</ul>
</section>
</div>
<script>
const secs = [...document.querySelectorAll('.tab')], bar = document.getElementById('tabs');
secs.forEach((s, i) => { const b = document.createElement('button'); b.textContent = s.dataset.name; b.onclick = () => { secs.forEach(x => x.classList.remove('on')); bar.querySelectorAll('button').forEach(x => x.classList.remove('on')); s.classList.add('on'); b.classList.add('on'); }; bar.appendChild(b); if (!i) { s.classList.add('on'); b.classList.add('on'); } });
</script>
</body></html>`;
writeFileSync(join(here, 'index.html'), html);

// console summary
console.log(`today Lv 21: ${order.map(b => `${b} ${f(byB(t21, b).workers)}`).join(', ')} | total ${f(t21.total)}`);
console.log(`n=${K} Lv 21: ${order.map(b => `${b} ${f(byB(p21, b).workers)}`).join(', ')} | total ${f(p21.total)}`);
for (let i = 0; i < 3; i++) console.log(`Lv ${ANCHORS[i]}: today ${f(today[i].total)} prop ${f(prop[i].total)} staffed ${data.staffed.today[i]} -> ${data.staffed.prop[i]} producers ${today[i].producers}+${today[i].squad} outside ${f(outTot(i, false))}/${f(outTot(i, true))} WP, workers with outside ${f(propOut[i].total)}`);
console.log('values by tier', JSON.stringify(valueByTier.map(v => [v.t, +v.avg0.toFixed(2), +v.avg1.toFixed(2), +v.max0.toFixed(2), +v.max1.toFixed(2)])));
