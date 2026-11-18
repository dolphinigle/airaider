#!/usr/bin/env node
// The balance key table (docs/design/balance-numbers.md "Root targets"), every level 1-21, derived from the root targets below.
// Run: node tools/balance-table.mjs   (prints the markdown table; paste it into balance-numbers.md when a target moves)

// ---- root targets (the balancer's; balance.md section 3 step 3) ----
const INCREMENT = 1.0;                                            // base WP a level: base = 1 + INCREMENT x (L - 1)
const EFF = { 1: 0, 2: 0, 6: 0.1, 11: 0.5, 16: 1.2, 21: 2.5 };   // target Effectiveness at the rows, linear between (designer 2026-11-18: 10 / 50 / 120 / 250, split by source in balance-numbers.md)
const MORALE_SHARE = { 1: 1, 2: 0.75, 6: 0.8, 11: 0.7, 16: 0.65, 21: 0.6 }; // the rest is Prestige
const MANPOWER = L => Math.round(lerp({ 1: 3, 2: 5, 6: 11, 11: 18, 16: 26, 21: 33 }, L)); // designer: 26 at Lv 16 (3 squad / 12 producers / 5 Morale / 6 Prestige); 33 at Lv 21 (3 squad / 14 producers / 7 Morale / 9 Prestige)
const SQUAD = L => (L === 1 ? 1 : L < 12 ? 2 : 3);                 // 3 from T3 (Lv 12), the War Room's Squads of three
const MORALE_STAFF = L => Math.round(lerp({ 1: 0, 7: 0, 11: 2, 16: 5, 21: 7 }, L)); // a bought upgrade from T2 (designer); 7 places
const TIER_START = [1, 7, 12, 17];                                // T1-T4; a threshold row (6, 11, 16, 21) is its tier's PEAK (designer)
const KINDS = 6;                                                  // the needs
const PRESTIGE_BUILDINGS = 8, PRESTIGE_PLACES = 9;                  // 9 places, one a building, the Colosseum 2 (thralls-only Gladiators; designer D-1017)
const PRESTIGE_STAFF = { 1: 0, 2: 1, 6: 2, 11: 3, 16: 6, 21: 9 };  // staff, linear between; the rest of Prestige WP is its toggles' goods
// Morale completeness is a TARGET (designer's method): the lower tiers fully done, the current tier's kinds rising from
// OPEN at its first level to PEAK at its peak level (6 / 11 / 16 / 21); a done kind's budget is derived from it
const MORALE_OPEN = 0.25, MORALE_PEAK = 0.75;
const TIER_PEAK = [6, 11, 16, 21];
// ---- buildings with no toggles (designer 2026-11-19: "morale buildings should not have toggles, and instead, just calc their mathing accordingly") ----
// a Morale building's Effectiveness = the row's target less the toggles' share: tier steps + relics (+ gold levels in T4)
const STEPS = { 1: 0, 6: 0.1, 11: 0.2, 16: 0.3, 21: 0.4 }, TOGGLES = { 1: 0, 6: 0, 11: 0.25, 16: 0.7, 21: 1.35 }; // the split (balance-numbers.md)
const MORALE_EFF = L => lerp(EFF, L) - lerp(TOGGLES, L);
// the Arsenal (P.items.tierStep 0.1 a tier step, every item's goods x 1/E; designer: "make sure quest result calculation takes into account arsenal "discounts" on items")
const ARSENAL_E = L => 1 + lerp(STEPS, L); // its tier steps, one a tier like any building (+10% each, the same as the split's steps)
// ---- progress (designer: "WP pays for progress from quest surplus and other "side incomes", e.g., request boards, relic requests") ----
// quest budget = (mercs x the merc WP at the threat's level + the balanced pack's items) x the difficulty's multiplier (balance.md 3.3)
const QUEST = { // multiplier, the balanced pack's items in merc WP before the Arsenal's discount (T1/T2 1/3, T3 1.3, T4 4.2)
  Easy: [1.75, []], Medium: [2, [1 / 3]], Hard: [2.25, [1 / 3, 1 / 3, 1.3]], Nightmare: [2.5, [1 / 3, 1.3, 4.2]],
  // T3 1 -> 1.3 and T4 3 -> 4.2 (x the Arsenal's E at Lv 16 / 21), so the Arsenal's discount leaves the reward where it was (designer: "if it makes quest reward too low you can increase the T3/T4 WP cost multiplier")
};
const ODDS = { Easy: 0.95, Medium: 0.8, Hard: 0.7, Nightmare: 0.6 }; // win odds with the balanced pack (section 6; a loss pays 0 here, KISS); nightmare 45 -> 60 (designer: "nightmare odds should be fixed is all")
const QUEST_FROM = { Easy: 1, Medium: 1, Hard: 3, Nightmare: 4 };   // the tier whose balanced pack can be made (a T3 item from T3, T4 from T4)
// one quest a week: the sensible player runs the one with the best expected surplus among those it can pack for
const PURCHASES = [2, 1.5, 1, 1 / 2]; // T1-T4 purchases a week (designer 2026-11-19: "ok try 2 / 1.5 / 1 / 0.5."; before it "change game length to 1 / 1 / 1 / (1/2)", first 2 / 1 / 1/2 / 1/3); a purchase's total price = progress WP / this
// designer: "the progress WP should get increasingly higher, and the percentage should not drop, ideally should remain roughly the same"
const SIDE_PEG = 1 / 2;      // designer: "for now peg side income to be half or a third of quest surplus." (and "side income should NEVER exceed quest surplus.")
const PROGRESS_SHARE = 0.25; // target progress WP a week as a share of the company's week; a target only: the table shows the multiplier that would reach it

function lerp(rows, L) {
  const ks = Object.keys(rows).map(Number).sort((a, b) => a - b);
  for (let i = 0; i < ks.length - 1; i++) if (L >= ks[i] && L <= ks[i + 1]) return rows[ks[i]] + ((rows[ks[i + 1]] - rows[ks[i]]) * (L - ks[i])) / (ks[i + 1] - ks[i]);
  return rows[ks.at(-1)];
}
const BASE = L => 1 + INCREMENT * (L - 1);
const P = L => BASE(L) * (1 + lerp(EFF, L));
const f = (x, d = 1) => (Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)) : x.toFixed(d));
const pct = x => `${Math.round(x * 100)}%`;
// a quest's surplus for progress: the budget above what it spends (the squad's own week + the pack's items, both inside production = consumption)
function quest(d, L) {
  const p = P(L), n = SQUAD(L), [mult, items] = QUEST[d], it = items.reduce((a, x) => a + x * p, 0) / ARSENAL_E(L), spent = n * p + it, budget = spent * mult;
  return { p, n, mult, it, spent, budget, win: budget - spent, expected: ODDS[d] * budget - spent };
}

const head = ['Level', 'Tier', 'Effectiveness', 'Merc WP', 'Progression a merc', 'Manpower', 'Company WP = consumption', 'Morale share', 'Morale WP', 'Morale buildings\' Effectiveness', 'Morale staff WP (at it)', 'Prestige WP',
  'Prestige goods WP', 'Squad', 'Producers', 'Morale staff', 'Prestige staff', 'Prestige completeness', 'Morale completeness (target)', 'Morale kinds done', 'Goods budget a done kind a merc week', 'Staff WP a done kind a merc week',
  'Weekly quest', 'Quest surplus on a win', 'Quest surplus expected', 'Side incomes (½ the quest surplus)', 'Progress WP a week', 'Progress / company WP', 'Purchases a week', 'Price of a purchase (WP)', 'Price of a purchase (gold)', 'Multiplier the target needs'];
console.log(`| ${head.join(' | ')} |\n|${head.map(() => '---').join('|')}|`);
for (let L = 1; L <= 21; L++) {
  const tier = TIER_START.filter(s => L >= s).length, m = MANPOWER(L), p = P(L), share = lerp(MORALE_SHARE, L);
  const company = m * p, morale = company * share, prestige = company - morale;
  // T1 has no toggles, so its Prestige is all staff work (no Prestige goods before T2)
  const pStaff = tier === 1 ? prestige / p : Math.min((1 - share) * m, lerp(PRESTIGE_STAFF, L)), mStaff = MORALE_STAFF(L), squad = SQUAD(L);
  const pGoods = prestige - pStaff * p, producers = m - pStaff - mStaff - squad; // producers make the Morale and Prestige goods; the squad's quest WP buys the rest
  const pDone = pStaff <= PRESTIGE_BUILDINGS ? `${f(pStaff)} of ${PRESTIGE_BUILDINGS} = ${pct(pStaff / PRESTIGE_BUILDINGS)}` : `all ${PRESTIGE_BUILDINGS} + ${f(pStaff - PRESTIGE_BUILDINGS)} of ${PRESTIGE_PLACES - PRESTIGE_BUILDINGS} second Gladiator place`;
  const t0 = TIER_START[tier - 1], c = MORALE_OPEN + ((MORALE_PEAK - MORALE_OPEN) * (L - t0)) / (TIER_PEAK[tier - 1] - t0);
  const mEff = MORALE_EFF(L), mStaffWp = mStaff * BASE(L) * (1 + mEff); // a Morale staff works at the Morale buildings' Effectiveness; the goods come from producers at the full row
  const done = KINDS * (tier - 1) + KINDS * c, goodsBudget = (morale - mStaffWp) / m / done, staffBudget = mStaffWp / m / done; // the goods make up what the staff's lower-Effectiveness work leaves, so a row's Morale sums
  const wq = Object.keys(QUEST).filter(d => tier >= QUEST_FROM[d]).reduce((a, d) => (quest(d, L).expected > quest(a, L).expected ? d : a)), q = quest(wq, L), side = SIDE_PEG * q.expected,
    needMult = (PROGRESS_SHARE / (1 + SIDE_PEG) * company + q.spent) / (ODDS[wq] * q.spent), progress = q.expected + side; // needMult: the weekly quest's multiplier that would give the target share
  const row = [L, `T${tier}`, pct(lerp(EFF, L)), f(p, 2), f(L === 1 ? 0 : p - P(L - 1), 2), m, f(company), pct(share), f(morale), pct(mEff), f(mStaffWp), f(prestige),
    f(pGoods), squad, f(producers), mStaff, f(pStaff), pDone, `lower tiers 100%, T${tier} ${pct(c)}`, `${f(done)} of ${tier * KINDS}`, f(goodsBudget, 2), f(staffBudget, 2),
    wq, f(q.win), f(q.expected), f(side), f(progress), pct(progress / company), f(PURCHASES[tier - 1], 2), f(progress / PURCHASES[tier - 1]), Math.round((progress / PURCHASES[tier - 1]) * 10), `${f(needMult, 2)}x (has ${q.mult}x)`];
  console.log(`| ${row.join(' | ')} |`);
}

// ---- quest reward budgets and surplus by difficulty (balance.md section 3 step 3 "Quest reward balancing"; the one quest table, section 6) ----
const QUEST_ROWS = [['Easy', 6], ['Medium', 6], ['Medium', 11], ['Hard', 12], ['Hard', 16], ['Nightmare', 17], ['Nightmare', 21]];
console.log('\n| Quest | Threat Lv | Merc WP | Mercs | Mercs x WP | Items | Multiplier | Budget (WP) | Gold | Items\' share | Of the company\'s week | Win odds | Surplus on a win | Surplus expected |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const [d, L] of QUEST_ROWS) {
  const q = quest(d, L);
  console.log(`| ${d} | ${L} | ${f(q.p, 2)} | ${q.n} | ${f(q.n * q.p)} | ${q.it ? f(q.it) : '-'} | ${q.mult}x | ${f(q.budget)} | ${Math.round(q.budget * 10)} | ${pct(q.it / q.spent)} | ${pct(q.budget / (MANPOWER(L) * q.p))} | ${pct(ODDS[d])} | ${f(q.win)} | ${f(q.expected)} |`);
}

// ---- side incomes -> the Contracts Office's prices (designer: "this "peg" number (eg say the peg is 1.5x of quests) should be how you derive
// what is the multiplier for good request prices, mercenary borrowing prices, etc.") ----
// side incomes a week = SIDE_PEG x the weekly quest's expected surplus; split evenly over the office's offers that week (all filled), so each
// offer's surplus S = side / offers; an offer pays what it takes (the goods' WP, the loaned merc's week, the item's floor) + S
const OFFICE = [ // P.contracts.byTier today: offers a week and the Supply bundle (WP) by the office's tier, run at the company's tier
  { offers: 1, bundle: [4, 8], kinds: 'Supply' }, { offers: 2, bundle: [6, 16], kinds: 'Supply, Loan, Captive' },
  { offers: 3, bundle: [8, 24], kinds: 'Supply, Loan, Relic, Captive' }, { offers: 5, bundle: [12, 32], kinds: 'Supply, Loan, Relic, Captive' },
];
const MAX_MULT = 1.9; // P.contracts.maxMult: under the Market's 2x, so buying at the Market to sell here never pays
console.log('\n| Level | Tier | Side incomes a week | Offers a week | Surplus an offer (S) | Supply bundle today (WP) | Supply price multiplier | Supply bundle at 1.5x (WP) | Loan fee (merc weeks) | Relic / Captive buyer: premium over the floor (WP) |\n|---|---|---|---|---|---|---|---|---|---|');
for (const L of [1, 2, 6, 7, 11, 12, 16, 17, 21]) {
  const tier = TIER_START.filter(t => L >= t).length, o = OFFICE[tier - 1], wq = Object.keys(QUEST).filter(d => tier >= QUEST_FROM[d]).reduce((a, d) => (quest(d, L).expected > quest(a, L).expected ? d : a));
  const side = SIDE_PEG * quest(wq, L).expected, S = side / o.offers, mid = (o.bundle[0] + o.bundle[1]) / 2, mult = 1 + S / mid;
  console.log(`| ${L} | T${tier} | ${f(side)} | ${o.offers} | ${f(S)} | ${o.bundle.join('-')} | ${f(mult, 2)}x${mult > MAX_MULT ? ' (over the 1.9 cap)' : ''} | ${f(S / 0.5)} | ${tier < 2 ? '-' : f(1 + S / P(L), 2)} | ${tier < 2 ? '-' : `+${f(S)}`} |`);
}

// ---- purchase prices by tier (designer: "i think you should derive it at the middle. for example, T1 is level 1-5 right? so pick elvel 3.") ----
// one price a tier: progress WP a week / purchases a week at the tier's middle level (T1 runs Lv 1-6: Lv 3, the designer's pick; T2 7-11: 9; T3 12-16: 14; T4 17-21: 19)
const MID = [3, 9, 14, 19];
console.log('\n| Tier | Priced at Lv | Progress WP a week | Purchases a week | Price of a purchase (WP) | (gold) |\n|---|---|---|---|---|---|');
MID.forEach((L, i) => {
  const tier = i + 1, wq = Object.keys(QUEST).filter(d => tier >= QUEST_FROM[d]).reduce((a, d) => (quest(d, L).expected > quest(a, L).expected ? d : a));
  const progress = (1 + SIDE_PEG) * quest(wq, L).expected, price = progress / PURCHASES[i];
  console.log(`| T${tier} | ${L} | ${f(progress)} | ${f(PURCHASES[i], 2)} | ${f(price)} | ${Math.round(price * 10)} |`);
});
