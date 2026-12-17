// D-1103 point 1584 (the designer: "ensure the "master hunters" upgrade is only buyable after keen spotter, keen spoter after catch list
// (smae for other similar "upgrades" like this)"): an upgrade that raises an earlier one is bought only after it; a save that owns it
// without the earlier one keeps it lit.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { makeBuilding, nodeState, treeOf, activeNodes, EXACT_NODE, KIN_NODE, SHARP_NODE } from '../src/engine/base';
import type { GameState } from '../src/engine/types';

function at4(name: string): { s: GameState; b: ReturnType<typeof makeBuilding> } {
  const s = newGame({ seed: 1 }), b = makeBuilding(name);
  s.base.buildings[name] = b; b.tier = 4; b.nodes.t2 = b.nodes.t3 = b.nodes.t4 = 1; s.gold = 1e7;
  return { s, b };
}
const node = (name: string, id: string) => treeOf(name).find(n => n.id === id)!;

describe('upgrade chains (D-1103 point 1584)', () => {
  it('the Captive Market: Master Hunters needs Keen Spotters, Keen Spotters needs the Catch List', () => {
    const { s, b } = at4('Captive Market');
    expect(nodeState(s, b, node('Captive Market', SHARP_NODE)).blocked).toBe('needs Catch List first');
    expect(nodeState(s, b, node('Captive Market', EXACT_NODE)).blocked).toBe('needs Keen Spotters first');
    b.nodes[KIN_NODE] = 1;
    expect(nodeState(s, b, node('Captive Market', SHARP_NODE)).blocked ?? '').not.toMatch(/needs .* first/);
    b.nodes[SHARP_NODE] = 1;
    expect(nodeState(s, b, node('Captive Market', EXACT_NODE)).blocked ?? '').not.toMatch(/needs .* first/);
  });
  it('the Inn and the War Room chain the same way (FT-109: the Broker\'s Hall has one upgrade, no chain)', () => {
    expect(node('Inn', EXACT_NODE).after).toBe(SHARP_NODE);
    expect(node('Inn', SHARP_NODE).after).toBe(KIN_NODE);
    expect(node('War Room', 'special:Nightmare quests').after).toBe('special:Hard quests');
    expect(node('War Room', 'special:Hard quests').after).toBe('special:Medium quests');
    expect(node('War Room', 'special:Super lean').after).toBe('special:Strong lean');
    expect(node('War Room', 'special:Strong lean').after).toBe('special:Reward targeting');
    expect(node("Broker's Hall", 'special:Second Request').after).toBeUndefined();
  });
  it('a save owning a later step without the earlier keeps it lit', () => {
    const { s, b } = at4('Captive Market');
    b.nodes[EXACT_NODE] = 1;
    expect(activeNodes(s, b)[EXACT_NODE]).toBe(1);
  });
});
