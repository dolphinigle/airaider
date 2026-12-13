// D-1103 point 1447 (the designer: "war room, contract office, arsenal should NOT cost prestige."): like the Prestige buildings (point
// 1289), their research, build, upgrades and gold levels hold no Prestige, and an older save's entries for them hold none either.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { researchCost } from '../src/engine/base/actions';
import { PRESTIGE_FREE, nodeCost, treeOf, goldLevelCost, costsNoPrestige } from '../src/engine/base/tree';
import { prestigeInUse } from '../src/engine/base/rules';

// Point 1482 (the designer: "warehouse shouldnt cost prestige"): the Warehouse joins them.
describe('points 1447, 1482: the War Room, Contracts Office, Arsenal and Warehouse cost no Prestige', () => {
  it('research, every upgrade and gold level: 0 Prestige; another building still pays', () => {
    const s = newGame({ seed: 1 });
    expect(PRESTIGE_FREE.has('Warehouse')).toBe(true);
    for (const b of PRESTIGE_FREE) {
      expect(costsNoPrestige(b)).toBe(true);
      expect(researchCost(s, b), b).toBe(0);
      for (const n of treeOf(b)) expect(nodeCost(b, n, 0).prestige, `${b} ${n.id}`).toBe(0);
    }
    expect(goldLevelCost(0, !costsNoPrestige('War Room')).prestige).toBe(0);
    expect(researchCost(s, 'Smithy')).toBeGreaterThan(0);
  });
  it("an older save's entry for one of them holds no Prestige", () => {
    const s = newGame({ seed: 1 }), before = prestigeInUse(s);
    s.base.prestige.entries.push({ kind: 'research', building: 'Contracts Office', node: null, label: 'Contracts Office', cost: 7 } as never);
    expect(prestigeInUse(s)).toBe(before);
    s.base.prestige.entries.push({ kind: 'research', building: 'Smithy', node: null, label: 'Smithy', cost: 7 } as never);
    expect(prestigeInUse(s)).toBe(before + 7);
  });
});
