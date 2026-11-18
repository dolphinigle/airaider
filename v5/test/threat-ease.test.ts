// D-0750: a week ended with no quest sent eases next week's board one threat level (each further skipped week one more, never
// below Lv 1); the week a quest is sent, the board after it is back at the current threat level. The preload prepares it on the copy.
import { describe, expect, it } from 'vitest';
import { P, endWeekSummary, newGame, step, worldView } from '../src/engine';
import type { Command, GameState } from '../src/engine/types';
import { makeBoard } from '../src/engine/quest';
import { openMedium } from './unlock-helpers';

const go = (s: GameState, ...cmds: Command[]): GameState => { for (const c of cmds) { const r = step(s, c); if (r.events.some(e => e.t === 'error')) throw new Error(JSON.stringify(r.events)); s = r.state; } return s; };
const skip = (s: GameState): GameState => go(s, { t: 'skipQuest' }, { t: 'endWeek' });
const med = (qs: GameState['quest']['board']) => qs.find(q => q.difficulty === 'medium')!;
const world = (q: GameState['quest']['board'][number]): number => q.level - (P.quest.levelOffset.medium ?? 0) + (q.eased ?? 0);

describe('D-0750: skipping the quest eases the threat', () => {
  it.skip('counts the weeks in a row with no quest sent; the prepared board is one level lower a week, back at full threat once a quest is sent', () => {
    let s = openMedium(newGame({ seed: 9 }));
    s.quest.skipped = 0;
    for (const m of s.roster.mercs) m.level = 5; // a world above Lv 1, so there is room to ease
    s = skip(s);
    expect(s.quest.skipped).toBe(1);
    const p1 = med(s.prep!.board);
    expect(p1.eased).toBe(1);
    s = go(s, { t: 'continue' });
    expect(worldView(s)!.line).toMatch(new RegExp(`^Threat Lv ${world(p1)}, eased to Lv ${world(p1) - 1}: no quest for 1 week ·`));
    s = skip(s);
    expect(s.quest.skipped).toBe(2);
    expect(med(s.prep!.board).eased).toBe(Math.min(2, world(med(s.prep!.board)) - 1));
    s = go(s, { t: 'continue' });
    s = go(s, { t: 'selectQuest', quest: s.quest.board[0]!.id }, { t: 'fillSquad' }, { t: 'confirmPlan' }, { t: 'endWeek' });
    expect(s.prep!.board.every(q => !q.eased)).toBe(true); // the copy resolved a sent quest: full threat
    s = go(s, { t: 'goAll' });
    expect(s.quest.skipped).toBe(0);
  });

  it('never below Lv 1', () => {
    const s = openMedium(newGame({ seed: 9 }));
    s.quest.skipped = 50;
    const b = makeBoard(s);
    expect(med(b).level).toBe(Math.max(1, 1 + (P.quest.levelOffset.medium ?? 0)));
  });

  it('the End week summary says it when no quest is sent, and not when one is', () => {
    const s = openMedium(newGame({ seed: 9 }));
    expect(endWeekSummary(s).easeTo).toBeGreaterThanOrEqual(1);
    const sent = go(s, { t: 'selectQuest', quest: s.quest.board[0]!.id }, { t: 'fillSquad' });
    expect(endWeekSummary(sent).easeTo).toBeNull();
  });
});
