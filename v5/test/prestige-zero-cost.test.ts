// D-1101 point 7: a Prestige shortfall (held under the in-use list) never blocks a cost of 0 Prestige, such as a Laborer place.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { prestigeCovers, prestigeFree, shortOf } from '../src/engine/base/rules';

describe('D-1101 point 7: 0-Prestige costs with Prestige short', () => {
  it('a cost of 0 is covered with free Prestige below 0; a positive cost is not', () => {
    expect(prestigeCovers(0, -5)).toBe(true);
    expect(prestigeCovers(1, -5)).toBe(false);
    expect(prestigeCovers(3, 3)).toBe(true);
    const s = newGame({ seed: 1 });
    (s.base.prestige.entries ??= []).push({ id: 'x', kind: 'upgrade', building: 'Library', node: 'x', label: 'x', cost: 10, eff: 1 } as never);
    s.base.prestige.held = 2; // 8 short
    expect(prestigeFree(s)).toBeLessThan(0);
    expect(shortOf(s, { gold: 0, prestige: 0, wp: 0, materials: [], seed: null, tier: 1 })).not.toContain('Prestige');
    expect(shortOf(s, { gold: 0, prestige: 1, wp: 0, materials: [], seed: null, tier: 1 })).toContain('Prestige');
  });
});
