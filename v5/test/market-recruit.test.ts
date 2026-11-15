// D-0787: the Market's plain recruit ticket is made at the threat level (the board's world level before D-0750's easing); its price
// is marketMarkup × its ticket value at that level; the recruit still joins at Lv 1 (D-0468).
import { describe, expect, it } from 'vitest';
import { P, newGame, worldView } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { nextWeekQuest } from '../src/engine/quest';
import { restockMarket, ticketUnit, ticketValue } from '../src/engine/roster';

describe('D-0787: the plain recruit ware at the threat level', () => {
  it('its ticket level is the threat and its price marketMarkup × value at that level; the recruit joins at Lv 1', () => {
    const s = newGame({ seed: 14 });
    for (const threat of [1, 5, 10, 20]) {
      const w = restockMarket(s, threat)[0]!;
      expect(w.ticket).toMatchObject({ kind: 'recruit', level: threat });
      expect(w.price).toBe(Math.round(P.quest.marketMarkup * ticketValue(w.ticket!)));
      expect(ticketUnit(s, w.ticket!).level).toBe(1);
    }
  });

  it('the stall stocked at step 8 takes the board\'s full threat, and skipped weeks (D-0750) do not lower it', () => {
    const s = newGame({ seed: 14 });
    s.base.buildings.Market = makeBuilding('Market', 22);
    for (const m of s.roster.mercs) m.level = 6; // a world above Lv 1, so the easing has room
    s.quest.skipped = 0;
    nextWeekQuest(s, []);
    const full = worldView(s)!.full;
    expect(s.quest.market[0]!.ticket!.level).toBe(full);
    s.quest.skipped = 3;
    nextWeekQuest(s, []);
    expect(worldView(s)!.threat).toBeLessThan(worldView(s)!.full);
    expect(s.quest.market[0]!.ticket!.level).toBe(worldView(s)!.full);
  });
});
