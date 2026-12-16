// D-1103 point 1637: a raid (or the debt collectors) is the week's one event: no list event beside it, and it waits for a must-happen event's week.
import { describe, expect, it } from 'vitest';
import { P } from '../src/engine/params';
import { newGame } from '../src/engine';
import { drawEvents } from '../src/engine/events';
import { threatStart } from '../src/engine/events/threats';
import type { GameState } from '../src/engine/types';

const ready = (seed: number): GameState => {
  const s = newGame({ seed });
  Object.assign(s, { week: 30 });
  s.base.prestige.held = P.threats.raidFromHeld + 1; s.events.tiersDone = 30; s.events.queue = []; s.events.conds = []; s.events.log = [];
  s.events.keysDone = [...s.events.keysDone, 'key.library'];
  return s;
};
const week = (s: GameState): string[] => { drawEvents(s, []); threatStart(s, []); return (s.events.log ?? []).filter(e => e.week === s.week && e.start && e.class === 'headline').map(e => e.poster); };

describe('a raid takes the weekly event slot', () => {
  it('a raid week has the raid alone; without one the list deals', () => {
    let listed = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const a = ready(seed); a.events.raidNext = 30;
      expect(week(a), `seed ${seed}`).toEqual(['threats']);
      const b = ready(seed); b.events.raidNext = 99;
      if (week(b).includes('director')) listed++;
    }
    expect(listed).toBeGreaterThan(0);
  });
  it('a must-happen event keeps its week and the raid comes the next', () => {
    const s = ready(2); s.events.raidNext = 30; s.events.queue = ['tier.5'];
    expect(week(s)).toEqual(['milestone']);
    expect(s.events.raidNext).toBe(30);
    s.week = 31;
    expect(week(s)).toEqual(['threats']);
    expect(s.events.raidNext).toBeGreaterThan(31);
  });
  it('none comes the week after a long event', () => {
    const s = ready(2); s.events.raidNext = 30;
    s.events.conds = [{ id: 'x', week: 29, from: 29, to: 31 } as never];
    expect(week(s)).toEqual([]);
  });
});
