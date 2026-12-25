// The Loot Catalogue page (artifact https://claude.ai/artifact/VdGhCdUWc6PUMQniHyZ3b4), generated from the engine's live data, so it
// never drifts from the game: the loot table (P.loot.rows, the fitted ticket weights), the odds, every item and orb with its rarity, level
// and value, the relics (Unknown rarities, slots by star, Value gates, the 72 mods and their sizes), the unit tickets, the goods, the
// lootboxes, the faction-only rows and what the Prestige ladder pays outside the loot.
//   cd v5 && npx tsx ../tools/loot-catalogue.mts <out.html>
// then publish the file to the artifact (publish_files, slug VdGhCdUWc6PUMQniHyZ3b4).
import { writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { P } from '../v5/src/engine/params';
import { RARITY, difficultyOdds, goldChance, goldShare, lootTable, factionOnlyRows, itemStars, itemLevel, itemValue, itemTierOf, unitTicketValue, boxIr, tierOdds, type LootOption } from '../v5/src/engine/loot/table';
import { itemName, itemText } from '../v5/src/engine/inventory';
import { RELIC_MODS, HALF_STARS } from '../v5/src/engine/data/relicMods';
import { entryTier, hasEntry, modGate } from '../v5/src/engine/roster/relics';
import { GOODS } from '../v5/src/engine/data';
import { goodValue } from '../v5/src/engine/base/tree';
import { INJURY_STARS } from '../v5/src/engine/roster/injury';
import type { Item, ItemKind, ItemForm } from '../v5/src/engine/types';

const out = process.argv[2] ?? 'loot-catalogue.html';
const commit = execSync('git rev-parse --short HEAD', { cwd: new URL('..', import.meta.url).pathname }).toString().trim();
const today = new Date().toLocaleDateString('en-CA');
const r1 = (x: number) => Math.round(x * 10) / 10;
const DIFFS = ['easy', 'medium', 'hard', 'nightmare'];

// ---- the odds: each difficulty's Gold chance, gold share, then its tiers
const odds = DIFFS.map(d => ({ d, gold: goldChance(d), share: goldShare(d), tiers: difficultyOdds(d).map(x => r1(x * 1000) / 1000) }));
const base = tierOdds(P.loot.boxCap, 0).map(x => r1(x * 1000) / 1000);

// ---- the table: each row's cells as words
const optWord = (o: LootOption): string => o.thing === 'gold' ? 'gold' : o.thing === 'goods' ? `T${o.goodsTier} goods` : o.thing === 'favour' ? 'favour'
  : o.thing === 'item' ? (o.budgetStar ? itemName({ ...o.item, star: undefined }).replace(/ \d.*$/, '') + ' (star by budget)' : itemName(o.item).replace(/^Volatile raise, any skill/, 'Volatile raise'))
  : `${o.thing === 'relic' ? 'relic Unknown' : o.thing === 'box' ? 'lootbox' : o.thing + ' Unknown'} ${o.star}★`;
const ROW_NAME: Record<string, string> = { goods: 'Goods', recruit: 'Recruit Unknown', captive: 'Captive Unknown', relic: 'Relic Unknown', reroll: 'Reroll orb', exalt: 'Exalt orb', skillXp: 'Random skill XP', anyXp: 'Skill XP, any skill', raise: 'Raise main skill', raiseAny: 'Raise any skill', raiseVolatile: 'Volatile raise', addCraft: 'Add a craft skill', addMartial: 'Add a martial skill', addVolatile: 'Volatile Add a skill', heal: 'Healing potion', attrTrade: 'Attribute trade', rerollAttack: 'Reroll an attack', annul: 'Annul a skill', box: 'Lootbox', itsRaise: "Raise the faction's skill", itsXp: "The faction's skill XP" };
const UNLOCK: Record<string, string> = { always: 'always', goods: 'always (its T3/T4 cells once the source level reaches those tiers)', prison: 'once the Prison stands', reliquary: 'once the Reliquary stands' };
const rows = (rs: ReturnType<typeof lootTable>) => rs.map(r => ({ row: ROW_NAME[r.row] ?? r.row, price: r.price, weight: r1(r.weight * 1000) / 1000, unlock: UNLOCK[r.unlock] ?? r.unlock,
  cells: Object.fromEntries(Object.entries(r.cells).map(([t, xs]) => [t, xs.map(optWord)])) }));
const table = rows(lootTable()), faction = rows(factionOnlyRows());

// ---- items and orbs: every family x star
const FAMILIES: [ItemKind, ItemForm | undefined, string][] = [
  ['raise', 'best', 'Raise main skill'], ['raise', 'generic', 'Raise any skill'], ['raise', 'volatile', 'Volatile raise'], ['raise', 'specific', "Raise a named skill (factions only)"],
  ['addSkill', 'craft', 'Add a craft skill'], ['addSkill', 'martial', 'Add a martial skill'], ['addSkill', 'volatile', 'Volatile Add a skill'],
  ['skillXp', 'random', 'Random skill XP'], ['skillXp', 'generic', 'Skill XP, any skill'], ['skillXp', 'specific', "A named skill's XP (factions only)"],
  ['heal', undefined, 'Healing potion'], ['attrTrade', undefined, 'Attribute trade'], ['rerollAttack', undefined, 'Reroll an attack'], ['annul', undefined, 'Annul a skill'],
  ['reroll', undefined, 'Reroll orb'], ['exalt', undefined, 'Exalt orb'],
];
const items = FAMILIES.map(([kind, form, label]) => {
  const stars = kind === 'heal' ? [...INJURY_STARS] : itemStars(kind, form);
  const fixed = ['attrTrade', 'rerollAttack', 'annul'].includes(kind);
  return { label, orb: kind === 'reroll' || kind === 'exalt', rows: stars.map(s => {
    const it: Item = { kind, ...(form ? { form } : {}), ...(fixed ? {} : { star: s }), ...(form === 'specific' ? { skill: 'Nature' as never } : {}) };
    return { star: s, tier: itemTierOf(it), level: kind === 'heal' ? null : itemLevel(it), value: itemValue(it), text: itemText(it).replace(/Nature/g, 'the named skill') };
  }) };
});

// ---- relics
const relicCells = lootTable().find(r => r.row === 'relic')!.cells;
const relicTier: Record<string, number> = {};
for (const [t, xs] of Object.entries(relicCells)) for (const o of xs) if (o.thing === 'relic' && relicTier[o.star] == null) relicTier[o.star] = Number(t);
const MOD_SIZE: Record<string, (s: number) => string> = {
  skill: s => `+${r1(s * P.relic.size.skillTenths / 10)} level`, attr: s => `+${r1(s * P.relic.size.attrTenths / 10)} point`,
  building: s => `+${Math.round(s * P.relic.size.building * 100)}% work there`, damage: s => `+${Math.round(s * P.relic.size.damage * 100)}% damage`,
  hp: s => `+${Math.round(s * P.relic.size.hp * 100)}% HP`, thrifty: s => `−${Math.round(s * P.relic.size.thrifty * 100)}% goods drawn`,
  morale: s => `+${r1(s * P.morale.roomRelicPerPoint)} Morale (thrall: +${r1(s * P.morale.cellRelicPerPoint)} Terror)`,
};
const MOD_KIND: Record<string, string> = { skill: 'Skill', attr: 'Attribute', building: 'Building', damage: 'Damage', hp: 'HP', morale: 'Morale', thrifty: 'Thrifty' };
const FITS: Record<string, string> = { skill: 'a unit holding the skill', attr: 'any unit', building: 'a unit that can take that Job', damage: 'mercs', hp: 'mercs', morale: 'any unit', thrifty: 'any unit' };
const kinds = [...new Set(RELIC_MODS.map(m => m.kind))].map(k => {
  const ms = RELIC_MODS.filter(m => m.kind === k), d = ms[0]!;
  return { kind: MOD_KIND[k], names: ms.map(m => m.name), gate: modGate(d), fits: FITS[k],
    stars: HALF_STARS.map(s => hasEntry(d, s) ? { s, tier: entryTier(d, s), size: MOD_SIZE[k]!(s) } : null) };
});
const relics = {
  unknown: HALF_STARS.map(s => ({ s, tier: relicTier[s] ?? null })),
  count: HALF_STARS.map(s => ({ s, c: P.relic.count[s] ?? [] })),
  valueRows: P.relic.valueRows, kinds, overCap: P.relic.overCap, orbFrom: P.relic.orbFrom, huntMax: P.relic.huntMax,
};

// ---- unit tickets, goods, boxes
const recruitCells = lootTable().find(r => r.row === 'recruit')!.cells, captiveCells = lootTable().find(r => r.row === 'captive')!.cells;
const tierOfStar = (cells: Record<number, LootOption[]>, s: number) => Number(Object.entries(cells).find(([, xs]) => xs.some(o => 'star' in o && o.star === s))?.[0] ?? -1);
const units = HALF_STARS.map(s => ({ s, value: unitTicketValue(s), recruit: tierOfStar(recruitCells, s), captive: tierOfStar(captiveCells, s) }));
const goods = Object.values(GOODS).filter(g => !g.notMade || g.raw).map(g => ({ name: g.name, tier: g.tier, value: r1(goodValue(g.name) * P.base.wpToGold) })).sort((a, b) => a.tier - b.tier || a.name.localeCompare(b.name));
const boxCells = lootTable().find(r => r.row === 'box')!.cells;
const boxes = HALF_STARS.map(s => ({ s, tier: tierOfStar(boxCells, s), ir: Math.round(boxIr(s) * 100) }));

// ---- outside the loot: the Prestige ladder's table and box rungs
const L = P.prestige.ladder, tally: Record<string, number> = {};
for (const [, x] of L.rewards) { const k = x.startsWith('box:') ? 'Lootbox (a consumable rung)' : itemName({ kind: x.split(':')[1] as ItemKind, ...(x.split(':')[2] && !/^\d/.test(x.split(':')[2]!) ? { form: x.split(':')[2] as ItemForm } : {}) }).replace(/ \d.*$/, ''); tally[k] = (tally[k] ?? 0) + 1; }
const ladder = { rungs: L.rungs.length, rewards: Object.entries(tally).sort((a, b) => b[1] - a[1]), boxRungs: L.boxes.map(b => ({ at: b.at, star: b.star, worth: b.worth })), prizeBoxes: L.prizeBoxes.length };

const DATA = { commit, today, rarity: [...RARITY], odds, base, table, faction, items, relics, units, goods, boxes, ladder,
  questGold: P.loot.questGold, variance: P.loot.variance, draws: P.loot.draws, lean: P.loot.leanMult, superLean: P.loot.superLeanMult, boxTop: P.loot.boxTopIr };

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Loot Catalogue</title>
<meta name="claude:search" content="A reference catalogue of everything a loot pull can give in a mercenary-company game: the rarity odds by quest difficulty, the loot table by rarity tier, every item and orb with its star, rarity, level and gold value, relics with their mods, and lootboxes. Tabs switch between items, relics, unknowns, goods and boxes. A ledger-style data page with coloured rarity chips.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@600;700&family=Inter:wght@400;500;600&display=swap">
<style>
/* VOICE: a quartermaster's ledger, exact and quiet.
   IDEA: the loot ledger, every entry with its rarity stamp.
   PICTURE: the loot table itself, a band of rarity colours, rows by kind.
   COLOUR and TYPE: steel panel, black ink, the 13 rarity colours as the only colour; Inter Tight titles, Inter body.
   LAYOUT: title and key figures, the table, then the catalogue in tabs. */
:root{color-scheme:light dark;--bg:light-dark(#eef0f2,#14171a);--panel:light-dark(#fff,#1c2024);--ink:light-dark(#15181c,#e9ecef);--mute:light-dark(#59616b,#9aa3ad);--line:light-dark(#d9dde2,#2c3238);--acc:light-dark(#b4291b,#ff6a55);
--r0:#6b7079;--r1:#5f7d5a;--r2:#2f8a3e;--r3:#1d8780;--r4:#2c68bd;--r5:#4a50bd;--r6:#7a41b8;--r7:#a3459f;--r8:#c06a12;--r9:#cc4b1c;--r10:#b81f37;--r11:#8c1240;--r12:light-dark(#15181c,#e9ecef);--r12fg:light-dark(#fff,#15181c)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.55 Inter,system-ui,sans-serif;overflow-x:clip}
.band{padding:clamp(24px,4vw,52px) max(5vw,16px)}.wrap{max-width:1240px;margin:0 auto;display:grid;gap:36px}
h1,h2,h3{font-family:"Inter Tight",Inter,sans-serif;margin:0;text-wrap:balance;line-height:1.1}h1{font-size:clamp(32px,5vw,48px)}h2{font-size:24px}h3{font-size:17px}
p{margin:0;max-width:72ch}.mute{color:var(--mute)}section{display:grid;gap:14px}
.figs{display:flex;flex-wrap:wrap;gap:10px}.fig{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:10px 16px}.fig b{display:block;font:700 26px "Inter Tight",sans-serif}.fig span{font-size:13px;color:var(--mute)}
.scroll{overflow-x:auto;background:var(--panel);border:1px solid var(--line);border-radius:10px}
table{border-collapse:collapse;width:100%;font-size:14px}th,td{text-align:left;padding:7px 10px;border-bottom:1px solid var(--line);vertical-align:top}tr:last-child td{border-bottom:0}
th{font-weight:600;font-size:13px;color:var(--mute);background:var(--panel)}td.n,th.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.chip{display:inline-block;padding:1px 8px;border-radius:999px;font-size:12px;font-weight:600;color:#fff;white-space:nowrap}
.grid td{font-size:12.5px;min-width:96px}.grid td.lbl{min-width:150px;font-weight:600;font-size:14px}.grid td span{display:block;white-space:nowrap}
.tabs{display:flex;flex-wrap:wrap;gap:8px}.tabs button{font:500 14px Inter,sans-serif;min-height:40px;padding:6px 16px;border-radius:999px;border:1px solid var(--line);background:var(--panel);color:var(--ink);cursor:pointer}
.tabs button[aria-pressed=true]{border-color:var(--acc);box-shadow:inset 0 0 0 1px var(--acc)}.tabs button:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
.note{background:var(--panel);border:1px solid var(--line);border-left:3px solid var(--acc);border-radius:10px;padding:12px 16px;display:grid;gap:8px}
ol{margin:0;padding-left:22px;max-width:80ch}li{margin:3px 0}.fam td:first-child{font-weight:600}.sub td:first-child{color:var(--mute);font-weight:400}
.bar{display:inline-block;height:8px;border-radius:4px;vertical-align:middle;margin-right:6px}
@media(max-width:600px){table{font-size:13px}}
</style></head><body>
<div class="band"><div class="wrap">
<header style="display:grid;gap:12px">
<h1>Loot Catalogue</h1>
<p>Everything a loot pull can give, with its star, rarity, level and gold value, read from the game's own data. Since the last version: relics are rolled from mods and drop as relic Unknowns; the reroll and exalt orbs work on them; gold is a tier of its own; the odds are set by difficulty; Skill XP and the raises moved forms; factions keep their own rows.</p>
<p class="mute" id="gen"></p>
<div class="figs" id="figs"></div>
</header>

<section><h2>How a pull spends its budget</h2>
<ol id="steps"></ol></section>

<section><h2>Odds by quest difficulty</h2>
<p class="mute">A reward pays its difficulty's share in gold; loot spends the rest. Each draw is first a Gold draw at the difficulty's chance (the rest of the budget as gold, the pull ends), otherwise a rarity from this table.</p>
<div class="scroll"><table id="odds"></table></div></section>

<section><h2>The loot table</h2>
<p class="mute">A rarity drawn, then a row among those with a cell there that fits and is unlocked, by the row's weight. A cell with several options picks among them evenly. Price is what a thing costs from the budget a gold of its value.</p>
<div class="scroll"><table class="grid" id="table"></table></div>
<div class="scroll"><table id="rules"></table></div>
<h3>Faction-only rows</h3>
<p class="mute">A faction's quests, requests and events draw from the general table plus these, each naming one of the faction's own skills.</p>
<div class="scroll"><table class="grid" id="ftable"></table></div></section>

<section><h2>The catalogue</h2>
<div class="tabs" id="tabs" role="group" aria-label="Kind of loot"></div>
<div class="note" id="knote"></div>
<div id="kbody" style="display:grid;gap:14px"></div></section>

<section><h2>Outside the loot: the Prestige ladder</h2>
<p class="mute" id="ladnote"></p>
<div class="scroll"><table id="ladder"></table></div></section>
</div></div>
<script>
{
const D = ${JSON.stringify(DATA)};
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const chip = t => t == null || t < 0 ? '–' : '<span class="chip" style="background:var(--r' + t + ');' + (t === 12 ? 'color:var(--r12fg)' : '') + '">' + D.rarity[t] + '</span>';
const star = x => x == null ? '–' : Math.floor(x) + (x % 1 ? '½' : '') + '★';
const g = v => v == null ? '–' : Math.round(v).toLocaleString('en-US');
const pct = v => v == null || v === 0 ? '–' : (v < 1 ? v.toFixed(v < 0.1 ? 3 : 2) : v.toFixed(1)) + '%';
document.getElementById('gen').textContent = 'Generated ' + D.today + ' from the game at commit ' + D.commit + ' (tools/loot-catalogue.mts). Rarity colours run Common grey to Mythic++ black.';
const nItems = D.items.reduce((a, f) => a + f.rows.length, 0);
document.getElementById('figs').innerHTML = [[D.table.length, 'loot rows'], [nItems, 'items and orbs, by star'], [D.relics.kinds.reduce((a, k) => a + k.names.length, 0), 'relic mods'], [D.rarity.length, 'rarity tiers']].map(([v, l]) => '<div class="fig"><b>' + v + '</b><span>' + l + '</span></div>').join('');
document.getElementById('steps').innerHTML = [
 'The budget left is multiplied by a ±' + Math.round(D.variance * 100) + '% swing.',
 'A Gold draw at the difficulty\\'s chance pays the budget left in gold and ends the pull.',
 'Otherwise a rarity, then a row with something there that fits the budget left (value × price) and is unlocked; nothing fits: one tier down, below Common it is gold.',
 'Goods, a relic Unknown and a lootbox take all the budget left and end the pull; an item or a recruit or captive Unknown takes its value and the pull goes on.',
 'At most ' + D.draws + ' non-gold draws; the rest is gold.',
 'A lean (the War Room, the Broker\\'s Hall) makes a row weigh ' + D.lean + ' plain rows (' + D.superLean + ' with the Spymaster); a skip takes one kind out.'
].map(s => '<li>' + s + '</li>').join('');
const W = [['Common',0,1],['Uncommon',2,3],['Rare',4,5],['Epic',6,7],['Legendary',8,9],['Mythic',10,12]];
const word = (ts, a, b) => ts.slice(a, b + 1).reduce((x, y) => x + y, 0);
document.getElementById('odds').innerHTML = '<thead><tr><th>Difficulty</th><th class="n">Gold share</th><th class="n">Gold draw</th>' + W.map(w => '<th class="n">' + chip(w[1]) + '</th>').join('') + '</tr></thead><tbody>' +
 D.odds.map(o => '<tr><td><b>' + o.d[0].toUpperCase() + o.d.slice(1) + '</b></td><td class="n">' + Math.round(o.share * 100) + '%</td><td class="n">' + Math.round(o.gold * 100) + '%</td>' + W.map(w => { const v = word(o.tiers, w[1], w[2]); return '<td class="n">' + (v ? '<span class="bar" style="width:' + Math.max(2, Math.round(v * 0.6)) + 'px;background:var(--r' + w[1] + ')"></span>' : '') + pct(v) + '</td>'; }).join('') + '</tr>').join('') +
 '<tr><td class="mute">Base (the ladder\\'s boxes, the Inn)</td><td class="n">–</td><td class="n">–</td>' + W.map(w => '<td class="n">' + pct(word(D.base, w[1], w[2])) + '</td>').join('') + '</tr></tbody>';
const grid = rs => '<thead><tr><th>Row</th>' + D.rarity.map((_, t) => '<th class="n">' + chip(t) + '</th>').join('') + '</tr></thead><tbody>' + rs.map(r => '<tr><td class="lbl">' + esc(r.row) + '</td>' + D.rarity.map((_, t) => '<td>' + (r.cells[t] || []).map(x => '<span>' + esc(x) + '</span>').join('') + '</td>').join('') + '</tr>').join('') + '</tbody>';
document.getElementById('table').innerHTML = grid(D.table);
document.getElementById('ftable').innerHTML = grid(D.faction);
document.getElementById('rules').innerHTML = '<thead><tr><th>Row</th><th>Drops</th><th class="n">Price</th><th class="n">Weight</th></tr></thead><tbody>' + D.table.map(r => '<tr><td><b>' + esc(r.row) + '</b></td><td>' + esc(r.unlock) + '</td><td class="n">' + r.price + '</td><td class="n">' + r.weight + '</td></tr>').join('') + '</tbody>';
const fam = f => f.rows.map((r, i) => '<tr class="' + (i ? 'sub' : 'fam') + '"><td>' + (i ? '' : esc(f.label)) + '</td><td class="n">' + star(r.star) + '</td><td>' + chip(r.tier) + '</td><td class="n">' + (r.level ?? '–') + '</td><td class="n">' + g(r.value) + '</td><td>' + esc(r.text) + '</td></tr>').join('');
const ITH = '<thead><tr><th>Item</th><th class="n">Star</th><th>Rarity</th><th class="n">Level</th><th class="n">Value (gold)</th><th>Does</th></tr></thead>';
const R = D.relics;
const K = {
 items: ['Items', '<p><b>Items</b> work on a unit: mercs and thralls, and Skill XP on captives too. A star sets the item\\'s level; its value is the easy quest\\'s whole reward at that level (a Skill XP item\\'s a multiple; a potion\\'s its star\\'s injury fee). Every item is kept in the Inventory once the Warehouse stands.</p>',
  () => '<div class="scroll"><table>' + ITH + '<tbody>' + D.items.filter(f => !f.orb).map(fam).join('') + '</tbody></table></div>'],
 relics: ['Relics and orbs', '<p><b>Relics</b> drop as relic Unknowns: Identify rolls the relic. Its <b>star</b> sets how many of its three slots start filled, caps its mods\\' stars (' + Math.round(R.overCap * 100) + ' draw in 100 a star over) and how rare they roll. Its <b>Value</b> is the loot budget it took, and opens the mod types it can roll. Its rarity is its rarest mod\\'s. Every merc and thrall holds one; the Reliquary multiplies every size by its Effectiveness.</p>',
  () => '<h3>Relic Unknowns in the loot</h3><div class="scroll"><table><thead><tr><th>Star</th>' + R.unknown.map(u => '<th class="n">' + star(u.s) + '</th>').join('') + '</tr></thead><tbody><tr><td>Rarity</td>' + R.unknown.map(u => '<td class="n">' + chip(u.tier) + '</td>').join('') + '</tr><tr><td>Slots filled: 1 / 2 / 3</td>' + R.count.map(c => '<td class="n">' + c.c.join(' / ') + '%</td>').join('') + '</tr></tbody></table></div>' +
  '<h3>Value stars and what they open</h3><div class="scroll"><table><thead><tr><th>Value star</th><th class="n">From (gold)</th><th>Mod types it can roll</th></tr></thead><tbody>' + R.valueRows.map((v, i) => '<tr><td class="n">' + star(i + 1) + '</td><td class="n">' + g(v) + '</td><td>' + R.kinds.filter(k => k.gate <= i + 1).map(k => k.kind).join(', ') + '</td></tr>').join('') + '</tbody></table></div>' +
  '<h3>The mods, by star</h3><p class="mute">Each (mod, star) is one entry; a mod that does not fit its holder does nothing. The cell is the size and the entry\\'s rarity.</p><div class="scroll"><table><thead><tr><th>Mod</th><th>Fits</th>' + [1,1.5,2,2.5,3,3.5,4,4.5,5].map(s => '<th class="n">' + star(s) + '</th>').join('') + '</tr></thead><tbody>' +
   R.kinds.map(k => '<tr><td><b>' + esc(k.kind) + '</b><br><span class="mute">' + esc(k.names.length > 1 ? k.names.length + ': ' + k.names.join(', ') : '') + '</span></td><td>' + esc(k.fits) + '</td>' + k.stars.map(e => '<td class="n">' + (e ? esc(e.size) + '<br>' + chip(e.tier) : '–') + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>' +
  '<h3>Orbs</h3><p class="mute">Both drop from the loot once the Reliquary stands, and from the Prestige ladder. The hunt spends reroll orbs on one relic until a chosen skill mod lands (at most ' + R.huntMax + ').</p><div class="scroll"><table>' + ITH + '<tbody>' + D.items.filter(f => f.orb).map(fam).join('') + '</tbody></table></div>'],
 units: ['Recruit and captive Unknowns', '<p><b>Recruit and captive Unknowns</b> open into a unit to hire or keep in the pens. A loot Unknown of star X carries one Guaranteed X★ skill lean. Its value is a token, 10 + 22.5 × (star − 1) gold. Captives drop once the Prison stands.</p>',
  () => '<div class="scroll"><table><thead><tr><th class="n">Star</th><th>Recruit rarity</th><th>Captive rarity</th><th class="n">Value (gold)</th></tr></thead><tbody>' + D.units.map(u => '<tr><td class="n">' + star(u.s) + '</td><td>' + chip(u.recruit) + '</td><td>' + chip(u.captive) + '</td><td class="n">' + g(u.value) + '</td></tr>').join('') + '</tbody></table></div>'],
 goods: ['Goods', '<p><b>Goods</b> come in whole units of one good, at their home value. The cell sets the tier: T1 Common, T2 Common+, T3 Uncommon, T4 Uncommon+; the good is of the source level\\'s tier, a tier lower when none fits.</p>',
  () => '<div class="scroll"><table><thead><tr><th>Good</th><th class="n">Tier</th><th>Rarity</th><th class="n">Value a unit (gold)</th></tr></thead><tbody>' + D.goods.map(x => '<tr><td>' + esc(x.name) + '</td><td class="n">T' + x.tier + '</td><td>' + chip(x.tier - 1) + '</td><td class="n">' + g(x.value) + '</td></tr>').join('') + '</tbody></table></div>'],
 boxes: ['Lootboxes', '<p><b>Lootboxes</b> open the moment they are won: their contents are a loot pull on their worth (all the budget left ÷ 0.9). A box a quest deals draws at that quest\\'s odds; a ladder box at the base odds raised by its star (up to +' + (D.boxTop * 100).toLocaleString('en-US') + '% at 5★).</p>',
  () => '<div class="scroll"><table><thead><tr><th class="n">Star</th><th>Rarity</th><th class="n">Contents\\' increased rarity (ladder boxes)</th></tr></thead><tbody>' + D.boxes.map(b => '<tr><td class="n">' + star(b.s) + '</td><td>' + chip(b.tier) + '</td><td class="n">+' + b.ir.toLocaleString('en-US') + '%</td></tr>').join('') + '</tbody></table></div>'],
};
const ORDER = Object.keys(K);
let cur = 'items';
try { const h = location.hash.slice(1); if (ORDER.includes(h)) cur = h; } catch (e) {}
const render = () => {
 document.getElementById('tabs').innerHTML = ORDER.map(k => '<button type="button" aria-pressed="' + (k === cur) + '" data-k="' + k + '">' + K[k][0] + '</button>').join('');
 document.getElementById('knote').innerHTML = K[cur][1];
 document.getElementById('kbody').innerHTML = K[cur][2]();
};
document.getElementById('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; cur = b.dataset.k; try { history.replaceState(null, '', '#' + cur); } catch (err) {} render(); });
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (ORDER.includes(h)) { cur = h; render(); } });
render();
document.getElementById('ladnote').textContent = 'The ladder is a bonus outside the loot (' + D.ladder.rungs + ' rungs). Its prizes (recruits, captives, relic Unknowns, ' + D.ladder.prizeBoxes + ' prize lootboxes) sit on the rungs that raise the manpower limit; the rungs between pay this fixed table of consumables, and ' + D.ladder.boxRungs.length + ' box rungs pay a lootbox of each star (worth ' + D.ladder.boxRungs.map(b => g(b.worth)).join(' / ') + ' gold).';
document.getElementById('ladder').innerHTML = '<thead><tr><th>The ladder\\'s table pays</th><th class="n">Rungs</th></tr></thead><tbody>' + D.ladder.rewards.map(([k, n]) => '<tr><td>' + esc(k) + '</td><td class="n">' + n + '</td></tr>').join('') + '</tbody>';
}
</script></body></html>
`;
writeFileSync(out, html);
console.log('wrote', out, (html.length / 1024).toFixed(0) + ' KB');
