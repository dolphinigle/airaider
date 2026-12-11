// D-1103 point 1394 (the designer: "add new comment option: commenting on an successfu captive escape (ie they escaped)"): a captive or
// thrall whose escape was not stopped this week is the company's news, spoken of by a merc.
import { describe, expect, it } from 'vitest';
import { newGame, weekNotes } from '../src/engine/index';
import { escapeUnit } from '../src/engine/roster';
import { resolveWeek } from '../src/engine/week';

describe('point 1394: the company reacts to an escape', () => {
  it('an escaped captive gets an "escaped" note in the company section, spoken by a merc', () => {
    const s = newGame({ seed: 6 }), c = s.roster.mercs.pop()!;
    c.captive = true;
    s.roster.pens.push(c);
    resolveWeek(s, [], []);
    expect(escapeUnit(s, c.id, [])).toBe(true);
    const n = weekNotes(s, s.report!, [], []).find(x => x.kind === 'escaped');
    expect(n?.why).toBe(`saw ${c.name}, a captive, escape and get away for good`);
    expect(n!.topic).toBe('company');
    expect(s.roster.mercs.some(m => m.id === n!.unit)).toBe(true);
    expect(['They got away.', 'Somebody left a door open.', 'Gone, just like that.', 'We should have watched closer.', 'No sign of them anywhere.', 'One less mouth to feed, I suppose.']).toContain(n!.line);
  });
});
