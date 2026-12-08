// D-1068, D-1095, D-1099 point 5: the Captive Market, the Inn for captives: built (T2 price, under the Prison) it opens selling captives (at
// half their price, D-1094 point 13); a staffed Trafficker brings one captive Unknown each week, free, its star drawn on the loot odds with
// the Market's Effectiveness as increased rarity; its Wanted and Kin notices mirror the Inn's for captives.
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, step } from '../src/engine';
import { CAPTIVE_MARKET, KIN_NODE, buildCost, buildTier, makeBuilding, treeOf, nodeCost } from '../src/engine/base';
import { BUILDINGS, JOBS, RESEARCH_NODES } from '../src/engine/data';
import { INN_SEEK_NODE, buildingTicketOdds, captiveMarketTicket, meanTicketStar, newMerc, newTicket, sellables } from '../src/engine/roster';
import { nextWeekQuest } from '../src/engine/quest';
import { minStar } from '../src/engine/roster/tickets';
import type { GameState } from '../src/engine/types';

/** A base with the Prison (the pens) and, with `market`, the Captive Market staffed at `work`, on its card in the plan phase. */
function base(market = true, work = 1, seed = 21): GameState {
  const s = newGame({ seed });
  s.phase = 'plan';
  s.base.buildings.Prison = makeBuilding('Prison');
  if (market) { s.base.buildings[CAPTIVE_MARKET] = makeBuilding(CAPTIVE_MARKET); s.base.output[CAPTIVE_MARKET] = work; if (work > 0) s.base.buildings[CAPTIVE_MARKET]!.jobs[0]!.workers = [s.roster.mercs[0]!.id]; } // D-1103 point 1251: a Trafficker at work
  s.screen = { name: 'building', id: CAPTIVE_MARKET };
  return s;
}
const play = (s: GameState, id: string): GameState => {
  const c = choices(s).find(x => x.id === id);
  expect(c, id).toBeTruthy();
  const r = step(s, c!.cmd);
  expect(r.events.filter(e => e.t === 'error')).toEqual([]);
  return r.state;
};

describe('D-1068: the Captive Market', () => {
  it('a Captives building under the Prison, built at the tier-2 price, with one mercs-only Trafficker (Leadership, D-1103 point 561) and the Inn\'s notices', () => {
    expect(BUILDINGS[CAPTIVE_MARKET]!.category).toBe('Captives');
    expect(RESEARCH_NODES[CAPTIVE_MARKET]!.parents).toEqual(['Prison']);
    expect(buildTier(CAPTIVE_MARKET)).toBe(1); // D-1170 (D-1103 point 678): the captive buildings open at T1 (was 2)
    expect(buildCost(CAPTIVE_MARKET).gold).toBe(P.base.cost.half![0]![1]); // D-1165: a build is TX, here T1
    expect(JOBS[CAPTIVE_MARKET]).toMatchObject([{ name: 'Trafficker', skill: 'Leadership', max: 2, who: 'merc', kind: 'worker' }]);
    const ids = treeOf(CAPTIVE_MARKET).map(n => n.id);
    for (const id of [INN_SEEK_NODE, KIN_NODE, 'special:Sharp notice', 'special:Exact notice']) expect(ids).toContain(id);
    expect(nodeCost(CAPTIVE_MARKET, treeOf(CAPTIVE_MARKET).find(n => n.id === KIN_NODE)!, 0).prestige).toBe(0);
  });

  it('captives sell only once it stands (pens, met captives, captive Unknowns); thralls and Materials as before', () => {
    const s = base(false);
    s.roster.pens.push(newMerc(s, { captive: true }));
    s.roster.tickets.push(newTicket(s, 'captive', 1, 3, 'quest'));
    expect(sellables(s).filter(x => x.kind === 'captive' || x.kind === 'ticket')).toEqual([]);
    s.base.buildings[CAPTIVE_MARKET] = makeBuilding(CAPTIVE_MARKET);
    expect(sellables(s).filter(x => x.kind === 'captive').length).toBe(1);
    expect(sellables(s).filter(x => x.kind === 'ticket').length).toBe(1);
  });

  it('D-1095: a staffed Trafficker brings one captive Unknown each week, free; nothing unstaffed or without pens; no buy step', () => {
    expect(captiveMarketTicket(base(true, 0))).toBeNull();
    const np = base(true, 3);
    delete np.base.buildings.Prison;
    expect(captiveMarketTicket(np)).toBeNull();
    const s = base(true, 3), gold = s.gold, n = s.roster.tickets.length;
    nextWeekQuest(s, []);
    const got = s.roster.tickets.slice(n);
    expect(got.map(t => [t.kind, t.from])).toEqual([['captive', 'captiveMarket']]);
    expect(s.gold).toBe(gold);
    expect(choices(s).some(c => c.id === 'cmb' || c.id === 'cmp')).toBe(false);
    expect((s.quest as unknown as Record<string, unknown>).captiveSale).toBeUndefined();
  });

  it('D-1099 point 5: its Effectiveness is the ticket\'s increased rarity on the loot odds (the captive row: 1★ at Common+, 5★ from Legendary+, D-1103 point 1115), never more tickets', () => {
    const mean = (ir: number): number => buildingTicketOdds('captive', ir).reduce((a, [st, p]) => a + st * p, 0);
    const odds = buildingTicketOdds('captive', 0);
    expect(odds.reduce((a, [, p]) => a + p, 0)).toBeCloseTo(1, 9);
    expect(odds[0]![0]).toBe(1);
    expect(odds.at(-1)![0]).toBeLessThanOrEqual(5);
    expect(mean(2.5)).toBeGreaterThan(mean(0) + 0.05);
    expect(meanTicketStar('captive', 1)).toBeCloseTo(mean(1), 9);
    // D-1103 point 1115: the captive row sits where the recruit row does: the same mean star
    expect(meanTicketStar('recruit', 0)).toBeCloseTo(meanTicketStar('captive', 0), 9);
  });

  it('its Wanted notice leans its captives to the named skill; its Kin notice leans its own captives, or every captive Unknown', () => {
    const s = base(true, 2);
    const cm = s.base.buildings[CAPTIVE_MARKET]!;
    cm.nodes[INN_SEEK_NODE] = 1;
    let r = play(s, 'sk' + (choices(s).find(c => c.cmd.t === 'innSeek' && c.cmd.skill === 'Cooking')!.id.slice(2)));
    expect(captiveMarketTicket(r)!.leans).toContainEqual({ group: 'Skill', name: 'Cooking', star: minStar('Cooking'), strength: P.quest.innSeekStrength });
    r.base.buildings[CAPTIVE_MARKET]!.nodes.t2 = 1;
    r.base.buildings[CAPTIVE_MARKET]!.nodes[KIN_NODE] = 1;
    r = play(r, 'gd1');
    const g = r.base.buildings[CAPTIVE_MARKET]!.kin!.genders[0]!;
    const has = (from: 'captiveMarket' | 'quest', kind: 'captive' | 'recruit' = 'captive') => newTicket(r, kind, 1, 1, from).leans.some(l => l.kind === 'gender' && l.name === g && l.strength === 'likely');
    expect(has('captiveMarket')).toBe(true);
    expect(has('quest')).toBe(false);
    r = play(r, 'ksa');
    expect(has('quest')).toBe(true);
    expect(has('quest', 'recruit')).toBe(false); // the Inn's notice leans recruits; this one captives
  });
});
