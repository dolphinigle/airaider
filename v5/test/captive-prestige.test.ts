// D-1103 point 1267: a Morale or Captives building's upgrades, places, items and cells hold no Prestige; its research still costs it.
import { describe, expect, it } from 'vitest';
import { BUILDINGS } from '../src/engine/data';
import { nodeCost, treeOf } from '../src/engine/base/tree';
import { researchCost } from '../src/engine/base/actions';
import { newGame } from '../src/engine';

describe('D-1103 point 1267: Morale and thrall buildings hold no Prestige past their research', () => {
  const captives = [...Object.keys(BUILDINGS).filter(b => ['Morale', 'Captives'].includes(BUILDINGS[b]!.category)), 'Inn', 'Training Ground', 'Training Pit'];
  it('every node of every Morale and Captives building costs 0 Prestige; the Inn and both training grounds too; a production, quest or trade building\'s still cost it (a Prestige building\'s none: D-1103 point 1289)', () => {
    expect(captives.length).toBeGreaterThan(10);
    for (const b of captives) for (const n of treeOf(b)) for (const k of [0, 1, 2]) expect(nodeCost(b, n, k).prestige, `${b} ${n.id}`).toBe(0);
    for (const b of ['Smithy', 'Market']) // D-1103 point 1447: the War Room costs none now expect(nodeCost(b, treeOf(b).find(n => n.id === 't3')!, 0).prestige, b).toBeGreaterThan(0);
    expect(nodeCost('Garden', treeOf('Garden').find(n => n.id === 't3')!, 0).prestige).toBe(0);
  });
  it('researching a Morale or Captives building still costs Prestige', () => {
    const s = newGame({ seed: 1 });
    for (const b of ['Torture Chamber', 'Bathhouse']) expect(researchCost(s, b), b).toBeGreaterThan(0);
  });
});
