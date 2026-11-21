// The Reward screen's level-up line (the designer, 2026-11-10): levelNote says held by Morale (the top skill's bar full, Morale short) or
// nothing (the bar still filling). D-1094 point 33: a unit levels by itself as its top skill passes the rest, so it is never "ready to click".
import { describe, expect, it } from 'vitest';
import { P, levelNote, newGame, skillXpNeed } from '../src/engine';
import { clone } from '../src/engine/util';

describe('levelNote', () => {
  const s0 = newGame({ seed: 7 }), m0 = s0.roster.mercs[0]!;
  it('is nothing while the top skill\'s bar is filling', () => {
    const s = clone(s0), m = s.roster.mercs[0]!;
    for (const v of Object.values(m.skills)) v!.xp = 0;
    expect(levelNote(s, m).state).toBeNull();
  });
  it('is held when the top skill\'s bar is full and Morale is short', () => {
    const s = clone(s0), m = s.roster.mercs[0]!;
    m.skills.Nature = { star: 1, level: 4, xp: skillXpNeed(4) }; m.level = 4; m.morale = 0; m.moraleLevel = 4;
    const n = levelNote(s, m);
    expect(P.morale.forLevel[m.level + 1]).toBeGreaterThan(0);
    expect(n.state).toBe('held');
    expect(n.line).toMatch(/held: Morale 0( → -?[\d.]+)? of/); // D-0542: now → after this week
  });
  it('leaves the unit alone', () => { expect(m0.level).toBe(1); });
});
