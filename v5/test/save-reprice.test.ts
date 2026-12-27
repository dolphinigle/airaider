// D-1103 point 2891: an upgrade bought at an older Prestige price holds today's price once its save loads.
import { expect, it } from 'vitest';
import { P, newGame } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { prestigeInUse } from '../src/engine/base/rules';
import { nodeCost, treeOf } from '../src/engine/base/tree';
import { mendSave } from '../src/engine/text/ai';
import type { GameState } from '../src/engine/types';

it('a loaded save\'s upgrades hold what they cost today; loading again changes nothing', () => {
  const s = newGame({ seed: 5 }), old = [3, 9, 22, 45], want: number[] = [];
  s.base.prestige.entries = [];
  const add = (building: string, node: string, cost: number, kind: 'upgrade' | 'research' = 'upgrade'): void => {
    s.base.prestige.entries.push({ id: `x${s.base.prestige.entries.length}`, kind, building, node, label: node, cost, disabled: false, eff: 1, week: 1 });
  };
  for (const b of ['Farm', 'Smithy']) {
    s.base.buildings[b] = makeBuilding(b);
    for (const n of treeOf(b)) for (let c = 0; c < (n.max === 1 ? 1 : 2); c++) {
      const now = nodeCost(b, n, c).prestige;
      if (now <= 0) continue;
      add(b, n.max === 1 ? n.id : `${n.id}#${c + 1}`, old[P.prestige.purchase.indexOf(now)]!); want.push(now);
    }
  }
  expect(new Set(want)).toEqual(new Set(P.prestige.purchase)); // every tier's price is among them
  add('Library', 't2', 9); want.push(9); // a Prestige building's holds none, whatever it says
  add('Farm', 'gone-node', 9); want.push(9); // a node this build does not know keeps its own
  const before = prestigeInUse(s), g = mendSave(structuredClone(s) as GameState), costs = (x: GameState): number[] => x.base.prestige.entries.map(e => e.cost);
  expect(costs(g)).toEqual(want);
  expect(prestigeInUse(g)).toBe(want.reduce((a, b) => a + b, 0) - 9);
  expect(prestigeInUse(g)).toBeGreaterThan(before);
  expect(costs(mendSave(structuredClone(g) as GameState))).toEqual(want);
});

it('D-1103 point 3143: a save that bought the Shrine\'s Incense owns Altar Fire, its switch, step and Prestige kept', () => {
  const s = newGame({ seed: 5 }), b = (s.base.buildings['Shrine'] = makeBuilding('Shrine')), old = 'toggle:Incense', now = 'toggle:Altar Fire';
  expect(treeOf('Shrine').some(n => n.id === now)).toBe(true);
  b.nodes[old] = 1; b.toggles[old] = false; b.toggleLevels = { [old]: 4 };
  s.base.prestige.entries = [{ id: 'x0', kind: 'upgrade', building: 'Shrine', node: old, label: 'Shrine: Incense', cost: 1, disabled: false, eff: 1, week: 1 }];
  const g = mendSave(mendSave(structuredClone(s) as GameState)), h = g.base.buildings['Shrine']!;
  expect([h.nodes[now], h.toggles[now], h.toggleLevels![now]]).toEqual([1, false, 4]);
  expect([old in h.nodes, old in h.toggles, old in h.toggleLevels!]).toEqual([false, false, false]);
  expect(g.base.prestige.entries[0]).toMatchObject({ node: now, label: 'Shrine: Altar Fire', cost: nodeCost('Shrine', treeOf('Shrine').find(n => n.id === now)!, 0).prestige });
});
