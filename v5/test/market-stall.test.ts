// D-1138 (FT-049; D-1103 point 585): the Market sells goods only, in any amount, at a good's stall price (its tier's markup, food x2 in a
// halt week). D-1103 point 1294: no stall upgrades (the Market's tree is its tier steps); a goods tier opens with the Market's tier, and a
// good of an open tier sells from the week after the company first made it, the opening's basics (rations and wood) from the start.
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, step } from '../src/engine';
import type { GameState } from '../src/engine/types';
import { GOODS } from '../src/engine/data';
import {
  STALL_BASICS, STALL_FAMILIES, buyWhy, familyGoods, goodFamily, makeBuilding, recordFirstMade, stallCost, stallFamilies, stallGoods, stallGold, stallUnit, treeOf,
} from '../src/engine/base';

const market = (seed = 3): GameState => {
  const s = newGame({ seed });
  s.base.buildings.Market = makeBuilding('Market');
  s.phase = 'plan'; s.screen = { name: 'market' }; s.gold = 1e5;
  return s;
};
/** a T1 good with a family that is not a basic (sells only once made) */
const plainT1 = (): string => STALL_FAMILIES.flatMap(f => familyGoods(f.name, 1)).find(g => !STALL_BASICS.includes(g))!;

describe('D-1103 point 1294: the stall opens by the Market\'s tier and by what the company has made', () => {
  it('every ledger good with a maker in the family table has a family; a new Market sells the basics only', () => {
    for (const g of Object.values(GOODS)) if (g.sources.some(x => STALL_FAMILIES.some(f => f.makers.includes(x.building)))) expect(goodFamily(g.name), g.name).not.toBeNull();
    const s = market();
    expect(STALL_BASICS).toEqual(expect.arrayContaining(['water', 'wood', 'vegetables']));
    expect(stallGoods(s).every(g => STALL_BASICS.includes(g))).toBe(true);
    expect(stallGoods(s)).toContain('wood');
    expect(stallFamilies(s).filter(f => f.open).every(f => f.tier === 1)).toBe(true);
  });
  it('the Market\'s tree is its tier steps and the T4 Winter Stall (D-1103 point 1497): no stall upgrade, no T5, no gold levels', () => {
    expect(treeOf('Market').map(n => [n.kind, n.tier])).toEqual([['tier', 2], ['tier', 3], ['tier', 4], ['special', 4]]);
    expect(treeOf('Market')[3]!.label).toBe('Winter Stall');
  });
  it('a good sells from the week after it is first made; a higher tier\'s good only once the Market reaches its tier', () => {
    const s = market(), g = plainT1();
    expect(stallGoods(s)).not.toContain(g);
    expect(buyWhy(s, g, 1)).toMatch(/first makes it/);
    s.base.firstMade = {}; // a game with the record
    s.base.flows = { [g]: { made: 2, used: 0 } };
    recordFirstMade(s, [{ unit: s.roster.mercs[0]!.id, building: 'X', job: 'x', wp: 1, made: { [g]: 2 } }]);
    expect(s.base.newOnStall).toEqual([{ good: g, unit: s.roster.mercs[0]!.id }]);
    expect(stallGoods(s)).not.toContain(g); // made this week: next week
    s.week++;
    expect(stallGoods(s)).toContain(g);
    const t2 = Object.values(GOODS).find(x => x.tier === 2 && goodFamily(x.name))!.name;
    s.base.firstMade[t2] = 1;
    expect(stallGoods(s)).not.toContain(t2);
    expect(buyWhy(s, t2, 1)).toMatch(/Market's tier 2/);
    s.base.buildings.Market!.tier = 2;
    expect(stallGoods(s)).toContain(t2);
  });
});

describe('D-1138: no purchase limit', () => {
  it('any amount of a good on the stall at its price (the tier markup; food x2 in a halt week); gold and the stock move', () => {
    const s = market();
    expect(stallUnit(s, 'wood')).toBeCloseTo(stallGold('wood'));
    expect(stallUnit(s, 'wood') / (stallGold('wood') / P.quest.goodsMarkup[0]!)).toBeCloseTo(P.quest.goodsMarkup[0]!);
    const r = step(s, { t: 'buyGoods', good: 'wood', qty: 250 });
    expect(r.events.filter(e => e.t === 'error')).toEqual([]);
    expect(r.state.stock.wood).toBe((s.stock.wood ?? 0) + 250);
    expect(r.state.gold).toBe(s.gold - stallCost(s, 'wood', 250));
    // and again: nothing is sold out
    const r2 = step(r.state, { t: 'buyGoods', good: 'wood', qty: 250 });
    expect(r2.state.stock.wood).toBe((s.stock.wood ?? 0) + 500);
    const w = { ...s, week: 9 }; // the first winter halt (week 9)
    expect(stallCost(w, 'vegetables', 10)).toBe(Math.round(10 * stallGold('vegetables') * P.calendar.winterFoodMult));
  });
  it('refuses a locked good, a fraction, more than the gold, and any buy in debt; w<n> buys one unit of each open good', () => {
    const s = market();
    expect(step(s, { t: 'buyGoods', good: plainT1(), qty: 1 }).events.some(e => e.t === 'error')).toBe(true);
    expect(step(s, { t: 'buyGoods', good: 'wood', qty: 0.5 }).events.some(e => e.t === 'error')).toBe(true);
    expect(buyWhy({ ...s, gold: 1 }, 'wood', 100)).toBe('not enough gold');
    expect(buyWhy({ ...s, gold: -1 }, 'wood', 1)).toBe('in debt');
    const ws = choices(s).filter(c => c.cmd.t === 'buyGoods');
    expect(ws.map(c => c.id)).toEqual(stallGoods(s).map((_, i) => `w${i + 1}`));
    expect(ws.every(c => c.cmd.t === 'buyGoods' && c.cmd.qty === 1)).toBe(true);
  });
});
