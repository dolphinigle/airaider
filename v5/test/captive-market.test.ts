// D-1068: the Captive Market, the Inn for captives: built (T2 price, under the Prison) it opens selling captives and the Contracts
// Office's Captive buyers; a staffed Trafficker puts one captive Stranger up for sale each week at what it sells for (no markup), its quality
// from the Inn's rows at the Trafficker's work; its Wanted and Kin notices mirror the Inn's for captives.
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, step } from '../src/engine';
import { CAPTIVE_MARKET, KIN_NODE, buildCost, buildTier, makeBuilding, treeOf, nodeCost } from '../src/engine/base';
import { BUILDINGS, JOBS, RESEARCH_NODES } from '../src/engine/data';
import { INN_SEEK_NODE, captiveSale, newMerc, newTicket, sellables, ticketValue } from '../src/engine/roster';
import { dealBoard, standingBuyers } from '../src/engine/contracts';
import { nextWeekQuest } from '../src/engine/quest';
import { renderScreen } from '../src/cli/screen';
import { minStar } from '../src/engine/roster/tickets';
import type { CaptiveOffer, GameState } from '../src/engine/types';

/** A base with the Prison (the pens) and, with `market`, the Captive Market staffed at `work`, on its card in the plan phase. */
function base(market = true, work = 1, seed = 21): GameState {
  const s = newGame({ seed });
  s.phase = 'plan';
  s.base.buildings.Prison = makeBuilding('Prison', 11);
  if (market) { s.base.buildings[CAPTIVE_MARKET] = makeBuilding(CAPTIVE_MARKET, 12); s.base.output[CAPTIVE_MARKET] = work; }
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
  it('a Captives building under the Prison, built at the tier-2 price, with one mercs-only Trafficker (Negotiation) and the Inn\'s notices', () => {
    expect(BUILDINGS[CAPTIVE_MARKET]!.category).toBe('Captives');
    expect(RESEARCH_NODES[CAPTIVE_MARKET]!.parents).toEqual(['Prison']);
    expect(buildTier(CAPTIVE_MARKET)).toBe(2);
    expect(buildCost(CAPTIVE_MARKET).gold).toBe(P.base.cost.build![1]![1]);
    expect(JOBS[CAPTIVE_MARKET]).toMatchObject([{ name: 'Trafficker', skill: 'Negotiation', max: 1, who: 'merc', kind: 'worker' }]);
    const ids = treeOf(CAPTIVE_MARKET).map(n => n.id);
    for (const id of [INN_SEEK_NODE, KIN_NODE, 'special:Sharp notice', 'special:Exact notice']) expect(ids).toContain(id);
    expect(nodeCost(CAPTIVE_MARKET, treeOf(CAPTIVE_MARKET).find(n => n.id === KIN_NODE)!, 0).prestige).toBe(0);
  });

  it('captives sell only once it stands (pens, met captives, captive Unknowns); thralls and Materials as before', () => {
    const s = base(false);
    s.roster.pens.push(newMerc(s, { captive: true }));
    s.roster.tickets.push(newTicket(s, 'captive', 1, 3, 'quest'));
    expect(sellables(s).filter(x => x.kind === 'captive' || x.kind === 'ticket')).toEqual([]);
    s.base.buildings[CAPTIVE_MARKET] = makeBuilding(CAPTIVE_MARKET, 12);
    expect(sellables(s).filter(x => x.kind === 'captive').length).toBe(1);
    expect(sellables(s).filter(x => x.kind === 'ticket').length).toBe(1);
  });

  it('the Contracts Office deals and keeps Captive buyers only once it stands', () => {
    const s = base(false);
    s.base.buildings['Contracts Office'] = makeBuilding('Contracts Office', 13);
    const o = s.base.buildings['Contracts Office']!; o.nodes.t2 = 1; o.nodes.t3 = 1; o.tier = 3;
    const b = s.roster.mercs[1]!;
    b.skills.Negotiation = { star: 3, level: 3, xp: 0 };
    o.jobs[0]!.workers = [b.id];
    s.base.output['Contracts Office'] = 1.5;
    s.roster.pens.push(newMerc(s, { captive: true }));
    const dealt = (x: GameState): number => { let n = 0; for (let i = 0; i < 40; i++) { x.week += 1; dealBoard(x, []); n += (x.contracts?.offers ?? []).filter(o => o.kind === 'captive').length; } return n; };
    expect(dealt(s)).toBe(0);
    s.base.buildings[CAPTIVE_MARKET] = makeBuilding(CAPTIVE_MARKET, 12);
    const t = structuredClone(s);
    expect(dealt(t)).toBeGreaterThan(0);
    const open = (t.contracts!.offers.filter(o => o.kind === 'captive') as CaptiveOffer[]).map(o => ({ ...o, until: t.week + 5, status: 'open' as const }));
    t.contracts!.offers = open;
    expect(standingBuyers(t, t.week).length).toBe(open.length);
    delete t.base.buildings[CAPTIVE_MARKET];
    expect(standingBuyers(t, t.week)).toEqual([]);
  });

  it('a staffed Trafficker puts one captive up for sale each week at its sale value; nothing unstaffed or without pens', () => {
    expect(captiveSale(base(true, 0))).toBeNull();
    const np = base(true, 3);
    delete np.base.buildings.Prison;
    expect(captiveSale(np)).toBeNull();
    const s = base(true, 3);
    nextWeekQuest(s, []);
    const w = s.quest.captiveSale!;
    expect(w.ticket!.kind).toBe('captive');
    expect(w.ticket!.from).toBe('captiveMarket');
    expect(w.price).toBe(ticketValue(w.ticket!)); // no markup
    expect(renderScreen(s, choices(s))).toContain(`For sale this week: `);
    s.gold = w.price + 5;
    const r = play(s, 'cmb');
    expect(r.gold).toBe(5);
    expect(r.roster.tickets.map(t => t.id)).toContain(w.ticket!.id);
    expect(sellables(r).find(x => x.id === w.ticket!.id)!.price).toBe(w.price); // buying and reselling nets nothing
    nextWeekQuest(r, []);
    expect(r.quest.captiveSale!.id).not.toBe(w.id); // a new candidate a week
  });

  it('let go: the candidate leaves; with too little gold only Let go is listed', () => {
    const s = base(true, 3);
    nextWeekQuest(s, []);
    s.gold = 0;
    expect(choices(s).filter(c => c.id === 'cmb' || c.id === 'cmp').map(c => c.id)).toEqual(['cmp']);
    const r = play(s, 'cmp');
    expect(r.quest.captiveSale).toBeUndefined();
  });

  it('more Trafficker work, better captives (the Inn\'s rows), never more of them', () => {
    const mean = (work: number): number => {
      const s = base(true, work, 5);
      let sum = 0;
      for (let i = 0; i < 300; i++) sum += captiveSale(s)!.ticket!.star;
      return sum / 300;
    };
    expect(mean(9)).toBeGreaterThan(mean(1) + 0.3);
  });

  it('its Wanted notice leans its captives to the named skill; its Kin notice leans its own captives, or every captive Unknown', () => {
    const s = base(true, 2);
    const cm = s.base.buildings[CAPTIVE_MARKET]!;
    cm.nodes[INN_SEEK_NODE] = 1;
    let r = play(s, 'sk' + (choices(s).find(c => c.cmd.t === 'innSeek' && c.cmd.skill === 'Cooking')!.id.slice(2)));
    expect(captiveSale(r)!.ticket!.leans).toContainEqual({ group: 'Skill', name: 'Cooking', star: minStar('Cooking'), strength: P.quest.innSeekStrength });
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
