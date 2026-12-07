// FT-036 (D-1103 points 906 and 971): the difficulty setting. Hard is the balance; Normal and Easy draw 75% / 50% of the goods a need
// basket draws, Morale and Terror points unchanged; picked at a new game, lowered mid-game, never raised.
import { describe, expect, it } from 'vitest';
import { P, choices, levelText, newGame, previewWeek, step, type GameDifficulty } from '../src/engine';

const used = (d: GameDifficulty, good: string): number => previewWeek(newGame({ seed: 3, difficulty: d })).goods.find(g => g.good === good)?.used ?? 0;

describe('difficulty setting', () => {
  it('a new game is Hard unless picked, and keeps the pick', () => {
    expect(newGame({ seed: 3 }).difficulty).toBeUndefined();
    expect(newGame({ seed: 3, difficulty: 'easy' }).difficulty).toBe('easy');
  });
  it('the needs draw P.difficulty.needs of their goods: Hard 95%, Normal 75%, Easy 50%', () => {
    expect(P.difficulty.needs).toEqual({ hard: 0.95, normal: 0.75, easy: 0.5 });
    for (const good of ['water', 'vegetables']) {
      const hard = used('hard', good);
      expect(hard).toBeGreaterThan(0);
      expect(used('normal', good)).toBeCloseTo(hard * P.difficulty.needs.normal! / P.difficulty.needs.hard!, 6);
      expect(used('easy', good)).toBeCloseTo(hard * P.difficulty.needs.easy! / P.difficulty.needs.hard!, 6);
    }
  });
  it('the Morale a week gives is the same on every setting', () => {
    const m = (d: GameDifficulty): number[] => { const s = newGame({ seed: 3, difficulty: d }); const r = step(s, { t: 'endWeek' }, choices(s).filter(c => c.cmd.t === 'endWeek')); return r.state.roster.mercs.map(x => x.morale); };
    expect(m('easy')).toEqual(m('hard'));
  });
  it('lowers from the hold, never raises', () => {
    const s = newGame({ seed: 3, difficulty: 'normal' }), cs = choices(s).filter(c => c.cmd.t === 'difficulty');
    expect(cs.map(c => (c.cmd as { to: string }).to)).toEqual(['easy']);
    const e = step(s, cs[0]!.cmd).state;
    expect(e.difficulty).toBe('easy');
    expect(choices(e).some(c => c.cmd.t === 'difficulty')).toBe(false);
    expect(step(e, { t: 'difficulty', to: 'hard' }).state.difficulty).toBe('easy'); // not listed: refused
  });
  it('a need item\'s draw in words follows the setting', () => {
    const hard = newGame({ seed: 3 }), easy = newGame({ seed: 3, difficulty: 'easy' });
    expect(levelText('Food', 'vegetables', 1, easy)).not.toBe(levelText('Food', 'vegetables', 1, hard));
  });
});

describe('D-1103 point 1212: the difficulty adds to the manpower limit', () => {
  it('Easy +2, Normal +1, Hard as before, at the start and after every rung (the ladder\'s "rises to" line too)', async () => {
    const { manpowerLimit, limitAfter } = await import('../src/engine/base');
    const hard = newGame({ seed: 3 }), base = manpowerLimit(hard);
    expect(base).toBe(P.prestige.manpower.base);
    expect(manpowerLimit(newGame({ seed: 3, difficulty: 'hard' }))).toBe(base);
    expect(manpowerLimit(newGame({ seed: 3, difficulty: 'normal' }))).toBe(base + 1);
    const easy = newGame({ seed: 3, difficulty: 'easy' });
    expect(manpowerLimit(easy)).toBe(base + 2);
    expect(limitAfter(3, easy)).toBeCloseTo(limitAfter(3, hard) + 2, 6);
  });
});
