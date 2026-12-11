// D-1103 point 1375 (the designer: "add mersc commenting on rare captives too not just rare mercs"): a rare captive kept in the pens
// this week is the company's news, as a rare talent joining is (D-0630).
import { describe, expect, it } from 'vitest';
import { newGame, P, weekNotes } from '../src/engine/index';
import { unitStar } from '../src/engine/roster';
import { resolveWeek } from '../src/engine/week';

describe('point 1375: the company reacts to a rare captive', () => {
  it('a rare captive kept this week gets a "brought to the pens" note, spoken by another unit; a plain one does not', () => {
    const s = newGame({ seed: 6 }), c = s.roster.mercs.pop()!;
    c.captive = true; c.ticket = 'tx'; c.joined = s.week;
    for (const k of Object.values(c.skills)) if (k) k.star = P.ai.rareStar;
    expect(unitStar(c)).toBeGreaterThanOrEqual(P.ai.rareStar);
    s.roster.pens.push(c);
    resolveWeek(s, [], []);
    c.joined = s.week;
    const notes = weekNotes(s, s.report!, [], []), n = notes.find(x => x.kind === 'rare' && x.why.includes('brought to the pens'));
    expect(n?.why).toBe(`saw ${c.name} brought to the pens, a captive worth a fortune`);
    expect(n!.unit).not.toBe(c.id);
    for (const k of Object.values(c.skills)) if (k) k.star = 1;
    expect(weekNotes(s, s.report!, [], []).some(x => x.why.includes('brought to the pens'))).toBe(false);
  });
});
