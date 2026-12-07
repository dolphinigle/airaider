// D-1103 point 1183: a unit remarks on a need good it got the first time (a merc's need good, a thrall's dread good), and now and then a
// merc on a good it used; a new game's first goods are not news.
import { describe, expect, it } from 'vitest';
import { choices, newGame, step, type GameState } from '../src/engine';
import { autoPick } from '../src/cli/policy';

describe('D-1103 point 1183: need goods in the week report', () => {
  it('over a played game: first-served goods give a taste note (never in week one), and an enjoy note comes up some weeks', () => {
    let s: GameState = newGame({ seed: 4 }), g = 0;
    const kinds: { week: number; kind: string; why: string }[] = [];
    let last = 0;
    while (s.week < 30 && g++ < 20000) {
      if (s.report && s.report.week !== last) { last = s.report.week; for (const n of s.report.notes ?? []) kinds.push({ week: s.report.week, kind: n.kind, why: n.why }); }
      const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state;
    }
    expect(s.base.tasted?.length).toBeGreaterThan(0);
    const taste = kinds.filter(k => k.kind === 'taste');
    expect(taste.every(k => k.week > 1)).toBe(true);
    for (const t of taste) expect(t.why).toMatch(/^started getting .+ for the first time$/);
    expect(taste.length + kinds.filter(k => k.kind === 'enjoy').length).toBeGreaterThan(0);
  });
});
