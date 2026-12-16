// D-1103 point 1452 (the designer: "the prestige preview for future rewards in the prestige screen should display the ones that grant new
// prestige tiers instead"): past the next rung, the bar's rungs are the next two that raise the company's standing.
import { describe, expect, it } from 'vitest';
import { newGame, prestigeBar } from '../src/engine';
import { rungsPaid, standingAt } from '../src/engine/base/ladder';

describe('point 1452: the Prestige bar previews the next new standings', () => {
  it('the last paid, the next, then the next two rungs that bring a new standing, each named', () => {
    const s = newGame({ seed: 4 }), bar = prestigeBar(s), paid = rungsPaid(s);
    const rises = bar.rungs.filter(r => r.standing && r.index > paid); // the next rung may start a tier itself (tier 2's is the first rung)
    expect(rises.length).toBe(2);
    for (const r of rises) {
      expect(r.index).toBeGreaterThan(paid);
      expect(standingAt(r.index + 1).index).toBeGreaterThan(standingAt(r.index).index);
      expect(r.standing).toBe(standingAt(r.index + 1).name);
    }
    expect(rises[0]!.standing).not.toBe(rises[1]!.standing);
    // nothing between the next rung and the first rise that does not raise the standing
    for (const r of bar.rungs.filter(x => x.index > paid && !x.standing)) expect(r.index).toBe(paid);
  });
});
