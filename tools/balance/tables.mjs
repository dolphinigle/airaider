// The derivation as markdown blocks (docs/design/balance-numbers.md holds them between <!-- balance:NAME:start/end --> markers;
// `node tools/balance-table.mjs --doc` rewrites them). One function a block.
import { T } from './tunables.mjs';
import { BASE, EFF, P, lerp, quest } from './derive.mjs';

const f = (x, d = 1) => (x == null ? '-' : Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : Number(x).toFixed(d));
const pct = x => `${Math.round(x * 100)}%`;
const md = (head, rows) => `| ${head.join(' | ')} |\n|${head.map(() => '---').join('|')}|\n${rows.map(r => `| ${r.join(' | ')} |`).join('\n')}`;
const size = s => (s === 1 ? '1' : `1/${Math.round(1 / s)}`);
const cap = s => s[0].toUpperCase() + s.slice(1);

export const BLOCKS = {
  'key-table': D => md(['Level', 'Tier', 'Effectiveness', 'Merc WP', 'Progression a merc', 'Manpower', 'Company WP = consumption', 'Morale share (derived)', 'Morale WP', 'Morale buildings\' Effectiveness', 'Morale staff WP (at it)',
    'Prestige WP', 'Prestige goods WP (its toggles)', 'Squad', 'Producers', 'Morale staff', 'Prestige staff', 'Prestige completeness', 'Morale WP a merc', 'Morale to reach this level (shown)', 'Weekly quest', 'Quest surplus on a win',
    'Quest surplus expected', 'Side incomes (½ the quest surplus)', 'Progress WP a week', 'Progress / company WP', 'Purchases a week', 'Price of a purchase (WP)', 'Price of a purchase (gold)', 'Multiplier the 25% check needs', 'Weeks at the level', 'Week reached'],
  D.rows.map(r => [r.L, `T${r.tier}`, pct(r.eff), f(r.p, 2), f(r.gap, 2), r.m, f(r.company), pct(r.share), f(r.morale), pct(r.mEff), f(r.mStaffWp), f(r.prestige), f(r.pGoods), r.squad, f(r.producers), r.mStaff, f(r.pStaff),
    r.pStaff <= T.PRESTIGE_BUILDINGS ? `${f(r.pStaff)} of ${T.PRESTIGE_BUILDINGS} = ${pct(r.pStaff / T.PRESTIGE_BUILDINGS)}` : `all ${T.PRESTIGE_BUILDINGS} + ${f(r.pStaff - T.PRESTIGE_BUILDINGS)} second Gladiator place`,
    f(r.moraleMerc, 2), D.morale.forLevel[r.L], cap(r.wq.d), f(r.wq.win), f(r.wq.expected), f(r.side), f(r.progress), pct(r.progress / r.company), f(r.per, 2), f(r.price), Math.round(r.price * T.WP_TO_GOLD),
    `${f(r.needMult, 2)}x (has ${r.wq.mult}x)`, f(D.weeks[r.L - 1]), Math.round(D.reach[r.L - 1])])),

  quests: D => md(['Quest', 'Threat Lv', 'Merc WP', 'Mercs', 'Mercs x WP', 'Items', 'Multiplier', 'Budget (WP)', 'Gold', 'Items\' share', 'Of the company\'s week', 'Win odds', 'Surplus on a win', 'Surplus expected'],
    [['easy', 6], ['medium', 6], ['medium', 11], ['hard', 12], ['hard', 16], ['nightmare', 17], ['nightmare', 21]].map(([d, L]) => { const q = quest(d, L); return [cap(d), L, f(q.p, 2), q.n, f(q.n * q.p), q.it ? f(q.it) : '-', `${q.mult}x`, f(q.budget), Math.round(q.budget * T.WP_TO_GOLD), pct(q.it / q.spent), pct(q.budget / D.rows[L - 1].company), pct(q.odds), f(q.win), f(q.expected)]; })),

  prices: D => md(['Tier', 'Priced at Lv', 'Progress WP a week', 'Purchases a week', 'Price of a purchase (WP)', '(gold)', 'Its goods part (WP)', 'Its gold part', 'The goods, any of', 'Prestige it holds'],
    D.mid.map((r, i) => [`T${i + 1}`, r.L, f(r.progress), f(r.per, 2), f(r.price), D.priceGold[i], f(D.cost.row[i][0]), D.cost.row[i][1], D.cost.materials[i].map(m => `${f(m.units)} ${m.good}`).join(' or '), D.prestige.purchase[i]])),

  office: D => md(['Office tier', 'Priced at Lv', 'Side incomes a week (WP)', 'Offers a week', 'Surplus an offer, S (WP)', 'Supply bundle (WP), paid 1.5x', 'Loan fee (x the merc\'s base work)', 'Relic / Captive buyer (x the floor)', 'The row\'s Effectiveness', 'Its W for toggles (side income at 0%)'],
    D.office.map(o => [`T${o.tier}`, o.L, f(o.side), o.offers, f(o.S), `${o.supplyWp[0]}-${o.supplyWp[1]}`, o.tier < 2 ? '-' : `${o.loanFeeMult}x`, o.tier < 2 ? '-' : `${o.buyerMult}x`, pct(o.targetEff), o.officeW])),

  units: D => md(['Lv', 'Merc WP', 'Morale share', '**Morale a merc (WP a week)**', 'shown', 'Manpower', '**Prestige held (company WP)**', 'shown', 'Prestige a merc (WP)'],
    [1, ...T.TIER_PEAK].map(L => { const r = D.rows[L - 1]; return [L, f(r.p, 2), pct(r.share), `**${f(r.moraleMerc, 1)}**`, Math.round(r.moraleMerc * T.POINTS_PER_WP), r.m, `**${f(r.prestige, 1)}**`, Math.round(r.prestige * T.POINTS_PER_WP), f(r.prestige / r.m, 1)]; })),

  morale: D => { const m = D.morale, t = D.thralls; return [
    md(['Tier', 'Peak Lv', 'Goods a merc needs at the peak (WP a week)', 'The tier\'s full Morale goods (WP a merc week)', 'Options (goods items to the tier + its rooms)', '**One option\'s draw (WP a merc week)**', 'Its Morale (shown)', 'Thralls: goods at the peak', 'Dread options', '**One dread option\'s draw**', 'Its Terror'],
      [0, 1, 2, 3].map(i => [`T${i + 1}`, T.TIER_PEAK[i], f(D.rows[T.TIER_PEAK[i] - 1].goodsMerc, 2), f(m.max[i], 2), `${m.options[i].goods} + ${m.options[i].rooms}`, f(m.inc[i], 3), f(m.inc[i] * T.POINTS_PER_WP), f(t.goodsAtPeak[i], 2), t.options[i].goods, f(t.inc[i], 3), f(t.inc[i] * T.POINTS_PER_WP)])),
    '',
    md(['Level', ...D.rows.map(r => r.L)], [['Morale (Terror) to reach it', ...D.rows.map(r => m.forLevel[r.L])], ['Staff service a merc at the row', ...D.rows.map(r => f(m.staffService[r.L - 1]))], ['Tier-1 items that reach it', ...D.rows.map(r => (m.forLevel[r.L] <= 6 * m.inc[0] * T.POINTS_PER_WP ? Math.ceil(m.forLevel[r.L] / (m.inc[0] * T.POINTS_PER_WP) - 1e-9) : '6 +'))]]),
  ].join('\n'); },

  goods: D => md(['Good', 'Tier', 'Standard value (WP)', 'Unit', '**Value a unit (WP)**', 'Gold', 'Need item', 'Draw a merc week (units, own tier)', 'Made at: inputs a unit → work a unit (WP)'],
    Object.values(D.goods).map(g => [g.name, `T${g.tier}`, f(g.v0, 2), size(g.size), f(g.value, 3), f(g.value * T.WP_TO_GOLD, 1), g.item ? `T${g.item.tier}${g.item.dread ? ' dread' : ''}${g.exempt ? ` (${g.exempt})` : ''}` : '-', g.draw == null ? '-' : f(g.draw, 2),
      g.sources.map(s => `${s.building}: ${Object.entries(s.inputs).map(([k, v]) => `${v} ${k}`).join(' + ') || 'gathered'} → ${s.work}`).join('; ')])),

  items: D => md(['Battle item', 'Tier', 'Its budget (merc WP)', 'Pinned at Lv', '**Value (WP)**', 'Gold', 'Goods a quest, before the Arsenal\'s discount'],
    D.items.list.map(d => [d.name, `T${d.tier}`, f(T.ITEM_WP[d.tier - 1], 2), T.TIER_MID[d.tier - 1], f(d.wp, 2), Math.round(d.wp * T.WP_TO_GOLD), Object.entries(d.units).map(([g, n]) => `${n} ${g}`).join(' + ')])),

  time: D => { const kinds = Object.keys(D.count[0].kinds).filter(k => k !== 'need'), total = D.count.reduce((a, c) => a + c.all, 0); return [
    md(['Tier', 'Purchases in the tree', ...kinds.map(cap), 'of them need items and servings', 'Holding Prestige', `Bought (${pct(T.BOUGHT)})`, 'Purchases a week', 'Weeks in the tier', 'Weeks a level', 'ΔPrestige over the tier', '**Prestige a purchase holds**'],
      D.count.map((c, i) => [`T${i + 1}`, c.all, ...kinds.map(k => c.kinds[k]), c.need, c.holding, f(c.all * T.BOUGHT), f(T.PURCHASES[i], 2), f((c.all * T.BOUGHT) / T.PURCHASES[i]), f(D.weeks[T.TIER_MID[i] - 1]), f(D.prestige.delta[i]), `${D.prestige.purchase[i]} (${f(D.prestige.purchaseRaw[i], 2)} at Lv ${D.prestige.tight[i]}, its tightest level)`])),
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
      ['Building relic', `${e.relicCoef} x score^${e.relicPower} (${e.relic.map(r => `${r.star}★ ${pct(r.fit)}`).join(', ')})`, `T${e.relicSlotsOpen} (the split's first relic share)`, 'the relic'],
      ['Room relic', `+${T.ROOM_SKILL_PER_STAR} working level a star (${e.relic.map(r => `Lv ${r.L} ${r.star}★ ${pct((T.ROOM_SKILL_PER_STAR * r.star) / BASE(r.L))}`).join(', ')})`, `T${e.relicSlotsOpen}`, 'the relic'],
      ['Gold level', `+${pct(e.goldLevelPct)} each`, 'T4 only', `${D.goldLevel.first} gold, each next x${D.goldLevel.growth} (three: ${D.goldLevel.threeCost}); off production also ${D.goldLevel.prestige} Prestige, each next +${D.goldLevel.prestigeStep}`],
    ]),
    '',
    md(['Lv', 'Relics\' share', 'Expected star', 'Workers with a matching room relic', 'Room relics give', 'Building relics\' share', 'The curve gives'], e.relic.map(r => [r.L, pct(lerp(T.RELICS, r.L)), `${r.star}★`, pct(T.ROOM_RELIC_HOLDERS[r.L]), `${f(r.room * 100)}%`, `${f(r.building * 100)}%`, `${f(r.fit * 100)}%`])),
  ].join('\n'); },

  toggles: D => md(['Building', 'Toggle', 'Tier', 'Good (its tier)', 'W of the example (one worker at the tier\'s middle level)', 'Units a week at the T2 step (net 25%, Lv 9)', 'T3 step (35%, Lv 14)', 'T4 step (45%, Lv 19)'],
    D.eff.toggles.map(t => [t.building, t.name, `T${t.tier}`, `${t.good} (T${t.goodTier})`, f(t.W), ...t.units.map(u => (u == null ? '-' : f(u, 2)))])),

  opening: D => { const s = D.start; return md(['', 'Value', 'How'], [
    ['Purchase shortfall at Lv 1 and 2', `${f(s.shortWp)} WP`, `two T1 purchases a week (${f(D.priceWp[0] * T.PURCHASES[0])} WP) less the progress there (${f(D.rows[0].progress)} and ${f(D.rows[1].progress)}), over ${f(D.weeks[0])} + ${f(D.weeks[1])} weeks`],
    ['Starting gold', s.gold, `the shortfall's gold part (${pct(1 - T.GOODS_SHARE)}) + the first winter's Food bundle at the winter stall (${Math.round(s.winterGold)} gold: one fed week in the halt)`],
    ['The Lv 1 Morale bridge', `${f(s.moraleWp)} WP of vegetables`, `the first item (${f(D.morale.inc[0], 2)} WP a merc week) for the company over Lv 1's ${f(D.weeks[0])} weeks, less what its ${f(D.rows[0].producers)} producers make: a Lv 1 merc's whole week is the Morale that reaches Lv 2`],
    ['Opening rations', `${f(s.rationEach, 2)} WP of each ration good`, `Lv 2's company (${D.rows[1].m}) over the weeks of Lv 1 and Lv 2 (${f(D.weeks[0] + D.weeks[1])}); a ration draws ${D.morale.rationWp} WP a merc a week (a token clock, outside the table)`],
    ['Starting stock', Object.entries(s.stock).map(([g, n]) => `${n} ${g}`).join(', '), 'the rations and the bridge at each good\'s value; the wood also holds the shortfall\'s goods part'],
    ['Manpower limit at the start', D.prestige.manpowerBase, 'the Lv 1 row; rung 0 adds ' + D.prestige.rungs[0][1]],
    ['Rooms', D.roomCaps.join(' / '), 'at build, then each tier\'s cap: the manpower row at Lv 2 and at each peak'],
  ]); },

  misc: D => { const m = D.misc, u = D.unknown; return md(['Number', 'Value', 'Method'], [
    ['Wage', `${m.wagePerW} gold a point of base work`, `${pct(T.WAGE_SHARE)} of progress at the T2 middle level; the table ignores wages`],
    ['A tile', `${D.tileGold} gold, each next x the engine's growth`, `the tiles a level asks (one a producer) cost one T1 purchase at Lv ${T.TIER_MID[0]}: ${D.tiles.map(t => `Lv ${t.L} ${t.tile} g a tile, ${f(t.purchases)} purchases a level`).join('; ')}`],
    ['An Unknown\'s worth', `${u.base} x ${u.perHalfStar}^(half stars over 1★) x (1 + ${u.perLevel} a level) gold`, `about one purchase of its tier (least squares): ${T.UNKNOWN_STAR.map((st, i) => `${st}★ at Lv ${T.TIER_MID[i]} ${Math.round(u.at(st, T.TIER_MID[i]))} (${D.priceGold[i]})`).join(', ')}`],
    ['Training', `${m.trainXpPerWp} skill XP a point of the Trainer's output; ${m.traineeXp} merc XP a point of the Pit's`, `a Trainer's week buys what a purchase buys: a T2 tier step pays back in ${f(m.trainPayback)} weeks, so a skill level is worth that many weeks of its +1 base WP`],
    ['An injury\'s treatment', `${m.healFee.perLevel} gold a level`, `${pct(T.HEAL_WEEKS)} of a merc's week (at the T2 middle level's Effectiveness); it is inside the quest's pay`],
    ['Fed', `${pct(D.morale.fedShare)} of the Food (Drink) item`, 'a ration\'s worth: a need building never starves a merc its ration fed'],
    ['The Inn\'s row', `+1 a ${f(1 / m.innRowPerOutput, 1)} points of output`, 'the old pace by level (base WP rose from 0.35 to 1 a level)'],
    ['The Forge\'s need', m.forgeNeed.join(' / '), '1★ a skill-3 Forger in a bare Forge, 5★ a skill-15 one with every step and upgrade'],
    ['Old Morale points (traits, a Blessed relic)', `x${m.traitScale}`, 'the scale\'s change at Lv 11'],
    ['A room relic\'s Morale', `${D.morale.roomRelicPerPoint} a slot-score point`, `${pct(T.ROOM_RELIC_SHARE)} of Lv 11's Morale for a ${T.RELIC_STAR[11]}★`],
    ['An unmet basic need', Object.entries(D.morale.unmet).map(([k, v]) => `${k} -${v}`).join(', '), 'a tier-1 item\'s Morale (Hygiene and Clothing half)'],
    ['The world level', `1 + ${m.worldPerRung} a rung, never under the squad's level`, 'the rungs of the whole game spread over the levels'],
    ['Bonus scales', `Library ${m.bonusK.Library}, Garden ${m.bonusK.Garden}`, 'the stat at Lv 12: Prestige held, goods made a week'],
  ]); },

  tunables: () => md(['Tunable (tools/balance/tunables.mjs)', 'Value'], Object.entries(T).filter(([, v]) => typeof v !== 'function').map(([k, v]) => [`\`${k}\``, JSON.stringify(v).replace(/\|/g, '/').replace(/"/g, '').replace(/,/g, ', ').replace(/(\d\.\d{3})\d+/g, '$1')])),

  indicators: D => (D.indicators.length ? D.indicators.map(i => `- **${i.key}**: ${i.text} (tunable: ${i.fix})`).join('\n') : '_None: every check passes._') + `\n\nLeft open, a rule and not a number:\n${D.open.map(x => `- ${x}`).join('\n')}`,
};

export const render = (D, name) => BLOCKS[name](D);
