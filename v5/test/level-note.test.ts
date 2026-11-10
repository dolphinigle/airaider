// The Reward screen's level-up line (the designer, 2026-11-10: "the reward screen should clearly say if someone is ready for level UP
// or if someone ready for level up but not enough morale"): levelNote says ready, held by Morale (XP there, Morale short) or nothing
// (XP still filling), and the text UI's Reward prints the same.
import { describe, expect, it } from 'vitest';
import { P, levelNote, newGame, xpToNext } from '../src/engine';
import { clone } from '../src/engine/util';

describe('levelNote', () => {
  const s0 = newGame({ seed: 7 }), m0 = s0.roster.mercs[0]!;
  it('is nothing while the XP bar is filling', () => {
    const s = clone(s0), m = s.roster.mercs[0]!;
    m.xp = 0;
    expect(levelNote(s, m).state).toBeNull();
  });
  it('is held when the XP is there and Morale is short', () => {
    const s = clone(s0), m = s.roster.mercs[0]!;
    m.level = 4; m.xp = xpToNext(m); m.morale = 0;
    const n = levelNote(s, m);
    expect(P.morale.forLevel[m.level + 1]).toBeGreaterThan(0);
    expect(n.state).toBe('held');
    expect(n.line).toMatch(/held: Morale 0( → -?[\d.]+)? of/); // D-0542: now → after this week
  });
  it('is ready when both are there', () => {
    const s = clone(s0), m = s.roster.mercs[0]!;
    m.level = 4; m.xp = xpToNext(m); m.morale = P.morale.forLevel[m.level + 1]! + 1;
    const n = levelNote(s, m);
    expect(n.state).toBe('ready');
    expect(n.line).toMatch(/Ready to level up/);
  });
  it('leaves the unit alone', () => { expect(m0.level).toBe(1); });
});
