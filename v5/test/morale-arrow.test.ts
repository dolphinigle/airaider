// D-0542 (the designer, 2026-11-11: "the morale in the card/roster etc should have like prestige a x -> y"): a unit's Morale
// (Terror) shows now → after this week; one number when the two match at one decimal; the direction colours the after value.
import { describe, expect, it } from 'vitest';
import { levelGate, moraleArrow, moraleArrowText, newGame } from '../src/engine';
import { gateText } from '../src/cli/screens/common';

describe('moraleArrow', () => {
  it('shows one number when now and after match at one decimal', () => {
    expect(moraleArrow(4.2, 4.2)).toEqual({ now: 4.2, after: null, dir: 'same' });
    expect(moraleArrow(4.21, 4.24)).toEqual({ now: 4.2, after: null, dir: 'same' });
    expect(moraleArrowText(3, 3.04)).toBe('3');
    expect(moraleArrowText(0, -0.01)).toBe('0'); // no "-0"
  });
  it('rises', () => {
    expect(moraleArrow(4.2, 5.1)).toEqual({ now: 4.2, after: 5.1, dir: 'up' });
    expect(moraleArrowText(4.2, 5.1)).toBe('4.2 → 5.1');
  });
  it('falls', () => {
    expect(moraleArrow(6, 4.84)).toEqual({ now: 6, after: 4.8, dir: 'down' });
    expect(moraleArrowText(6, 4.84)).toBe('6 → 4.8');
  });
  it('the text UI gate line reads now → after / need, as the GUI gauge label', () => {
    const s = newGame({ seed: 7 }), m = s.roster.mercs[0]!, g = levelGate(s, m);
    expect(gateText(s, m)).toBe(`Morale ${moraleArrowText(g.morale, g.projected)} / ${g.need} for Lv ${m.level + 1}`);
  });
});
