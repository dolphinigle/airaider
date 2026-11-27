// D-1138 (FT-049; D-1103 point 585): the Market sells goods only, in any amount, at a good's stall price (its tier's markup, food x2 in a
// halt week); its goods open by family: building it opens T1 Food and Drink and T1 Materials, each other family's tier its own upgrade
// on the Market's tree, priced like any node of its tier. A good's family is read from its maker in the ledger.
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, step } from '../src/engine';
import type { GameState } from '../src/engine/types';
import { GOODS } from '../src/engine/data';
import {
  STALL_FAMILIES, STALL_NODE, buyWhy, familyGoods, goodFamily, makeBuilding, nodeCost, stallCost, stallFamilies, stallGoods, stallGold, stallUnit, treeOf,
} from '../src/engine/base';

const market = (seed = 3): GameState => {
  const s = newGame({ seed });
  s.base.buildings.Market = makeBuilding('Market', 30);
  s.phase = 'plan'; s.screen = { name: 'market' }; s.gold = 1e5;
  return s;
};

describe('D-1138: the stall\'s families', () => {
  it('every ledger good with a maker in the family table has a family; the T1 goods of Food and Drink and Materials come with the Market', () => {
    for (const g of Object.values(GOODS)) if (g.sources.some(x => STALL_FAMILIES.some(f => f.makers.includes(x.building)))) expect(goodFamily(g.name), g.name).not.toBeNull();
    const s = market();
    expect(stallGoods(s).sort()).toEqual([...familyGoods('Food and Drink', 1), ...familyGoods('Materials', 1)].sort());
    expect(stallGoods(s)).toContain('wood');
    expect(stallFamilies(s).filter(f => f.open).map(f => `${f.family} T${f.tier}`)).toEqual(['Food and Drink T1', 'Materials T1']);
  });
  it('the Market\'s tree has one upgrade a family a tier with goods (but the two that come with it), at that tier, priced as any node of its tier', () => {
    const nodes = treeOf('Market').filter(n => n.id.startsWith('special:Stall: '));
    const want = STALL_FAMILIES.flatMap(f => [1, 2, 3, 4].filter(t => familyGoods(f.name, t).length && !((f.name === 'Food and Drink' || f.name === 'Materials') && t === 1)).map(t => STALL_NODE(f.name, t)));
    expect(nodes.map(n => n.id).sort()).toEqual(want.sort());
    const cloth = nodes.find(n => n.id === STALL_NODE('Cloth and Remedies', 1))!;
    expect(cloth).toMatchObject({ label: 'Stall: Cloth and Remedies, T1', tier: 1, parent: 'b', kind: 'special', max: 1 });
    const other = treeOf('Market').find(n => n.id === 'special:T5 upgrade') ?? cloth;
    void other;
    const t2 = nodes.find(n => n.tier === 2)!;
    expect(nodeCost('Market', t2, 0).gold).toBe(nodeCost('Market', nodes.find(n => n.tier === 2 && n.id !== t2.id) ?? t2, 0).gold); // one price a tier
  });
  it('an upgrade opens its family\'s goods of its tier; a T2 one waits on the tier step (its parent)', () => {
    const s = market(), m = s.base.buildings.Market!;
    expect(stallGoods(s)).not.toContain('linen');
    expect(buyWhy(s, 'linen', 1)).toMatch(/not on the stall yet \(Stall: Cloth and Remedies, T1\)/);
    m.nodes[STALL_NODE('Cloth and Remedies', 1)] = 1;
    expect(stallGoods(s)).toContain('linen');
    m.nodes[STALL_NODE('Materials', 2)] = 1;
    expect(stallGoods(s)).not.toContain('bricks'); // no tier step yet: the T2 upgrade is dark (D-1136: bricks, a T2 good; planks are T1 now)
    m.nodes.t2 = 1; m.tier = 2;
    expect(stallGoods(s)).toContain('bricks');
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
    expect(step(s, { t: 'buyGoods', good: 'linen', qty: 1 }).events.some(e => e.t === 'error')).toBe(true);
    expect(step(s, { t: 'buyGoods', good: 'wood', qty: 0.5 }).events.some(e => e.t === 'error')).toBe(true);
    expect(buyWhy({ ...s, gold: 1 }, 'wood', 100)).toBe('not enough gold');
    expect(buyWhy({ ...s, gold: -1 }, 'wood', 1)).toBe('in debt');
    const ws = choices(s).filter(c => c.cmd.t === 'buyGoods');
    expect(ws.map(c => c.id)).toEqual(stallGoods(s).map((_, i) => `w${i + 1}`));
    expect(ws.every(c => c.cmd.t === 'buyGoods' && c.cmd.qty === 1)).toBe(true);
  });
});
