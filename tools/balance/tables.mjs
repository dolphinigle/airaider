// The derivation as markdown blocks (docs/design/balance.md holds them, the Core Balancing Table first, between <!-- balance:NAME:start/end --> markers;
// `node tools/balance-table.mjs --doc` rewrites them). One function a block.
import { T } from './tunables.mjs';
import { BASE, EFF, P, lerp, quest } from './derive.mjs';

const f = (x, d = 1) => (x == null ? '-' : Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : Number(x).toFixed(d));
const pct = x => `${Math.round(x * 100)}%`;
const md = (head, rows) => `| ${head.join(' | ')} |\n|${head.map(() => '---').join('|')}|\n${rows.map(r => `| ${r.join(' | ')} |`).join('\n')}`;
const size = s => (s === 1 ? '1' : `1/${Math.round(1 / s)}`);
const cap = s => s[0].toUpperCase() + s.slice(1);

export const BLOCKS = {
  'key-table': D => md(['Level', 'Tier', 'Effectiveness', 'Merc WP', 'Progression a merc', 'Manpower', 'Company WP = production = consumption (R1)', 'Morale share (T1: the walkthrough\'s draw)', 'Prestige share', 'Decay share (half from Morale, half from Prestige, R5)', 'Surplus share = stock carried (T1; under 0 the opening stock pays, R24)', 'Morale WP', 'Morale buildings\' Effectiveness', 'Morale staff WP (at it)',
    'Prestige WP', 'Prestige goods WP (its toggles)', 'Squad', 'Producers', 'Morale staff', 'Prestige staff', 'Prestige completeness', 'Morale WP a merc', 'Morale to reach this level (shown)', 'Weekly quest', 'Quest surplus on a win',
    'Quest surplus expected', 'Side incomes (½ the quest surplus)', 'Progress WP a week (the quest\'s whole surplus + side incomes, D-1058)', 'Progress / company WP', 'Purchases a week', 'Price of a purchase (WP, its tier\'s one price)', 'Price of a purchase (gold)', 'Multiplier the 25% check needs', 'Weeks at the level', 'Week reached'],
  D.rows.map(r => [r.L, `T${r.tier}`, pct(r.eff), f(r.p, 2), f(r.gap, 2), r.m, f(r.company), pct(r.share), pct(r.pShare), `${(r.dShare * 100).toFixed(1)}%`, pct(r.sShare), f(r.morale), pct(r.mEff), f(r.mStaffWp), f(r.prestige), f(r.pGoods), r.squad, f(r.producers), r.mStaff, f(r.pStaff),
    r.pStaff <= T.PRESTIGE_BUILDINGS ? `${f(r.pStaff)} of ${T.PRESTIGE_BUILDINGS} = ${pct(r.pStaff / T.PRESTIGE_BUILDINGS)}` : `all ${T.PRESTIGE_BUILDINGS} + ${f(r.pStaff - T.PRESTIGE_BUILDINGS)} second Gladiator place`,
    f(r.moraleMerc, 2), D.morale.forLevel[r.L], cap(r.wq.d), f(r.wq.win), f(r.wq.expected), f(r.side), f(r.progress), pct(r.progress / r.company), f(r.per, 2), f(D.priceWp[r.tier - 1]), D.priceGold[r.tier - 1],
    `${f(r.needMult, 2)}x (has ${r.wq.mult}x)`, f(D.weeks[r.L - 1]), Math.round(D.reach[r.L - 1])])),

  quests: D => md(['Quest', 'Threat Lv', 'Merc WP', 'Mercs', 'Mercs x WP', 'Items', 'Multiplier', 'Budget (WP)', 'Gold', 'Items\' share', 'Of the company\'s week', 'Win odds', 'Surplus on a win', 'Surplus expected', 'Its loot half pays (value a gold of budget: gold / goods / in kind, E-0382)'],
    [['easy', 6], ['medium', 6], ['medium', 11], ['hard', 12], ['hard', 16], ['nightmare', 17], ['nightmare', 21]].map(([d, L]) => { const q = quest(d, L); return [cap(d), L, f(q.p, 2), q.n, f(q.n * q.p), q.it ? f(q.it) : '-', `${q.mult}x`, f(q.budget), Math.round(q.budget * T.WP_TO_GOLD), pct(q.it / q.spent), pct(q.budget / D.rows[L - 1].company), pct(q.odds), f(q.win), f(q.expected), `${f(q.loot.value / Math.max(1e-9, q.budget / 2), 2)}: ${pct(q.loot.gold / Math.max(1e-9, q.loot.value))} / ${pct(q.loot.goods / Math.max(1e-9, q.loot.value))} / ${pct(q.loot.kind / Math.max(1e-9, q.loot.value))}`]; })),

  loot: D => { const lo = D.loot, sel = [1, 2, 3, 6, 7, 9, 11, 12, 14, 16, 17, 19, 21];
    return [md(['Lv', 'Weekly quest', 'Coin share (D-1099 point 16)', 'Loot part (WP)', 'Value received a WP of it', 'Gold (WP, the gold half + the pull\'s, less the pack)', 'Goods at home value (WP)', 'In kind: tickets, items (WP)', 'The purchases\' goods part (WP)', 'Of it bought at the stall', 'Morale goods the producers make (WP)', 'Recruit / captive / Material tickets a week', 'Lootboxes a week'],
      sel.map(L => { const x = lo.rows[L - 1], w = lo.week[L - 1]; return [L, cap(x.d), pct(x.coin), f(x.half), f(x.loot.value / Math.max(1e-9, x.half), 2), f(x.gold), f(x.goods), f(x.kind), f(x.goodsPart), f(x.stall), f(x.morale), `${f(w.rec, 3)} / ${f(w.cap, 3)} / ${f(w.mat, 3)}`, f(w.box, 2)]; })),
    '',
    md(['Ticket row', 'Weight (was 0.5 / 0.3 / 0.2)', 'Tickets a game from loot', 'The rows need', 'From the ladder (outside bonus)', 'How the need is counted'], [
      ['Recruit', Number(D.lootWeights.recruit.toPrecision(3)), f(lo.game.rec), f(lo.target.rec), lo.ladder.rec, `the Lv ${T.MAX_LEVEL} manpower (${D.rows[T.MAX_LEVEL - 1].m}) less the ${T.STARTERS} starters less the ladder's ${lo.ladder.rec}`],
      ['Captive', Number(D.lootWeights.captive.toPrecision(3)), f(lo.game.cap), f(lo.capOf), lo.ladder.cap, 'half the recruits loot deals (D-1099 point 11: "half of mercs")'],
      ['Material', Number(D.lootWeights.material.toPrecision(3)), f(lo.game.mat), f(lo.target.mat), lo.ladder.mat, `the anchors' relics in the slots at the tier peaks from the Forge's tier (T2-T4: ${lo.relicsAt.slice(1).map(x => f(x)).join(' / ')}: non-housing buildings x BOUGHT + a room a merc from the second anchor relic), refilled each tier, less the ladder's; loot deals T2 / T3 / T4 ${lo.matByTier.slice(1).map(x => f(x)).join(' / ')}, the ladder ${lo.ladder.byTier.slice(1).map(x => x.mat).join(' / ')}`]]),
    '',
    `**The box row** (R61, D-1100 point 14): its weight ${Number(D.lootWeights.box.toPrecision(3))} is fitted so the highest box share a weight can bring under ${pct(T.BOX_SHARE)} is ${pct(T.BOX_SHARE)} (${lo.boxMax.d} at Lv ${lo.boxMax.L}: ${pct(lo.boxMax.rate)}, ${pct(lo.boxMax.forced)} of it forced); a box's contents draw at its source's odds. Over ${pct(T.BOX_SHARE)} whatever the weight (a box is the only take-all row above Uncommon+, so a rarity where no ticket or item fits a small budget deals one): ${lo.boxOver.map(x => `${x.d} Lv ${x.L} ${pct(x.rate)}`).join(', ') || 'none'}. Boxes a game from loot: ${f(lo.game.box)}.`,
    '',
    md(['Box rung', 'After rung', 'At Lv (week)', 'Worth (gold): a week of progress there (D-1099 point 23)'], lo.boxes.map(b => [`${b.star}★`, b.after, `${b.L} (${f(b.week)})`, b.worth])),
    '',
    `The ladder's recruit prizes past the first two unit tickets, as boxes (D-1099 point 25), [rung, star, worth]: ${lo.prizeBoxes.map(x => `[${x.join(', ')}]`).join(' ')}. The ladder's own tickets a game: ${lo.ladder.rec} recruits, ${lo.ladder.cap} captives, ${lo.ladder.mat} Materials, ${lo.ladder.relic} relics, ${lo.ladder.box} boxes.`,
    '',
    md(['Anchor Lv', 'Relic from', 'Its value (gold)', 'Value star', 'Value bonus (the share divides by it)'], [11, 16, 21].map(L => { const v = D.relicValue(L); return [L, v.fromLoot ? 'the weekly quest\'s Material' : 'the ladder (no Forge yet)', f(v.value, 0), `${v.star}★`, `x${f(v.bonus, 2)}`]; })),
    '',
    md(['Captive request (easy) at Lv', 'Ask XP (two lessons)', 'Ask WP', 'Budget at the row\'s E (gold)', 'Weeks (Trainers)', 'Surplus a Trainer-week (WP)', 'A quester-week\'s surplus (WP)'], lo.requests.map(r => [r.L, f(r.xp, 0), f(r.askWp), f(r.gold, 0), `${f(r.weeks)} (${r.trainers})`, f(r.perTrainerWeek), f(r.perQuester)])),
    '',
    md(['Inn / Captive Market at Lv', 'One worker\'s base WP', 'Effectiveness (whole, toggles on, as shown)', 'Ticket IR = k x WP x E'], lo.innIr.map(x => [x.L, f(x.b), pct(x.E), pct(x.ir)])),
    '',
    `k = ${lo.ticketIrPerWp} (INN_IR_TOP ${T.INN_IR_TOP} / (base WP x E, its toggles on at what they show) at Lv ${T.MAX_LEVEL}). `+
    `The Broker's Hall's toggles' W by tier: ${lo.broker.map(b => b.W).join(' / ')} WP; a reroll ${lo.reroll} gold.`].join('\n'); },

  prices: D => md(['Tier', 'Priced at Lv', 'Progress WP a week', 'Purchases a week', 'Price of a purchase (WP)', '(gold)', 'Its goods part (WP)', 'Its gold part', 'The goods, any of', 'Prestige it holds'],
    D.mid.map((r, i) => [`T${i + 1}`, r.L, f(r.progress), f(r.per, 2), f(r.price), D.priceGold[i], f(D.cost.row[i][0]), D.cost.row[i][1], D.cost.materials[i].map(m => `${f(m.units)} ${m.good}`).join(' or '), D.prestige.purchase[i]])),

  office: D => md(['Office tier', 'Priced at Lv', 'Side incomes a week (WP)', 'Offers a week', 'Surplus an offer, S (WP)', 'Supply bundle (WP), paid 1.5x', 'Loan fee (x the merc\'s base work)', 'Relic / Captive buyer (x the floor)', 'The row\'s Effectiveness', 'Its W for toggles (side income at 0%)'],
    D.office.map(o => [`T${o.tier}`, o.L, f(o.side), o.offers, f(o.S), `${o.supplyWp[0]}-${o.supplyWp[1]}`, o.tier < 2 ? '-' : `${o.loanFeeMult}x`, o.tier < 2 ? '-' : `${o.buyerMult}x`, pct(o.targetEff), o.officeW])),

  units: D => md(['Lv', 'Merc WP', 'Morale share', '**Morale a merc (WP a week)**', 'shown', 'Manpower', '**Prestige held (company WP)**', 'shown', 'Prestige a merc (WP)'],
    [1, ...T.TIER_PEAK].map(L => { const r = D.rows[L - 1]; return [L, f(r.p, 2), pct(r.share), `**${f(r.moraleMerc, 1)}**`, Math.round(r.moraleMerc * T.POINTS_PER_WP), r.m, `**${f(r.prestige, 1)}**`, Math.round(r.prestige * T.POINTS_PER_WP), f(r.prestige / r.m, 1)]; })),

  morale: D => { const m = D.morale, t = D.thralls; return [
    md(['Tier', 'Peak Lv', 'Goods a merc needs at the peak (WP a week)', 'The tier\'s full Morale goods (WP a merc week)', 'Options (goods items to the tier + its rooms)', '**One option\'s draw (WP a merc week)**', 'Its Morale (shown)', 'Thralls: dread goods at the peak (T less the staff service)', 'Dread options (to the tier)', '**A dread item\'s draw at the tier** (the mercs\' formula, D-1069)', 'Its Terror', 'Against a merc\'s per-option draw'],
      [0, 1, 2, 3].map(i => [`T${i + 1}`, T.TIER_PEAK[i], f(D.rows[T.TIER_PEAK[i] - 1].goodsMerc, 2), f(m.max[i], 2), `${m.options[i].goods} + ${m.options[i].rooms}`, f(m.inc[i], 3), f(m.inc[i] * T.POINTS_PER_WP), f(t.goodsAtPeak[i], 2), t.options[i].goods, f(t.inc[i], 3), f(t.inc[i] * T.POINTS_PER_WP), `${f(t.vsMerc[i], 2)}x`])),
    '',
    `**Target completeness, a guideline** (R36, D-1100 point 20: "a ROUGH GUIDELINE"): the share of a tier's full Morale set a merc has on at the tier's peak on the walkthrough (its Morale goods a merc there over the tier's options at their size): ${[0, 1, 2, 3].map(i => `T${i + 1} ${pct(D.rows[T.TIER_PEAK[i] - 1].goodsMerc / m.max[i])}`).join(', ')}. Not an input and not an indicator.`,
    '',
    md(['Level', ...D.rows.map(r => r.L)], [['Morale to reach it', ...D.rows.map(r => m.forLevel[r.L])], ['Terror to reach it (a thrall: ¾ of a merc\'s Morale goods, staff service and wage, D-1060, D-1064)', ...D.rows.map(r => t.forLevel[r.L])], ['A thrall\'s upkeep T: its staff service + its dread goods (WP, D-1067)', ...D.rows.map(r => `${f(t.T[r.L - 1], 2)}: ${f(t.service[r.L - 1], 2)} + ${f(t.goods[r.L - 1], 2)}`)], ['Its Defiance (the row\'s Merc WP, D-1063)', ...D.rows.map(r => f(t.defiance[r.L - 1], 2))], ['Thralls a master handles, the Chamber\'s toggles off / on (its row\'s E holds their net)', ...D.rows.map(r => `${f(t.perMasterOff[r.L - 1], 2)} / ${f(t.perMaster[r.L - 1], 2)}`)], ['The group\'s net a manpower point over a merc\'s, toggles off / on (the peg 4/3 = 1.333)', ...D.rows.map(r => `${f(t.groupRatioOff[r.L - 1], 2)} / ${f(t.groupRatio[r.L - 1], 3)}`)], ['Staff service a merc at the row', ...D.rows.map(r => f(m.staffService[r.L - 1]))], ['Tier-1 items that reach it', ...D.rows.map(r => (m.forLevel[r.L] <= 6 * m.inc[0] * T.POINTS_PER_WP ? Math.ceil(m.forLevel[r.L] / (m.inc[0] * T.POINTS_PER_WP) - 1e-9) : '6 +'))]]),
  ].join('\n'); },

  goods: D => md(['Good', 'Tier', 'Standard value (WP)', 'Unit', '**Value a unit (WP)**', 'Gold', 'Need item', 'Draw a merc week (units, own tier)', 'Made at: inputs a unit → work a unit (WP)'],
    Object.values(D.goods).map(g => [g.name, `T${g.tier}`, f(g.v0, 2), size(g.size), f(g.value, 3), f(g.value * T.WP_TO_GOLD, 1), g.item ? `T${g.item.tier}${g.item.dread ? ' dread' : ''}${g.exempt ? ` (${g.exempt})` : ''}` : '-', g.draw == null ? '-' : f(g.draw, 2),
      g.sources.map(s => `${s.building}: ${Object.entries(s.inputs).map(([k, v]) => `${v} ${k}`).join(' + ') || 'gathered'} → ${s.work}`).join('; ')])),

  items: D => md(['Battle item', 'Tier', 'Its budget (merc WP)', 'Pinned at Lv', '**Value (WP)**', 'Gold', 'Goods a quest, before the Arsenal\'s discount'],
    D.items.list.map(d => [d.name, `T${d.tier}`, f(T.ITEM_WP[d.tier - 1], 2), T.TIER_MID[d.tier - 1], f(d.wp, 2), Math.round(d.wp * T.WP_TO_GOLD), Object.entries(d.units).map(([g, n]) => `${n} ${g}`).join(' + ')])),

  time: D => { const kinds = Object.keys(D.count[0].kinds).filter(k => k !== 'need'), total = D.count.reduce((a, c) => a + c.all, 0); return [
    md(['Tier', 'Purchases in the tree', ...kinds.map(cap), 'of them need items and servings', 'Holding Prestige', `Bought (${pct(T.BOUGHT)})`, 'Purchases a week', 'Weeks in the tier', 'Weeks a level', 'ΔPrestige over the tier', '**Prestige a purchase holds**'],
      D.count.map((c, i) => [`T${i + 1}`, c.all, ...kinds.map(k => c.kinds[k]), c.need, c.holding, f(c.all * T.BOUGHT), f(T.PURCHASES[i], 2), f((c.all * T.BOUGHT) / T.PURCHASES[i]), f(D.weeks[T.TIER_MID[i] - 1]), f(D.prestige.delta[i]), `${D.prestige.purchase[i]} (${f(D.prestige.purchaseRaw[i], 2)}: the held at the end of Lv ${D.prestige.tight[i]}, the tier's peak)`])),
    `\n${total} purchases in all. Derived, not a target: Lv ${T.SOFT_CAP} is reached about week ${Math.round(D.reach[T.SOFT_CAP - 1])}, Lv ${T.MAX_LEVEL} (the grind, x${T.GRIND} Lv ${T.SOFT_CAP}'s weeks) about week ${Math.round(D.reach[T.MAX_LEVEL - 1])}.\n`,
    md(['Level', ...D.rows.slice(0, -1).map(r => r.L)], [['Merc XP to next', ...D.xpToNext.slice(1)], ['Skill XP to next', ...D.skillXpToNext.slice(1)]]),
  ].join('\n'); },

  prestige: D => { const p = D.prestige, pick = [0, 1, 2, 3, 4, 5, 9, 14, 19, 29, 39, 59, 79, 99, p.rungs.length - 1].filter((k, i, a) => k < p.rungs.length && a.indexOf(k) === i); let m = p.manpowerBase; const lim = p.rungs.map(r => (m += r[1])); return [
    md(['Lv', ...T.TIER_PEAK], [['Prestige held (shown)', ...p.atPeak.map(x => Math.round(x))], ['A purchase of the tier holds', ...p.purchase]]),
    '',
    md(['Rung', ...pick], [['Week (a rung every ' + T.RUNG_WEEKS + ')', ...pick.map(k => T.RUNG_WEEKS * (k + 1))], ['Prestige held it needs', ...pick.map(k => p.rungs[k][0])], ['Manpower it adds', ...pick.map(k => p.rungs[k][1])], ['Manpower limit after it', ...pick.map(k => f(lim[k], 1))]]),
    `\n${p.rungs.length} rungs in all; the manpower limit starts at ${p.manpowerBase} and ends at ${f(lim.at(-1), 1)}. A maxed Prestige building holds ${p.buildingMax} (the unique bonus's scale).`,
  ].join('\n'); },

  effectiveness: D => { const e = D.eff; return [
    md(['Source', 'Size', 'Opens', 'Price'], [
      ['Tier step', `+${pct(e.tierStep)} each, T1 to T4`, 'a step a tier (the T1 step a tier-1 upgrade)', 'one purchase of its tier'],
      ['Toggle', `net +${e.toggleNet.map(pct).join(' / ')} by its step, shown x${e.toggleShown}`, 'one a tier from T2; a step up a tier (a supplies upgrade)', `one purchase to unlock, one a step; draws goods worth its net x the building's base WP a week`],
      ['Building relic', `by star 1-5★: ${e.relicByStar.map(x => pct(x)).join(' / ')}`, `T${e.relicSlotsOpen} (the split's first relic share); the quadratic through the designer's anchors (D-1046)`],
      ['Room relic', 'the same star table on its merc\'s work and fights', `a work skill: working levels = the star's share x the merc's base WP / INCREMENT / (1 + the row's Effectiveness) (D-1061), a 3★ ${pct(e.relicByStar[2])} and a 5★ ${pct(e.relicByStar[4])} of its work at every level; Combat and Magic: ln(1 + the share) / ln(${e.fightStep}) levels, the share of its damage on the fight's level table (D-1062): ${e.roomCombat.map((x, i) => `${i + 1}★ +${x}`).join(', ')}`],
      ['Gold level', `+${pct(e.goldLevelPct)} each`, 'T4 only', `${D.goldLevel.first} gold, each next x${D.goldLevel.growth} (three: ${D.goldLevel.threeCost}); off production also ${D.goldLevel.prestige} Prestige, each next +${D.goldLevel.prestigeStep}`],
    ]),
    '',
    md(['Lv', 'Relics\' share', 'Relics (the designer\'s anchors)', 'Star', 'A relic\'s share', 'The star table gives'], e.relic.map(r => [r.L, pct(lerp(T.RELICS, r.L)), r.n, `${r.star}★`, pct(r.each), pct(e.relicByStar[r.star - 1])])),
  ].join('\n'); },

  toggles: D => md(['Building', 'Toggle', 'Tier', 'Good (its tier)', 'W of the example (one worker at the tier\'s middle level)', 'Units a week at the T2 step (net 25%, Lv 9)', 'T3 step (35%, Lv 14)', 'T4 step (45%, Lv 19)'],
    D.eff.toggles.map(t => [t.building, t.name, `T${t.tier}`, `${t.good} (T${t.goodTier})`, f(t.W), ...t.units.map(u => (u == null ? '-' : f(u, 2)))])),

  opening: D => { const s = D.start, o = D.walkOld, W = D.walk, mo = D.morale; return [md(['', 'Value', 'How (every term a row\'s)'], [
    ['Starting gold', s.gold, `the lowest point of T1's gold on the ledgers below (a week's spending before its pay): the quest's surplus gold over its 1x part and the side incomes, against two T1 purchases a week's gold part (${f(s.buyGold)} WP: ${T.PURCHASES[0]} x ${D.cost.row[0][1]} gold), the purchases' wood the row buys at the stall from Lv ${T.WALK_MARKET} (D-1087 point 2) and the wages, so gold never goes under 0`],
    ['Starting wood (the Hygiene draw and the purchases\' goods part)', `${f(s.woodWp)} WP`, `the larger of START_WOOD (${T.START_WOOD}, the designer's, R26) and wood's lowest point (${f(s.derivedWood)} WP; the purchases' goods part ${f(s.buyGoods)} WP a week: ${T.PURCHASES[0]} x ${D.cost.row[0][0]} wood)`],
    ['Starting goods (the ration goods drawn: not linen, not herbs)', `${f(s.goodsWp)} WP`, `each good's lowest point: its draw less its makers' work (the producers and the squad, its 1x part as goods, R1) and the pull's goods of it (the T1 goods by maker, below; the opening Scribe off Lv 1's producers)`],
    ['Starting stock', Object.entries(s.stock).map(([g, n]) => `${n} ${g}`).join(', '), 'at each good\'s value'],
    ['Goods left at the T1 peak', `${f(D.carryGoods)} WP`, `the T1 surplus column's goods on the level ledger; drawn at Lv ${T.TIER_START[1]} over its weeks (${f(D.carryDraw, 2)} WP a merc-week on top of its row's goods, counted in Lv ${T.TIER_START[1] + 1}'s threshold)`],
    ['Gold at the T1 peak', Math.round(D.carry.goldT1), 'carried into T2: its price is pinned at its middle row, so its early levels need it (the T2 walkthrough); no separate tier-upgrade sink'],
    ['Manpower limit at the start', D.prestige.manpowerBase, 'the Lv 1 row; rung 0 adds ' + D.prestige.rungs[0][1]],
    ['Rooms', D.roomCaps.join(' / '), 'at build, then each tier\'s cap: the manpower row at Lv 2 and at each peak'],
  ]), '', `**The paper walkthrough of T1** (balance.md principle 5: a failure is reproduced here first): a company that plays the table, one row a level. Morale needs: the Mess Hall with the Library at Lv 1, then one basic need building a level (${T.WALK_ORDER.join(', ')}); no linen and no herbs at the start (D-1046), so Clothing is unmet (its penalty counted in the threshold) and Medicine undrawn (no penalty) until their buildings; a company that makes no linen is short where Clothing first counts, unless it makes the Morale another way (e.g. the Mess Hall's T2 goods early: no rule forces Clothing). Early producers: the Work Yard (Athletics), the Farm (Nature) and the Hunter's Lodge (Survival), common skills every merc has.`, '',
  md(['Lv', 'From week', 'Weeks', 'Mercs (squad / Scribes / producers); the rungs\' limit at its reach', 'Need buildings serving (out: no good yet)', 'Purchases this level (before)', 'Goods made a week (WP)', 'Drawn a merc-week (the item x needs drawn)', 'A tier-1 item\'s draw (WP)', 'Home cover', 'Morale a merc gets', 'Morale to reach the next level', 'A gloomy merc (−1 / −2 old points, a trait 10% / 20% of the next level\'s Morale): as is; with the next need building early', 'With no linen ever: Morale',  'Prestige held / in use at the end', 'Gold at the start', 'Stock at the start (WP)', 'XP to next: a quester\'s quests / a home worker\'s weeks'],
    W.map(w => [w.L, f(w.week), f(w.weeks), `${w.m} (${w.squad} / ${f(w.scribe)} / ${f(w.producers)}); ${f(w.limit)}`, `${w.served}${w.out ? ` (${w.outNeeds.join(', ')} out: −${f(w.unmet, 1)})` : ''}`, `${f(w.buys)} (${f(w.boughtBefore)})`, f(w.made), f(w.drawMerc, 2), f(w.itemWp, 3), pct(w.cover), f(w.gets), w.next, `${w.gloomyBare.map(x => `${f(x)}${x + 1e-9 < w.next ? ' (short)' : ''}`).join(' / ')}; ${w.gloomy.map(x => `${f(x)}${x + 1e-9 < w.next ? ' (short)' : ''}`).join(' / ')}`, `${f(w.noLinen)}${w.noLinen + 1e-9 < w.next ? ' (short: linen, or the Morale another way, e.g. T2 goods early)' : ''}`, `${Math.round(w.held)} / ${Math.round(w.inUse)}`, Math.round(w.goldStart), f(w.stockStart), `${w.xpNext}: ${f(w.xpNext / w.questXp, 1)} quests / ${f(w.xpNext / w.homeXp, 1)} weeks`])),
  '', `**The T1 goods by maker** (D-1050, D-1053, R80): each basic good a week, WP: drawn (the mercs' items or rations, wood with the purchases' goods part of ${f(s.buyGoods)}) = made (the producers and the squad on its standing makers, in proportion to its draw less the pull's goods of it: the squad's week counts as goods one for one, R1, D-1100 point 23) + the pull's goods of it (each looted good as itself, D-1100 point 11; wood also the purchases' wood the row buys at the stall from Lv ${T.WALK_MARKET}) + the stock. The opening holds each good's lowest point.`, '',
  md(['Lv', 'Makers standing', 'Producers\' and the squad\'s WP / the pull\'s T1 goods WP', ...['vegetables', 'water', 'wood', 'herbs', 'linen'].map(g => `${g}: drawn / made / pull; stock start → end`)],
    W.map((w, i) => { const l = w.ledger; return [w.L, D.walkMakers[i].join(', '), `${f(D.walkHands[i], 2)} / ${f(D.walkQuest[i], 2)}`, ...['vegetables', 'water', 'wood', 'herbs', 'linen'].map(g => (l.need[g] == null ? `not drawn; ${f(l.start[g], 1)} → ${f(l.end[g], 1)}` : `${f(l.need[g], 2)} / ${f(l.made[g], 2)} / ${f(l.quest[g], 2)}; ${f(l.start[g], 1)} → ${f(l.end[g], 1)}`))]; })),
  '', `**The T1 opening week by week, whole producers** (D-1054): each week every producer works one standing maker, the one whose goods hold the fewest weeks of their net draw (herbs and linen first until their week is covered: no opening stock); researched makers stand from week 2; the squad's members are hands among them (its 1x part as goods). Stock from the written opening (WP); the opening holds each good's lowest point of this ledger (from a zero stock) or the level ledger above.`, '',
  md(['Week', 'Lv', 'Producers\' work by maker (WP)', 'vegetables', 'water', 'wood', 'herbs', 'linen', 'Gold'],
    D.weekly.map(w => [w.week, w.L, Object.entries(w.work).map(([k, v]) => `${k} ${f(v, 2)}`).join(', '), ...['vegetables', 'water', 'wood', 'herbs', 'linen'].map(g => f(w.stock[g], 2)), Math.round(w.gold * T.WP_TO_GOLD)])),
  ...[2, 3, 4].flatMap(t => { const W2 = D.walks[t], last = W2.at(-1); return ['', `**The paper walkthrough of T${t}** (D-1048, D-1049): ${f(W2[0].weeks)} weeks a level (T${t}'s ${D.count[t - 1].all} purchases x ${T.BOUGHT} bought by the peak / ${f(D.treePer[t - 1], 2)} tree purchases a week (${T.PURCHASES[t - 1]} less the Unknown drops, D-1058) / ${W2.length - (t === 4 ? 1 : 0)} levels${t === 4 ? '; Lv 20 twice (the grind), Lv 21 the cap' : ''}); a rung every ${T.RUNG_WEEKS} weeks brings the manpower; a merc draws its row's goods (the producers' and the squad's WP, R1; items at ${f(D.morale.inc[t - 1], 2)} WP a tier-${t} option, or a lower good raised by [+]); purchases wait on gold early (the price is pinned at Lv ${T.TIER_MID[t - 1]}) and catch up; the gold left at the peak (${Math.round(last.goldEnd)}) ${t < 4 ? `carries into T${t + 1}'s first buys` : 'is the end game\'s: T4 gold levels'}.`, '',
    md(['Lv', 'From week', 'Weeks', 'Mercs → next (rungs; the limit the rungs paid give at its reach)', 'Squad / Morale staff / Prestige staff / producers', 'Purchases (backlog after)', 'A level: need items / toggles / tier steps', 'Effectiveness: target = steps + toggles + relics + gold levels', 'Drawn a merc-week (tier items on)', 'Morale / Prestige / surplus share', 'Morale a merc gets → next level needs', 'Gold start → end (its use: purchases)', 'Prestige held / in use'],
      W2.map(w => [w.L, f(w.week), f(w.weeks), `${w.m} → ${w.mNext} (${w.rungs}; ${f(w.limit)})`, `${w.squad} / ${w.mStaff} / ${f(w.pStaff)} / ${f(w.producers)}`, `${f(w.buys)} (${f(w.backlog)})`, `${f(w.needs)} / ${f(w.toggles)} / ${f(w.tiers)}`, `${pct(w.eff.target)} = ${pct(w.eff.steps)} + ${pct(w.eff.toggles)} + ${pct(w.eff.relics)} + ${pct(w.eff.gold)}`, `${f(w.draw, 2)} (${f(w.itemsOn, 1)})`, `${pct(w.share)} / ${pct(w.pShare)} / ${pct(w.sShare)}`, `${f(w.gets)} → ${w.next ?? 'cap'}`, `${Math.round(w.goldStart)} → ${Math.round(w.goldEnd)}`, `${Math.round(w.held)} / ${Math.round(w.inUse)}`]))]; }),
  '', `**The old numbers reproduce the stall:** every tier-1 item drew the peak's ${o.item} WP from Lv 1 (a ration ${'0.025'} on top) and Lv 2 asked ${o.need} Morale. The game's Lv 1 is ${o.m} mercs with one producer (a quester and a Scribe), so the company drew ${f(o.draw, 1)} WP of vegetables a week against ${o.made} made: the ${o.bridge} vegetables lasted ${f(o.weeksFull, 1)} weeks, a home worker needed ${f(o.xpWeeks, 1)} weeks of XP, and once the stock was out the Mess Hall gave ${f(o.after, 1)} Morale against ${o.need}: nobody past Lv 1-2 (seeds 3 and 7, weeks 5-6).`].join('\n'); },

  thralls: D => md(['Tier', 'Opens (week)', 'Captives a week (one every N weeks)', 'Captives over the tier', 'Thralls held by its peak (all broken, an upper bound)', 'Dread items on to hold its first level', 'To climb past its peak (of the options)', 'Masters at the peak (toggles on): Defiance / a master\'s Control, whole', 'Their manpower', 'Thralls\' net less the masters\' upkeep (WP a week)', 'The same manpower in mercs', 'Gain (whole masters)', 'Gain at the exact masters (the peg)', 'Of the company\'s WP (whole)'],
    D.thralls.walk.map(w => [`T${w.t}`, w.from, `${w.perWeek} (${w.every})`, w.arrive, w.held, w.hold, `${w.climb} of ${w.options}${w.t === 4 ? ' (Lv 21, the cap)' : ''}`, `${w.exact} → ${w.masters}`, w.mp, w.net, w.mercs, w.gain, w.pegGain, `${f(w.share * 100, 1)}%`])),
  misc: D => { const m = D.misc; return md(['Number', 'Value', 'Method'], [
    ['Wage', `${m.wagePerW} gold a point of base work`, `${pct(T.WAGE_SHARE)} of progress at the T2 middle level; the table ignores wages`],
    ['A tile', `${D.tile.base} + ${D.tile.step} x k gold, k the tiles the building bought (D-1066)`, `a formality price: one building holding all the producers buys ${D.tile.focus.map(x => `${x.tiles} tiles (${Math.round(x.total)} g, ${f(x.purchases, 1)} purchases)`).join(' / ')} by Lv 6 / 11 / 16 / 21`],
    ['Training', `${m.trainXpPerWp} skill XP a point of the Trainer's output; ${m.traineeXp} merc XP a point of the Pit's`, `a Trainer's week buys what a purchase buys: a T2 tier step pays back in ${f(m.trainPayback)} weeks, so a skill level is worth that many weeks of its +1 base WP`],
    ['An injury\'s treatment', `${m.healFee.perLevel} gold a level`, `${pct(T.HEAL_WEEKS)} of a merc's week (at the T2 middle level's Effectiveness); it is inside the quest's pay`],
    ['Fed', `${pct(D.morale.fedShare)} of the Food (Drink) item`, 'one basic need of the five; the T1 walkthrough\'s home cover is 100% (the opening stock), so a company playing the table is never short'],
    ['The Inn\'s row', `+1 a ${f(1 / m.innRowPerOutput, 1)} points of output`, 'the designer (D-0668): "1star should be gone by wp 4, 1.5 by wp 8"'],
    ['The Warden\'s Resistance (the old Forge need)', m.forgeNeed.join(' / '), '1★ a skill-3 Forger in a bare Forge, 5★ a skill-15 one with every step and upgrade'],
    ['A trait\'s old Morale point', `${pct(T.TRAIT_SHARE)} of the Morale to reach the merc's next level`, 'D-0298\'s ±1 / ±2 points on a level step of about 10 (D-1054): a gloomy merc lags a level\'s item, never for good'],
    ['A Blessed relic\'s Morale', m.traitScale, 'half a tier-1 item\'s Morale (one old point at T1 size; a bonus, it blocks nobody)'],
    ['A room relic\'s Morale', `${D.morale.roomRelicPerPoint} a slot-score point`, `${pct(T.ROOM_RELIC_SHARE)} of Lv 16's Morale for its ${T.RELIC_ANCHORS[16].star}★ anchor relic`],
    ['An unmet basic need', Object.entries(D.morale.unmet).map(([k, v]) => `${k} -${v}`).join(', '), 'a tier-1 item\'s Morale at the T1 peak (Hygiene and Clothing half); the engine scales it by the merc\'s tier-1 item (t1Wp)'],
    ['The world level', `1 + ${m.worldPerRung} a rung, never under the squad's level`, 'the rungs of the whole game spread over the levels'],
    ['Bonus scales', `Library ${m.bonusK.Library}, Garden ${m.bonusK.Garden}`, 'the stat at Lv 12: Prestige held, goods made a week'],
  ]); },

  tunables: () => md(['Tunable (tools/balance/tunables.mjs)', 'Value'], Object.entries(T).filter(([, v]) => typeof v !== 'function').map(([k, v]) => [`\`${k}\``, JSON.stringify(v).replace(/\|/g, '/').replace(/"/g, '').replace(/,/g, ', ').replace(/(\d\.\d{3})\d+/g, '$1')])),

  indicators: D => (D.indicators.length ? D.indicators.map(i => `- **${i.key}**: ${i.text} (tunable: ${i.fix})`).join('\n') : '_None: every check passes._') + `\n\nLeft open, a rule and not a number:\n${D.open.map(x => `- ${x}`).join('\n')}`,
};

export const render = (D, name) => BLOCKS[name](D);
