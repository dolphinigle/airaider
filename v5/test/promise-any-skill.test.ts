// D-1103 point 1325 (the designer: "first roll the recruit, THEN replace one of the skills with it", "Any of its skills at random"): a
// ticket's Guaranteed star is a one-skill lean: the unit rolls as it would without it, then one of its starred skills is raised to it.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { ANY_SKILL, leanTip, newMerc, newTicket, promiseLean } from '../src/engine/roster';
import { ALL_SKILLS } from '../src/engine/data';
import type { Lean } from '../src/engine/types';

describe('the one-skill promise', () => {
  it('names no skill on the Unknown; its star is the ticket star', () => {
    const s = newGame({ seed: 3 }), t = newTicket(s, 'recruit', 4, 1, 'inn', [promiseLean(s.rng, 4)], false);
    expect(t.leans[0]!.name).toBe(ANY_SKILL);
    expect(t.star).toBe(4);
    expect(leanTip(t.leans[0]!)[0]).toContain('picked at random');
  });

  it('raises one of the rolled unit\'s starred skills to its star, never lowering it', () => {
    const s = newGame({ seed: 4 });
    for (let i = 0; i < 300; i++) {
      const m = newMerc(s, { leans: [promiseLean(s.rng, 3.5)] }), l = m.leans![0]!;
      expect(l.hit).toBe(true);
      expect(l.got).toBeGreaterThanOrEqual(3.5);
      expect(m.skills[l.on as 'Cooking']!.star).toBe(l.got);
      expect(ALL_SKILLS.some(k => (m.skills[k]?.star ?? 0) >= 3.5)).toBe(true);
    }
  });

  it('can land on the Wanted skill: a chased skill gets the high star far more often than the old 5%', () => {
    const s = newGame({ seed: 5 }), want: Lean = { group: 'Skill', name: 'Cooking', star: 1.5, strength: 'probably' };
    let n = 0;
    for (let i = 0; i < 600; i++) { const m = newMerc(s, { leans: [promiseLean(s.rng, 4), want] }); if ((m.skills.Cooking?.star ?? 0) >= 4) n++; }
    expect(n / 600).toBeGreaterThan(0.15);
  });
});
