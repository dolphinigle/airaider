// D-1103 point 2037 (the designer: "bug with the shortage in market indicator? sometimes i only need 20 to avoid the shorttage but it
// wants 200?"): weekNeed lends a short good 10,000 to read what its draws want, and that stock stops the good's own makers (a tile's
// make-until target, Auto's target), so the lent week made none of it and the Market's Cover asked for the whole week's use. The walk now
// takes the real week's lines in order: the making as made, each draw at what it wants.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { P, newGame, previewWeek, weekNeed } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { treeOf } from '../src/engine/base/tree';
import type { GameState } from '../src/engine/types';

const gates = [...P.base.tile.gateByTier];
beforeAll(() => { (P.base.tile as { gateByTier: number[] }).gateByTier = gates.map(() => 1); });
afterAll(() => { (P.base.tile as { gateByTier: number[] }).gateByTier = gates; });

/** A Work Yard on wood (make until `target`, none: no limit), a Workshop on planks and eight mercs' Hygiene, no wood held: wood is short this week. */
function yard(target?: number): GameState {
  const s = newGame({ seed: 1 });
  const free = () => s.roster.mercs.find(m => !Object.values(s.base.buildings).some(x => x.jobs.some(j => j.workers.includes(m.id))))!;
  for (const name of ['Work Yard', 'Workshop']) { const b = makeBuilding(name); s.base.buildings[name] = b; b.tier = 4; for (const n of treeOf(name)) b.nodes[n.id] = 1; b.jobs[0]!.workers = [free().id]; }
  const y = s.base.buildings['Work Yard']!; y.tiles = y.tiles.map((_, i) => (i === 0 ? 'wood' : null));
  // five more mercs (copies of the third, idle): their Hygiene draws more wood than the Yard makes
  const spare = s.roster.mercs[2]!;
  for (let i = 0; i < 5; i++) s.roster.mercs.push({ ...structuredClone(spare), id: `mx${i}`, name: `Spare ${i}` });
  if (target != null) y.targets = { wood: target };
  const w = s.base.buildings.Workshop!; w.tiles = w.tiles.map(() => 'planks');
  s.stock.wood = 0;
  return s;
}
const cover = (s: GameState, g: string): number => Math.max(0, Math.ceil((weekNeed(s)[g] ?? 0) - (s.stock[g] ?? 0) - 1e-9));
/** The least added to the stock that takes `g` out of the week's notEnough. */
function least(s: GameState, g: string): number {
  const short = (x: number): boolean => { const c = structuredClone(s); c.stock[g] = (c.stock[g] ?? 0) + x; return (previewWeek(c).notEnough ?? []).includes(g); };
  if (!short(0)) return 0;
  let lo = 0, hi = 1000;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (short(m)) lo = m; else hi = m; }
  return hi;
}

describe('D-1103 point 2037: the Market\'s Cover counts the good\'s own making', () => {
  for (const target of [undefined, 30]) {
    it(`Work Yard ${target == null ? 'with no limit' : `making wood until ${target}`}: Cover is what ends the shortage, not the whole week's use`, () => {
      const s = yard(target), e = previewWeek(s), wood = e.goods.find(x => x.good === 'wood');
      expect(e.notEnough).toContain('wood');
      expect(wood?.made ?? 0).toBeGreaterThan(0);
      const n = cover(s, 'wood'), need = least(s, 'wood');
      expect(n).toBeGreaterThanOrEqual(need);
      expect(n).toBeLessThanOrEqual(need + 1);
    });
  }
});
