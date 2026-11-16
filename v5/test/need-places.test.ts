// D-0760, D-0771: a Morale building's worker place opens at its tier (P.base.placeTier); below it the building serves with
// nobody in it at P.base.needStanding work and shows no place; at the tier the place opens and a worker adds work on top.
import { describe, expect, it } from 'vitest';
import { P, activeNodes, activeSlots, choices, newGame, workDoes } from '../src/engine';
import type { GameEvent, GameState } from '../src/engine/types';
import { JOBS, type SkillName } from '../src/engine/data';
import { BEDS_NODE, applyBaseCommand, makeBuilding, needServing } from '../src/engine/base';
import { buildingWp } from '../src/engine/base/wp';
import { canBuyWare, innSteps, marketTable, restockMarket, starRow, traderAtWork } from '../src/engine/roster';

const NEEDS = ['Mess Hall', 'Tavern', 'Bathhouse', 'Laundry', 'Infirmary', 'Common Room'];
/** a game with `name` standing at `tier` (its tier steps bought, the worker place as the engine stores it), its screen open */
function withBuilding(name: string, tier: number): GameState {
  const s = newGame({ seed: 12 });
  const b = makeBuilding(name, 20);
  for (let t = 2; t <= tier; t++) b.nodes[`t${t}`] = 1;
  b.tier = tier as typeof b.tier;
  if (tier >= (P.base.placeTier[name] ?? 1)) b.jobs.forEach((j, k) => { if (j.slots === 0 && k === 0) j.slots = 1; });
  s.base.buildings[name] = b;
  const skill = JOBS[name]![0]!.skill as SkillName; // somebody can take the Job
  for (const m of s.roster.mercs) m.skills[skill] ??= { star: 1.5, level: 1, xp: 0 };
  s.screen = { name: 'building', id: name };
  return s;
}
const assigns = (s: GameState, name: string, job = 0) => choices(s).filter(c => c.cmd.t === 'assign' && c.cmd.building === name && c.cmd.job === job);

describe('D-0760: a Morale building\'s worker place opens at its tier', () => {
  it('below the tier: no place, nothing to assign, and it serves its need at the standing work with nobody in it', () => {
    for (const name of NEEDS) {
      const tier = P.base.placeTier[name]!;
      expect(tier).toBeGreaterThan(1);
      const s = withBuilding(name, tier - 1), b = s.base.buildings[name]!;
      if (tier - 1 === 1) expect(makeBuilding(name, 1).jobs[0]!.slots).toBe(0);
      expect(activeSlots(activeNodes(s, b), 0, name)).toBe(0);
      expect(assigns(s, name)).toEqual([]);
      expect(buildingWp(s, name).base).toBeCloseTo(P.base.needStanding, 6);
    }
    expect(needServing(withBuilding('Mess Hall', 1), 'Food')).toBe(true); // no "has no worker"
  });

  it('at the tier: the place opens, a worker can be assigned, and adds work on top of the standing work', () => {
    for (const name of NEEDS) {
      const s = withBuilding(name, P.base.placeTier[name]!), b = s.base.buildings[name]!;
      expect(activeSlots(activeNodes(s, b), 0, name)).toBe(1);
      const a = assigns(s, name);
      expect(a.length).toBeGreaterThan(0);
      const prev = a[0]!.preview as { from: number; to: number };
      expect(prev.to).toBeGreaterThan(prev.from);
    }
  });

  it('the Infirmary\'s Patient beds are not worker places: they open with its tier-1 Patient beds upgrade (D-0799); the Torture Chamber keeps its tier-1 place', () => {
    const s = withBuilding('Infirmary', 1), b = s.base.buildings.Infirmary!;
    expect(activeSlots(activeNodes(s, b), 1, 'Infirmary')).toBe(0);
    b.nodes[BEDS_NODE] = 1;
    expect(activeSlots(activeNodes(s, b), 1, 'Infirmary')).toBeGreaterThan(0);
    expect(P.base.placeTier['Torture Chamber']).toBeUndefined();
    const t = withBuilding('Torture Chamber', 1);
    expect(activeSlots(activeNodes(t, t.base.buildings['Torture Chamber']!), 0, 'Torture Chamber')).toBe(1);
  });


  it('buying the tier step opens the stored place', () => {
    const s = withBuilding('Mess Hall', 1);
    s.gold = 1e6; s.base.prestige.held = 1e4;
    s.base.buildings.Library ??= makeBuilding('Library', 21);
    for (const g of Object.keys(s.stock)) s.stock[g] = 1e4;
    for (const g of ['wood', 'stone', 'planks', 'bricks', 'tools', 'iron']) s.stock[g] = 1e4;
    const ev: GameEvent[] = [];
    applyBaseCommand(s, { t: 'buy', building: 'Mess Hall', node: 't2' }, ev);
    expect(ev.filter(e => e.t === 'error')).toEqual([]);
    expect(s.base.buildings['Mess Hall']!.jobs[0]!.slots).toBe(1);
  });
});

describe('D-0770: the Market\'s rarity follows the Inn\'s table', () => {
  it('no Trader at work: today\'s odds (the old no-Trader row); with a Trader the row is the Inn\'s at the same work', () => {
    const s = newGame({ seed: 12 });
    s.base.buildings.Market = makeBuilding('Market', 22);
    s.base.buildings.Inn ??= makeBuilding('Inn', 23);
    s.base.output.Market = 0;
    expect(marketTable(s)).toEqual({ steps: 0, rows: [[90, 8, 2]] });
    for (const work of [1, 2.5, 4, 12]) {
      s.base.output.Market = work; s.base.output.Inn = work;
      const t = marketTable(s);
      expect(starRow(t.steps, t.rows)).toEqual(starRow(innSteps(s)));
    }
  });
});

describe('D-0780: the Market\'s Trader place opens at its tier', () => {
  it('below the tier: no Trader place, a Trader left there (an old save) is no Trader, the no-Trader stall; at the tier the place opens', () => {
    const s = newGame({ seed: 12 });
    s.base.buildings.Market = makeBuilding('Market', 22);
    const b = s.base.buildings.Market;
    expect(P.base.placeTier.Market).toBe(2);
    expect(b.jobs[0]!.slots).toBe(0);
    expect(activeSlots(activeNodes(s, b), 0, 'Market')).toBe(0);
    b.jobs[0]!.workers = [s.roster.mercs[0]!.id]; // as an old save left it
    expect(traderAtWork(s)).toBe(false);
    s.base.output.Market = 0;
    expect(marketTable(s).rows).toEqual([P.quest.marketNoTrader]);
    expect(workDoes(s, 'Market')!.join('\n')).toContain('The Trader place opens at Tier 2');
    b.nodes.t2 = 1; b.tier = 2; b.jobs[0]!.slots = 1;
    expect(activeSlots(activeNodes(s, b), 0, 'Market')).toBe(1);
    expect(traderAtWork(s)).toBe(true);
  });
});

describe('D-0795: the Market rarely sells an Unknown, and anyone can buy one', () => {
  it('with no Trader (a tier-1 Market) an Unknown turns up now and then, never a premium, and sells with no Trader', () => {
    const s = newGame({ seed: 12 });
    s.base.buildings.Market = makeBuilding('Market', 22);
    let ws = restockMarket(s);
    for (let i = 0; i < 200 && !ws.some(w => w.ticket); i++) ws = restockMarket(s);
    expect(ws.filter(w => w.ticket).length).toBe(1);
    expect(ws.some(w => w.premium)).toBe(false);
    s.gold = 1e6;
    expect(ws.filter(w => w.ticket).every(w => canBuyWare(s, w))).toBe(true);
  });
});
