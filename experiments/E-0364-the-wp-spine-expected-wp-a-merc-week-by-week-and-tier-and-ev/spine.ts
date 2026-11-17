// E-0364: the WP spine and every budget as a share of it, from the engine's own numbers (P, the ported data, the tree's cost
// functions). No game is played. The only inputs that are not the engine's are the two budget columns marked BUDGET below.
//   cd v5 && npx tsx ../experiments/E-0364-*/spine.ts > ../experiments/E-0364-*/spine-out.md
import { P } from '../../v5/src/engine/params';
import { BUILDINGS, JOBS, LEDGER } from '../../v5/src/engine/data';
import { boostCost, buildCost, buildTier, goldLevelCost, goodValue, isDread, isHousing, isPrestigeBuilding, isProduction, itemDrawShare, needItems, nodeCost, treeOf, NEED_OF } from '../../v5/src/engine/base/tree';
import { questBudget } from '../../v5/src/engine/quest/board';

const G = P.base.wpToGold;
const W = (lv: number): number => P.base.wpBase + P.base.wpPerLevel * (lv - 1);
const r = (x: number, d = 2): string => (Number.isFinite(x) ? x.toFixed(d) : '-');
const pct = (x: number, d = 0): string => (Number.isFinite(x) ? `${(100 * x).toFixed(d)}%` : '-');
const row = (...c: (string | number)[]): void => console.log(`| ${c.join(' | ')} |`);
const head = (...c: string[]): void => { row(...c); row(...c.map(() => '---')); };
const LV = Array.from({ length: P.roster.maxLevel }, (_, i) => i + 1);

// ------------------------------------------------------------ the tier a level belongs to (D-0300's anchors: every need through T1 / T2 / T3 / T4 is about Lv 9 / 14 / 18 / 20)
const ANCHOR = [9, 14, 18, 20];
const tierOf = (lv: number): number => ANCHOR.findIndex(a => lv <= a) + 1;

// ------------------------------------------------------------ BUDGET 1: the expected Effectiveness a merc of a level band works at (all sources together; D-0921 point 2, D-0924)
// The starting point is the played game (played.ts, seed 1 x 120): mercs of Lv 1-9 worked at +10% (+2 to +18 by level), Lv 10-12 at
// +26 to +29%. The two late bands have no played read yet: +15 a band, then +10. A merc works in buildings about half a tier ahead of
// its own band, so the band's figure sits between two building tiers' (E_TIER).
const E_BUDGET = [0.10, 0.25, 0.40, 0.50];
const E_SPLIT: Record<string, number[]> = { // each source's part of the band's total, in points of Effectiveness
  'tier steps': [0.05, 0.10, 0.15, 0.15],
  'toggles (goods fed)': [0.05, 0.10, 0.15, 0.20],
  'gold levels or boosts': [0, 0.05, 0.05, 0.10],
  'relic': [0, 0, 0.05, 0.05],
};
// by BUILDING tier T1-T4: +15 a tier: the step's +5 and +10 from goods fed, gold levels or boosts and the relic
const E_TIER = [0, 0.15, 0.30, 0.45];
// ------------------------------------------------------------ BUDGET 2: the Job skill a merc level implies (see the sim below): the level a 2-star Job skill stands at when a
// home worker who has held one Job since joining reaches that merc level. Computed, not set.

// ------------------------------------------------------------ how a skill grows with the merc's level (engine: roster gainSkillXp, settleSkill, skillTop, skillRate)
const starCap = (star: number): number => (star >= 5 ? P.roster.maxLevel : Math.max(P.roster.starCap.floor, Math.round(P.roster.starCap.perStar * star + P.roster.starCap.plus)));
const rate = (star: number, lv: number): number => { const past = lv - starCap(star); return past >= 0 ? P.roster.pastCapXp[Math.min(past, P.roster.pastCapXp.length - 1)]! : 1; };
/** A unit from Lv 1, Morale always enough: merc XP `mercXp(level)` a week, `skillXp` a week in one skill of `star`. Returns, per merc level, the week it is reached and the skill's level then. */
function grow(mercXp: (lv: number) => number, skillXp: number, star: number, weeks = 2000): { week: number; skill: number }[] {
  const out: { week: number; skill: number }[] = []; let lv = 1, xp = 0, sl = 1, sx = 0;
  out[1] = { week: 0, skill: 1 };
  for (let w = 1; w <= weeks && lv < P.roster.maxLevel; w++) {
    xp += mercXp(lv);
    sx += skillXp * rate(star, sl);
    while (lv < P.roster.maxLevel && xp >= P.roster.xpToNext[lv]!) { xp -= P.roster.xpToNext[lv]!; lv++; out[lv] = { week: w, skill: sl }; }
    while (sl < lv && sx >= P.roster.skillXpToNext[sl]!) { sx -= P.roster.skillXpToNext[sl]!; sl++; }
    if (sl >= lv) sx = Math.min(sx, P.roster.skillXpToNext[sl]! * P.roster.xpBank);
    if (out[lv] && out[lv]!.week === w) out[lv]!.skill = sl;
  }
  return out;
}
const homeXp = (lv: number): number => P.roster.workXp * (1 + P.roster.workXpPerLevel * (lv - 1));
const questXp = (d: string) => (lv: number): number => P.roster.questXp[d]! * (1 + P.roster.questXpPerLevel * (lv - 1));
const home = [1, 1.5, 2, 2.5, 3, 5].map(st => ({ st, g: grow(homeXp, P.roster.skillXpWork, st) }));
const quester = grow(questXp('medium'), P.roster.skillXpFight * P.quest.length.medium!.fights, 3);
const SPINE_STAR = 2;
const spineSkill = (lv: number): number => home.find(h => h.st === SPINE_STAR)!.g[lv]?.skill ?? NaN;
const E = (lv: number): number => 1 + E_BUDGET[tierOf(lv) - 1]!;
const spine = (lv: number): number => W(spineSkill(lv)) * E(lv);
const wage = (lv: number): number => Math.round(P.roster.wagePerW * W(lv) * (1 + P.roster.wagePerLevel * (lv - 1)));

console.log('# E-0364 spine.ts: the spine and every budget against it (engine numbers of this checkout; BUDGET columns are this record\'s starting points)\n');

console.log('## 0. How a Job skill follows the merc level (a unit from Lv 1 that holds one Job; Morale never short)\n');
console.log(`Engine: a week of home work gives ${P.roster.workXp} x (1 + ${P.roster.workXpPerLevel} x (Lv - 1)) merc XP and ${P.roster.skillXpWork} XP in the Job's skill; a skill never passes the merc's level; past its star cap (${[1, 1.5, 2, 2.5, 3].map(s => `${s}★ Lv ${starCap(s)}`).join(', ')}, 5★ none) it earns ${P.roster.pastCapXp.join(' / ')} of the XP.\n`);
head('merc Lv', 'home weeks to reach it', ...home.map(h => `skill at ${h.st}★`), 'a quester (medium a week): weeks', 'its battle skill (3★)');
for (const lv of LV) row(lv, home[0]!.g[lv]?.week ?? '-', ...home.map(h => h.g[lv]?.skill ?? '-'), quester[lv]?.week ?? '-', quester[lv]?.skill ?? '-');

console.log('\n## 1. The spine: expected WP a merc of each level produces in a week of home work\n');
console.log(`spine = W(Job skill the level implies, at a ${SPINE_STAR}★ skill) x (1 + the tier's expected Effectiveness). Gross: nothing is taken off for the merc's wage, its baskets or a toggle's input.\n`);
head('Lv', 'tier', 'Morale needed', 'Job skill implied', 'W(Lv): the ceiling', 'W(skill)', 'expected Effectiveness (BUDGET)', '**spine WP a week**', 'in gold at the peg', 'wage (gold)', 'wage ÷ spine');
for (const lv of LV) row(lv, `T${tierOf(lv)}`, P.morale.forLevel[lv]!, spineSkill(lv), r(W(lv)), r(W(spineSkill(lv))), `+${pct(E_BUDGET[tierOf(lv) - 1]!)}`, `**${r(spine(lv))}**`, r(spine(lv) * G, 0), wage(lv), pct(wage(lv) / G / spine(lv)));
const S = ANCHOR.map(spine), ENTRY = [1, 10, 15, 19], SE = ENTRY.map(spine);
const mid = (t: number): number => { const a = ENTRY[t]!, b = ANCHOR[t]!; let s = 0; for (let l = a; l <= b; l++) s += spine(l); return s / (b - a + 1); };
const SM = [0, 1, 2, 3].map(mid);
const MIDL = [5, 12, 16, 20], SMD = MIDL.map(spine); // the tier's middle level: what "a tier-N merc" means below
console.log(`\nTier rows used below: the tier's anchor level Lv ${ANCHOR.join(' / ')} (spine ${S.map(x => r(x)).join(' / ')} WP), its first level Lv ${ENTRY.join(' / ')} (${SE.map(x => r(x)).join(' / ')}), the mean over its levels (${SM.map(x => r(x)).join(' / ')}), its middle level Lv ${MIDL.join(' / ')} (${SMD.map(x => r(x)).join(' / ')}): "a tier-N merc".`);

console.log('\n## 2. Effectiveness: the budget inside the spine, and what the engine offers at each building tier\n');
console.log(`Engine sources: tier step +${pct(P.base.tierStepMod)} each (T2-T4); a running output toggle +${pct(P.base.toggleMod)} (it draws goods worth ${pct(P.base.toggleInputShare)} of what it adds); relic +${pct(P.base.relicModPerPoint)} a score point, cap +${pct(P.base.relicModCap)}; gold level +${pct(P.base.goldBranch.pct)} (not production, not housing; a Prestige building at most ${P.base.goldBranch.prestigeCap} a step); output boost +${pct(P.base.boost.pct)} a copy for one good (production).\n`);
head('by merc level band (IN the spine)', 'Lv 1-9', 'Lv 10-14', 'Lv 15-18', 'Lv 19-20');
for (const [k, v] of Object.entries(E_SPLIT)) row(`BUDGET: ${k}`, ...v.map(x => `+${pct(x)}`));
row('**BUDGET: total**', ...E_BUDGET.map(x => `**+${pct(x)}**`));
console.log('');
head('by building tier', 'T1', 'T2', 'T3', 'T4');
row('BUDGET: expected total', ...E_TIER.map(x => `+${pct(x)}`));
row('of it the tier steps', ...[1, 2, 3, 4].map(t => `+${pct(P.base.tierStepMod * (t - 1))}`));
row('left for goods fed, gold levels or boosts, the relic', ...[1, 2, 3, 4].map(t => `+${pct(E_TIER[t - 1]! - P.base.tierStepMod * (t - 1))}`));
const togglesAt = (name: string, t: number): number => treeOf(name).filter(n => n.kind === 'toggle' && !n.item && n.tier <= t).length;
const engineMax = (name: string, t: number): number => P.base.tierStepMod * (t - 1) + P.base.toggleMod * togglesAt(name, t);
console.log('\nEach building with a worker Job: its ceiling on steps and toggles alone (every toggle bought and fed), and that ceiling less the budget (under 0: it cannot reach the budget without gold levels, boosts or a relic).\n');
head('building', 'group', 'T2 ceiling (toggles)', 'T3', 'T4', 'ceiling less budget T2 / T3 / T4 (points)', 'other source');
const groups: Record<string, number[][]> = {};
for (const b of LEDGER.buildings) {
  if (isHousing(b.name) || !(JOBS[b.name] ?? []).some(j => j.kind === 'worker')) continue;
  const mx = [2, 3, 4].map(t => engineMax(b.name, t));
  (groups[b.category] ??= []).push(mx);
  row(b.name, b.category, ...[2, 3, 4].map((t, i) => `+${pct(mx[i]!)} (${togglesAt(b.name, t)})`), mx.map((x, i) => `${x - E_TIER[i + 1]! >= -1e-9 ? '+' : ''}${r(100 * (x - E_TIER[i + 1]!), 0)}`).join(' / '), isProduction(b.name) ? 'boosts' : `gold levels${isPrestigeBuilding(b.name) ? ` (at most ${P.base.goldBranch.prestigeCap} a step)` : ''}`);
}
console.log('');
head('group (mean ceiling of its buildings)', 'T2', 'T3', 'T4');
for (const [k, v] of Object.entries(groups)) row(k, ...[0, 1, 2].map(i => `+${pct(v.reduce((a, x) => a + x[i]!, 0) / v.length)}`));
row('BUDGET', ...E_TIER.slice(1).map(x => `+${pct(x)}`));

console.log('\n## 3. Consumption: X per tier (D-0921 point 1) as a share of the spine\n');
head('tier', 'X: one item alone in its need, merc (WP a week)', 'share of a tier-N merc\'s spine (its middle level)', 'X thrall (a dread item alone)', 'every need to this tier, a merc (WP a week)', 'Morale points it gives', 'Morale the anchor level needs', 'share of the anchor level\'s spine', 'both dreads to this tier, a thrall (WP)', 'share of the same spine');
const basket = (need: string, t: number): { wp: number; pts: number } => {
  // D-0927 (E-0365): each item draws its own tier's X (a thrall's dread item dreadDraw x X); Terror points keep dreadFactor
  const its = needItems(need).filter(i => i.tier <= t), goods = its.filter(i => i.goods.length), f = isDread(need) ? P.morale.dreadFactor : 1, d = isDread(need) ? P.morale.dreadDraw : 1;
  const wp = goods.reduce((a, i) => a + d * itemDrawShare(i.goods[0]!, i.tier) * goodValue(i.goods[0]!), 0);
  return { wp, pts: its.reduce((a, i) => a + P.morale.itemPoints[i.tier - 1]! * f, 0) };
};
const NEEDS = Object.keys(LEDGER.needs), DREADS = Object.keys(LEDGER.dreads);
const full = [1, 2, 3, 4].map(t => NEEDS.reduce((a, n) => { const b = basket(n, t); return { wp: a.wp + b.wp, pts: a.pts + b.pts }; }, { wp: 0, pts: 0 }));
const fullD = [1, 2, 3, 4].map(t => DREADS.reduce((a, n) => { const b = basket(n, t); return { wp: a.wp + b.wp, pts: a.pts + b.pts }; }, { wp: 0, pts: 0 }));
for (let t = 1; t <= 4; t++) {
  const X = P.morale.itemWp[t - 1]!;
  row(`T${t}`, r(X, 3), pct(X / SMD[t - 1]!, 1), r(X * P.morale.dreadDraw, 3), r(full[t - 1]!.wp), full[t - 1]!.pts, P.morale.forLevel[ANCHOR[t - 1]!]!, pct(full[t - 1]!.wp / S[t - 1]!), r(fullD[t - 1]!.wp), pct(fullD[t - 1]!.wp / S[t - 1]!));
}
console.log(`\nA Morale point's weekly goods (the step from the tier below, WP a point): ${[1, 2, 3, 4].map(t => r((full[t - 1]!.wp - (t > 1 ? full[t - 2]!.wp : 0)) / (full[t - 1]!.pts - (t > 1 ? full[t - 2]!.pts : 0)), 4)).join(' / ')}.`);
console.log(`Upkeep by level (a merc at Lv L with every need served to its tier, goods + wage, as a share of its spine):\n`);
head('Lv', 'basket (WP)', 'wage (WP)', 'together', 'share of spine', 'left of the spine (WP)');
for (const lv of [1, 5, 9, 10, 12, 14, 15, 18, 19, 20]) { const b = full[tierOf(lv) - 1]!.wp, w = wage(lv) / G; row(lv, r(b), r(w), r(b + w), pct((b + w) / spine(lv)), r(spine(lv) - b - w)); }

console.log('\n## 4. Quests: pay a goer-week against the spine (principle 8)\n');
console.log(`Engine: budget (WP) = size x difficulty (${Object.entries(P.quest.budgetDifficulty).map(([k, v]) => `${k} ${v}`).join(', ')}) x W(min(quest level, ${P.quest.budgetLevelCap})) x (1 + ${P.quest.budgetPerLevel} x (level - 1)) x (1 + ${P.quest.budgetPerStar} x (star - 1)). A card's level is the world level ${Object.entries(P.quest.levelOffset).map(([k, v]) => `${k} ${v >= 0 ? '+' : ''}${v}`).join(', ')}. The multiple below is the 1★ budget a goer (squad of 3) ÷ the spine of a merc at the WORLD level.\n`);
head('world Lv', 'spine', 'easy: WP a goer', 'x spine', 'medium', 'x spine', 'hard', 'x spine', 'nightmare', 'x spine', 'level term alone', 'W cap alone');
for (const lv of [1, 3, 5, 7, 9, 10, 12, 14, 15, 16, 18, 20]) {
  const cells: string[] = [];
  for (const d of ['easy', 'medium', 'hard', 'nightmare']) { const ql = Math.max(1, lv + P.quest.levelOffset[d]!), b = questBudget(3, d as never, ql, 1) / G / 3; cells.push(r(b, 1), r(b / spine(lv), 1)); }
  row(lv, r(spine(lv)), ...cells, r(1 + P.quest.budgetPerLevel * (lv - 1)), r(W(Math.min(lv, P.quest.budgetLevelCap)) / W(lv)));
}

console.log('\nPer goer at 1★, in gold (the card\'s own level; balance.md "Quests"):\n');
const QL = [1, 3, 5, 7, 9, 12, 14, 16, 18, 20];
head('Quest level', ...QL.map(String));
for (const d of ['easy', 'medium', 'hard', 'nightmare']) row(d, ...QL.map(l => r(questBudget(3, d as never, l, 1) / 3, 0)));
console.log(`\nThe squad's pay a week against the company's wages (paper: a squad of 3 on the medium card at the world level, 1★; the company at the manpower limit of the rungs a company holds by then is not known on paper, so wages are for 10 / 15 / 20 / 24 mercs at that level):\n`);
head('world Lv', 'medium quest, squad of 3 (gold)', 'wages of 10 mercs at that Lv', '15', '20', '24', 'wages of 15 ÷ the medium quest');
for (const lv of [5, 9, 10, 12, 14, 15, 18, 20]) { const q = questBudget(3, 'medium' as never, lv, 1); row(lv, r(q, 0), ...[10, 15, 20, 24].map(n => n * wage(lv)), pct(15 * wage(lv) / q)); }

console.log('\n## 5. Prices: goods in merc-weeks (mw) of a tier-N merc\'s spine, gold in medium quests of a squad of 3 at that level (Prestige apart: it is held, not spent)\n');
const MQ = MIDL.map(l => questBudget(3, 'medium' as never, l, 1)); // a squad of 3's medium quest at the tier's middle level, 1★, gold
const mw = (wp: number, gold: number, t: number): string => `${r(wp, 1)} WP + ${r(gold, 0)} g = ${r(wp / SMD[t - 1]!, 1)} mw + ${r(gold / MQ[t - 1]!, 2)} quests (all at the peg: ${r((wp + gold / G) / SMD[t - 1]!, 1)} mw)`;
head('price', 'T1', 'T2', 'T3', 'T4');
const c = P.base.cost;
row('Build', ...[1, 2, 3, 4].map(t => mw(c.build![t - 1]![0], c.build![t - 1]![1], t)));
row('tier step (to this tier)', '-', ...[2, 3, 4].map(t => `${mw(c.tierStep![t - 1]![0], c.tierStep![t - 1]![1], t)} + ◆${P.prestige.tierStep[t - 1]}`));
row('other node (yield, toggle, special)', ...[1, 2, 3, 4].map(t => `${mw(c.other![t - 1]![0], c.other![t - 1]![1], t)} + ◆${P.prestige.otherNode[t - 1]}`));
row('worker slot, room or cell (first copy)', ...[1, 2, 3, 4].map(t => mw(c.slot![t - 1]![0], c.slot![t - 1]![1], t)));
row('first bought tile', ...[1, 2, 3, 4].map(t => mw(0, P.base.tile.gold[t - 1]!, t)));
row(`tile 5 (x${P.base.tile.growth} a tile)`, ...[1, 2, 3, 4].map(t => mw(0, P.base.tile.gold[t - 1]! * P.base.tile.growth ** 4, t)));
row(`slot copy 3 (x${P.base.slotCopyGrowth} a copy)`, ...[1, 2, 3, 4].map(t => mw(c.slot![t - 1]![0] * P.base.slotCopyGrowth ** 2, c.slot![t - 1]![1] * P.base.slotCopyGrowth ** 2, t)));
row('a tier-N merc\'s spine; a medium quest for a squad of 3 there', ...SMD.map((x, i) => `${r(x)} WP; ${r(MQ[i]!, 0)} g`));
void buildCost; void buildTier; void nodeCost; void BUILDINGS; void isPrestigeBuilding; void isProduction; void NEED_OF;

console.log('\n## 6. Ways to buy more output: weeks to pay back (the extra WP a week each adds for a worker on the tier\'s spine)\n');
head('purchase', 'adds', 'T1', 'T2', 'T3', 'T4');
const bare = MIDL.map(l => W(spineSkill(l)));
row('a tile (first bought), if a worker\'s work has no tile', '1 WP of work a week x E', ...[1, 2, 3, 4].map(t => `${r(P.base.tile.gold[t - 1]! / G / (1 * (1 + E_BUDGET[t - 1]!)), 1)} wk`));
row('an output toggle (node price; one worker; net of its input)', `+${pct(P.base.toggleMod)} of the work, half back as input`, '-', ...[2, 3, 4].map(t => `${r((c.other![t - 1]![0] + c.other![t - 1]![1] / G) / (bare[t - 1]! * P.base.toggleMod * (1 - P.base.toggleInputShare)), 0)} wk`));
row('the same with 3 workers', '', '-', ...[2, 3, 4].map(t => `${r((c.other![t - 1]![0] + c.other![t - 1]![1] / G) / (3 * bare[t - 1]! * P.base.toggleMod * (1 - P.base.toggleInputShare)), 0)} wk`));
row('a tier step alone (one worker)', `+${pct(P.base.tierStepMod)}`, '-', ...[2, 3, 4].map(t => `${r((c.tierStep![t - 1]![0] + c.tierStep![t - 1]![1] / G) / (bare[t - 1]! * P.base.tierStepMod), 0)} wk`));
row('gold level 1 (one worker)', `+${pct(P.base.goldBranch.pct)}`, ...[1, 2, 3, 4].map(t => `${r(goldLevelCost(0).gold / G / (bare[t - 1]! * P.base.goldBranch.pct), 0)} wk`));
row('gold level 6 (one worker)', `+${pct(P.base.goldBranch.pct)}`, ...[1, 2, 3, 4].map(t => `${r(goldLevelCost(5).gold / G / (bare[t - 1]! * P.base.goldBranch.pct), 0)} wk`));
row('output boost 1 (one worker, all on that good)', `+${pct(P.base.boost.pct)} + ◆${boostCost('wood', 0).prestige}`, ...[1, 2, 3, 4].map(t => `${r(boostCost('wood', 0).gold / G / (bare[t - 1]! * P.base.boost.pct), 0)} wk`));
row('a worker slot (first copy) + the merc in it', 'a whole spine', ...[1, 2, 3, 4].map(t => `${r((c.slot![t - 1]![0] + c.slot![t - 1]![1] / G) / SMD[t - 1]!, 1)} wk`));

console.log('\n## 7. Gold: wages, the Forge, the Market, healing, loans, contracts\n');
head('what', 'engine', 'in spine terms');
row('the Market, goods', `${P.quest.marketMarkup} x value`, `a WP of goods costs ${P.quest.marketMarkup} WP of gold: a merc-week of hard quest pay at the world level buys ${[5, 10, 15, 20].map(l => `${r(questBudget(3, 'hard' as never, l + 1, 1) / G / 3 / P.quest.marketMarkup / spine(l), 1)}`).join(' / ')} merc-weeks of home goods at Lv 5 / 10 / 15 / 20`);
row('Supply buyer', `${P.contracts.supplyMult} x value (at most ${P.contracts.maxMult})`, `a merc-week of home goods sold pays ${P.contracts.supplyMult} spines of gold`);
row('Merc loan', `W(level) x ${G} x ${P.contracts.loanFeeMult}`, `${[5, 10, 15, 20].map(l => r(W(l) * P.contracts.loanFeeMult / spine(l), 2)).join(' / ')} spines at Lv 5 / 10 / 15 / 20 (medium quest: see section 4)`);
row('healing fee, an injury', `${P.roster.healFee.base} + ${P.roster.healFee.perLevel} x Lv gold`, `${[5, 10, 15, 20].map(l => r((P.roster.healFee.base + P.roster.healFee.perLevel * l) / G / spine(l), 2)).join(' / ')} merc-weeks at Lv 5 / 10 / 15 / 20`);
row('forge cost (1★ / 3★ / 5★ Material at its level)', `${P.forge.cost.base} x (1 + ${P.forge.cost.perLevel}(L - 1)) x ${P.forge.cost.perStar}^(★ - 1)`, `${[[5, 1], [10, 3], [15, 3], [20, 5]].map(([l, st]) => `Lv ${l} ${st}★ ${r(P.forge.cost.base * (1 + P.forge.cost.perLevel * (l! - 1)) * P.forge.cost.perStar ** (st! - 1), 0)} g = ${r(P.forge.cost.base * (1 + P.forge.cost.perLevel * (l! - 1)) * P.forge.cost.perStar ** (st! - 1) / G / spine(l!), 1)} mw`).join(' · ')}`);
row('Unknown value R(1★ / 3★, L)', `${P.quest.unknownValue.base} x ${P.quest.unknownValue.perHalfStar}^(half stars) x (1 + ${P.quest.unknownValue.perLevel}(L - 1))`, `${[5, 10, 15, 20].map(l => { const R = (st: number): number => P.quest.unknownValue.base * P.quest.unknownValue.perHalfStar ** ((st - 1) * 2) * (1 + P.quest.unknownValue.perLevel * (l - 1)); return `Lv ${l}: ${r(R(1) / G / spine(l), 1)} / ${r(R(3) / G / spine(l), 1)} mw`; }).join(' · ')}`);
row('decay a week', `gold ${pct(P.base.decay.gold, 2)}, goods ${pct(P.base.decay.goods, 2)}, perishable ${pct(P.base.decay.perishable, 2)}`, 'a stock settles at surplus ÷ rate');

console.log('\n## 8. Prestige: held, not spent\n');
console.log(`Engine: a Prestige building holds ${P.prestige.buildingPerW} x its work. A Prestige hand on the spine holds ${MIDL.map((l, i) => `${r(P.prestige.buildingPerW * SMD[i]!, 0)} at Lv ${l}`).join(', ')} (anchor levels: ${S.map(x => r(P.prestige.buildingPerW * x, 0)).join(' / ')}).\n`);
head('cost', 'Prestige held', 'share of what one Prestige hand holds, a tier-1 / 2 / 3 / 4 merc');
const ph = (p: number): string => SMD.map(x => pct(p / (P.prestige.buildingPerW * x))).join(' / ');
row('tier step to T2 / T3 / T4', P.prestige.tierStep.slice(1).join(' / '), P.prestige.tierStep.slice(1).map((p, i) => pct(p / (P.prestige.buildingPerW * SMD[i + 1]!))).join(' / ') + ' (at its own tier)');
row('other node T1 / T2 / T3 / T4', P.prestige.otherNode.join(' / '), P.prestige.otherNode.map((p, i) => pct(p / (P.prestige.buildingPerW * SMD[i]!))).join(' / ') + ' (at its own tier)');
row('Morale research, first / sixth', `${P.prestige.research.moraleBase} / ${P.prestige.research.moraleBase + 5 * P.prestige.research.moraleStep}`, ph(P.prestige.research.moraleBase));
row('Prestige research, first / seventh', `${P.prestige.research.prestigeBase} / ${P.prestige.research.prestigeBase + 6 * P.prestige.research.prestigeStep}`, ph(P.prestige.research.prestigeBase + 6 * P.prestige.research.prestigeStep) + ' (the seventh)');
const rung = (k: number): number => P.prestige.ladder.first + P.prestige.ladder.linear * k + P.prestige.ladder.quad * k * k + (k >= 1 ? P.prestige.ladder.afterFirst : 0);
console.log(`\nThe ladder: rung k at ${P.prestige.ladder.first} + ${P.prestige.ladder.linear}k + ${P.prestige.ladder.quad}k² (+${P.prestige.ladder.afterFirst} from rung 1). In Prestige hands on the spine:\n`);
head('rung', 'held', 'hands at Lv 5', 'at Lv 10', 'at Lv 15', 'at Lv 20', 'manpower limit then');
for (const k of [0, 5, 10, 20, 30, 40, 50, 60]) row(k, r(rung(k), 0), ...[5, 10, 15, 20].map(l => r(rung(k) / (P.prestige.buildingPerW * spine(l)), 1)), r(P.prestige.manpower.base + P.prestige.manpower.perRung * (k + 1), 1));
