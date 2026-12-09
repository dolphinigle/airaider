// D-1157 (D-1103 point 643: "ok ONCE the market is build, add a qol where i you missing rss AND the rss is sold in market, for the resarch
// button add a button of "purchase and ugprade""): a build or an upgrade short only of goods the stall sells gets a second choice that
// buys exactly the missing units at the stall's price, then makes the purchase, in one step. The player's choice, never an auto-buy
// (point 617): offered only with the Market, only when every missing good is on an open shelf and the gold covers the cost and the price.
import { describe, expect, it } from 'vitest';
import { choices, newGame, step } from '../src/engine';
import type { Choice, GameState } from '../src/engine/types';
import { BUILDING_NAMES } from '../src/engine/data';
import { STALL_BASICS, buildCost, stallGoods, makeBuilding, materialUnits, nodeCost, stallTopUp, stallUnit, treeOf } from '../src/engine/base';
import { buildId, buyId, topUpFor } from '../src/engine/base/actions';

const T2 = treeOf('Work Yard').find(n => n.id === 't2')!;
/** The opening with the Library standing (research and upgrades open), ◆ to spare, gold to spare, no stone; `market`: the Market too. */
function base(market: boolean): GameState {
  const s = newGame({ seed: 3 });
  s.base.buildings.Library = makeBuilding('Library');
  if (market) s.base.buildings.Market = makeBuilding('Market');
  s.base.firstMade = { stone: 0, clay: 0 }; // D-1103 point 1294: the stall sells what the company has made (the opening's quarry)
  s.base.prestige.held = 20;
  s.phase = 'plan'; s.screen = { name: 'research', id: 'Work Yard', from: 'base' }; s.gold = 1000; // D-1192: the Work Yard's own upgrade screen
  s.stock.stone = 0; s.stock.wood = 50; s.stock.clay = 50; // D-1165: the T2 step is T1.5, the Yard line's clay + stone
  return s;
}
const topUps = (s: GameState): Choice[] => choices(s).filter(c => c.cmd.t === 'buyAndUpgrade');
const stoneNeed = (): number => materialUnits(nodeCost('Work Yard', T2, 0).materials, nodeCost('Work Yard', T2, 0).wp).find(x => x.good === 'stone')!.units;

describe('D-1157: buy and upgrade, offered', () => {
  it('only once the Market stands: Work Yard Tier 2 short of stone gets ru<n>buy beside its plain ru<n>', () => {
    expect(topUps(base(false))).toEqual([]);
    const s = base(true), id = `${buyId('Work Yard', treeOf('Work Yard').indexOf(T2))}buy`;
    const c = topUps(s).find(x => x.id === id);
    expect(c?.cmd).toEqual({ t: 'buyAndUpgrade', building: 'Work Yard', node: 't2' });
    expect(c?.label).toMatch(/^Buy [\d.]+ stone \(\d+ g\) and upgrade Work Yard: /);
    expect(choices(s).some(x => x.cmd.t === 'buy' && x.cmd.building === 'Work Yard' && x.cmd.node === 't2')).toBe(false); // short: no plain buy
  });
  it('never for a purchase it does not lack goods for, nor one short of Prestige', () => {
    const s = base(true);
    s.stock.stone = 50;
    expect(topUpFor(s, 'Work Yard', 't2')).toBeNull();
    const p = base(true);
    p.base.prestige.held = 0;
    expect(topUpFor(p, 'Work Yard', 't2')).toBeNull();
  });
  it('only when every missing good is on an open shelf: a good never made waits (D-1103 point 1294)', () => {
    const g = 'flax', c = { prestige: 0, gold: 10, wp: 4, materials: ['stone', g], tier: 1 }, s = base(true);
    expect(STALL_BASICS).not.toContain(g);
    s.stock[g] = 0;
    expect(stallTopUp(s, c)).toBeNull();
    s.stock[g] = 99;
    expect(stallTopUp(s, c)?.goods.map(x => x.good)).toEqual(['stone']); // in stock: only the stone is bought
    s.stock[g] = 0;
    s.base.firstMade![g] = 0; // made in an earlier week
    expect(stallTopUp(s, c)?.goods.map(x => x.good).sort()).toEqual([g, 'stone'].sort());
  });
  it('only when the gold covers the cost\'s gold and the stall\'s price on top', () => {
    const s = base(true), cost = nodeCost('Work Yard', T2, 0), t = topUpFor(s, 'Work Yard', 't2')!.topUp;
    s.gold = cost.gold + t.gold;
    expect(topUpFor(s, 'Work Yard', 't2')).not.toBeNull();
    s.gold = cost.gold + t.gold - 1;
    expect(topUpFor(s, 'Work Yard', 't2')).toBeNull();
    expect(topUps(s)).toEqual([]);
  });
  it('a build short of stall goods gets bd<n>buy on the Base screen', () => {
    const s = base(true);
    s.screen = { name: 'base' };
    // a building not yet built whose build takes only goods on the open shelves, researched, with none of them in stock
    const b = BUILDING_NAMES.find(x => !s.base.buildings[x] && buildCost(x).wp > 0 && buildCost(x).materials.every(g => stallGoods(s).includes(g)))!;
    s.base.research.push(b);
    for (const g of buildCost(b).materials) s.stock[g] = 0;
    const t = topUpFor(s, b);
    expect(t).not.toBeNull();
    const c = topUps(s).find(x => x.id === `${buildId(b)}buy`);
    expect(c?.cmd).toEqual({ t: 'buyAndUpgrade', building: b });
    const r = step(s, c!.cmd);
    expect(r.events.filter(e => e.t === 'error')).toEqual([]);
    expect(r.state.base.buildings[b]).toBeDefined();
    expect(r.state.gold).toBe(s.gold - t!.topUp.gold - buildCost(b).gold);
  });
});

describe('D-1157: buy and upgrade, applied', () => {
  it('buys exactly the shortfall at the stall\'s price, then the upgrade: the stock and gold after; both events', () => {
    const s = base(true);
    s.stock.stone = 0.3; // part in stock: only the rest is bought
    const cost = nodeCost('Work Yard', T2, 0), missing = stoneNeed() - 0.3, price = Math.ceil(missing * stallUnit(s, 'stone') - 1e-9);
    const t = topUpFor(s, 'Work Yard', 't2')!.topUp;
    expect(t.goods).toHaveLength(1);
    expect(t.goods[0]!.good).toBe('stone');
    expect(t.goods[0]!.units).toBeCloseTo(missing, 9);
    expect(t.gold).toBe(price);
    const r = step(s, { t: 'buyAndUpgrade', building: 'Work Yard', node: 't2' });
    expect(r.events.filter(e => e.t === 'error')).toEqual([]);
    expect(r.state.base.buildings['Work Yard']!.nodes.t2).toBe(1);
    expect(r.state.base.buildings['Work Yard']!.tier).toBe(2);
    expect(r.state.gold).toBe(s.gold - price - cost.gold);
    expect(r.state.stock.stone).toBeCloseTo(0, 9); // all of it went into the upgrade
    for (const x of materialUnits(cost.materials, cost.wp).filter(x => x.good !== 'stone')) expect(r.state.stock[x.good]).toBeCloseTo(50 - x.units, 9); // the other material from the stock
    const m = r.events.find(e => e.t === 'market');
    expect(m && 'text' in m ? m.text : '').toBe(`Bought ${Math.round(missing * 10) / 10} stone at the stall (${price} g) for Work Yard: ${T2.label}.`);
    expect(r.events.some(e => e.t === 'upgraded')).toBe(true);
  });
  it('is refused when not listed (no Market): nothing changes', () => {
    const s = base(false), r = step(s, { t: 'buyAndUpgrade', building: 'Work Yard', node: 't2' });
    expect(r.events.some(e => e.t === 'error')).toBe(true);
    expect(r.state).toBe(s);
  });
});
