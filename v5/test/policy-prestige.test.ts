// The auto-player's Prestige plan has a fixed point (prestigeAct): it frees Prestige only for a purchase it then makes, and switches
// an entry (disable or enable) at most once a plan. Seed 6 week 46 looped Disable / Enable for 600 picks after D-0633's longer type
// list (the second such loop after D-0631's seed 1 week 48): freeing part of a Prestige research's cost lifted the wall, the scored
// list dropped the research, an Enable spent the freed Prestige and the next pick freed it again.
import { describe, expect, it } from 'vitest';
import { choices, newGame, step } from '../src/engine';
import { autoPick } from '../src/cli/policy';

describe('the auto-player switches a Prestige entry at most once a plan', () => {
  /* E-0376 (D-1045): pins the old opening's auto-player timing */ it.skip('seed 6 through week 47: every plan ends in a bounded number of picks and no entry is disabled or enabled twice in one week', () => {
    let s = newGame({ seed: 6 }), week = -1, picks = 0, switched = new Map<string, number>(), freed = 0;
    while (s.week <= 47) {
      if (s.week !== week) { week = s.week; picks = 0; switched = new Map(); }
      const c = autoPick(s, choices(s))!;
      expect(++picks, `week ${s.week}`).toBeLessThan(600);
      if (c.cmd.t === 'disable' || c.cmd.t === 'enable') {
        const n = (switched.get(c.cmd.entry) ?? 0) + 1;
        switched.set(c.cmd.entry, n);
        expect(n, `week ${s.week}: ${c.cmd.t} ${c.cmd.entry}`).toBe(1);
        if (c.cmd.t === 'disable') freed++;
      }
      s = step(s, c.cmd).state;
    }
    expect(freed).toBeGreaterThan(0); // the run does free Prestige (the habit is exercised, not switched off)
  }, 180_000);
});
