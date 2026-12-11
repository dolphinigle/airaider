// D-1103 point 1406 (the designer: "new goods notice should be its own separate imprtant box in the end of week screen"): the week's Market
// news is its own block in the text report, first, and leaves the Base section. Point 1409: its maker always comments on it.
import { describe, expect, it } from 'vitest';
import { playIt } from './play';
import { choices, newGame, step } from '../src/engine';
import { stallNews } from '../src/engine/base/stall';
import { sectionLines } from '../src/engine/week/topics';
import { autoPick } from '../src/cli/policy';
import type { GameState } from '../src/engine/types';

describe('D-1103 point 1406: the new goods block', () => {
  playIt('a week that first made a good opens its text report with NEW GOODS, and no other section repeats it', () => {
    let s: GameState = newGame({ seed: 7 });
    for (let k = 0; k < 40000 && s.week < 40; k++) {
      const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state;
      if (s.screen.name === 'report' && stallNews(s).made.length) break;
    }
    expect(stallNews(s).made.length).toBeGreaterThan(0);
    const lines = sectionLines(s, s.report!);
    expect(lines[0]).toBe('  !! ✨ NEW GOODS');
    expect(lines.filter(l => /First time produced/.test(l))).toHaveLength(1);
    expect(lines.findIndex(l => /First time produced/.test(l))).toBeLessThan(3);
    // D-1103 point 1409: its maker always speaks of it (a line of its own, outside the 2-3 other speakers)
    const maker = s.base.newOnStall![0]!.unit;
    expect(s.report!.notes?.some(n => n.kind === 'stall' && n.unit === maker)).toBe(true);
  });
});
