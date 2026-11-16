// A merc's room relic slot deals distinct wants (coordinator, 2026-11-16: a third want repeating the first or second was counted
// twice by slotScore): the wants are drawn without repeating; slotScore is unchanged.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { newMerc } from '../src/engine/roster';

describe('room wants', () => {
  it('a new merc\'s and thrall\'s room wants never repeat, over many seeds', () => {
    let n = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const s = newGame({ seed });
      for (const m of [...s.roster.mercs, newMerc(s), newMerc(s, { thrall: true }), newMerc(s, { captive: true })]) {
        const keys = m.wants.map(w => `${w.group}:${w.value}`);
        expect(new Set(keys).size, keys.join(' ')).toBe(keys.length);
        expect(keys.length).toBe(3);
        n++;
      }
    }
    expect(n).toBeGreaterThan(1000);
  });
});
