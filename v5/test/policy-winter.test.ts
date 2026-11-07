// D-0426 item 3: the auto-player prepares for the first winter (stockpiles Food, keeps the Mess Hall's Server and the Farm
// staffed, buys food at the Market when short), so nobody leaves over Food through it.
import { describe, expect, it } from 'vitest';
import { choices, isHalt, newGame, step } from '../src/engine';
import { autoPick } from '../src/cli/policy';

describe('D-0426: the auto-player survives the first winter', () => {
  it('seeds 1 to 3 play through week 12 (the winter is weeks 9 to 11) and no merc leaves over Food', () => {
    for (const seed of [1, 2, 3]) {
      let s = newGame({ seed }), guard = 0;
      while (s.week <= 12 && guard++ < 6000) s = step(s, autoPick(s, choices(s))!.cmd).state;
      expect([9, 10, 11].every(w => isHalt(s, w))).toBe(true);
      expect(s.roster.fallen.filter(f => f.cause === 'hunger'), `seed ${seed}`).toEqual([]);
    }
  }, 120_000);
});
