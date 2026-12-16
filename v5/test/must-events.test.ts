// D-1103 point 1604 (the designer: "there should be an event for each prestige upgrade", "If player upgrades two or more prestige at the same
// time, these events should fire in sequence for the weeks ("queued")", "in general some events can be queued, the mandatory ones").
import { describe, expect, it } from 'vitest';
import { P, eventBanner, newGame, prestigeTierOf, rung, rungAt, rungManpower, tierAt } from '../src/engine';
import { claimRungs, makeBuilding } from '../src/engine/base';
import { openMust, TIER_EVENTS } from '../src/engine/events/tiers';
import { resolveWeek, startNextWeek } from '../src/engine/week';
import { REGIONS } from '../src/engine/world/map';
import type { GameEvent, GameState } from '../src/engine/types';

function nextWeek(s: GameState): GameState { resolveWeek(s, [], []); s.phase = 'report'; startNextWeek(s, []); return s; }
const must = (s: GameState): string[] => (s.events.log ?? []).filter(p => p.week === s.week && p.poster === 'milestone').map(p => p.id);
/** Jump to a tier: its Prestige held and its rungs claimed, as the recount does. */
const reach = (s: GameState, n: number): void => { s.base.prestige.held = tierAt(n)!; s.base.prestige.homeHeld = tierAt(n)!; claimRungs(s, [] as GameEvent[]); };

describe('the must-happen events queue', () => {
  it('every tier from 3 on starts with its best prize, all its rare items and +1 manpower (points 1606, 1607), and the events fit their tier\'s prize', () => {
    const start = (n: number): number => P.prestige.standings[n - 1]![0] - 1;
    for (let n = 3; n <= P.prestige.standings.length; n++) { expect(rungManpower(start(n))).toBe(1); expect(rung(start(n)).prize).toBe(true); }
    const rank = (k: number): number => (rung(k).prize ? (rung(k).kind === 'box' ? 0 : 10) + rung(k).star : -1);
    for (let n = 3; n <= P.prestige.standings.length; n++) for (let k = start(n) + 1; k < (P.prestige.standings[n] ? start(n + 1) : P.prestige.ladder.rungs.length); k++) { expect(rank(k)).toBeLessThanOrEqual(rank(start(n))); expect(rung(k).extra).toBeUndefined(); }
    expect([24, 32, 36, 40].map(at => { const k = P.prestige.ladder.rungs.findIndex(r => r[0] === at); return `${rungManpower(k)} ${rung(k).kind}`; })).toEqual(['1 relicUnknown', '1 item', '0 box', '1 recruit']); // the designer's four
    // data/tier-events.json was written for these kinds (E-0539): a change here needs its texts rewritten
    const kinds = Array.from({ length: 19 }, (_, i) => rung(start(i + 2)).kind);
    const R = 'relicUnknown', U = 'recruit', C = 'captive'; // the texts of 7, 9, 12, 14, 17 and 20 bring a chest: a relic lies in it
    expect(kinds).toEqual(['item', U, R, U, R, R, C, R, C, R, R, C, R, C, R, R, C, R, R]);
    for (const r of REGIONS) for (let n = 2; n <= 20; n++) expect(TIER_EVENTS.filter(e => e.region === r && e.tier === n).length).toBeGreaterThanOrEqual(2);
  });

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
    // D-1103 point 1630: the Unknown says it came with the event (its title and story), never with Prestige
    expect(s.roster.tickets.filter(t => t.from === 'prestige').length).toBe(before);
    const got = s.roster.tickets.filter(t => t.from === 'event'), post = s.events.log!.find(p => p.id === 'tier.3')!;
    expect(got.map(t => [t.where, t.story])).toEqual([[post.title, post.line]]);
    expect(got.map(t => [t.kind, t.star])).toEqual([['recruit', P.prestige.ladder.firstStar]]);
    const b = eventBanner(s).find(x => x.id === 'tier.3')!;
    expect(b.effects.join(' ')).toContain('5★ recruit Unknown');
    openMust(s, []); // once only
    expect(s.roster.tickets.filter(t => t.from === 'event').length).toBe(got.length);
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

  it('every written tier event is of a region of the map and a tier 2 to 20, its id its own', () => {
    for (const e of TIER_EVENTS) { expect(REGIONS).toContain(e.region); expect(e.tier).toBeGreaterThanOrEqual(2); expect(e.tier).toBeLessThanOrEqual(20); }
    expect(new Set(TIER_EVENTS.map(e => e.id)).size).toBe(TIER_EVENTS.length);
  });
});

it('D-1103 point 1630: a jump over several rungs holds back only the new tiers\' first rungs; the others pay at once', () => {
  const s = newGame({ seed: 3 });
  s.week = 5;
  const ev: GameEvent[] = [], starts = P.prestige.standings.map(([k]) => k - 1), n = P.prestige.standings[3]![0] + 2; // past tier 4's first rung
  s.base.prestige.held = rungAt(n - 1);
  claimRungs(s, ev);
  const paid = ev.flatMap(e => (e.t === 'prestige' && e.rung ? [e.rung] : []));
  paid.forEach((r, k) => expect(!!r.later, `rung ${k}`).toBe(starts.includes(k)));
});
