// D-1103 point 1635 (the designer: "only production should cost prestige."): a gatherer's or a workshop's upgrades hold Prestige, no build does (point 2793);
// every other building's purchases, gold levels included, hold none, and one bought while it cost some gives its Prestige back.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { buildPrice, goldLevelView } from '../src/engine/base/actions';
import { prestigeInUse } from '../src/engine/base/rules';
import { costsPrestige, nodeCost, treeOf } from '../src/engine/base/tree';
import { BUILDINGS } from '../src/engine/data';

describe('point 1635: only production costs Prestige', () => {
  const all = Object.keys(BUILDINGS), production = all.filter(b => ['Gatherers', 'Workshops'].includes(BUILDINGS[b]!.category));
  it('no build costs any (point 2793); every upgrade and gold level: 0 outside production; a production building\'s upgrades pay', () => {
    const s = newGame({ seed: 1 });
    expect(all.filter(costsPrestige)).toEqual(production);
    for (const b of all) s.base.buildings[b] ??= makeBuilding(b);
    for (const b of all) expect(buildPrice(s, b).prestige, b).toBe(0);
    for (const b of all.filter(x => !costsPrestige(x))) {
      for (const n of treeOf(b)) for (const k of [0, 1, 2]) expect(nodeCost(b, n, k).prestige, `${b} ${n.id}`).toBe(0);
    }
    for (const v of goldLevelView(s)) expect(v.cost.prestige, v.building).toBe(0);
    for (const b of production) {
      expect(treeOf(b).some(n => nodeCost(b, n, 0).prestige > 0), b).toBe(true);
    }
  });
  it('an entry outside production holds no Prestige, whatever it once cost', () => {
    const s = newGame({ seed: 1 }), before = prestigeInUse(s);
    for (const [kind, building] of [['research', 'Training Pit'], ['upgrade', 'Embassy'], ['level', 'Common Room']]) s.base.prestige.entries.push({ kind, building, node: null, label: building, cost: 7 } as never);
    expect(prestigeInUse(s)).toBe(before);
    s.base.prestige.entries.push({ kind: 'research', building: 'Smithy', node: null, label: 'Smithy', cost: 7 } as never); // a build bought while it cost some (point 2793)
    expect(prestigeInUse(s)).toBe(before);
    s.base.prestige.entries.push({ kind: 'upgrade', building: 'Smithy', node: 't2', label: 'Smithy: Tier 2', cost: 7 } as never);
    expect(prestigeInUse(s)).toBe(before + 7);
  });
});
