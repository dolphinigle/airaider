// D-1103 point 1604 (the designer: "there should be an event for each prestige upgrade", "If player upgrades two or more prestige at the same
// time, these events should fire in sequence for the weeks ("queued")", "in general some events can be queued, the mandatory ones").
import { describe, expect, it } from 'vitest';
import { P, eventBanner, newGame, prestigeTierOf, rung, tierAt } from '../src/engine';
import { claimRungs, makeBuilding } from '../src/engine/base';
import { tiersDoneAt } from '../src/engine/base/ladder';
import { openMust, TIER_EVENTS } from '../src/engine/events/tiers';
import { resolveWeek, startNextWeek } from '../src/engine/week';
import { REGIONS } from '../src/engine/world/map';
import type { GameEvent, GameState } from '../src/engine/types';

function nextWeek(s: GameState): GameState { resolveWeek(s, [], []); s.phase = 'report'; startNextWeek(s, []); return s; }
const must = (s: GameState): string[] => (s.events.log ?? []).filter(p => p.week === s.week && p.poster === 'milestone').map(p => p.id);
/** Jump to a tier: its Prestige held and its rungs claimed, as the recount does. */
const reach = (s: GameState, n: number): void => { s.base.prestige.held = tierAt(n)!; s.base.prestige.homeHeld = tierAt(n)!; claimRungs(s, [] as GameEvent[]); };

describe('the must-happen events queue', () => {
  it('two tiers and the Inn at once: one a week, in order, each once; no list event beside one', () => {
    const s = newGame({ seed: 3 });
    s.week = 12;
    s.base.buildings.Inn = makeBuilding('Inn');
    reach(s, 3);
    expect(prestigeTierOf(s)).toBe(3);
    const seen: string[] = [];
    for (let i = 0; i < 5; i++) {
      nextWeek(s);
      const m = must(s);
      expect(m.length).toBeLessThanOrEqual(1);
      if (m.length) expect((s.events.log ?? []).filter(p => p.week === s.week && p.poster === 'director')).toEqual([]);
      seen.push(...m);
    }
    expect(seen).toEqual(['key.inn', 'tier.2', 'tier.3']);
  });

  it('the tier\'s reward comes with its event, not with the rung', () => {
    const s = newGame({ seed: 3 });
    s.week = 5;
    const before = s.roster.tickets.filter(t => t.from === 'prestige').length;
    reach(s, 3); // the first recruit's rung
    expect(s.roster.tickets.filter(t => t.from === 'prestige').length).toBe(before);
    nextWeek(s); nextWeek(s);
    expect(must(s)).toEqual(['tier.3']);
    const got = s.roster.tickets.filter(t => t.from === 'prestige');
    expect(got.map(t => [t.kind, t.star])).toEqual([['recruit', P.prestige.ladder.firstStar]]);
    const b = eventBanner(s).find(x => x.id === 'tier.3')!;
    expect(b.effects.join(' ')).toContain('5★ recruit Unknown');
    openMust(s, []); // once only
    expect(s.roster.tickets.filter(t => t.from === 'prestige').length).toBe(got.length);
  });

  it('from tier 3 on, every tier starts on a big prize', () => {
    P.prestige.standings.forEach(([k], i) => { if (i >= 2) expect(rung(k - 1).prize, `tier ${i + 1}`).toBe(true); });
  });

  it('the Warehouse\'s consumable is really given', () => {
    const s = newGame({ seed: 3 });
    s.week = 5;
    s.base.buildings.Warehouse = makeBuilding('Warehouse');
    const n = (x: GameState): number => (x.inv?.stacks ?? []).reduce((a, y) => a + y.n, 0), n0 = n(s);
    nextWeek(s);
    expect(must(s)).toEqual(['key.warehouse']);
    expect(n(s)).toBe(n0 + 1);
  });

  it('an older save: no events for the tiers it has, but the last one\'s when its big prize was still ahead', () => {
    const T = P.prestige.standings;
    expect(tiersDoneAt(0)).toBe(1);
    for (let i = 1; i < T.length; i++) expect([i, i + 1]).toContain(tiersDoneAt(T[i]![0]));
  });

  it('every written tier event is of a region of the map and a tier 2 to 20, its id its own', () => {
    for (const e of TIER_EVENTS) { expect(REGIONS).toContain(e.region); expect(e.tier).toBeGreaterThanOrEqual(2); expect(e.tier).toBeLessThanOrEqual(20); }
    expect(new Set(TIER_EVENTS.map(e => e.id)).size).toBe(TIER_EVENTS.length);
  });
});
