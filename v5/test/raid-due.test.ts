// The designer (2026-12-17): "add a new event 1* event, when raider at the gate is at its deadline week, this event should warn you about
// it. it has no effect just a warning", "just one event per faction is fine": a 1★ notice per raider type, the week the raid card is due.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { threatStart } from '../src/engine/events/threats';
import type { GameEvent } from '../src/engine/types';

describe('the raid deadline warning', () => {
  it('comes the week the raid card is due, once, 1★, no effect, with the raid headline\'s picture', () => {
    const s = newGame({ seed: 7 });
    s.base.prestige.held = 9999; // the raid clock runs (D-1153)
    threatStart(s, []);
    const q = s.quest.board.find(x => x.threat?.kind === 'raid')!, due = q.threat!.due, pic = s.events.log!.find(x => x.id === 'threat.raid')!.pic;
    const warned = (): typeof s.events.log => s.events.log!.filter(x => x.id === 'threat.raidDue');
    for (let w = s.week + 1; w <= due; w++) {
      s.week = w; const ev: GameEvent[] = []; threatStart(s, ev);
      expect(warned()!.length).toBe(w === due ? 1 : 0);
    }
    const e = warned()![0]!;
    expect([e.star, e.class, e.good, e.paper, e.pic, e.gaves]).toEqual([1, 'notice', false, due, pic, undefined]);
    expect(e.line).toMatch(/this week/);
  });
});
