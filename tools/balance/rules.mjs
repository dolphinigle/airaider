// One --check indicator a rule (docs/design/balance.md section 3, E-0383): each asserts the rule's **Check** line and is named by its number.
// An indicator fires only when its rule does not hold. Rules whose check runs inside the derivation (derive.mjs bad('Rnn', ...)) are named
// there; this file holds the rest. A rule that paper cannot check says so in balance.md (its Check line).
import { T } from './tunables.mjs';
import { progressAndPiles } from './opening.mjs';
import { ARSENAL_E, BASE, EFF, P, lerp, smooth, lootUnlocks, presBonus, quest } from './derive.mjs';

const LEVELS = Array.from({ length: T.MAX_LEVEL }, (_, i) => i + 1);
const tierOf = L => T.TIER_START.filter(s => L >= s).length;
const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const eqJ = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const r2 = x => Math.round(x * 100) / 100, r3 = x => Math.round(x * 1000) / 1000;

export function checkRules(D, C, ops) {
  const bad = (key, text, fix) => D.indicators.push({ key, text, fix });
  const row = L => D.rows[L - 1], W = path => { const o = ops.find(x => x.path === path); return o ? o.value : path.split('.').reduce((a, k) => a?.[k], C.P); };
  const mo = D.morale, th = D.thralls, lo = D.loot;
  // R1, R3, R83: production (every merc's WP, the squad's included, the Morale staff at E - toggles) = Morale + Prestige + decay + surplus,
  // each WP once; past T1 the Morale goods are the producers' and the squad's WP less the Prestige toggles' goods
  for (const r of D.rows) {
    const made = (r.m - r.free - r.mStaff) * r.p + r.mStaff * r.base * (1 + r.eff - r.tog) + r.dStaff * r.base * r.tog, parts = r.morale + r.prestige + r.decay + (r.surplus ?? 0);
    if (!near(made, parts, 1e-6)) bad('R1', `Lv ${r.L}: Morale ${r2(r.morale)} + Prestige ${r2(r.prestige)} + decay ${r2(r.decay)} + surplus ${r2(r.surplus ?? 0)} = ${r2(parts)} WP, not the production ${r2(made)} ((manpower ${r.m} - free ${r2(r.free)} - Morale staff ${r.mStaff}) x ${r2(r.p)} + the Morale staff at E - toggles)`, 'keyRow');
    if (!near(r.mGoodsRow, (r.producers + r.sqWork) * r.p - r.pGoods - r.dGoods)) bad('R1', `Lv ${r.L}: the Morale goods ${r2(r.mGoodsRow)} leave the squad's WP out`, 'keyRow');
    if (!near(r.gap, r.L === 1 ? 0 : P(r.L) - P(r.L - 1))) bad('R3', `Lv ${r.L}: progression a merc ${r2(r.gap)} is not P(L) - P(L - 1)`, 'keyRow');
    // R4: the shares divide by production and sum to 100%, decay its own column
    const sh = [r.morale, r.prestige, r.decay, r.surplus ?? 0].map(x => x / made);
    if (!near(r.share, sh[0]) || !near(r.pShare, sh[1]) || !near(r.dShare, sh[2]) || !near(sh.reduce((a, x) => a + x, 0), 1)) bad('R4', `Lv ${r.L}: the shares are not Morale / Prestige / decay / surplus over the production`, 'keyRow');
    // R5: decay half from Morale, half from Prestige (all from Morale where Prestige makes less)
    if (!near(r.dP, Math.min(r.decay / 2, r.prestigeMade)) || !near(r.dM + r.dP, r.decay)) bad('R5', `Lv ${r.L}: decay ${r2(r.decay)} is not split half Morale (${r2(r.dM)}) / half Prestige (${r2(r.dP)})`, 'keyRow');
    // R6, R7: Prestige is the company's staff and toggles; the Morale staff's service a merc is their WP over the manpower
    if (!near(r.prestigeMade, r.pStaff * r.p + r.pStaff * r.base * r.tog) || !near(r.staffMerc * r.m, r.mStaffWp)) bad('R6', `Lv ${r.L}: Prestige or the Morale staff are not counted per company`, 'keyRow');
    if (r.tier > 1 && !near(r.morale + r.prestige + r.decay, made)) bad('R7', `Lv ${r.L}: Morale is not the rest after Prestige and decay`, 'keyRow');
    // R12: the Morale buildings run at the row less the toggles
    if (!near(r.mEff, r.eff - r.tog) || !near(r.mStaffWp, r.mStaff * r.base * (1 + r.mEff) + 2 * r.dStaff * r.base * r.tog)) bad('R12', `Lv ${r.L}: the Morale buildings do not run at E - toggles`, 'keyRow');
    // R2: a merc's WP
    if (!near(r.p, (1 + 0.5 * (r.L - 1)) * (1 + EFF(r.L))) || !near(W('roster.mercWp')?.[r.L] ?? r.p, r2(r.p), 1e-2)) bad('R2', `Lv ${r.L}: the merc WP ${r2(r.p)} is not (1 + 0.5 (L - 1)) x (1 + E)`, 'INCREMENT');
  }
  if (T.INCREMENT !== 0.5 || BASE(1) !== 1 || !near(P(1), 1.01)) bad('R2', `INCREMENT ${T.INCREMENT} or Lv 1's WP ${P(1)}`, 'INCREMENT');
  // R8: the designer's manpower and splits
  const MAN = { 1: T.STARTERS, 6: 10, 11: 19, 16: 29, 21: 39 }; // D-1103 points 1348, 2874: the limits at the macro rows (the rows between on the smooth curve)
  for (const [L, m] of Object.entries(MAN)) if (row(+L).m !== m) bad('R8', `Lv ${L}: manpower ${row(+L).m}, the designer's ${m}`, 'MANPOWER');
  for (const [L, sp] of [[6, [2, 5, 2, 1]], [11, [3, 9, 4, 3]], [16, [3, 15, 7, 4]], [21, [3, 24, 10, 5]]]) { const r = row(L), got = [r.squad, Math.round(r.producers * 1e6) / 1e6, r.pStaff, r.free]; if (!eqJ(got, sp)) bad('R8', `Lv ${L}: squad / producers (the Morale staff among them) / Prestige staff / free ${got.join(' / ')}, the designer's ${sp.join(' / ')} (D-1103 points 1348, 2874)`, 'the staff rows'); }
  for (let L = 2; L <= T.MAX_LEVEL; L++) if (row(L).m < row(L - 1).m) bad('R8', `Lv ${L}: manpower falls`, 'MANPOWER');
  // R9 (D-1105, the designer: "easy always 2", "merc third slot is ALWAYS NECESSARY for medium/hard/nightmare quests"): the squad is the
  // difficulty's, easy 2 (1 until the manpower row holds SQUAD_MANPOWER, D-1103 point 925), medium and harder 3, and the row's squad column
  // is its weekly quest's
  for (const L of LEVELS) for (const d of Object.keys(T.QUEST)) { const want = d === 'easy' ? (row(L).m >= T.SQUAD_MANPOWER ? 2 : 1) : 3;
    if (T.SQUAD(d, L) !== want) { bad('R9', `Lv ${L}: ${d}'s squad ${T.SQUAD(d, L)}, the ruling's ${want}`, 'SQUAD'); break; } }
  for (const r of D.rows) if (r.squad !== T.SQUAD(r.wq.d, r.L)) bad('R9', `Lv ${r.L}: the row's squad ${r.squad}, its weekly ${r.wq.d} quest's ${T.SQUAD(r.wq.d, r.L)}`, 'keyRow');
  // R10: the worker places read the goods the producers and the squad make, (producers + squad) x merc WP: the Morale goods and the Prestige
  // toggles' goods (R1; T1: the walkthrough's draw)
  // and the places sum to the producers + squad (the production buildings' own toggles in, solved as a fixed point; E-0447 audit 2)
  T.TIER_PEAK.forEach((L, i) => { const n = Object.values(D.placesAt[i]).reduce((a, x) => a + x, 0); if (row(L).tier > 1 && Math.abs(n - (row(L).producers + row(L).sqWork - mo.staffN[L - 1])) > 0.1) bad('R10', `Lv ${L}: the places sum to ${r2(n)}, not the producers + the squad's working share less the Morale workers ${r2(row(L).producers + row(L).sqWork - mo.staffN[L - 1])}`, 'derive.mjs places'); });
  T.TIER_PEAK.forEach((L, i) => { if (!near(D.placesGoods[i], row(L).tier === 1 ? row(L).morale + row(L).pGoods + row(L).dGoods : (row(L).producers + row(L).sqWork) * row(L).p)) bad('R10', `Lv ${L}: the places read ${r2(D.placesGoods[i])} WP of goods`, 'derive.mjs places'); });
  // R11: the staff rows
  for (const L of LEVELS) if (L <= 7 && row(L).mStaff !== 0) bad('R11', `Lv ${L}: ${row(L).mStaff} Morale staff before the bought place`, 'MORALE_STAFF');
  for (const L of LEVELS) if (row(L).mStaff !== 0) bad('R11', `Lv ${L}: ${row(L).mStaff} Morale staff apart from the producers (D-1103 point 1348: lumped)`, 'MORALE_STAFF');
  for (const [L, n] of [[6, 2], [11, 4], [16, 7], [21, 10]]) if (row(L).pStaff !== n) /* the macro rows (point 1350: Lv 2's 1 went to the smooth curve) */ bad('R11', `Lv ${L}: Prestige staff ${row(L).pStaff}, not ${n}`, 'PRESTIGE_STAFF');
  // R13: WP is shown x10; 1 WP = 10 gold
  if (T.POINTS_PER_WP !== 10 || T.WP_TO_GOLD !== 10 || W('morale.pointsPerWp') !== 10 || W('prestige.buildingPerW') !== 10 || C.P.base.wpToGold !== 10) bad('R13', 'Morale, Prestige or gold is not 10 a WP', 'POINTS_PER_WP, WP_TO_GOLD');
  // R14, R15: the tier anchors
  if (!eqJ(T.TIER_PEAK, [6, 11, 16, 21]) || !eqJ(T.TIER_START, [1, 7, 12, 17])) bad('R14', 'the tier peaks or starts moved', 'TIER_PEAK, TIER_START');
  if (!eqJ(T.TIER_MID, [3, 9, 14, 19])) bad('R15', 'the tier middles moved', 'TIER_MID');
  D.priceWp.forEach((x, i) => { const r = row(T.TIER_MID[i]); if (!near(x, r.progress / T.PURCHASES[i])) bad('R15', `T${i + 1}: the price ${r2(x)} is not the Lv ${r.L} progress / its purchases`, 'derive.mjs prices'); });
  D.items.tierWp.forEach((x, i) => { if (!near(x, r2(T.ITEM_WP[i] * P(T.TIER_MID[i])), 1e-2)) bad('R15', `T${i + 1}: a battle item's value ${x} is not read at Lv ${T.TIER_MID[i]}`, 'ITEM_WP'); });
  // R16, R17: the Effectiveness row and its sources
  const EF = { 1: 0.01, 6: 0.12, 11: 0.53, 16: 1.19, 21: 2.5 }; // D-1103 point 4105: with the traits; D-1103 point 1348: Lv 16 the split's sum; the macro rows (the rows between on the smooth curve)
  for (const [L, e] of Object.entries(EF)) if (!near(EFF(+L), e)) bad('R16', `Lv ${L}: target Effectiveness ${EFF(+L)}, the designer's ${e}`, 'EFF');
  T.TIER_PEAK.forEach((L, i) => { const want = D.eff.tierStep * Math.min(i + 1, 3); if (!near(smooth(T.STEPS, L), want)) bad('R17', `Lv ${L}: tier steps ${smooth(T.STEPS, L)}, the steps bought by the peak give ${want}`, 'STEPS'); });
  // the designer's split (D-1103 point 711: the relics' share is the unit's relic, which carries it whole; the toggles unchanged)
  const SRC = { 11: [0.2, 0.25, 0.05, 0], 16: [0.3, 0.7, 0.15, 0], 21: [0.3, 1.35, 0.4, 0.4] }; // D-1103 point 4105: Lv 21's relics 40, gold levels 40 (were 35, 50); D-1103 point 1348: the designer's toggles 25 / 70 / 135, the relics 5 / 15 / 35 (D-1237; point 3056: 5 of the gold levels' 55 back to them), the freed points to Lv 21's gold levels
  for (const [L, v] of Object.entries(SRC)) if ([T.STEPS, T.TOGGLES, T.RELICS, T.GOLD_LEVELS].some((x, i) => !near(smooth(x, +L), v[i], 1e-9))) bad('R17', `Lv ${L}: the split is not the designer's ${v.join(' / ')}`, 'STEPS, TOGGLES, RELICS, GOLD_LEVELS');
  // D-1103 point 1189 ("the 15% addition is only added for T4 in the core balancing table -- subtract it from the "repeatable upgrade"
  // contribution"): a Prestige building's split beside it, the unique bonus's half (P.prestige.bonusEff / 2) at Lv 21 only, out of its gold levels
  const HALF = C.P.prestige.bonusEff / 2;
  for (const [L, v] of Object.entries(SRC)) { const want = +L === T.MAX_LEVEL ? HALF : 0, b = presBonus(+L, HALF);
    if (!near(b, want, 1e-9) || !near(smooth(T.GOLD_LEVELS, +L) - b, v[3] - want, 1e-9)) bad('R17', `Lv ${L}: a Prestige building's split is not ${[...v.slice(0, 3), r3(v[3] - want)].join(' / ')} + its unique bonus ${r3(want)} (gold levels ${r3(smooth(T.GOLD_LEVELS, +L) - b)}, bonus ${r3(b)})`, 'GOLD_LEVELS, P.prestige.bonusEff'); }
  for (const L of [11, 16, 21]) if (!near(smooth(T.RELICS, L), smooth(T.RELIC_SHARE, L), 1e-9)) bad('R72', `Lv ${L}: the held relic does not carry the relics' share (D-1237)`, 'RELICS, RELIC_SHARE');
  // R18: toggles
  if (!eqJ(T.TOGGLE_NET, [0.25, 0.35, 0.45]) || T.TOGGLE_SHOWN !== 2) bad('R18', 'a toggle step is not net 25 / 35 / 45%, shown twice (the designer\'s, D-1103 point 1348)', 'TOGGLE_NET, TOGGLE_SHOWN');
  // R19 (D-1103 point 591, the designer: "it is okay forlower tier goods to fill higher tier ones"; the DEFAULT toggles ruled, point 596):
  // a toggle draws a good of its own tier or lower
  for (const t of D.eff.toggles) if (t.goodTier != null && t.goodTier > t.tier) bad('R19', `${t.building}'s ${t.name} (T${t.tier}) draws ${t.good}, a tier-${t.goodTier} good`, 'the toggle\'s good');
  // R127 (D-1103 point 1616, the designer: "no two "same department" buildign can share togles"): a toggle good once a department, twice in all
  { const PRES = ['Library', 'Colosseum', 'Salon', 'Tournament Grounds', 'Museum', 'Garden', 'Zoo', 'Guild Hall', 'Armory', 'Port'], PROD = new Set(Object.values(D.goods).flatMap(g => g.sources.map(x => x.building))), by = {};
    for (const t of D.eff.toggles) if (t.good) (by[t.good] ??= []).push(t);
    for (const [g, ts] of Object.entries(by)) {
      for (const [d, has] of [['production', b => PROD.has(b)], ['Prestige', b => PRES.includes(b)]]) { const x = ts.filter(t => has(t.building)); if (x.length > 1) bad('R127', `${g} is the toggle good of ${x.length} ${d} buildings (${x.map(t => `${t.building} T${t.tier}`).join(', ')})`, 'the toggles\' goods'); }
      if (ts.length > 2) bad('R127', `${g} is in ${ts.length} toggles (${ts.map(t => `${t.building} T${t.tier}`).join(', ')})`, 'the toggles\' goods'); } }
  // R20: gold levels
  if (smooth(T.GOLD_LEVELS, 16) !== 0 || T.GOLD_LEVEL_PCT !== 0.1 || T.GOLD_LEVEL_GROWTH !== 2 || !eqJ(T.GOLD_LEVEL_GOLD, [300, 600, 900, 1200, 2000]) || T.GOLD_LEVEL_PRESTIGE !== 20 || T.GOLD_LEVEL_CAP !== 30 || !near(T.GOLD_LEVELS[21], 4 * T.GOLD_LEVEL_PCT) || W('base.goldBranch.fromTier') !== 4) bad('R20', 'gold levels: T4 only, +10% each, the designer\'s prices, 40% by Lv 21, 30 at most (D-1103 points 3061, 4105, 4109)', 'GOLD_LEVELS');
  // D-1103 points 3034, 3061: T4's gold pays the row's gold levels by Lv 21; on the way some may wait for gold
  { const w = D.walks[4].at(-1); if (w.levelWait > 1) bad('R20', `Lv ${w.L}: ${Math.round(w.levelWait)} gold of the row's gold levels unpaid`, 'GOLD_LEVEL_SHARE'); }
  // D-1103 point 1189: a Prestige building's gold levels (less its unique bonus's half) are T4 only too, and never under 0
  if (presBonus(16, HALF) !== 0 || LEVELS.some(L => smooth(T.GOLD_LEVELS, L) - presBonus(L, HALF) < -1e-9)) bad('R20', `a Prestige building's gold levels: T4 only, ${r2(T.GOLD_LEVELS[T.MAX_LEVEL] - HALF)} by Lv ${T.MAX_LEVEL} (the unique bonus's ${HALF} out of the ${T.GOLD_LEVELS[T.MAX_LEVEL]})`, 'GOLD_LEVELS, P.prestige.bonusEff');
  // R21 (D-1103 point 4105): the traits' share is the designer's 1 / 2 / 3 / 4 / 5%
  for (const [L, v] of Object.entries({ 1: 0.01, 6: 0.02, 11: 0.03, 16: 0.04, 21: 0.05 })) if (!near(smooth(T.TRAITS, +L), v, 1e-9)) bad('R21', `Lv ${L}: the traits' share is ${smooth(T.TRAITS, +L)}, the designer's ${v}`, 'TRAITS');
  // R22: 4★ workers carry skill = level to Lv 16-17; Lv 21 needs 5★
  { const cap = st => (st >= 5 ? T.MAX_LEVEL : C.P.roster.starCap.perStar * st + C.P.roster.starCap.plus); if (!(cap(4) >= 16 && cap(4) < 21 && cap(5) >= 21)) bad('R22', `a 4★ skill caps at ${cap(4)}, a 5★ at ${cap(5)}`, 'roster.starCap'); }
  // R23: Lv 1 no progression, eased at Lv 2
  if (row(1).gap !== 0 || !(row(2).gap > 0)) bad('R23', 'Lv 1 has progression, or Lv 2 none', 'the Lv 2 row');
  // R24: a surplus under 0 only at Lv 1-2; from the written opening no good and no gold goes under 0 on the T1 ledgers
  for (const r of D.rows) if (r.L > 2 && (r.surplus ?? 0) < -1e-6) bad('R24', `Lv ${r.L}: surplus ${r2(r.surplus)} WP under 0`, 'X1 (the Lv 3 row) or the T1 walkthrough');
  if (D.ledgerCheck.stockLo < -0.01 || D.ledgerCheck.goldLo < -0.5) bad('R24', `the T1 ledger from the written opening goes to ${r2(D.ledgerCheck.stockLo)} WP of a good, ${Math.round(D.ledgerCheck.goldLo)} gold`, 'the opening');
  // R25: no herbs and no linen at the start; the stall only once the Market stands
  if (D.start.stock.herbs || D.start.stock.linen) bad('R25', 'the opening holds herbs or linen', 'OPENING_OUT');
  for (const r of D.rows) if (r.stallGoods > 1e-9 && r.L < T.WALK_MARKET) bad('R25', `Lv ${r.L}: goods bought at the stall before the Market stands (Lv ${T.WALK_MARKET})`, 'WALK_MARKET');
  // R26: starting wood. Since D-1103 point 1277 the starting stock is the designer's ("current starting rss feels fine. just need to round
  // them to a good number"; the paper no longer writes it): the written wood must hold the floor, max(START_WOOD, the derived lowest point)
  { const want = Math.max(D.startWood, Math.ceil((D.start.derivedWood / (D.goods.wood?.value ?? 1)) * 100 - 1e-9) / 100), w = W('start.stock')?.wood ?? 0;
    if (w + 1e-9 < want) bad('R26', `starting wood ${w}, under the floor max(${D.startWood} (START_WOOD ${T.START_WOOD} WP), the derived)`, 'P.start.stock'); }
  // R27: the no-linen path is computed on the walkthrough (its viability by another way is the player's: shown, not checked)
  for (const w of D.walk) if (!Number.isFinite(w.noLinen)) bad('R27', `Lv ${w.L}: the no-linen column is not computed`, 'derive.mjs walk');
  // R28: Lv 1-3 weeks
  if (!eqJ(T.LEVEL_WEEKS, { 1: 1, 2: 2, 3: 4 }) || !eqJ(D.weeks.slice(0, 3), [1, 2, 4])) bad('R28', `Lv 1-3 take ${D.weeks.slice(0, 3).join(' / ')} weeks`, 'LEVEL_WEEKS');
  // R29: gold always has a use: every walkthrough level buys, and T4 has its gold levels
  for (const w of [...D.walk, ...D.walks[2], ...D.walks[3], ...D.walks[4]]) if (w.L < T.MAX_LEVEL && !(w.buys > 0)) bad('R29', `Lv ${w.L}: nothing bought`, 'the walkthrough');
  // R30, R31: X1 at the Lv 3 row with the squad in; X_t
  { const r = row(T.TIER_MID[0]), x1 = (r.mGoodsRow - r.dM) / r.m / mo.drawnAtMid;
    const one = (row(T.MAX_LEVEL).goodsMerc - mo.placeShare[T.MAX_LEVEL - 1]) / mo.options[3].goods; if (!near(mo.inc[0], one)) bad('R30', `X1 ${r2(mo.inc[0])}, not the one size ${r3(one)} (D-1103 point 1348; the Lv 3 row gives ${r2(x1)}, the T1 leeway)`, 'derive.mjs mo.inc');
    // R31, R36 (D-1103 point 1348): every item one size, a merc's Lv 21 Morale goods over every item; at Lv 21 a merc's Morale goods hold every item; the items on never fall
    { const one = (row(T.MAX_LEVEL).goodsMerc - mo.placeShare[T.MAX_LEVEL - 1]) / mo.options[3].goods; if (mo.inc.some(x => !near(x, one))) bad('R31', `the item sizes ${mo.inc.join(' / ')} are not all a merc's Lv 21 Morale less the Morale places' share, over every item, ${r3(one)}`, 'derive.mjs mo.inc');
      const full = mo.options[3].goods * mo.inc[3], g21 = row(T.MAX_LEVEL).goodsMerc - mo.placeShare[T.MAX_LEVEL - 1]; if (g21 + 1e-9 < full) bad('R36', `Lv ${T.MAX_LEVEL}: a merc's Morale goods ${r2(g21)} hold ${r2(g21 / mo.inc[3])} of the ${mo.options[3].goods} items (${r2(full)} WP)`, 'the table');
      D.needsOn.forEach((n, i) => { if (i && n.reduce((a, x) => a + x, 0) < D.needsOn[i - 1].reduce((a, x) => a + x, 0) - 1e-9) bad('R36', `Lv ${i + 1}: fewer items on than Lv ${i}`, 'the table'); }); } }
  // R32: the engine draws each spending level's whole size
  if (!eqJ(W('morale.levelWp'), mo.inc.map(x => Math.round(x * 1000) / 1000))) bad('R32', 'morale.levelWp is not the item sizes', 'balance-apply');
  // R33: a tier's options count every lower good once (raised to it) and its own
  mo.options.forEach((o, i) => { const own = mo.options.slice(0, i + 1).reduce((a, x) => a + x.own, 0); if (o.goods !== own) bad('R33', `T${i + 1}: ${o.goods} goods options, the tiers' own sum to ${own}`, 'derive.mjs options'); });
  // R34: what a merc gets past T1 reads the Morale goods with the squad in
  for (const r of D.rows) if (r.tier > 1 && !near(mo.gets[r.L - 1], r.staffMerc + (r.goodsMerc + (r.tier === 2 ? D.carryDraw : 0)) * mo.cover[r.L - 1] - mo.unmetAt[r.L - 1])) bad('R34', `Lv ${r.L}: a merc's Morale is not the row's`, 'derive.mjs gets');
  // R35: the progress and the quest surplus only rise (flat at the cap)
  for (let L = 2; L <= T.MAX_LEVEL; L++) { const a = row(L - 1), b = row(L);
    if (b.progress < a.progress - 1e-9) bad('R35', `Lv ${L}: the progress ${r2(b.progress)} falls under Lv ${L - 1}'s ${r2(a.progress)}`, 'the quest rows');
    if (b.wq.expected < a.wq.expected - 1e-9) bad('R35', `Lv ${L}: the quest surplus ${r2(b.wq.expected)} falls under Lv ${L - 1}'s`, 'the quest rows'); }
  // R36 (D-1103 point 607, the designer: "with 7 we still want to require 5/7 instead for starters"): the T1 walkthrough's merc reaches T2
  // on 5 T1 goods of the 7 needs' (its Morale less the leeway: the T1 items the Lv 7 threshold asks); and Quarters' per-merc picks (point
  // 540: optional extras) are not among the options the thresholds read (Quarters' items are its fixed goods, one a tier)
  { const ask = Math.ceil((mo.forLevel[T.TIER_START[1]] - 1e-9) / (T.POINTS_PER_WP * mo.inc[0])), opts = mo.options[0].goods;
    // point 1350, the designer: "yes lets keep 10/14" (5/7 of the two T1 items a need)
    const want = C.twoT1 ? T.T1_ASK : 5; if (ask !== want || opts !== (C.twoT1 ? 2 : 1) * Object.keys(C.needs).length) bad('R36', `T1: the Lv ${T.TIER_START[1]} threshold asks ${ask} goods' Morale (one size, any tier) of T1's ${opts}, the designer's ${want} of ${(C.twoT1 ? 2 : 1) * Object.keys(C.needs).length}`, 'the thresholds (R34)');
    // D-1103 point 982 (the designer: "isnt it a need building now?"): Quarters' fixed goods are one at T1 and two at T2-T4 (candles, books
    // and mail beside the furniture), need items like every need's; a merc's own pick is never one of them, so the picks stay outside
    const q = C.needs.Quarters ?? [], pool = new Set(Object.values(C.quarters?.pools ?? {}).flat());
    if ([1, 2, 3, 4].some(t => q.filter(i => i.tier === t).length !== (t === 2 && C.twoT1 ? 1 : t === 1 && !C.twoT1 ? 1 : 2)) /* point 1349 (proposed): 2 / 1 / 2 / 2 */ || q.some(i => i.goods.some(g => pool.has(g)))) bad('R36', `Quarters has ${q.length} items, not its fixed goods (${C.twoT1 ? '2 / 1 / 2 / 2 at T1-T4, point 1349' : '1 at T1, 2 a tier after'}; was: 1 at T1, 2 a tier after, none from the picks' pools)`, 'the content (ledger needs.Quarters)'); }
  // R37 (also derive.mjs): the thrall's U has the squad's goods in
  for (const r of D.rows) if (!near(th.U[r.L - 1], r.goodsMerc + r.staffMerc)) bad('R37', `Lv ${r.L}: a thrall's U is not the merc's Morale goods and service`, 'derive.mjs thralls');
  if (T.THRALLS_PER_MASTER !== 4) bad('R37', 'the peg is not 1 master : 4 thralls (D-1060)', 'THRALLS_PER_MASTER');
  // R37 (D-1103 point 1269): the share is derived, never set: the lowest parity at Lv 11 / 16 / 21, rounded down to the hundredth (point 1337)
  if (th.z !== Math.floor(Math.min(...T.TIER_PEAK.slice(1).map(L => th.company[L - 1].parity)) * 100 + 1e-9) / 100) bad('R37', `the thrall share ${th.z} is not the lowest parity rounded down to the hundredth`, 'derive.mjs thralls');
  // R38: the dread items, the mercs' formula
  { const y = th.goods[T.MAX_LEVEL - 1] / th.options[3].goods; th.inc.forEach((x, i) => { if (!near(x, y) || !(x > 0)) bad('R38', `Y${i + 1} is not a thrall's Lv 21 dread goods over every dread option`, 'the dread sizes'); }); }
  // R39: Defiance and Control
  if (W('captives.controlPerWp') !== 4) bad('R39', 'Control is not 4 x the masters\' WP', 'THRALLS_PER_MASTER');
  // R42: the quest budget. The pack's items in merc WP, computed apart from quest()
  const packAt = d => T.QUEST[d].pack.reduce((a, t) => a + T.ITEM_WP[t - 1], 0);
  for (const d of Object.keys(T.QUEST)) for (const L of [3, 9, 14, 19]) { const q = quest(d, L), want = (T.SQUAD(d, L) * P(q.Lc) + packAt(d) * P(q.Lc) / ARSENAL_E(q.Lc)) * T.QUEST[d].mult;
    if (!near(q.budget, want)) bad('R42', `${d} at Lv ${L}: budget ${r2(q.budget)}, the formula ${r2(want)}`, 'quest()'); }
  // D-1169: the multipliers were 1.75 / 2 / 2.25 / 2.5
  if (!eqJ(Object.values(T.QUEST).map(q => q.mult), [2.15, 2.45, 2.75, 3.05]) || !eqJ(Object.values(T.QUEST).map(q => q.pack), [[], [1, 1, 1], [1, 1, 3], [1, 3, 4]])) bad('R42', 'the quest table moved', 'QUEST');
  // R42 (D-1104: "all mercs there are given an item", hard "two mercs with T1 item and one with T3", nightmare "one T1, one T3, and one T4"):
  // a packed difficulty's pack is one item a merc of its squad (R9) at every level it can be packed
  for (const d of Object.keys(T.QUEST)) { const q = T.QUEST[d]; if (!q.pack.length) continue;
    for (const L of LEVELS) if (tierOf(L) >= q.from && q.pack.length !== T.SQUAD(d, L)) { bad('R42', `${d} at Lv ${L}: the balanced pack has ${q.pack.length} items for a squad of ${T.SQUAD(d, L)}`, 'QUEST'); break; } }
  // R43: battle items
  if (!eqJ(T.ITEM_WP.map(x => r2(x)), [0.33, 0.33, 1.3, 4.2])) bad('R43', 'ITEM_WP moved', 'ITEM_WP');
  // R44: one quest a week, from what the company can pack for; never a difficulty before the board deals it (the engine's unlock, D.boardFrom)
  for (const r of D.rows) { const ok = Object.keys(T.QUEST).filter(d => tierOf(r.L) >= T.QUEST[d].from && (d !== 'medium' || r.L >= T.WALK_MEDIUM));
    if (!ok.includes(r.wq.d) || ok.some(d => quest(d, r.L).expected > r.wq.expected + 1e-9)) bad('R44', `Lv ${r.L}: the weekly quest ${r.wq.d} is not the best the company can pack for`, 'weeklyQuest');
    if (r.L < D.boardFrom[r.wq.d]) bad('R44', `Lv ${r.L}: the weekly quest ${r.wq.d} comes before the board deals it (Lv ${D.boardFrom[r.wq.d]}, its War Room upgrade's tier)`, 'WALK_MEDIUM or the War Room tree'); }
  // R45: the surplus over the 1x part, against quantities computed apart: the 1x part from the squad, the card's level and the pack (R42's
  // formula), the gold's keep from the engine's fights (P.foes.fights: the mean of (f - 1) / (2f) over the fights dealt; D-1129, E-0410), the
  // drops' keep from the board's placing (every drop in the chest after the last fight: none on a loss)
  for (const r of D.rows) { const q = r.wq, d = q.d, Lc = q.Lc, oneX = T.SQUAD(d, r.L) * P(Lc) + packAt(d) * P(Lc) / ARSENAL_E(Lc);
    const [f0, f1] = C.P.foes.fights[d] ?? [1, 1], fs = Array.from({ length: f1 - f0 + 1 }, (_, i) => f0 + i), keep = fs.reduce((a, f) => a + (f - 1) / (2 * f), 0) / fs.length;
    const odds = T.QUEST[d].odds, payF = odds + (1 - odds) * keep, lt = q.loot, dv = lt.goods + lt.kind;
    // D-1169: less the reward check's prize lost at REWARD_CHECK_PASS (the engine's gold prize, P.quest.prizeGold of the budget, on a quest that reaches it)
    const dropF = dv > 1e-12 ? odds : payF, pay = payF * (oneX * T.QUEST[d].mult * T.COIN_SHARE[d] + lt.gold) + dropF * dv - odds * (1 - T.REWARD_CHECK_PASS) * C.P.quest.prizeGold * oneX * T.QUEST[d].mult;
    if (!near(q.expected, pay - oneX, 1e-6)) bad('R45', `Lv ${r.L}: the quest surplus ${r2(q.expected)}, its pay over the 1x part computed apart ${r2(pay - oneX)}`, 'quest()');
    if (q.expected > q.win + 1e-9 || q.win > T.QUEST[d].mult * oneX * 1.5) bad('R45', `Lv ${r.L}: the expected surplus ${r2(q.expected)} over the win's ${r2(q.win)}, or the win over the budget`, 'quest()'); }
  // R46 (also derive.mjs): side incomes ½ the surplus from the office
  for (const r of D.rows) if (!near(r.side, r.L >= T.WALK_OFFICE ? T.SIDE_PEG * Math.max(0, r.wq.expected) : 0)) bad('R46', `Lv ${r.L}: side incomes ${r2(r.side)}`, 'SIDE_PEG');
  if (T.SIDE_PEG !== 0.5) bad('R46', `SIDE_PEG ${T.SIDE_PEG}`, 'SIDE_PEG');
  // R47 (with R49): each tier's walkthrough affords the purchases the time block counts: the gold in (the surplus gold and the side incomes)
  // pays their gold part and, past the pull's goods, their goods part at the stall; at each tier's last played level at most one purchase
  // waits on gold (no growing backlog); goods past the goods part are no progress (they free producer work, D-1100 point 11)
  // T4's last level is the cap (R50: Lv 21 has no end), so what T4 still owes at Lv 20 is bought there: its backlog must shrink over Lv 20
  // and the cap row's spendable surplus must cover the tier's purchases a week with room over
  for (const t of [2, 3, 4]) { const ws = D.walks[t].filter(x => x.weeks > 0), w = ws.at(-1), before = ws.at(-2);
    if (!w) continue;
    if (t < 4 && w.backlog > 1 + 1e-6) bad('R47', `T${t}: ${r2(w.backlog)} purchases still wait on gold at Lv ${w.L} (the walkthrough cannot afford the tier's price)`, 'the progress (R47) or the prices (R49)');
    if (t === 4) { const cap = row(T.MAX_LEVEL);
      if (w.backlog > 1 + 1e-6 && (w.backlog >= (before?.backlog ?? Infinity) - 1e-9 || cap.spendable <= D.treePer[3] * D.priceWp[3] + 1e-9)) bad('R47', `T4: ${r2(w.backlog)} purchases wait on gold at Lv ${w.L}, not shrinking or not paid at the cap (its surplus ${r2(cap.spendable)} WP a week)`, 'the progress (R47) or the prices (R49)'); } }
  if (D.walk.at(-1).goldEnd < -0.5) bad('R47', `T1: the walkthrough ends at ${Math.round(D.walk.at(-1).goldEnd)} gold`, 'the opening gold');
  for (const r of D.rows) if (!near(r.progress, r.spendable + r.wq.kind) || r.goodsOver < -1e-9) bad('R47', `Lv ${r.L}: progress ${r2(r.progress)} is not the spendable surplus + things in kind`, 'keyRow');
  // R48: the progress grows (R35); its share of the company's week may dip inside a tier (D-1100 point 22: the Contracts Office, relic
  // forging and captive selling are progress "slots" too): shown in the Core Balancing Table, not an indicator
  // R49: purchases a week and one price a tier, goods inside
  if (!eqJ(T.PURCHASES, [2, 2, 2, 2])) bad('R49', 'PURCHASES moved', 'PURCHASES'); // the designer's, D-1103 point 1463 (point 979: 2 / 2 / 1.5 / 1; was 2 / 1.5 / 1 / 0.5)
  D.cost.row.forEach(([g, gold], i) => { if (Math.abs(g * T.WP_TO_GOLD + gold / (i === 3 ? 1 - T.GOLD_LEVEL_SHARE : 1) - D.priceGold[i]) > 6) bad('R49', `T${i + 1}: goods ${g} WP + ${gold} gold is not the price ${D.priceGold[i]}`, 'derive.mjs prices'); });
  // R122 (D-1165, D-1103 points 661-669): the half-tiers. A half lasts as long as its purchases take (point 669): TX ends at the week where
  // the tier's TX purchases run out at their rate, the tier's weeks x tx / (tx + tx5); each half is priced at its middle week's row (row L
  // at the middle of its weeks, lerp between), split as a tier's price; the boundary the prices read is the one the purchases give (the
  // fixed point); every tier's purchases fall in its two halves
  { const U = D.halfUsed, B = D.halfB;
    if (!U) bad('R122', 'the prices read no derived boundary (a single pass)', 'derive.mjs halfModel');
    for (const x of B.tiers) { const lv = LEVELS.filter(L => tierOf(L) === x.t), h = 2 * (x.t - 1), W = lv.reduce((a, L) => a + D.weeks[L - 1], 0);
      const tx = (D.countHalf[h].all * T.BOUGHT) / D.treePerHalf[h], tx5 = (D.countHalf[h + 1].all * T.BOUGHT) / D.treePerHalf[h + 1];
      if (!near(x.week, D.reach[lv[0] - 1] + (W * tx) / (tx + tx5), 1e-9)) bad('R122', `T${x.t}: the boundary at week ${r2(x.week)} is not where its TX purchases run out`, 'derive.mjs halfModel');
      if (U && Math.abs(U.tiers[x.t - 1].week - x.week) > 0.01 * Math.max(1, W)) bad('R122', `T${x.t}: the prices read the boundary at week ${r2(U.tiers[x.t - 1].week)}, the purchases give ${r2(x.week)} (not converged)`, 'derive() fixed point');
      if (D.count[x.t - 1].all !== D.countHalf[h].all + D.countHalf[h + 1].all) bad('R122', `T${x.t}: its purchases are not its two halves'`, 'derive.mjs buys'); }
    D.halfMid.forEach((L, h) => { const lo = Math.floor(L), hi = Math.min(T.MAX_LEVEL, lo + 1), want = row(lo).price + (L - lo) * (row(hi).price - row(lo).price);
      if (!near(D.halfWp[h], want)) bad('R122', `T${1 + h / 2}: the price ${r2(D.halfWp[h])} is not its middle row's (${r2(L)}) ${r2(want)}`, 'derive.mjs prices');
      if (U && Math.abs(U.mid[h] - L) > 1e-12) bad('R122', `T${1 + h / 2}: priced at row ${r2(L)}, its middle week reads ${r2(U.mid[h])}`, 'derive.mjs prices');
      const [g, gold] = D.cost.half[h]; if (Math.abs(g * T.WP_TO_GOLD + gold / (h > 5 ? 1 - T.GOLD_LEVEL_SHARE : 1) - D.halfGold[h]) > 6) bad('R122', `T${1 + h / 2}: goods ${g} WP + ${gold} gold is not the price ${D.halfGold[h]}`, 'derive.mjs prices'); });
  }
  // R50: Lv 20 the grind, Lv 21 the cap
  if (!near(D.weeks[T.SOFT_CAP - 1], D.pace[T.SOFT_CAP - 1] * T.GRIND) || D.weeks[T.MAX_LEVEL - 1] !== 0 || T.SOFT_CAP !== 20) bad('R50', 'the soft cap or the grind moved', 'SOFT_CAP, GRIND');
  // R52: a purchase is counted no earlier than its building's tier
  { const bt = Object.fromEntries(C.buildings.map(b => [b.name, b.buildTier ?? 1])); for (const b of D.buys) if (bt[b.building] && b.tier < bt[b.building]) bad('R52', `${b.building}'s ${b.what} counted at T${b.tier}`, 'derive.mjs buys'); }
  // R53: the office's offers from the peg
  D.office.forEach(o => { if (!near(o.S, o.side / T.OFFERS[o.tier - 1])) bad('R53', `T${o.tier}: an offer's S is not the side incomes / the offers`, 'derive.mjs office'); });
  // R54 (FT-109, D-1103 points 1680, 1684, 1830): the captive price ladder is the designer's; a side quest pays the price x 1.1 (x 1.2 harder) + S;
  // the Hall's team earns less than a quest after its losses, even with a side quest every week
  { const pr = C.P.captives?.price ?? [];
    if (JSON.stringify(pr) !== JSON.stringify([5, 15, 50, 120, 300, 750, 2000, 5000, 15000])) bad('R54', `the captive prices ${JSON.stringify(pr)}: the designer's 5 / 15 / 50 / 120 / 300 / 750 / 2,000 / 5,000 / 15,000 (D-1103 point 1830)`, 'P.captives.price');
    if (C.P.broker?.mult !== 1.1 || C.P.broker?.harderMult !== 1.2) bad('R54', 'a side quest\'s multipliers are not the designer\'s 1.1 / 1.2', 'P.broker.mult, harderMult');
    for (const h of D.loot.hall ?? []) if (h.every1 >= h.quest) bad('R54', `Lv ${h.L}: the Broker's Hall's team earns ${h.every1.toFixed(2)} of a job with a side quest every week, not under a quest's ${h.quest.toFixed(2)}`, 'P.broker, P.captives.price'); }
  // R56: the flat gold share
  if (!eqJ(W('loot.questGold'), T.COIN_SHARE) || !eqJ(T.COIN_SHARE, { easy: 0.7, medium: 0.6, hard: 0.5, nightmare: 0.4 })) bad('R56', 'questGold is not 70 / 60 / 50 / 40%', 'COIN_SHARE');
  if (!eqJ(C.P.loot.goldChance, { easy: 0.5, medium: 0.4, hard: 0.25, nightmare: 0.1 })) bad('R56', `the Gold chance ${JSON.stringify(C.P.loot.goldChance)}, the designer's 50 / 40 / 25 / 10%`, 'P.loot.goldChance');
  // R57: two non-gold draws
  if (C.P.loot.draws !== 2) bad('R57', `P.loot.draws ${C.P.loot.draws}`, 'P.loot.draws');
  // R58: the odds by word (in %, Common .. Mythic), each named word within 0.5 points
  { const want = { easy: { 0: 90, 1: 10, 2: 0 }, medium: { 2: 10, 3: 1 }, hard: { 2: 30, 3: 9, 4: 1 }, nightmare: { 2: 25, 3: 20, 4: 4.9, 5: 0.1 } }, od = C.P.loot.odds;
    for (const [d, ws] of Object.entries(want)) { const tot = od[d].reduce((a, x) => a + x, 0); for (const [w, x] of Object.entries(ws)) if (Math.abs((100 * od[d][w]) / tot - x) > 0.5) bad('R58', `${d}: word ${w} at ${r2((100 * od[d][w]) / tot)}%, the designer's ${x}%`, 'P.loot.odds'); } }
  // R59: the base odds
  { const b = C.P.loot.base, tot = b.reduce((a, x) => a + x, 0), w = ts => (100 * ts.reduce((a, t) => a + b[t], 0)) / tot;
    if (Math.abs(w([4, 5]) - 10) > 0.5 || Math.abs(w([6, 7]) - 2) > 0.5) bad('R59', `the base odds: Rare ${r2(w([4, 5]))}%, Epic ${r2(w([6, 7]))}%`, 'P.loot.base'); }
  // R60: easy pays mostly gold and goods (in kind under 5% of its pay) at Lv 1-11
  for (let L = 1; L <= 11; L++) { const q = quest('easy', L), kind = q.kind / Math.max(1e-9, q.paid); if (kind > 0.05) bad('R60', `easy at Lv ${L}: ${Math.round(kind * 100)}% in kind`, 'the loot table'); }
  // R61: a box in at most BOX_SHARE of a difficulty's quests at any level the board deals it
  // R61 (D-1100 point 28): no forced box ever (a rarity whose only fitting thing is a box rolls down, below Common to Gold)
  for (const x of lo.boxAt) if (x.forced > 1e-9) bad('R61', `${x.d} at Lv ${x.L}: a forced box in ${Math.round(x.forced * 1000) / 10}% of its pulls (only a box fits the rarity drawn)`, 'the roll-down (D-1100 point 28)');
  for (const x of lo.boxOver) bad('R61', `${x.d} at Lv ${x.L}: a box in ${Math.round(x.rate * 100)}% of its quests (${Math.round(x.forced * 100)}% where only a box fits the rarity drawn, whatever its weight; section 6)`, x.forced >= T.BOX_SHARE ? 'a question for the designer (the box as the only take-all row above Uncommon+)' : 'the box row\'s weight (the fit)');
  // R62: the rows' prices
  { const want = { goods: 0.8, recruit: 1, captive: 1, relic: 1, box: 0.9 }; if (C.loot.rows.some(r => r.row === 'gold')) bad('R62', 'the loot rows hold a gold row (D-1100 point 28: gold is its own tier)', 'P.loot.rows'); for (const r of C.loot.rows) { const p = want[r.row] ?? 1; if (r.price !== p) bad('R62', `the ${r.row} row's price ${r.price}, the designer's ${p}`, 'P.loot.rows'); } }
  // R63: the engine runs the fitted weights (the counts a game are the fit's)
  { const wr = W('loot.ticketWeights'), cur = C.P.loot.ticketWeights; for (const k of ['recruit', 'captive', 'relic', 'box']) if (!near(cur?.[k] ?? -1, wr[k], 0.03)) bad('R63', `params.ts runs the ${k} weight ${cur?.[k]}, the fit ${wr[k]}: the engine deals other counts than the paper's ${r2(lo.game.rec)} / ${r2(lo.game.cap)} / ${r2(lo.game.mat)}`, 'balance-apply'); }
  // R64 (D-1129): the drops a loss keeps: none (every drop in the chest after the last fight), so the drops' keep is the odds
  for (const r of D.rows) { const q = r.wq; if (Math.abs(q.dropF - q.odds) > 1e-9 && q.loot.goods + q.loot.kind > 1e-12) bad('R64', `Lv ${r.L}: the drops' keep ${r2(q.dropF)} is not the odds ${q.odds}`, 'quest()'); }
  // R65: the leans
  if (C.P.loot.leanMult !== 4 || C.P.loot.superLeanMult !== 8) bad('R65', 'a lean is not 4 (8)', 'P.loot.leanMult'); // D-1103 points 1070, 1078: 4 and 8, were 3 and 5
  // R66: item levels (D-1097): Raise from Lv 11, Annul and Add a skill at Lv 16, Skill XP from Lv 1; the 1★ Random and Specific Skill XP at half
  { const il = C.P.loot.itemLevel, min = k => Math.min(...Object.entries(il).filter(([f]) => f.startsWith(k)).flatMap(([, r]) => Object.values(r)));
    if (min('raise') !== 11 || min('annul') !== 16 || min('addSkill') !== 16 || min('skillXp') !== 1 || C.P.loot.skillXpOneStar !== 0.5) bad('R66', `item levels: Raise ${min('raise')}, Annul ${min('annul')}, Add ${min('addSkill')}, Skill XP ${min('skillXp')}; 1★ x${C.P.loot.skillXpOneStar}`, 'P.loot.itemLevel'); }
  // R66 (D-1100 point 29): the lowest nightmare draw at its first level (Lv 17: the loot part x (1 - the variance)) fits each Skill XP form
  // the nightmare rows deal at 4★ (the form's scale never above x5)
  { const q = quest('nightmare', T.TIER_START[3]), part = q.budget * (1 - q.share) * T.WP_TO_GOLD * (1 - C.P.loot.variance), sx = W('loot.skillXpScale'), er = W('loot.easyReward');
    const forms = [...new Set(C.loot.rows.filter(r => r.row === 'skillXp').flatMap(r => Object.entries(r.cells).filter(([t]) => (C.P.loot.odds.nightmare[Math.floor(+t / 2)] ?? 0) > 0).flatMap(([, xs]) => xs.map(x => x.item?.form))))].filter(Boolean);
    for (const f of forms) { const row = C.P.loot.itemLevel[`skillXp:${f}`], v4 = Math.round(er[row[4] - 1] * sx[f]);
      if (v4 > part + 1e-9 || sx[f] > 5) bad('R66', `Lv ${T.TIER_START[3]}: the lowest nightmare draw (${Math.round(part)} gold) does not fit a 4★ ${f} Skill XP item (${v4} gold), or its scale ${sx[f]} is over x5`, 'loot.skillXpScale (balance-apply)'); } }
  // R67: a ticket's value by star
  if (C.P.loot.ticketValue.base !== 10 || C.P.loot.ticketValue.perStar !== 22.5) bad('R67', 'a ticket is not 10 + 22.5 a star', 'P.loot.ticketValue');
  // R70: the Inn's and the Captive Market's k at their whole Effectiveness
  { const E = 1 + EFF(T.MAX_LEVEL) /* D-1101 point 6: the whole E; D-1103 point 1069: these buildings have no toggles */, ir = W('roster.ticketIrPerWp') * BASE(T.MAX_LEVEL) * E;
    if (Math.abs(ir - T.INN_IR_TOP) > 0.02 * T.INN_IR_TOP) bad('R70', `the Lv 21 Inn gives +${Math.round(ir * 100)}% (k ${W('roster.ticketIrPerWp')} x ${BASE(T.MAX_LEVEL)} x E ${r2(E)}), the designer's +${T.INN_IR_TOP * 100}%`, 'INN_IR_TOP'); }
  // R72 (also derive.mjs): the anchors
  if (!eqJ(T.RELIC_ANCHORS, { 11: { star: 1, n: 1 }, 16: { star: 3, n: 1 }, 21: { star: 5, n: 1 } }) || D.eff.relicsFrom !== 2) bad('R72', 'the relic anchors or the relics\' first tier moved', 'RELIC_ANCHORS');
  // R73 retired (D-1179): no building holds a relic; the Arsenal's and the Warehouse's Effectiveness carry none (ARSENAL_E)
  if (C.buildings.some(b => (b.nodes ?? []).some(n => n.kind === 'relic'))) bad('R72', 'a building tree still holds a relic-slot node (D-1179: none)', 'the engine content');
  // R74 (D-1178): the Forge is gone: no Forge building, and no relic Forge value (P.relic.forgeUpgradeValue, pickCut)
  if (C.buildings.some(b => b.name === 'Forge') || C.P.relic.forgeUpgradeValue != null || C.P.relic.pickCut != null) bad('R74', 'a Forge or its value rule is still in the content', 'the Forge (D-1178)');
  // R75: the Value bands (5★ a full nightmare reward at Lv 21, its whole budget: Claude's reading); 5★ extremely hard (the mean Lv 21 relic at most 4★)
  { const nm = quest('nightmare', T.MAX_LEVEL), want = [...[1, 6, 11, 16].map(L => Math.round(quest('easy', L).budget * T.WP_TO_GOLD)), Math.round(nm.budget * T.WP_TO_GOLD)];
    if (!eqJ(W('relic.valueRows'), want)) bad('R75', `the Value bands ${JSON.stringify(W('relic.valueRows'))}, the rule's ${JSON.stringify(want)}`, 'balance-apply');
    if (D.relicValue(T.MAX_LEVEL).star > 4) bad('R75', `the mean Lv 21 relic is ${D.relicValue(T.MAX_LEVEL).star}★`, 'the 5★ band'); }
  // R76 (D-1178: a relic from loot from T1): a relic the weekly quest's loot does not deal is the ladder's, made outside the loot: worth the
  // easy card's loot part, 1 - its gold share, at its level; a loot relic keeps its ticket's whole value
  for (const L of LEVELS) { const v = D.relicValue(L), want = Math.round(quest('easy', L).budget * T.WP_TO_GOLD * (1 - W('loot.questGold').easy));
    if ((!v.fromLoot && v.raw !== want) || v.value !== v.raw) bad('R76', `Lv ${L}: a relic is worth ${v.value}, not its ticket's ${v.fromLoot ? 'loot value' : `outside value ${want}`}`, 'relicValue'); }
  // R41 with D-1076 (the designer: "manpower limit falls when prestige falls: should be yes"): a rung's manpower counts only while the Prestige
  // held (with everyone home) reaches it; on the table held never falls, so the limit at a level's reach is the rungs paid by then
  for (let L = 2; L <= T.MAX_LEVEL; L++) if (row(L).prestige < row(L - 1).prestige - 1e-9) bad('R41', `Lv ${L}: the Prestige held ${r2(row(L).prestige)} WP falls under Lv ${L - 1}'s: the limit would drop (D-1076)`, 'PRESTIGE_STAFF');
  // R118 (D-1144; D-1158, D-1103 point 652: "the main goal ISNT the number of weeks requirement, but rather, that there should be PROGRESS each
  // week but you never feels like you have too much rss"): the opening simulation's weeks with no progress are shown, not checked (point 653), and it holds R40's gate (in use over held only on grace). The piles are shown numbers (the simulation block), not checked
  if (D.sim) { const pp = progressAndPiles(D.sim, T.TIER_START[1]);
    // D-1103 point 653 (the designer: "dont bother simulation then as long as the paper one works."): a simulated week with no progress is
    // shown (the simulation block), not checked: the paper's own checks are the test, the simulation's plan is a sketch
    void pp;
    for (const w of D.sim.weeks) if (w.inUse > w.held && !w.acts.some(a => a.startsWith('Prestige short'))) { bad('R118', `week ${w.week}: Prestige in use ${w.inUse} over held ${w.held} with no grace left`, 'the simulation plan'); break; } }
  // R119 (D-1103 point 612): the grace pool is the designer's 3 weeks, one back every 12
  if (C.P.prestige.grace?.weeks !== 3 || C.P.prestige.grace?.refillWeeks !== 12) bad('R119', `the grace pool is ${JSON.stringify(C.P.prestige.grace)}, the designer's 3 weeks, one back every 12`, 'P.prestige.grace (the designer\'s)');
  // R120 (D-1158, D-1103 point 644: "we still want training grounds etc to be useful, so dont overdo it"): a week of Job XP at its most
  // boosted (P.roster.xpHeadroom.x x the bar over the key table's weeks at the skill's level) is at most a week of a lesson by a Trainer 
  // one level up (P.training.xpPerWp x its WP), at every level from Lv 2 (D-1103 point 2479: the designer's x4 passes a lesson at Lv 1 alone); x1 with the cap one level up (the table's weeks hold there)
  { const X = C.P.roster.xpHeadroom, need = L => C.skillXpNeed[L - 1], wk = C.P.roster.levelWeeks, wp = C.P.roster.mercWp;
    if (!X || !(X.x >= 1) || !(X.from >= 2)) bad('R120', `P.roster.xpHeadroom is ${JSON.stringify(X)}`, 'P.roster.xpHeadroom (the designer\'s)');
    else for (let L = 2; L < T.MAX_LEVEL; L++) { const work = X.x * need(L) / (wk[L] ?? 1), lesson = C.P.training.xpPerWp * (wp[L + 1] ?? Infinity);
      if (!(work <= lesson + 1e-9)) { bad('R120', `Lv ${L}: a boosted week of work gives ${r2(work)} XP, a lesson by a Lv ${L + 1} Trainer ${r2(lesson)}`, 'P.roster.xpHeadroom.x (the designer\'s x4)'); break; } } }
  // R77: the manpower limit 5 -> 8 by Lv 4
  // D-1144 (D-1103 point 611: "first one from 8 -> 9, susequent ones just +1 to everything"): 9 by Lv 4, then the row + 1
  // D-1161 (D-1103 point 648: "actually lets just use 10 for good number."; "the above table should finish as 36."): 10 by Lv 4, then the
  // row + 1, 36 at Lv 21 (Lv 17-20 smoothed from Lv 16's), whole and never falling
  const lr = D.prestige.limitRow;
  if (!eqJ(T.MANPOWER_LIMIT, { 1: 5 }) /* D-1103 point 1358: the early plateau gone */ || T.MANPOWER_LIMIT_OVER !== 0 || T.MANPOWER_LIMIT_TOP !== 39 || D.prestige.manpowerBase !== 5 || lr.at(-1) !== 39 || D.prestige.manpowerBase + D.prestige.rungs.reduce((a, r) => a + r[1], 0) !== 40 /* D-1103 point 2874: the ladder ends at 40 */) bad('R77', `the limit starts at ${D.prestige.manpowerBase}, ${lr.at(-1)} at Lv 21`, 'MANPOWER_LIMIT'); // D-1103 point 1052: +1 a rung, so 10 comes at ◆47, not by Lv 4
  lr.forEach((x, i) => { if (x !== Math.round(x) || (i && x < lr[i - 1]) || (x < Math.round(row(i + 1).m) + T.MANPOWER_LIMIT_OVER)) bad('R77', `Lv ${i + 1}: the limit row is ${x} (whole, never falling, at least the row + ${T.MANPOWER_LIMIT_OVER})`, 'MANPOWER_LIMIT_TOP'); });
  for (let L = 5; L <= T.MAX_LEVEL; L++) if (D.prestige.limitAt[L - 1] + 1e-9 < Math.round(row(L).m) + T.MANPOWER_LIMIT_OVER) bad('R77', `Lv ${L}: the rungs paid by its reach give ${D.prestige.limitAt[L - 1]} manpower, the row + ${T.MANPOWER_LIMIT_OVER} is ${row(L).m + T.MANPOWER_LIMIT_OVER}`, 'RUNG_WEEKS');
  // R121 (D-1103 point 930: "dorm prices go progressively up instead of on ladders"; D-1161: "thrall rooms should be the same"): room k at the
  // key table's price at the first level whose manpower row passes the beds it adds to, so each room costs more than the one before
  { const H = C.P.base.housing, cap = H.beds * H.band * 4, w = ops.find(o => o.path === 'base.cost.room')?.value ?? [];
    D.roomLevels.forEach((L, k) => { if (row(L).m <= H.beds * (k + 1) || (L > 1 && row(L - 1).m > H.beds * (k + 1))) bad('R121', `room ${k + 1} at Lv ${L}: not the first row whose manpower passes ${H.beds * (k + 1)} beds`, 'the manpower row'); });
    if (!w.length || w.some((x, k) => k && x[1] <= w[k - 1][1])) bad('R121', `the room prices ${JSON.stringify(w)} do not rise room by room`, 'the key table');
    if (row(T.MAX_LEVEL).m > cap) bad('R121', `the company's ${row(T.MAX_LEVEL).m} manpower is past the top band's ${cap} beds`, 'base.housing'); }
  // R78: the ladder's prizes: two recruits, later recruit prizes boxes worth a week of progress where they land
  if (lo.ladder.rec !== C.P.prestige.ladder.recruitTickets || lo.boxes.some(b => b.worth !== Math.round(row(b.L).progress * T.WP_TO_GOLD))) bad('R78', `the ladder deals ${lo.ladder.rec} recruits, or a box rung is not a week of progress`, 'the ladder');
  // R87 (D-1103 points 3, 333; points 1358-1362, prestige.md "The ladder's principles"): the ladder's reward table covers every consumable
  // rung (a sub rung: no +1 manpower, not the first recruit's) once each, and its big extras (a raise, a rare copy; point 1360) sit on main
  // rungs only, never the recruit's; 18 potions (two of each star); one Raise any skill of each star 2★ to 5★ and one Raise attack skill
  // 2½★ to 5★, each best one before its star's any one
  { const L = C.P.prestige.ladder, t = L.rewards ?? [], main = k => k === L.recruitRung || (L.rungs[k]?.[1] ?? 0) > 0, cons = L.rungs.map((_, k) => k).filter(k => !main(k));
    const of = re => t.filter(x => re.test(x[1])), st = x => Number(x[1].split(':').at(-1)), heal = of(/^item:heal:/).map(st), any = of(/^item:raise:generic:/), best = of(/^item:raise:best:/);
    if (!eqJ(t.filter(x => !main(x[0])).map(x => x[0]), cons) || t.some(x => x[0] === L.recruitRung || x[0] >= L.rungs.length) || [...any, ...best].some(x => !main(x[0])) || !eqJ(heal, [1, 1, 1.5, 1.5, 2, 2, 2.5, 2.5, 3, 3, 3.5, 3.5, 4, 4, 4.5, 4.5, 5, 5]) || !eqJ(any.map(st), [2, 2.5, 3, 3.5, 4, 4.5, 5]) || !eqJ(best.map(st), [2.5, 3, 3.5, 4, 4.5, 5])
      || best.some(b => b[0] >= any.find(a => st(a) === st(b))[0])) bad('R87', `the ladder's reward table (${t.filter(x => !main(x[0])).length} rows on ${cons.length} consumable rungs, ${t.filter(x => main(x[0])).length} extras on main rungs)`, 'the ladder'); }
  // R80 (recipes in derive.mjs): the opening's ledger credits each looted good as itself: the per-good split the loot model keeps (K.t1)
  // sums to its tier-1 goods (K.g1, kept apart), and the ledger's credit is that split at the drops' keep
  for (const w of D.walk) { const L = w.L, q = row(L).wq, lt = q.loot, t1 = Object.values(lt.t1 ?? {}).reduce((a, x) => a + x, 0);
    if (!near(t1, lt.goodsBy[0], 1e-6)) bad('R80', `Lv ${L}: the pull's goods by name ${r2(t1)} are not its tier-1 goods ${r2(lt.goodsBy[0])}`, 'loot.mjs K.t1');
    for (const g of Object.keys(w.ledger.pull)) if (!near(w.ledger.pull[g] - (w.ledger.stall?.[g] ?? 0), (lt.t1?.[g] ?? 0) * q.dropF)) bad('R80', `Lv ${L}: the ledger credits ${r2(w.ledger.pull[g])} ${g}`, 'the opening ledger'); }
  // R81: the markup and a Supply's pay
  if (!eqJ(T.GOODS_MARKUP, [2, 3, 4, 5]) || !eqJ(D.supplyMult, T.SUPPLY_MULT) || !eqJ(T.SUPPLY_MULT, [1.25, 1.5, 2, 2.5])) bad('R81', 'the markup or a Supply\'s pay moved', 'GOODS_MARKUP'); // D-1103 point 1497
  // R82: the blocking prices
  if (W('base.tile.goldBase') !== 10 || W('base.tile.goldStep') !== 1 || !eqJ(W('base.slotCopyTiers'), [1, 1, 1, 2, 2, 3, 3, 4, 4])) bad('R82', 'a tile is not 10 + 1 a tile, or the slot copies are not T1 T1 T1 T2 T2 T3 T3 T4 T4', 'TILE_STEP_GOLD');
  // D-1100 point 21 (the rule after R83, "R84"): goods of tier T once the source's level is in tier T - 1
  // R85 (D-1100 point 26): a weekly quest's odds assume only a pack the walkthrough has bought: the T1 walkthrough buys no Arsenal (its
  // buildings are WALK_ORDER's need buildings and their makers, the Library, the Contracts Office and the Market), so no T1 weekly quest packs
  for (const r of D.rows) if (r.tier === 1 && T.QUEST[r.wq.d].pack.length) bad('R85', `Lv ${r.L}: the weekly quest ${r.wq.d} assumes a pack (${T.QUEST[r.wq.d].pack.join(', ')}) the T1 walkthrough has not bought`, 'WALK_MEDIUM');
  // ---- D-1128's rules (R103-R108)
  // R103 (D-1103 points 497, 499): a basic need is unmet only when the merc got none of its goods (a ration drawn meets it, Food too): the
  // walkthrough's penalty reads only the needs whose good the opening holds none of and whose building does not serve yet; Food serves from Lv 1
  for (const w of D.walk) { const i = w.L - 1, exp = mo.outNeeds[i].reduce((a, n) => a + (T.UNMET_ITEMS[n] ?? 0), 0) * mo.inc[0];
    if (mo.outNeeds[i].some(n => !T.OPENING_OUT.includes(n) || T.WALK_ORDER.slice(0, mo.served[i]).includes(n)) || !near(mo.unmetAt[i], exp)) bad('R103', `Lv ${w.L}: the walkthrough charges an unmet need that has goods (${mo.outNeeds[i].join(', ')})`, 'OPENING_OUT or UNMET_ITEMS'); }
  if (T.WALK_ORDER[0] !== 'Food') bad('R103', 'the walkthrough does not serve Food from Lv 1', 'WALK_ORDER');
  // R104 (D-0426, D-1128): the T1 weekly ledger runs the engine's calendar: no halted good is made in a halt week, at least one winter falls
  // in T1, and from the written opening no good goes under 0 through it (R24's check reads the same ledger)
  { const hw = D.weekly.filter((w, k) => D.haltWeeks[k]);
    if (!hw.length) bad('R104', 'no winter (halt week) falls in the T1 weekly ledger', 'P.calendar');
    const food = new Set(C.foodGoods ?? []), halted = Object.entries(T.WALK_MAKERS).filter(([, mk]) => C.P.calendar.haltBuildings.includes(mk)).map(([n]) => D.needGood[n]).filter(g => g && food.has(g));
    for (const w of hw) for (const g of halted) if ((w.made[g] ?? 0) > 1e-9) bad('R104', `week ${w.week}: ${g} is made in a halt week`, 'derive.mjs runWeekly');
    if (D.weekly.some(w => Object.values(w.stock).some(x => x < -1e-6))) bad('R104', 'a good goes under 0 on the weekly ledger from the written opening', 'the opening'); }
  // R105 (D-1125, D-1128): the biome is +-10% on two gatherers' goods (the designer's), the work and the table's WP unchanged; the opening
  // holds each good's lowest point over every land biome a base can settle on
  if (C.P.worldMap.bonus !== 0.1 || C.P.worldMap.penalty !== 0.1) bad('R105', `the biome is +${C.P.worldMap.bonus} / -${C.P.worldMap.penalty}, not the designer's 10%`, 'P.worldMap');
  for (const g of D.ledgerGoods.filter(x => !T.OPENING_OUT.some(n => D.needGood[n] === x))) { const need = Math.max(...D.winter.lows.map(l => l[g])), have = (D.start.stock[g] ?? 0) * (D.goods[g]?.value ?? 1);
    if (have + 1e-6 < need) bad('R105', `the opening holds ${r2(have)} WP of ${g}, under its lowest point on some biome (${r2(need)})`, 'the opening'); }
  // R106 (D-1103 points 366, 370, 379, 382, 500, 503, 506; D-1132): one Embassy worker at a step's jump row holds its value step on the full
  // row (the Embassy has a toggle a tier, T2-T4, like every production building, so it runs the row's Merc WP); a tier's two lanes total
  // 1 to 1.1 workers; a point is 0.5 WP
  { const F = D.factions, val = W('factions.value'), dec = W('factions.decayCurve'), fw = C.P.factions.favourWp;
    if (fw !== 0.5) bad('R106', `a favour point is worth ${fw} WP, not the designer's 0.5`, 'P.factions.favourWp');
    const emb = C.buildings.find(b => b.name === 'Embassy'), et = (emb?.nodes ?? []).filter(n => n.kind === 'toggle' && !n.item).map(n => n.tier).sort();
    if (!eqJ(et, [2, 3, 4])) bad('R106', `the Embassy's toggles sit at tiers [${et.join(', ')}], not one a tier T2-T4 (R18): its worker would not run the full row`, 'docs/production-chains.html (the Embassy card)');
    for (const v of val) { const L = v.level, e = P(L); if (!near(v.wp, Math.round(e * 100) / 100, 1e-6)) bad('R106', `the ${v.step} step pays ${v.wp} WP a week, one Embassy worker at Lv ${L} makes ${r2(e)} (the row's Merc WP)`, 'balance-apply (factions.value)'); }
    F.workers.forEach((n, i) => { if (C.P.factions.value.some(v => v.step === F.ladder[i]) && (n < 1 - 1e-6 || n > 1.1 + 0.01)) bad('R106', `step ${F.ladder[i]}: its decay takes ${r2(n)} Embassy workers at its row (1 to 1.1)`, 'factions.decay'); });
    if (!eqJ(dec, F.curve)) bad('R106', `params.ts's factions.decayCurve ${JSON.stringify(dec)} is not the derivation's ${JSON.stringify(F.curve)}`, 'balance-apply (factions.decayCurve)');
    C.P.factions.free.forEach((r, i) => { if (!near(r.share, Math.round(F.free[i].upkeep * 1000) / 1000, 1e-6)) bad('R106', `the free step ${r.step}'s share ${r.share} is not its ${F.free0} worker at Lv ${r.level}, ${r2(F.free[i].upkeep)} (D-1103 point 1239)`, 'P.factions.free'); });
  // R126 (D-1103 point 1577, the designer: "ok do record this should be derived"): a faction's free unit rolls the Inn's best of n, n DERIVED
  // as the Inn's (work / a Lv 1 merc's WP) from the step's favour in WP x freeBonus (the engine's factions/index.ts freeRolls); no written n or star
  { const fr = C.P.factions;
    if (fr.free.some(r => 'rolls' in r || 'star' in r)) bad('R126', 'a free step carries a written rolls or star: its n is derived (factions/index.ts freeRolls)', 'P.factions.free');
    if (fr.freeBonus !== 1.2) bad('R126', `the free lane's bonus is ${fr.freeBonus}, not the designer's 1.2`, 'P.factions.freeBonus'); }
  // R107 (D-1103 point 402): quest favour is free, outside the budget: 10% of a quest's budget, 30% with a weird mod, a request 10% of its S;
  // one faction's share of the faction deals at the cap pays at least the free lane's 0.1 worker at Lv 11 / 16 / 21 (point 382's "the extra 0.1")
    const B = C.P.factionDeals.bonus; if (B.quest !== 0.1 || B.weird !== 0.3 || B.request !== 0.1) bad('R107', 'quest favour is not the designer\'s 10% / 30% / 10%', 'P.factionDeals.bonus');
    for (const a of F.atRow) if (a.perWeek + 1e-9 < a.freeUpkeep) bad('R107', `Lv ${a.L}: one faction's deals pay ${r2(a.perWeek)} WP of favour a week, under the free lane's ${r2(a.freeUpkeep)}`, 'P.factionDeals'); }
  // R108 (D-1103 point 368, D-1128): the T5 upgrade is postgame, outside the table: no purchase counts it, and the split has no T5 source
  if (D.buys.some(b => /T5/.test(b.what))) bad('R108', 'a T5 upgrade is counted as a purchase', 'derive.mjs the purchases');
  // R124, the designer's law (D-1103 point 980): "morale should still take the same amt of WP to fulfill". (a) The item sizes are the
  // completeness's (R31, R36) and the need goods' units (R79); (b) every need and dread item draws its size in WP
  // whatever its good's unit; (c) a row's Morale WP moves only by the Dormitory toggles' share (point 982): less their Morale (their goods,
  // dGoods) it is the producers' and the squad's goods less the Prestige toggles', plus the Morale staff at E - toggles, less decay's half
  { const X = W('morale.levelWp') ?? D.morale.inc, Yd = W('morale.dreadLevelWp') ?? D.thralls.inc, wv = g => Math.round(D.goods[g].value * 1000) / 1000;
    if (mo.unit.some((x, i) => x !== mo.inc[i])) bad('R124', 'a need good\'s unit is not its tier\'s item size', 'R79');
    for (const [tab, sizes] of [[C.needs, X], [C.dreads, Yd]]) for (const it of Object.values(tab).flat()) for (const g of it.goods) {
      const units = sizes[it.tier - 1] / wv(g); if (Math.abs(units * wv(g) - sizes[it.tier - 1]) > 1e-9) bad('R124', `${it.label}: draws ${r3(units * wv(g))} WP, not its size ${sizes[it.tier - 1]}`, 'the unit rule (R79)'); }
    for (const r of D.rows.filter(x => x.tier > 1)) { const without = (r.producers + r.sqWork) * r.p - r.pGoods + r.mStaff * r.base * (1 + r.eff - r.tog) - r.dM;
      if (!near(r.morale - r.dGoods, without)) bad('R124', `Lv ${r.L}: the Morale ${r2(r.morale)} moves by more than the Dormitory toggles' ${r2(r.dGoods)}`, 'keyRow'); } }
  // R125, the designer's law (D-1103 point 980): "we want roughly even workers at the production buildings at T4": at the Lv 21 row every
  // production building's places (R10) sit inside LAW2_BAND.each, the Tailor inside LAW2_BAND.Tailor (the band Claude's, to confirm)
  { const at = D.placesAt[3], prod = C.buildings.filter(b => b.production && C.goods.some(g => g.sources.some(x => x.building === b.name))).map(b => b.name);
    for (const b of prod) { const x = at[b] ?? 0, [lo, hi] = T.LAW2_BAND[b] ?? T.LAW2_BAND.each; if (x < lo - 1e-9 || x > hi + 1e-9) bad('R125', `Lv ${T.MAX_LEVEL}: ${b} needs ${r2(x)} workers, outside ${lo}-${hi}`, 'the recipes (R80) or the goods\' homes'); } }
  // R123 (D-1103 points 974, 977, 981): a need's (and a dread's) servings open a tier after their level: Second (level 2) at T3, Fine (3) at
  // T4; Lavish (4) is a T5 upgrade (the T5 slot, T4.5, behind the building's T5 blueprint, FT-072), outside the table: no purchase counts it
  for (const b of C.buildings) for (const n of b.nodes.filter(x => /^special:portions\d$/.test(x.id))) { const lv = Number(n.id.slice(-1));
    if (lv >= 4) { if (D.buys.some(x => x.building === b.name && x.what === n.label)) bad('R123', `${b.name}: ${n.label} is counted as a purchase (a T5 upgrade, point 981)`, 'derive.mjs the purchases'); if (n.half != null && n.half !== 7) bad('R123', `${b.name}: ${n.label} at half ${n.half}, not the T5 slot (T4.5)`, 'base/tree.ts nodeHalf'); }
    else if (n.tier !== lv + 1) bad('R123', `${b.name}: ${n.label} (level ${lv}) at T${n.tier}, the rule's T${lv + 1}`, 'base/tree.ts servings'); }
  for (const L of LEVELS) if (lootUnlocks(L).goodsMax !== Math.min(4, tierOf(L) + 1)) bad('R84', `Lv ${L}: a pull deals goods to tier ${lootUnlocks(L).goodsMax}, the rule's ${Math.min(4, tierOf(L) + 1)}`, 'lootUnlocks');
  // ---- the events (D-1129)
  const X = D.events, EP = C.P.events, close = (a, b, tol) => Math.abs(a - b) <= tol * Math.max(1e-9, Math.abs(b));
  // R110: the director's star scheme (D-0406's own 3/8 a star and 10 weeks a star) on the Event list's stars, as written
  for (const pool of ['bad', 'good']) for (const [k, w] of Object.entries(X.scheme[pool])) if (!close(EP.weights[pool][k], w, 0.005)) bad('R110', `the ${pool} ${k} weight is ${EP.weights[pool][k]}, the star scheme's ${w}`, `balance-apply (events.weights.${pool}.${k})`);
  for (const pool of ['bad', 'good']) for (const [k, g] of Object.entries(X.scheme.gate[pool])) if (EP.minWeek[pool][k] !== g) bad('R110', `the ${pool} ${k} gate is week ${EP.minWeek[pool][k]}, the star scheme's ${g}`, `balance-apply (events.minWeek.${pool}.${k})`);
  // R111 (D-1153): the director's one roll on paper: from FIRST_EVENT_WEEK an event on 1 - NO_EVENT_SHARE of the weeks (bad, good and mood
  // add to it), bad at pb / (1 + pb) with pb = e sb / (sb + sg + sm), the 0.2 and the 10 as written in P.events
  { const e = 1 - T.NO_EVENT_SHARE, S = EP.sides, pb = (e * S.bad) / (S.bad + S.good + S.mood);
    if (EP.noEventShare !== T.NO_EVENT_SHARE || EP.firstWeek !== T.FIRST_EVENT_WEEK) bad('R111', `P.events has noEventShare ${EP.noEventShare} and firstWeek ${EP.firstWeek}, the designer's ${T.NO_EVENT_SHARE} and ${T.FIRST_EVENT_WEEK}`, 'balance-apply (events.noEventShare, events.firstWeek)');
    for (const x of X.tiers) { const cs = x.dir; if (!close(cs.bad, pb / (1 + pb), 0.01) || !close(cs.bad + cs.good + X.rate.mood, e, 0.01)) bad('R111', `T${x.t}: the director deals ${r2(cs.bad)} bad and ${r2(cs.good + X.rate.mood)} other events a week, its closed form ${r2(pb / (1 + pb))} bad and ${r2(e)} in all`, 'derive.mjs 13c'); } }
  // R112: the escape's weight is the derivation's, and the chain deals it 1 in ESCAPE_WEEKS (5%) from T2
  if (!close(EP.weights.bad.escape, X.escapeW, 0.005)) bad('R112', `the escape's weight is ${EP.weights.bad.escape}, the derivation's ${X.escapeW}`, 'balance-apply (events.weights.bad.escape)');
  for (const x of X.tiers.slice(1)) { const e = x.dir.byBad.escape ?? 0; if (!close(e, 1 / T.ESCAPE_WEEKS, 0.05)) bad('R112', `T${x.t}: the escape comes 1 in ${r2(1 / Math.max(1e-9, e))} weeks, not the designer's ${T.ESCAPE_WEEKS}`, 'events.weights.bad.escape'); }
  // R113: a debtor raids 1 in DEBT_RAID_WEEKS on average, its card standing to its deadline
  if (!close(C.P.threats.debtChance, X.debtChance, 1e-6)) bad('R113', `threats.debtChance is ${r2(C.P.threats.debtChance)}: a debtor every ${r2(1 / C.P.threats.debtChance + C.P.threats.raidWeeks - 1)} weeks, not the designer's ${T.DEBT_RAID_WEEKS}`, 'balance-apply (threats.debtChance)');
  // R114 (D-1153, D-1103 points 637-638): the raid clock opens at the Prestige the table holds at Lv 6, and a raid takes RAID_TAKE x its pay
  if (C.P.threats.raidFromHeld !== X.raidFromHeld) bad('R114', `threats.raidFromHeld is ${C.P.threats.raidFromHeld}, the table's held at Lv ${X.first.level} ${X.raidFromHeld}`, 'balance-apply (threats.raidFromHeld)');
  if (C.P.threats.raidTake !== T.RAID_TAKE) bad('R114', `threats.raidTake is ${C.P.threats.raidTake}, the designer's ${T.RAID_TAKE}`, 'balance-apply (threats.raidTake)');
  // R116: company mood is about even (good and bad evenly, D-1103 point 494): its expected points a merc-week within +-0.1
  if (Math.abs(X.mood.perMerc) > 0.1) bad('R116', `company mood gives ${r2(X.mood.perMerc)} points a merc-week, not about 0`, 'P.events.mood / the mood rows');
  // R117: every quest danger pays its threat's share on one fight: the threat on R95's budget (the foes' HP) equals its pay (on 2-3 fights the
  // normal fights' wear adds to it: shown in the events block, section 6 point 19)
  for (const x of X.dangers) if (!close(x.byFights[0], x.pay, 0.005)) bad('R117', `${x.name}: x ${r2(x.threat)} the threat for x ${r2(x.pay)} the pay`, x.name === 'Dread Fog' ? 'balance-apply (events.dreadFogRewards)' : 'P.events');
}
const sum0 = xs => xs.reduce((a, x) => a + x, 0);
