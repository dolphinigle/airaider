// D-1103 point 1504 (the designer: "pls change so the recruits start at 2* instead for loot. we want it to be valuable instead of worthless
// compared to inn"; "i think easy should give up to 3*. medium to 4*"; "medium average at 21 should be 3.5 hard 3.9. nightmare 4.3.";
// "i think token value is best"; "the key thing about them should be RARITY not value. 5* for example is a hIgh rarity low value item"):
// a pull's recruit and captive tickets are rolled as the Inn's best of n by the source's difficulty and level, cost a flat token, and show
// their star's rarity.
import { describe, expect, it } from 'vitest';
import { P, newGame } from '../src/engine';
import { bestOfOdds } from '../src/engine/roster';
import { boxDifficulty, difficultyOdds, loot, lootTicketStar } from '../src/engine/loot';

/** The exact mean of lootTicketStar, from the closed form. */
function mean(d: string, level: number): number {
  const u = P.loot.unitTicket, r = u.rolls[d]!, W = P.roster.mercWp;
  return bestOfOdds((r.workers * W[level]!) / W[1]!).reduce((a, [st, p]) => a + Math.min(r.cap, Math.max(u.floor, st + r.up)) * p, 0);
}

describe('point 1504: loot unit tickets: rarity by difficulty, a token value', () => {
  it('the Lv 21 means are the designer\'s; harder quests pay better tickets at every level', () => {
    expect(mean('medium', 21)).toBeCloseTo(3.5, 1);
    expect(mean('hard', 21)).toBeCloseTo(3.9, 1);
    expect(mean('nightmare', 21)).toBeCloseTo(4.3, 1);
    for (const lv of [1, 5, 10, 15, 21]) {
      expect(mean('medium', lv)).toBeGreaterThanOrEqual(mean('easy', lv) - 0.05);
      expect(mean('hard', lv)).toBeGreaterThan(mean('medium', lv));
      expect(mean('nightmare', lv)).toBeGreaterThan(mean('hard', lv));
    }
  });
  it('never under 2 stars; easy at most 3, medium at most 4', () => {
    const s = newGame({ seed: 11 });
    for (let i = 0; i < 400; i++) {
      for (const [d, cap] of [['easy', 3], ['medium', 4], ['hard', 5], ['nightmare', 5]] as const) {
        const st = lootTicketStar(s, d, 21);
        expect(st).toBeGreaterThanOrEqual(2); expect(st).toBeLessThanOrEqual(cap);
      }
      expect(lootTicketStar(s, 'nightmare', 1)).toBeGreaterThanOrEqual(2);
    }
    expect([1, 2, 3, 4, 5].map(boxDifficulty)).toEqual(['easy', 'easy', 'medium', 'hard', 'nightmare']);
  });
  it('a pulled ticket costs the token and shows its star\'s rarity', () => {
    const s = newGame({ seed: 12 });
    let seen = 0;
    for (let i = 0; i < 300 && seen < 20; i++) {
      const pull = loot(s, 2000, { odds: difficultyOdds('hard'), level: 21, from: 'quest', difficulty: 'hard', lean: ['recruit'], leanMult: 50 });
      for (const d of pull.drops) {
        if (d.kind !== 'ticket' || d.ticket.kind === 'relic') continue;
        seen++;
        expect(d.value).toBe(P.loot.unitTicket.token);
        expect(d.ticket.star).toBeGreaterThanOrEqual(2);
        expect(d.tier).toBe(Math.round((d.ticket.star - 1) * 2 + 1));
      }
    }
    expect(seen).toBeGreaterThan(0);
  });
});
