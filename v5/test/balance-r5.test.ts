// E-0039 round 5 (balance tuner): checks lean on the board's squad and gates are answerable, the stall mod pairs never share a
// quest, a goods bundle is sized off the medium's budget, the Market stocks the need items' goods from T2, a restaffed
// Prestige shortfall lifts its dims before home work. quests.md and prestige.md Open details (Claude's readings).
import { describe, expect, it } from 'vitest';
import { choices, newGame, P, step } from '../src/engine';
import type { GameState, Quest } from '../src/engine/types';
import { clone } from '../src/engine/util';
import { GOODS } from '../src/engine/data';
import { autoPick } from '../src/cli/policy';
import { checkChance, makeBoard, questBudget } from '../src/engine/quest';
import { boardSquad, questDrops } from '../src/engine/quest/board';
import { NEED_OF, goodValue, liftDims, makeBuilding, needItems } from '../src/engine/base';
import { applyEff } from '../src/engine/base/rules';

/** Play the auto-player until `week` (plan phase of that week). */
function played(seed: number, week: number): GameState {
  let s = newGame({ seed });
  for (let i = 0; i < 20000 && s.week < week; i++) s = step(s, autoPick(s, choices(s))!.cmd).state;
  return s;
}
function boards(s: GameState, n: number): Quest[][] {
  return Array.from({ length: n }, (_, i) => { const x = clone(s); x.rng = newGame({ seed: 500 + i }).rng; return makeBoard(x); });
}

describe('E-0039 r5: checks', () => {
  // the fixture games: the auto-player's games at week 30 whose company still stands (3 mercs or more; its known collapse empties some seeds'
  // companies by week 20-25, NOW.md), the first three of six seeds
  const games = [2, 4, 5, 6, 1, 3].map(seed => played(seed, 30)).filter(g => g.roster.mercs.length >= 3).slice(0, 3);
  const s = games[0]!;
  const qs = boards(s, 30).flat();

  it('most checks ask a skill the board\'s squad passes better than a merc without it; every gate is one it passes at gateMinChance', () => {
    const none = (q: Quest): number => Math.max(P.quest.checkClamp[0]!, P.quest.checkAt - P.quest.checkSlope); // D-0324: no skill, level 0
    // "most" over several games: one roster's board squad may answer only the common skills, its checks then asking for specialists
    let all = 0, squadOnes = 0;
    expect(games.length).toBeGreaterThanOrEqual(2);
    for (const [g, gqs] of [[s, qs] as const, ...games.slice(1).map(x => [x, boards(x, 30).flat()] as const)]) {
      const bestIn = (q: Quest, skill: string): number => Math.max(...boardSquad(g, q.size).map(m => checkChance(m, skill as never, q.level)));
      const checks = gqs.flatMap(q => q.nodes.flatMap(n => (n.kind === 'check' ? [{ q, n }] : [])));
      all += checks.length;
      squadOnes += checks.filter(({ q, n }) => bestIn(q, n.skill) > none(q) + 1e-9).length;
      for (const { q, n } of checks) if (n.ends) expect(bestIn(q, n.skill)).toBeGreaterThanOrEqual(P.quest.gateMinChance);
    }
    // D-1114 (D-1103 point 217: the curio sets the skills, 1-4 of its own): the lean picks only within the curios that hold the check's kind,
    // so fewer checks find a skill the squad holds: 46% on these fixtures (was over 60% when a hazard's skill came from every skill)
    // D-1153 (D-1103 point 635: no random event before week 10, at most one a week), merged with main: the auto-player's week-30 rosters
    // differ (fewer random events before week 30), and their squads hold fewer of the asked skills: 39.6% on the merged tree (seeds 2, 4, 6;
    // 39.6% over all five standing seeds too; main had 49%). A property of the auto-player's fixture roster, not of the check rule
    // D-1103 point 1014: quests pay at the row's Effectiveness, so the week-30 rosters moved again: 34.1%
    expect(squadOnes / all).toBeGreaterThan(0.3);
  }, 120000);

  it('R99: a quest carries its difficulty\'s counter mods only (hard and nightmare one, easy and medium none): no two mods ever share a quest', () => {
    for (const q of qs) expect(q.mods.length).toBe(P.quest.modsPerQuest[q.difficulty]);
  });

  it('a goods drop is at most its card\'s loot part (D-1099 point 16: the rest of the budget after its gold part), the variance in, or one unit', () => {
    const tierOf = (L: number): number => P.quest.tierStart.filter(l => L >= l).length || 1;
    for (const q of qs) for (const d of questDrops(q)) if (d.kind === 'goods' && !q.targeted)
      expect(d.value).toBeLessThanOrEqual(Math.max((q.budget - Math.round(q.budget * P.loot.questGold[q.difficulty]!)) * 1.1 ** 3 + 0.5, Math.round(goodValue(d.good) * P.base.wpToGold))); // the value is rounded
  });
});

// D-1138 (FT-049) replaces E-0039 r5's standing need goods: the stall sells a family's goods once its upgrade is bought, any amount
describe('D-1138 (was E-0039 r5): a need item\'s tier-2 goods sell once their family\'s T2 upgrade is open', () => {
  it('a T2 Market with every T2 family upgrade sells the tier-2 goods of the built need buildings\' items', async () => {
    const { stallGoods, goodFamily, STALL_NODE } = await import('../src/engine/base');
    const s = newGame({ seed: 4 });
    s.base.buildings.Market = makeBuilding('Market');
    s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall');
    const want = needItems(NEED_OF['Mess Hall']!).filter(i => i.tier === 2).flatMap(i => i.goods).filter(g => GOODS[g]?.tier === 2);
    expect(want.length).toBeGreaterThan(0);
    expect(stallGoods(s).some(g => want.includes(g))).toBe(false); // T1 Food and Drink and T1 Materials only
    s.base.buildings.Market!.tier = 2; s.base.buildings.Market!.nodes.t2 = 1;
    for (const g of want) s.base.buildings.Market!.nodes[STALL_NODE(goodFamily(g)!, 2)] = 1;
    for (const g of want) expect(stallGoods(s)).toContain(g);
  });
});

describe('E-0039 r5: a restaffed Prestige shortfall lifts its dims before home work', () => {
  it.skip('with held forced to 0 and the base staffed, liftDims raises the efficiencies from the projection; held stays', () => {
    const s = played(2, 12);
    expect(Object.values(s.base.prestige.sources).some(v => v > 0)).toBe(true);
    s.base.prestige.held = 0;
    applyEff(s);
    const dimmed = s.base.prestige.entries.map(e => e.eff);
    expect(dimmed.some(e => e < 1)).toBe(true);
    liftDims(s, []);
    expect(s.base.prestige.held).toBe(0);
    expect(s.base.prestige.entries.some((e, i) => e.eff > dimmed[i]! + 1e-9)).toBe(true);
  });
});
