// D-1103 point 1581 (the designer: "why is boots, which is in shortage if i go to tailor menu, isnt in running shro tmnenu?" / "actually
// several are like that, eg herbs too" / "boots is clearl noted as out in the end of week screen"): the Work Yard, a gatherer, works before
// the Tailor, so its Work Boots toggle finds no boots though the Tailor makes more than it draws that week; the week's net is up, so the
// Market's need (used - made) was 0 and boots left Running short. weekNeed now reads the lowest point of the week's lines from the stock.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { P, newGame, previewWeek, stockView, weekNeed } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { treeOf } from '../src/engine/base/tree';
import type { GameState } from '../src/engine/types';

const gates = [...P.base.tile.gateByTier];
beforeAll(() => { (P.base.tile as { gateByTier: number[] }).gateByTier = gates.map(() => 1); });
afterAll(() => { (P.base.tile as { gateByTier: number[] }).gateByTier = gates; });

function yardAndTailor(boots: number): GameState {
  const s = newGame({ seed: 1 });
  const free = () => s.roster.mercs.find(m => !Object.values(s.base.buildings).some(x => x.jobs.some(j => j.workers.includes(m.id))))!;
  for (const name of ['Work Yard', 'Tailor']) { const b = makeBuilding(name); s.base.buildings[name] = b; b.tier = 4; for (const n of treeOf(name)) b.nodes[n.id] = 1; b.jobs[0]!.workers = [free().id]; }
  const t = s.base.buildings.Tailor!; t.tiles = t.tiles.map(() => 'boots');
  const y = s.base.buildings['Work Yard']!; y.tiles = y.tiles.map(() => 'sand'); y.toggles['toggle:Work Boots'] = true; // its Work Boots switched on
  Object.assign(s.stock, { boots, leather: 200, linen: 200, hides: 200, rags: 100, flax: 100 });
  return s;
}
const marketShort = (s: GameState): string[] => {
  const e = previewWeek(s), need = weekNeed(s, e), ne = e.notEnough ?? [];
  return stockView(s, e).goods.filter(g => (g.low || ne.includes(g.good)) && (need[g.good] ?? Math.max(0, -g.net)) > 0).map(g => g.good);
};

describe('D-1103 point 1581: a good drawn before the week makes it is short in the Market', () => {
  it('no boots held: the Work Yard\'s toggle goes without though the Tailor makes boots; the Market lists boots with what the draw lacked', () => {
    const s = yardAndTailor(0), e = previewWeek(s), g = e.goods.find(x => x.good === 'boots');
    expect(g?.made ?? 0).toBeGreaterThan(0);
    expect(e.notEnough).toContain('boots');
    expect(weekNeed(s, e).boots ?? 0).toBeGreaterThan(0);
    expect(marketShort(s)).toContain('boots');
  });
  it('enough boots held for the draw: no shortage', () => {
    const s = yardAndTailor(50);
    expect(previewWeek(s).notEnough ?? []).not.toContain('boots');
    expect(marketShort(s)).not.toContain('boots');
  });
});
