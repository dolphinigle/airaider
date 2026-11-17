// D-0603 key events (events.md "Key events"): once a game, the week after the milestone (the building first stands), on top of
// the week's draw.
import { describe, expect, it } from 'vitest';
import { P, bannerLines, choices, eventBanner, newGame } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { EVENT_BY_ID, KEY_EVENTS, merchantStall } from '../src/engine/events';
import { resolveWeek, startNextWeek } from '../src/engine/week';
import { renderScreen } from '../src/cli/screen';
import type { GameEvent, GameState } from '../src/engine/types';

/** Resolve this week (nobody away) and start the next, as leaving the report does. */
function nextWeek(s: GameState, ev: GameEvent[] = []): GameState {
  resolveWeek(s, [], ev);
  s.phase = 'report';
  startNextWeek(s, ev);
  return s;
}
const keysIn = (s: GameState): string[] => s.events.active.map(a => a.id).filter(id => id.startsWith('key.'));
const text = (s: GameState): string => renderScreen(s, choices(s));
const ordinary = (s: GameState): string[] => s.events.active.map(a => a.id).filter(id => !id.startsWith('key.'));

describe('D-0603: key events', () => {
  it('the table: each row has a milestone and is never in the weekly draw', () => {
    expect(KEY_EVENTS.map(k => k.id)).toEqual(['key.inn', 'key.market', 'key.warehouse']); // D-0970: the Warehouse's
    for (const k of KEY_EVENTS) expect(EVENT_BY_ID[k.id]).toBe(k);
  });

  it('the Inn: the week after it first stands two free recruit Strangers arrive, once; never again (rebuilt, later weeks)', () => {
    const s = newGame({ seed: 3 });
    s.week = 8;
    s.base.buildings.Inn = makeBuilding('Inn', 20); // built in week 8
    expect(keysIn(s)).toEqual([]);
    const t0 = s.roster.tickets.length, ev: GameEvent[] = [];
    nextWeek(s, ev);
    expect(s.week).toBe(9);
    expect(keysIn(s)).toEqual(['key.inn']);
    const fresh = s.roster.tickets.slice(t0).filter(t => t.kind === 'recruit');
    expect(fresh.length).toBeGreaterThanOrEqual(2); // the Inn's own Strangers may come too; two came free with the event
    expect(s.events.active.find(a => a.id === 'key.inn')!.note).toMatch(/^2 free recruits: .+; .+ \(see Unknowns\)\.$/);
    expect(s.events.keysDone).toContain('key.inn');
    expect(ev.some(e => e.t === 'event' && e.event === 'key.inn')).toBe(true);
    // the banner, the text UI and the report show it like a drawn event
    expect(eventBanner(s).find(b => b.id === 'key.inn')!.chips[0]!.text).toBe('+2 recruits');
    expect(bannerLines(s).some(l => l.startsWith('[GOOD] The Inn Opens:'))).toBe(true);
    expect(text(s)).toContain('The Inn Opens');
    resolveWeek(s, [], []);
    expect(s.report!.events).toContain('The Inn Opens');
    // never again: later weeks, or the Inn torn down and built again
    s.phase = 'report'; startNextWeek(s, []);
    expect(keysIn(s)).toEqual([]);
    delete s.base.buildings.Inn; nextWeek(s);
    s.base.buildings.Inn = makeBuilding('Inn', 21); nextWeek(s);
    for (let i = 0; i < 4; i++) { nextWeek(s); expect(keysIn(s)).toEqual([]); }
  });

  it('the Market: the week after it first stands a merchant\'s stall stands for the week, once', () => {
    const s = newGame({ seed: 5 });
    s.week = 10;
    s.base.buildings.Market = makeBuilding('Market', 20);
    nextWeek(s);
    expect(keysIn(s)).toEqual(['key.market']);
    expect(merchantStall(s)).toBe(true);
    expect(s.quest.market.every(w => !w.needsTrader)).toBe(true); // it sells without a Trader this week
    expect(ordinary(s)).not.toContain('market.washed'); // the week's draw stays off the Market's target that week
    nextWeek(s);
    expect(keysIn(s)).toEqual([]);
  });

  it('a week with a key event still has its ordinary draw (week 3\'s scripted good event)', () => {
    const s = newGame({ seed: 2 });
    s.week = 2;
    s.base.buildings.Inn = makeBuilding('Inn', 20);
    s.base.buildings.Market = makeBuilding('Market', 21);
    nextWeek(s);
    expect(s.week).toBe(P.events.firstGoodWeek);
    expect(keysIn(s).sort()).toEqual(['key.inn', 'key.market']);
    expect(ordinary(s)).toHaveLength(1);
    expect(EVENT_BY_ID[ordinary(s)[0]!]!.good).toBe(true);
  });

  it('an old save without keysDone, the Inn already standing: it fires at the next week start, once', () => {
    const s = newGame({ seed: 4 });
    s.week = 30;
    s.base.buildings.Inn = makeBuilding('Inn', 20);
    delete s.events.keysDone;
    nextWeek(s);
    expect(keysIn(s)).toEqual(['key.inn']);
    nextWeek(s);
    expect(keysIn(s)).toEqual([]);
  });
});
