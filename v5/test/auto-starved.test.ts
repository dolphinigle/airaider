// D-1103 point 1571 (the designer: "salt shortage often not included in the button to buy all shortage" / "its missing from
// shorage altogether"): a building on Auto tiles passes over a good it wants first when a recipe input is out of stock, and paints another;
// that input is starved as a painted tile's would be, so the stock rail's marks, the week's notEnough and the Market's "Add all shortages"
// (its rows: stockView's low or notEnough, with weekNeed's use above 0) all carry it. An input the company never had is no shortage.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { P, newGame, previewWeek, stockView, weekNeed } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { treeOf } from '../src/engine/base/tree';
import type { GameState } from '../src/engine/types';

const gates = [...P.base.tile.gateByTier];
beforeAll(() => { (P.base.tile as { gateByTier: number[] }).gateByTier = gates.map(() => 1); }); // no skill gate: any cook makes jerky
afterAll(() => { (P.base.tile as { gateByTier: number[] }).gateByTier = gates; });

/** A Kitchen at tier 4 with its whole tree, one cook, and every good it makes well stocked but jerky. */
function kitchen(tiles: (string | null)[], extra: Record<string, number>): GameState {
  const s = newGame({ seed: 1 }), b = makeBuilding('Kitchen');
  s.base.buildings.Kitchen = b;
  b.tier = 4;
  for (const n of treeOf('Kitchen')) b.nodes[n.id] = 1;
  b.tiles = tiles;
  if (tiles.every(t => t == null)) { b.auto = true; b.autoLv = 1; }
  const cook = s.roster.mercs.find(m => !Object.values(s.base.buildings).some(x => x.jobs.some(j => j.workers.includes(m.id))))!;
  cook.skills.Cooking ??= { star: 2, level: 1, xp: 0 };
  b.jobs[0]!.workers = [cook.id];
  const made = ['soup', 'meal', 'bread', 'cheese', 'preserved food', 'feast', 'roast', 'sweets', 'sugar'];
  Object.assign(s.stock, { meat: 50, milk: 50, herbs: 50, mushrooms: 50, fish: 50, pottery: 50, vegetables: 50, grain: 50, water: 50, honey: 50, eggs: 50, fruit: 50 },
    Object.fromEntries(made.map(g => [g, 80])), extra);
  return s;
}
/** The Market's Running short rows (screens/Market.tsx MarketScreen): stockView's goods, low or not enough, with a week's use above 0. */
function marketShort(s: GameState): string[] {
  const e = previewWeek(s), need = weekNeed(s, e), ne = e.notEnough ?? [];
  return stockView(s, e).goods.filter(g => (g.low || ne.includes(g.good)) && (need[g.good] ?? Math.max(0, -g.net)) > 0).map(g => g.good);
}

describe('D-1103 point 1571: an input Auto passes over is short', () => {
  it('Auto with salt in stock makes jerky; with none it is starved for salt: notEnough and the Market\'s short rows carry it', () => {
    const full = kitchen([null, null], { salt: 30 }), e = previewWeek(full);
    expect(e.goods.find(x => x.good === 'jerky')?.made ?? 0).toBeGreaterThan(0);
    const out = kitchen([null, null], { salt: 0 }), e0 = previewWeek(out);
    expect(e0.notEnough).toContain('salt');
    expect(marketShort(out)).toContain('salt');
    expect(weekNeed(out, e0).salt ?? 0).toBeGreaterThan(0);
  });
  it('an input the company never held is not flagged', () => {
    const s = kitchen([null, null], {});
    delete s.stock.salt;
    expect(previewWeek(s).notEnough ?? []).not.toContain('salt');
  });
  it('a painted jerky tile short of salt is short as before', () => {
    expect(marketShort(kitchen(['jerky', 'jerky'], { salt: 0 }))).toContain('salt');
  });
});
