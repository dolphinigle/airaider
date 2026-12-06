// D-1103 point 1092: the Quests door (and the text UI's board line) warns when nobody goes on a quest this week.
import { describe, expect, it } from 'vitest';
import { newGame, noQuestThisWeek, choices } from '../src/engine/index';
import { makeBoard } from '../src/engine/quest/board';
import type { GameState } from '../src/engine/types';

const game = (): GameState => { const s = newGame({ seed: 7 }); if (!s.quest.board.length) s.quest.board = makeBoard(s); return s; };

describe('point 1092: nobody on a quest this week', () => {
  it('warns with quests on the board and none picked with a full squad; quiet once a full squad is picked', () => {
    const s = game();
    expect(s.quest.board.length).toBeGreaterThan(0);
    s.quest.plan = { quest: null, squad: [] };
    expect(noQuestThisWeek(s)).toBe(true);
    const q = s.quest.board[0]!;
    s.quest.plan = { quest: q.id, squad: [] };
    expect(noQuestThisWeek(s)).toBe(true);
    s.quest.plan = { quest: q.id, squad: s.roster.mercs.slice(0, q.size).map(m => m.id) };
    expect(s.quest.plan.squad.length).toBe(q.size);
    expect(noQuestThisWeek(s)).toBe(false);
    s.quest.board = [];
    expect(noQuestThisWeek(s)).toBe(false);
  });
  it('the text UI board line says nobody goes out', () => {
    const s = game();
    expect(s.quest.board.length).toBeGreaterThan(0);
    s.quest.plan = { quest: null, squad: [] };
    const b = choices(s).find(c => c.id === 'board');
    expect(b?.label).toMatch(/nobody goes out/);
  });
});
