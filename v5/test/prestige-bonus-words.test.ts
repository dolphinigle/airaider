// D-1103 point 1181: a Prestige building's unique bonus says what it grows with, on its card and in the Prestige breakdown.
import { describe, expect, it } from 'vitest';
import { newGame, workDoes } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { BONUS_WORDS, uniqueBonus } from '../src/engine/base/week';

describe('D-1103 point 1181: the unique bonus in words', () => {
  it('each bonus building names its stat; the card says what it grows with, its cap and what it gives now', () => {
    const s = newGame({ seed: 3 });
    for (const name of Object.keys(BONUS_WORDS)) {
      s.base.buildings[name] = makeBuilding(name);
      const u = uniqueBonus(s, name)!;
      expect(u.words).toBe(BONUS_WORDS[name]);
      const lines = workDoes(s, name)!.join(' ');
      expect(lines).toContain(`growing with ${BONUS_WORDS[name]}`);
      expect(lines).toMatch(/Unique bonus: up to \+\d+% on its workers' Prestige/); // D-1103 point 1188
    }
  });
});
