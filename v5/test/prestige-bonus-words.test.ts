// D-1103 points 1181, 1189: a Prestige building's unique bonus says what it grows with and exactly what it gives, on its card.
import { describe, expect, it } from 'vitest';
import { newGame, workDoes } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { BONUS_WORDS, uniqueBonus } from '../src/engine/base/bonus';

describe('D-1103 point 1189: the unique bonus in words', () => {
  it('each Prestige building names its stat; the card says the Effectiveness it gives now, from what, and the most', () => {
    const s = newGame({ seed: 3 });
    for (const name of Object.keys(BONUS_WORDS)) {
      s.base.buildings[name] = makeBuilding(name);
      const u = uniqueBonus(s, name)!;
      expect(u.words).toBe(BONUS_WORDS[name]);
      const lines = workDoes(s, name)!.join(' ');
      expect(lines).toContain(`Special bonus: `); // D-1103 point 1314: the designer's word
      expect(lines).toContain(`growing with ${BONUS_WORDS[name]}: ${u.now}`);
      expect(lines).toMatch(/at the most\)/);
    }
  });
});
