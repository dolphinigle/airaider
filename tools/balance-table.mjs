#!/usr/bin/env node
// The balance tables (docs/design/balance.md: the Core Balancing Table and the derived blocks), derived from the tunables in tools/balance/tunables.mjs and the game's real
// content (docs/design/balance.md sections 1 to 3). The derivation is tools/balance/derive.mjs.
//   node tools/balance-table.mjs               every table, then the indicators
//   node tools/balance-table.mjs key-table     one block (key-table quests prices office morale goods items time prestige effectiveness toggles opening misc indicators)
//   node tools/balance-table.mjs --check       the indicators only (with the trace checks below); exit 1 if any is left
//   node tools/balance-table.mjs --trace       every key balance-apply writes (params.ts and data/balance.json), its value and its source in the table
//   node tools/balance-table.mjs --doc         rewrite the <!-- balance:NAME:start/end --> blocks of balance.md
//   node tools/balance-table.mjs --fresh       re-read the engine's content (it is cached by the sources' change times)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadContent, ROOT, V5 } from './balance/content.mjs';
import { apply as applyParams } from './balance/params-edit.mjs';
import { derive } from './balance/derive.mjs';
import { BLOCKS, render } from './balance/tables.mjs';
import { writes } from './balance/writes.mjs';
import { T } from './balance/tunables.mjs';

const args = process.argv.slice(2), flag = f => args.includes(f);
const C = loadContent({ fresh: flag('--fresh') }), D = derive(C);
const ops = writes(D, C), short = v => { const t = JSON.stringify(v); return t.length > 90 ? `${t.slice(0, 87)}...` : t; };
// balance.md principle 7: every number written into the game traces to a Core Balancing Table row; a new tunable is flagged to the designer
// ("Who sets each tunable"); every row sums. The cites in writes.mjs name a block by its marker, `balance-numbers.md "block"` (that page now
// points to balance.md, where the blocks live) or `balance.md "block"`
for (const o of ops) if (!o.cite || !/balance(-numbers)?\.md|D-\d{4}/.test(o.cite)) D.indicators.push({ key: 'trace', text: `${o.path} is written with no source in the table`, fix: 'a formula in derive.mjs and a cite in writes.mjs' });
{ const md = readFileSync(join(ROOT, 'docs/design/balance.md'), 'utf8'), head = '### Who sets each tunable', a = md.indexOf(head), e = a < 0 ? -1 : md.slice(a + head.length).search(/\n#{2,3} /), sec = a < 0 ? '' : md.slice(a, e < 0 ? undefined : a + head.length + e);
  for (const k of Object.keys(T)) if (!sec.includes(`\`${k}\``)) D.indicators.push({ key: 'tunable', text: `the tunable ${k} is not in balance.md "Who sets each tunable"`, fix: 'list it there and flag it to the designer' }); }
for (const r of D.rows) if (Math.abs(r.share + r.pShare + (r.dShare ?? 0) + (r.sShare ?? 0) - 1) > 1e-9) D.indicators.push({ key: 'shares', text: `Lv ${r.L}: Morale ${Math.round(r.share * 100)}% + Prestige ${Math.round(r.pShare * 100)}% + decay ${Math.round((r.dShare ?? 0) * 100)}% + surplus ${Math.round((r.sShare ?? 0) * 100)}% is not 100%`, fix: 'the key row' });
// D-1062 (the fourth audit: the old peg check plugged T back into the equation it was solved from): the peg checked on the ENGINE, from the
// params as written (the ops; else today's params) through the engine's formulas: W = (1 + wpPerLevel (L - 1)) x (1 + the effTarget row at
// L) (a thrall and a merc alike, D-1060), a merc's wage round(wagePerW x base WP) gold (roster wage(); a thrall's 0), the housing and the
// masters as the engine reads them. A thrall's upkeep is THRALL_UPKEEP_SHARE x a merc's (U + w), U the row's Morale goods a merc (the engine
// holds no upkeep number). The designer's peg's consequence (D-1061): 1 master + k thralls net 4/3 of what mercs net a point of manpower.
{ const W = path => { const o = ops.find(x => x.path === path); return o ? o.value : path.split('.').reduce((a, k) => a?.[k], C.P); };
  // D-1063, D-1065: read through Control and Defiance as the engine runs them. Control = controlPerWp x a master's WP at the Torture
  // Chamber's Effectiveness; a thrall's Defiance = captives.defiance[its level]. The row's E holds its toggles' net (tog), so the Chamber
  // runs at E - tog with its toggles off and at E - tog + toggleShown x tog with them on, drawing base x tog in goods, which Control nets out (D-1069) (the E-0378 audit:
  // the old check read a Chamber at E, a state the engine never reaches). The peg holds with the toggles on: the group nets at least 4/3
  // of the mercs a point of manpower (exactly 4/3 where tog is 0).
  const inc = W('base.wpPerLevel'), e = W('contracts.effTarget'), wpw = W('roster.wagePerW'), k = W('captives.controlPerWp'), dfy = W('captives.defiance'), shown = W('base.toggleShown'), h = C.P.base.thrallHousing;
  // the Chamber's toggles' net at the row from the WRITTEN toggle sizes (E-0378 re-audit): one a tier from T2, each at the row's tier's step
  // (Lv 11: one at the T2 step; Lv 16: two at the T3 step; Lv 21: three at the T4 step), linear between the peaks as the row's toggles
  const tn = W('base.toggleNet'), togAt = { 1: 0, 6: 0, 11: tn[0], 16: 2 * tn[1], 21: 3 * tn[2] };
  const togW = L => { const ks = Object.keys(togAt).map(Number); const j = ks.findIndex(l => l >= L); return j <= 0 ? togAt[ks[Math.max(0, j)]] : togAt[ks[j - 1]] + ((togAt[ks[j]] - togAt[ks[j - 1]]) * (L - ks[j - 1])) / (ks[j] - ks[j - 1]); };
  for (const L of [11, 16, 21]) if (Math.abs(togW(L) - D.thralls.tog[L - 1]) > 1e-9) D.indicators.push({ key: 'thralls', text: `Lv ${L}: the written toggles net ${togW(L)} on the row, the table's TOGGLES ${D.thralls.tog[L - 1]}`, fix: 'TOGGLES or TOGGLE_NET' });
  const E = L => { const j = e.findIndex(([l]) => l >= L); return j < 0 ? e.at(-1)[1] : j === 0 ? e[0][1] : e[j - 1][1] + ((e[j][1] - e[j - 1][1]) * (L - e[j - 1][0])) / (e[j][0] - e[j - 1][0]); };
  D.thralls.engine = D.rows.map(r => { const base = 1 + inc * (r.L - 1), w = Math.round(wpw * base) / T.WP_TO_GOLD, Wk = base * (1 + E(r.L)), U = r.goodsMerc + r.staffMerc, t = T.THRALL_UPKEEP_SHARE * (U + w);
    const tog = togW(r.L), d = dfy?.[r.L], n = d ? (k * base * (1 + E(r.L) - tog + shown * tog) - k * base * tog) / d : NaN, nOff = d ? (k * base * (1 + E(r.L) - tog)) / d : NaN;
    const merc = Wk - U - w, group = (n * Wk - (U + w) - n * t) / (1 + n * h);
    return { L: r.L, W: Wk, U, w, T: t, d, n, nOff, merc, group, ratio: group / merc }; });
  for (const x of D.thralls.engine) {
    if (!(Math.abs(x.d - x.W) <= 0.005 + 1e-9)) D.indicators.push({ key: 'thralls', text: `Lv ${x.L}: Defiance ${x.d} in the engine, not the row's Merc WP ${x.W.toFixed(2)}`, fix: 'captives.defiance (balance-apply)' });
    else if (x.merc > 0 && Math.abs(x.group - (4 / 3) * x.merc) > 2e-3 * Math.max(1, Math.abs(x.merc))) D.indicators.push({ key: 'thralls', text: `Lv ${x.L}: 1 master + ${x.n.toFixed(2)} thralls (the Chamber's toggles on, at their net) net ${x.group.toFixed(2)} WP a point of manpower in the engine, not 4/3 of the mercs' ${x.merc.toFixed(2)}`, fix: 'THRALL_UPKEEP_SHARE, thrallHousing or THRALLS_PER_MASTER' });
  } }
const names = args.filter(a => !a.startsWith('--'));

if (flag('--trace')) {
  console.log('| Key (params.ts) | Value | Source (balance.md block: formula) |\n|---|---|---|');
  for (const o of ops) console.log(`| \`${o.path}\` | ${short(o.value).replace(/\|/g, '/')} | ${(o.cite ?? 'NO SOURCE').replace(/\|/g, '/')} |`);
  console.log(`| data/balance.json goods (${Object.keys(D.goods).length}) | value, unit size, each recipe's inputs and work | balance.md "goods": a gathered unit = 1 WP of work; a made unit = (dearest recipe's inputs + 1 work) x (1 + PRODUCTION_BONUS); a need good's unit halved until a merc-week of its tier's item draws over DRAW_MIN |`);
  console.log(`| (the walkthrough's plan, no key) | WALK_ORDER ${JSON.stringify(T.WALK_ORDER)}, OPENING_OUT ${JSON.stringify(T.OPENING_OUT)} | the stated player model the T1 walkthrough buys by (a need building a level); the opening holds no linen, no herbs (D-1046) |`);
  console.log(`| (hand-set, not written) quest.levelOffset, quest.length, quest.drops, goodsDropShare, goodsBudgetShare, goodsDiscount | read | the engine's quest rules the table models (D-1055: the card's level, a loss keeps the fights' gold so far, goods drops at D-0305's discount) |`);
  console.log(`| (hand-set, not written) quest.dropHalfStar ${JSON.stringify(C.P.quest.dropHalfStar)}, quest.targetGoldWeight ${C.P.quest.targetGoldWeight}, quest.targetTilt ${C.P.quest.targetTilt}, quest.goodsDropShare ${C.P.quest.goodsDropShare} | hand-set | the design's drop shape (a drop's star, the War Room's tilt, the goods slots): listed for the designer (D-1057) |`);
  console.log(`| (hand-set, inside the budget in expectation) quest.chaGold ${C.P.quest.chaGold}, quest.traitGold ${JSON.stringify(C.P.quest.traitGold)} | hand-set | a squad's gold factor nets to 1 over a company (900 sampled starters: CHA mean 10.0, gold traits +0.1%): D-1057 |`);
  console.log(`| (inside the budget) items.consumableDrop ${JSON.stringify(C.P.items?.consumableDrop ?? {})} | hand-set rate | the consumable a hard or nightmare win brings is taken from the quest's gold at its value (board.ts fillRewards, D-1057) |`);
  console.log(`| (hand-set, not written) events.freeGoodsWp ${C.P.events?.freeGoodsWp ?? '-'}, base.seedUnits ${C.P.base.seedUnits} | hand-set | Claude's / the design's: an event's payoff (outside the key table, like the ladder's prizes), a yield upgrade's seed units (D-0305, D-0308): listed for the designer (D-1055) |`);
  console.log(`| data/balance.json itemValueWp | ${short(D.items.tierWp)} | balance.md "items": ITEM_WP x the merc WP at each tier's middle level |`);
} else if (flag('--check')) {
  // round 3 (E-0382 audit): the written params are the derivation's: a balance-apply --dry-run would change nothing (run balance-apply on a miss)
  { const rep = applyParams(readFileSync(join(V5, 'src/engine/params.ts'), 'utf8'), ops).report.filter(r => r.state === 'set' || r.state === 'new');
    if (rep.length) D.indicators.push({ key: 'apply', text: `params.ts differs from the derivation in ${rep.length} key${rep.length === 1 ? '' : 's'}: ${rep.map(r => r.path).slice(0, 8).join(', ')}`, fix: 'node tools/balance-apply.mjs (then --dry-run is empty)' }); }
  console.log(render(D, 'indicators'));
  process.exit(D.indicators.length ? 1 : 0);
} else if (flag('--doc')) {
  const file = join(ROOT, 'docs/design/balance.md');
  let text = readFileSync(file, 'utf8'), n = 0;
  for (const name of Object.keys(BLOCKS)) {
    const re = new RegExp(`(<!-- balance:${name}:start -->\\n)[\\s\\S]*?(\\n<!-- balance:${name}:end -->)`);
    if (re.test(text)) { text = text.replace(re, (_, a, b) => `${a}${render(D, name)}${b}`); n++; } else console.error(`balance.md has no block ${name}`);
  }
  writeFileSync(file, text);
  console.log(`balance.md: ${n} blocks rewritten; ${D.indicators.length} indicators left`);
} else {
  for (const name of names.length ? names : Object.keys(BLOCKS)) console.log(`\n## ${name}\n\n${render(D, name)}`);
}
