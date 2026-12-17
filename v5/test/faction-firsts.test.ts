// D-1103 point 1657: a faction's first-time events wait in the must-happen queue: favour 10 with a quest of theirs that week, the first
// blueprint, recruit and gift of each step brought by their own event.
import { describe, expect, it } from 'vitest';
import { P, newGame } from '../src/engine';
import type { GameEvent, GameState } from '../src/engine/types';
import { makeBuilding } from '../src/engine/base';
import { drawEvents } from '../src/engine/events';
import { FIRST_EVENTS, firstTelling } from '../src/engine/events/firsts';
import { openMust } from '../src/engine/events/tiers';
import { EMBASSY, FACTIONS, factionWeek, favourKey, standingWeek } from '../src/engine/factions';
import { makeBoard } from '../src/engine/quest/board';

const game = (seed = 5): GameState => {
  const s = newGame({ seed });
  s.base.buildings[EMBASSY] = makeBuilding(EMBASSY);
  s.events.keysDone.push('key.embassy');
  s.factions = { lanes: {}, blueprints: [], firstQuest: 0 };
  return s;
};
const open = (s: GameState): GameEvent[] => { const ev: GameEvent[] = []; s.week += 1; drawEvents(s, ev); openMust(s, ev); return ev; };
const first = (s: GameState) => (s.events.log ?? []).filter(e => /^faction\.[a-z]+\./.test(e.id) && e.week === s.week && e.class === 'headline');

describe('the factions\' first-time events (D-1103 point 1657)', () => {
  it('favour 10: an event once, and a card of theirs on that week\'s board, on every seed', () => {
    for (const f of FACTIONS) {
      const s = game(10 + FACTIONS.indexOf(f));
      s.stock[favourKey(f.id)] = 12;
      standingWeek(s, []); standingWeek(s, []);
      expect(s.events.queue.filter(x => x.startsWith('faction.'))).toEqual([`faction.${f.id}.quests`]);
      s.stock[favourKey(f.id)] = 8; // fallen below since: the event still brings its quest
      open(s);
      expect(first(s).map(e => e.faction)).toEqual([f.id]);
      expect(makeBoard(s).some(q => q.faction?.id === f.id)).toBe(true);
      standingWeek(s, []);
      expect(s.events.queue).toEqual([]);
    }
  });
  it('a first gift waits for its event, which brings it; the next of its kind lands at once', () => {
    const s = game(), f = FACTIONS.find(x => x.id === 'woods')!;
    s.factions!.firsts = ['faction.woods.race', 'faction.woods.recruit20'];
    s.stock[favourKey('woods')] = 100;
    s.factions!.lanes.woods = { value: { cur: { step: 40, need: 1, fill: 0, kind: 'pull' }, saved: [], begun: true }, free: { cur: { step: 20, need: 99, fill: 0, kind: 'unit', star: 3 }, saved: [], begun: true } };
    expect(factionWeek(s, [])).toEqual([`${f.name} has something on the way to the fort.`]);
    expect(s.factions!.held!['faction.woods.gift40']).toBeTruthy();
    open(s);
    expect(s.factions!.held).toEqual({});
    const e = first(s)[0]!;
    expect(e.gave).toMatch(/^Gift: (?!nothing)/);
    s.stock[favourKey('woods')] = 100;
    s.factions!.lanes.woods!.value.cur = { step: 40, need: 1, fill: 0, kind: 'pull' };
    expect(factionWeek(s, [])[0]).toContain('sends a gift');
  });
  it('a first recruit and a blueprint: one a week, the recruit the man or woman its telling says, the blueprint owned when its event comes', () => {
    const s = game();
    s.stock[favourKey('kingdom')] = 20;
    s.factions!.lanes.kingdom = { value: { cur: null, saved: [] }, free: { cur: { step: 20, need: 1, fill: 0, kind: 'race' }, saved: [], begun: true } };
    factionWeek(s, []);
    expect(s.factions!.lanes.kingdom!.free.cur!.kind).toBe('unit'); // the blueprint on its way is not rolled again
    expect(s.factions!.blueprints).toEqual([]);
    s.factions!.held!['faction.kingdom.recruit20'] = { step: 20, need: 1, fill: 1, kind: 'unit', star: 3, unit: 'recruit' };
    s.events.queue.push('faction.kingdom.recruit20');
    open(s);
    expect(s.factions!.blueprints).toEqual(['race:westerner']);
    const n = s.roster.tickets.length;
    open(s);
    const t = s.roster.tickets.at(-1)!, g = firstTelling(s, 'kingdom', 'recruit20')?.gender;
    expect(s.roster.tickets.length).toBe(n + 1);
    expect(t).toMatchObject({ kind: 'recruit', star: 3 });
    expect(t.leans.some(l => l.kind === 'race' && l.name === 'westerner')).toBe(true);
    if (g) expect(t.leans.some(l => l.kind === 'gender' && l.name === g)).toBe(true);
  });
  // The stories are written with all the other new events (point 1660); until then the events say plainly what happened.
  it.runIf(FIRST_EVENTS.length)('every faction has several tellings of each (favour 10 the most), all distinct', () => {
    const whats = ['quests', 'race', 't5', ...P.factions.free.map(x => `recruit${x.step}`), ...P.factions.value.map(x => `gift${x.step}`)];
    for (const f of FACTIONS) for (const w of whats) expect(FIRST_EVENTS.filter(e => e.faction === f.id && e.what === w).length, `${f.id} ${w}`).toBeGreaterThanOrEqual(w === 'quests' ? 4 : 2);
    expect(new Set(FIRST_EVENTS.map(e => e.id)).size).toBe(FIRST_EVENTS.length);
    expect(new Set(FIRST_EVENTS.map(e => e.t)).size).toBe(FIRST_EVENTS.length);
  });
});
