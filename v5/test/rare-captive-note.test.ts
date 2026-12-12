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

// D-1103 point 1457 (the designer: "merc should comment on a new rare thrall too (ie x broke a new thrall etc)"): a rare captive made a
// thrall in the Training Pit is the company's news, spoken by its Trainer
describe('point 1457: the company reacts to a rare new thrall', () => {
  it('its Trainer speaks of breaking it; with no Trainer, another unit saw it; a plain one gets no rare note', () => {
    const s = newGame({ seed: 6 }), c = s.roster.mercs.pop()!, t = s.roster.mercs[1]!;
    for (const k of Object.values(c.skills)) if (k) k.star = P.ai.rareStar;
    c.thrall = true; c.joined = s.week; s.roster.thralls.push(c);
    resolveWeek(s, [], []);
    c.joined = s.week;
    const ev = [{ t: 'enthrall' as const, unit: c.id, text: '', by: t.id }];
    const n = weekNotes(s, s.report!, [], ev).find(x => x.kind === 'rare');
    expect(n?.why).toBe(`broke ${c.name}, a captive worth a fortune, into a thrall in the Training Pit`);
    expect(n!.unit).toBe(t.id);
    const m = weekNotes(s, s.report!, [], [{ t: 'enthrall', unit: c.id, text: '' }]).find(x => x.kind === 'rare');
    expect(m?.why).toBe(`saw ${c.name}, a captive worth a fortune, broken into a thrall in the Training Pit`);
    expect(m!.unit).not.toBe(c.id);
    for (const k of Object.values(c.skills)) if (k) k.star = 1;
    expect(weekNotes(s, s.report!, [], ev).some(x => x.kind === 'rare')).toBe(false);
  });
});
