// D-1103 point 1527 (the designer: "when a crazy even tis over, there should be a news about it plus merc commenting. eg most 4* and 5*
// events"): a big event (P.events.overStar and up) whose condition ran more than a week is news the week it ends, and someone speaks of it.
import { describe, expect, it } from 'vitest';
import { newGame, P } from '../src/engine';
import { eventsOver } from '../src/engine/events/read';
import { EVENT_BY_ID } from '../src/engine/events/data';
import { resolveWeek } from '../src/engine/week';
import type { GameState } from '../src/engine/types';

const DIS = 'out.farm.down.disaster';
function game(ago: number): GameState {
  const s = newGame({ seed: 3 });
  s.phase = 'plan'; s.screen = { name: 'base' }; s.week = 20;
  s.events = { ...s.events, active: [], past: [{ id: DIS, week: s.week - ago } as never] };
  return s;
}

describe('a big event over', () => {
  it('the 4½★ catastrophe ends its fourth week: news with what is back, and a voice on it', () => {
    expect(EVENT_BY_ID[DIS]!.star).toBeGreaterThanOrEqual(P.events.overStar);
    const s = game(P.events.disasterWeeks - 1);
    expect(eventsOver(s)).toEqual([{ name: EVENT_BY_ID[DIS]!.title, good: false, weeks: P.events.disasterWeeks, back: 'the Farm works as before' }]);
    resolveWeek(s, [], []);
    const f = s.report!.topics!.base!.find(x => x.kind === 'eventOver');
    expect(f?.text).toBe(`${EVENT_BY_ID[DIS]!.title} is over after ${P.events.disasterWeeks} weeks: the Farm works as before.`);
    const n = s.report!.notes!.find(x => x.kind === 'eventOver');
    expect(n?.why).toContain(`saw ${EVENT_BY_ID[DIS]!.title} end`);
    expect(n?.topic).toBe('base');
  });
  it('not before its last week, and never for a one-week or small event', () => {
    expect(eventsOver(game(1))).toEqual([]);
    const s = newGame({ seed: 3 }); s.week = 20; s.events = { ...s.events, active: [], past: [{ id: 'out.farm.down.strong', week: 19 } as never] };
    expect(eventsOver(s)).toEqual([]);
  });
});
