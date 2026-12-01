// D-1102 point 8 (the designer: "remove the "level of quest go down by 1" when you do nothing. you can control the level if too high by
// reducing prestige enough."): a week ended with no quest sent leaves next week's board at the world level (D-0750's easing is gone).
import { forCmd } from './board';
import { describe, expect, it } from 'vitest';
import { P, endWeekSummary, newGame, step } from '../src/engine';
import type { Command, GameState } from '../src/engine/types';
import { worldLevel } from '../src/engine/quest/board';
import { squadSize } from '../src/engine/quest/board';
import { openMedium } from './unlock-helpers';

const go = (s: GameState, ...cmds: Command[]): GameState => { for (const c of cmds) { const r = step(forCmd(s, c), c); if (r.events.some(e => e.t === 'error')) throw new Error(JSON.stringify(r.events)); s = r.state; } return s; };
const med = (qs: GameState['quest']['board']) => qs.find(q => q.difficulty === 'medium')!;

describe('D-1102 point 8: skipping the quest no longer eases the threat', () => {
  it('a week with no quest sent: the prepared board is at the world level, never eased', () => {
    let s = openMedium(newGame({ seed: 9 }));
    for (const m of s.roster.mercs) m.level = 5; // a world above Lv 1, where easing would have shown
    s = go(s, { t: 'skipQuest' }, { t: 'endWeek' });
    const p = med(s.prep!.board);
    expect(p.eased).toBeUndefined();
    expect(p.level).toBe(Math.max(1, worldLevel(s, squadSize(s)))); // R88: every card at the world level (no level offset)
  });

  it('the End week summary has no easing line', () => {
    const s = openMedium(newGame({ seed: 9 }));
    expect('easeTo' in endWeekSummary(s)).toBe(false);
  });
});
