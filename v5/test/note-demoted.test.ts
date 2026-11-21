// D-1101 point 4: the end-of-week report has a merc's comment when the level its Morale supports fell this week.
import { describe, expect, it } from 'vitest';
import { newGame, P } from '../src/engine';
import { weekNotes } from '../src/engine/week/notes';
import type { WeekReport } from '../src/engine/types';

describe('D-1101 point 4: a level lost to low Morale', () => {
  it('a merc whose Morale fell below its level\'s need gets the demoted note; one whose level held does not', () => {
    const s = newGame({ seed: 1 }), [a, b] = s.roster.mercs, f = P.morale.forLevel;
    a!.level = 5; b!.level = 5; // a merc whose own level is above what its Morale now holds
    const r = { week: s.week, morale: [{ unit: a!.id, before: f[4]! + 0.5, after: f[3]! + 0.1 }, { unit: b!.id, before: f[4]! + 0.5, after: f[4]! + 0.2 }], xp: {}, used: {} } as unknown as WeekReport;
    const raw = weekNotes(s, r, [], []);
    const all = [...raw];
    expect(all.some(n => n.kind === 'demoted' && n.unit === a!.id && /lost a level/.test(n.why))).toBe(true);
    expect(all.some(n => n.kind === 'demoted' && n.unit === b!.id)).toBe(false);
  });
});
