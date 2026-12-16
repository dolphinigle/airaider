// D-1103 point 1018 (the designer: "the goods indicator on the left should indicate the ones that are NOT ENOUGH this week"): the week
// preview's notEnough (the needs' shortages and the inputs a recipe tile skipped for) marks the left bar's goods, rations and groups.
import { describe, expect, it } from 'vitest';
import { goodsView, newGame, previewWeek, rationView, stockView, type GameState } from '../src/engine';
import { goodValue, makeBuilding } from '../src/engine/base';
import { header } from '../src/cli/screen';
import { projectHome } from '../src/engine/week/index';

function fixture(): GameState {
  const s = newGame({ seed: 179772 });
  s.screen = { name: 'base' };
  s.stock = { wood: 10 / goodValue('wood'), vegetables: 10 / goodValue('vegetables') };
  ['Work Yard', 'Workshop'].forEach((name, i) => {
    const b = s.base.buildings[name] ??= makeBuilding(name), m = s.roster.mercs[i]!;
    b.jobs[0]!.workers = [m.id];
  });
  return s;
}

describe('not enough this week (D-1103 point 1018)', () => {
  it('a need the week runs out of is not enough: its good, its ration and the text UI say so', () => {
    const s = fixture(), yard = s.base.buildings['Work Yard']!;
    delete s.base.buildings.Workshop;
    yard.jobs[0]!.workers = [];
    s.stock.wood = 0.6; // under the week's Hygiene, nobody making it
    const e = previewWeek(s);
    expect(e.notEnough).toContain('wood');
    expect(stockView(s, e).goods.find(g => g.good === 'wood')?.notEnough).toBe(true);
    const r = rationView(s, e).find(x => x.goods.includes('wood'));
    if (r) {
      expect(r.notEnough).toBe(true);
      expect(header(s)).toContain('SHORT');
    }
  });
  it('a recipe input a tile skipped for is not enough; a good with plenty is not', () => {
    const s = fixture();
    s.stock = {}; // the Workshop's planks have no wood, and nobody at the Work Yard makes it
    s.base.buildings['Work Yard']!.jobs[0]!.workers = [];
    expect(projectHome(s).projected.base.starved?.Workshop?.planks).toEqual(['wood']);
    const e = previewWeek(s), inputs = e.notEnough ?? [];
    expect(inputs).toContain('wood');
    const lines = stockView(s, e).goods;
    for (const g of inputs) expect(lines.find(x => x.good === g)?.notEnough).toBe(true);
    for (const x of lines) expect(x.notEnough).toBe(inputs.includes(x.good));
    for (const g of goodsView(s, e)) expect(g.notEnough).toBe(g.goods.some(x => x.notEnough));
    // plenty of everything: nothing is short
    const rich = fixture();
    for (const g of Object.keys(rich.stock)) rich.stock[g] = 500;
    const ok = previewWeek(rich);
    for (const x of stockView(rich, ok).goods) if ((rich.stock[x.good] ?? 0) >= 500) expect(x.notEnough).toBe(false);
  });
});

describe('D-1103 point 1049: the Market\'s "+1 wk" reads what the week would take with enough in stock', () => {
  it('a short good\'s week is its demand, not the little the stock let it use; buying it covers the week', async () => {
    const { weekNeed } = await import('../src/engine/week/index');
    const s = fixture(), yard = s.base.buildings['Work Yard']!;
    delete s.base.buildings.Workshop;
    yard.jobs[0]!.workers = [];
    s.stock.wood = 0.6; // under the week's Hygiene, nobody making it
    const e = previewWeek(s), used = e.goods.find(g => g.good === 'wood')!.used, need = weekNeed(s, e).wood!;
    expect(e.notEnough).toContain('wood');
    expect(used).toBeLessThanOrEqual(0.6 + 1e-9);   // the projection stops at the stock
    expect(need).toBeGreaterThan(used + 0.05);       // the week wants more than that
    s.stock.wood += Math.ceil(need);                  // the "+1 wk" buy
    expect(previewWeek(s).notEnough).not.toContain('wood');
    // a good with plenty: its week is the preview's net loss, as before
    const rich = fixture();
    for (const g of Object.keys(rich.stock)) rich.stock[g] = 500;
    const er = previewWeek(rich), nr = weekNeed(rich, er);
    for (const x of er.goods) expect(nr[x.good]).toBeCloseTo(Math.max(0, -x.net));
  });
});

it('D-1103 point 1626: a short good\'s need never counts the decay of the units lent to find it (the designer: "249 gold for water just now where i actually only need ilike 20")', async () => {
  const { weekNeed } = await import('../src/engine/week/index');
  const s = newGame({ seed: 3 });
  s.stock.water = 1;
  const e = previewWeek(s);
  expect(e.notEnough).toContain('water');
  const need = weekNeed(s, e).water!;
  expect(need).toBeGreaterThan(1);
  expect(need).toBeLessThan(30); // the opening's three mercs; it read 60 with the lent units' decay
});
