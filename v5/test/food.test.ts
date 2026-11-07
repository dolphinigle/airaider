// D-0426 items 1 to 3: Food is a requirement mercs leave over (mercs.md "Food leave", loop.md rule 14) and the calendar's winter
// halts food gathering (base.md "Calendar"). Ladder, leave order, winter halt, forecast, the Market's winter price, events, migration.
import { describe, expect, it } from 'vitest';
import { P, calendarView, choices, isHalt, migrationNotes, nextHalt, newGame, step, topBar, upgradeSave, weekPlan } from '../src/engine';
import { makeBuilding, runHomeWork } from '../src/engine/base';
import { hungerStatus, hungerWeek, leavingMercs, restockMarket } from '../src/engine/roster';
import { fit } from '../src/engine/events/director';
import { EVENT_BY_ID } from '../src/engine/events/data';
import type { GameEvent, GameState } from '../src/engine/types';

function by(s: GameState, id: string): GameState {
  const c = choices(s).find(x => x.id === id);
  expect(c, `choice ${id} on ${s.phase}/${s.screen.name}: ${choices(s).map(x => x.id).join(' ')}`).toBeDefined();
  const r = step(s, c!.cmd);
  expect(r.events.filter(e => e.t === 'error')).toEqual([]);
  return r.state;
}
/** Skip the quest, end the week, read the report, on to the next board. */
const weekOn = (s: GameState): GameState => { let x = by(s, 'skip'); x = by(x, 'end'); return by(x, 'next'); };

/** A new game with a staffed Mess Hall (the Cook) that has fed a merc once, so Food counts toward leaving. */
function fedBase(seed = 7): GameState {
  const s = newGame({ seed });
  s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall', 4);
  const cook = s.roster.mercs.find(m => m.skills.Cooking) ?? s.roster.mercs[0]!;
  s.base.buildings['Mess Hall'].jobs[0]!.workers = [cook.id];
  s.base.fedSince = 1;
  return s;
}

describe('D-0426: the calendar', () => {
  it('a 12-week year in four seasons; game week 1 is the year\'s week 2, the first winter weeks 9 to 11, then every 12 weeks', () => {
    const s = newGame({ seed: 1 });
    expect(s.calendar).toEqual({ startAt: P.calendar.startAt });
    const season = (w: number): string => calendarView(s, w).season;
    expect([1, 2, 3, 4, 7, 8, 9, 10, 11, 12].map(season)).toEqual(['Spring', 'Spring', 'Summer', 'Summer', 'Autumn', 'Autumn', 'Winter', 'Winter', 'Winter', 'Spring']);
    expect([8, 9, 10, 11, 12].map(w => isHalt(s, w))).toEqual([false, true, true, true, false]);
    expect([21, 22, 23].every(w => isHalt(s, w)) && !isHalt(s, 20) && !isHalt(s, 24)).toBe(true);
    expect(nextHalt(s, 1)).toEqual({ from: 9, to: 11, inWeeks: 8, name: 'Winter' });
    expect(nextHalt(s, 10)).toEqual({ from: 9, to: 11, inWeeks: 0, name: 'Winter' });
    expect(calendarView(s, 12)).toMatchObject({ year: 2, weekInYear: 1, season: 'Spring' });
  });
  it('the forecast shows from week 5 (4 weeks ahead), names the halt in winter, and is on the top bar, End week and the Week plan', () => {
    const s = newGame({ seed: 1 });
    expect(calendarView(s, 4).forecast).toBeNull();
    expect(calendarView(s, 5).forecast).toMatch(/^Winter in 4 weeks \(weeks 9 to 11\): no food is gathered/);
    expect(calendarView(s, 10).forecast).toMatch(/^Winter: no food is gathered .* until week 12, 2 weeks left/);
    expect(calendarView(s, 12).forecast).toBeNull();
    const w5 = { ...s, week: 5 };
    expect(topBar(w5).calendar.forecast).toMatch(/Winter in 4 weeks/);
    expect(topBar(w5).calendar.label).toBe('Summer, week 6 of 12 (year 1)');
    const base = { ...w5, screen: { name: 'base' as const } };
    const end = choices(base).find(c => c.id === 'end')!;
    expect(end.label).toMatch(/Winter in 4 weeks/);
    expect(end.preview?.forecast).toMatch(/Winter in 4 weeks/);
    expect(weekPlan(w5).forecast).toMatch(/Winter in 4 weeks/);
    expect(weekPlan(w5).warnings.some(w => /Winter in 4 weeks/.test(w.text))).toBe(true);
  });
  it('in a winter week the Farm gathers no vegetables; the same work makes them in autumn; the Kitchen still cooks from stock', () => {
    const s = newGame({ seed: 1 }), [a, b] = s.roster.mercs;
    s.base.buildings.Farm = makeBuilding('Farm', 3);
    s.base.buildings.Farm.jobs[0]!.workers = [a!.id];
    s.base.buildings.Kitchen = makeBuilding('Kitchen', 4);
    s.base.buildings.Kitchen.jobs[0]!.workers = [b!.id];
    s.stock.vegetables = 5; s.stock.meat = 5; s.stock.fish = 5;
    const made = (week: number): Record<string, number> => {
      const x: GameState = JSON.parse(JSON.stringify({ ...s, week }));
      runHomeWork(x, [], []);
      return Object.fromEntries(Object.entries(x.base.flows).map(([g, f]) => [g, f.made]));
    };
    expect(made(8).vegetables ?? 0).toBeGreaterThan(0);
    expect(made(9).vegetables ?? 0).toBe(0);
    expect(made(9).meal ?? 0).toBe(made(8).meal ?? 0); // a recipe from stock is no gathering
  });
  it('the Market sells food at ×winterFoodMult in a winter week, other goods at their price', () => {
    const s = newGame({ seed: 2 });
    s.base.buildings.Market = makeBuilding('Market', 5);
    const price = (week: number, good: string): number | undefined => restockMarket({ ...JSON.parse(JSON.stringify(s)), week }).find(w => w.good === good)?.price;
    expect(price(9, 'vegetables')).toBe(Math.round(price(8, 'vegetables')! * P.calendar.winterFoodMult));
    expect(price(9, 'wood')).toBe(price(8, 'wood'));
  });
  it('events: in winter no output event lands on a halt building (no double halt); elsewhere and in autumn it may', () => {
    const s = newGame({ seed: 1 });
    s.base.buildings.Farm = makeBuilding('Farm', 3);
    s.base.output = { Farm: 2, 'Work Yard': 2 };
    const farmDown = EVENT_BY_ID['out.farm.down.strong']!, yardDown = EVENT_BY_ID['out.work yard.down.mild']!;
    expect(fit({ ...s, week: 8 }, farmDown)).toBe(1);
    expect(fit({ ...s, week: 9 }, farmDown)).toBe(0);
    expect(fit({ ...s, week: 9 }, yardDown)).toBe(1);
    expect(fit({ ...s, week: 9 }, EVENT_BY_ID['out.farm.up.strong']!)).toBe(0);
  });
});

describe('D-0426: Food is a requirement (the leave ladder)', () => {
  it('a short week makes a merc Hungry, the 2nd warns "will leave next week", a fed week resets the count', () => {
    const s = fedBase(), m = s.roster.mercs[1]!, ev: GameEvent[] = [];
    const fed = (share: number): Record<string, number> => Object.fromEntries(s.roster.mercs.map(x => [x.id, x.id === m.id ? share : 1]));
    hungerWeek(s, fed(0), ev);
    expect(m.hunger).toBe(1);
    expect(hungerStatus(m)).toMatchObject({ streak: 1, leaving: false });
    expect(hungerStatus(m)!.text).toMatch(/^Hungry/);
    hungerWeek(s, fed(0.5), ev); // a partly fed week is short (P.food.fedShare 1)
    expect(m.hunger).toBe(2);
    expect(hungerStatus(m)!.leaving).toBe(true);
    expect(hungerStatus(m)!.text).toMatch(/will leave next week/);
    expect(leavingMercs(s).map(x => x.id)).toEqual([m.id]);
    const lines = hungerWeek(s, fed(1), ev);
    expect(m.hunger).toBeUndefined();
    expect(hungerStatus(m)).toBeNull();
    expect(lines.join(' ')).toMatch(/fed again/);
    expect(s.roster.mercs).toContain(m);
  });
  it('the 3rd short week in a row the merc leaves: off the roster, its Job and equipped relic freed, gone as hunger (no death), tallied leave', () => {
    const s = fedBase(), m = s.roster.mercs.find(x => !s.base.buildings['Mess Hall']!.jobs[0]!.workers.includes(x.id))!;
    s.base.buildings['Work Yard']!.jobs[0]!.workers = [m.id];
    s.roster.relics.push({ id: 'r900', name: 'Test Ring', type: 'Jewelry', star: 1, level: 1, craftsmanship: 1, qualities: [], traits: [], slot: { kind: 'equip', unit: m.id }, text: '' } as never);
    m.hunger = 2;
    const ev: GameEvent[] = [], fed = Object.fromEntries(s.roster.mercs.map(x => [x.id, x.id === m.id ? 0 : 1]));
    const lines = hungerWeek(s, fed, ev);
    expect(s.roster.mercs.some(x => x.id === m.id)).toBe(false);
    expect(s.base.buildings['Work Yard']!.jobs[0]!.workers).not.toContain(m.id);
    expect(s.roster.relics.find(r => r.id === 'r900')!.slot).toBeNull();
    expect(s.roster.fallen.at(-1)).toMatchObject({ id: m.id, cause: 'hunger' });
    expect(s.tally.leave).toBe(1);
    expect(s.tally.death).toBeUndefined();
    expect(ev.some(e => e.t === 'leave' && e.unit === m.id)).toBe(true);
    expect(lines.join(' ')).toMatch(new RegExp(`${m.name} LEFT: Food was short 3 weeks in a row`));
  });
  it('leave order: at most P.food.leavePerWeek a week, the longest streak first, ties the lowest level; the rest stay warned', () => {
    const s = fedBase(), [a, b, c] = s.roster.mercs;
    a!.level = 3; b!.level = 1; c!.level = 2;
    a!.hunger = 2; b!.hunger = 2; c!.hunger = 3; // c: the longest streak
    const none = Object.fromEntries(s.roster.mercs.map(x => [x.id, 0]));
    hungerWeek(s, none, []);
    expect(s.roster.fallen.map(f => f.id)).toEqual([c!.id]);
    expect(leavingMercs(s).map(x => x.id)).toEqual([b!.id, a!.id]); // both at 3 now: the lower level goes first
    hungerWeek(s, Object.fromEntries(s.roster.mercs.map(x => [x.id, 0])), []);
    expect(s.roster.fallen.map(f => f.id)).toEqual([c!.id, b!.id]);
  });
  it('no count before the Mess Hall has fed a merc in full (the mercs forage); thralls have no Food need', () => {
    const s = newGame({ seed: 7 }), none = Object.fromEntries(s.roster.mercs.map(x => [x.id, 0]));
    hungerWeek(s, none, []);
    expect(s.roster.mercs.every(m => m.hunger == null)).toBe(true);
    s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall', 4);
    for (let i = 0; i < 4; i++) hungerWeek(s, none, []);
    expect(s.roster.mercs).toHaveLength(3);
    expect(s.base.fedSince).toBeUndefined();
    hungerWeek(s, { ...none, [s.roster.mercs[0]!.id]: 1 }, []);
    expect(s.base.fedSince).toBe(s.week);
    expect(s.roster.mercs[1]!.hunger).toBe(1);
  });
  it('D-0440: the forage grace ends at P.food.countBy, Mess Hall or not, and both UIs say from which week', () => {
    let s = newGame({ seed: 7 });
    const note = new RegExp(`Food counts from week ${P.food.countBy}`);
    expect(weekPlan(s).warnings.some(w => note.test(w.text))).toBe(true); // the Week plan shows it from week 1
    expect(choices({ ...s, screen: { name: 'base' as const } }).find(c => c.id === 'end')!.label).not.toMatch(note); // End week only near it
    s.week = P.food.countBy - P.calendar.forecastWeeks;
    const end = choices({ ...s, screen: { name: 'base' as const } }).find(c => c.id === 'end')!;
    expect(end.label).toMatch(note); // the CLI prints the label
    expect((end.preview as { grace?: string }).grace).toMatch(note); // the GUI's End week bar draws the preview's grace line
    s.week = P.food.countBy - 1;
    s.stock = {}; // no Mess Hall and nothing to eat: no Food is served at all
    s = weekOn(s);
    expect(s.base.fedSince).toBeUndefined();
    expect(s.roster.mercs.every(m => m.hunger == null)).toBe(true);
    expect(weekPlan(s).warnings.some(w => note.test(w.text))).toBe(false); // from week countBy Food counts
    for (let i = 0; i < P.food.leaveAt; i++) { s.events.active = []; s = weekOn(s); }
    expect(s.base.fedSince).toBe(P.food.countBy);
    expect(s.roster.fallen.filter(f => f.cause === 'hunger')).toHaveLength(P.food.leavePerWeek);
  });
  it('D-0440: a Feast Day (Food met free) on a base with no food does not start the count; it still resets a streak', () => {
    let s = newGame({ seed: 7 });
    s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall', 4); // built, unstaffed, no food
    s.stock = {};
    s.events.active = [{ id: 'need.food.free', week: s.week }];
    s = weekOn(s);
    expect(s.base.fedSince).toBeUndefined();
    expect(s.roster.mercs.every(m => m.hunger == null)).toBe(true);
    const f = fedBase(), m = f.roster.mercs[0]!;
    m.hunger = 2;
    f.events.active = [{ id: 'need.food.free', week: f.week }];
    f.stock = {};
    const r = weekOn(f);
    expect(r.roster.mercs.find(x => x.id === m.id)!.hunger).toBeUndefined(); // a free week is fed
  });
  it('through the week: a base with no food warns on End week and the Week plan, and a merc leaves on the 3rd short week', () => {
    let s = fedBase(3);
    s.stock = {}; // nothing to eat
    s = weekOn(s);
    expect(s.roster.mercs.every(m => m.hunger === 1)).toBe(true);
    expect(s.history.at(-1)!.tally.leave).toBeUndefined();
    s = weekOn(s);
    s.events.active = []; // week 3's scripted good event could be Feast Day (Food met free): this test wants a plain short week
    const base = by(s, 'skip'), end = choices(base).find(c => c.id === 'end')!;
    expect(end.label).toMatch(/LEAVING: .* goes if Food is short this week \(2 short weeks in a row; this week looks short\)/);
    expect((end.preview?.hunger as { leaving: boolean }[]).every(h => h.leaving)).toBe(true);
    expect(weekPlan(base).warnings.filter(w => /WILL LEAVE/.test(w.text))).toHaveLength(3);
    expect(weekPlan(base).warnings.find(w => /WILL LEAVE/.test(w.text))!.fix).toMatchObject({ screen: 'building', id: 'Mess Hall' });
    const r = by(by(base, 'end'), 'next');
    expect(r.roster.mercs).toHaveLength(3 - P.food.leavePerWeek);
    expect(r.roster.fallen.filter(f => f.cause === 'hunger')).toHaveLength(P.food.leavePerWeek);
    expect(r.history.at(-1)!.tally.leave).toBe(P.food.leavePerWeek);
    expect(r.report!.lines.some(l => / LEFT: Food was short 3 weeks in a row/.test(l))).toBe(true);
  });
});

describe('D-0426: old saves', () => {
  /** a save as the rules before D-0426 wrote it: no calendar, no hunger counts, in winter */
  const oldSave = (): GameState => {
    const s = fedBase(5) as unknown as Record<string, unknown> & GameState;
    delete (s as { calendar?: unknown }).calendar;
    delete s.base.fedSince;
    s.week = 10;
    s.stock = {};
    return JSON.parse(JSON.stringify(s)) as GameState;
  };
  it('an old save gets the calendar from its week, a migration note, and the migration is a no-op the second time', () => {
    const old = oldSave(), notes = migrationNotes(JSON.stringify(old), old);
    expect(notes.some(n => /The calendar starts \(D-0426\): week 10 is Winter, week 11 of 12 \(year 1\)/.test(n))).toBe(true);
    const up = upgradeSave(old);
    expect(up.calendar).toEqual({ startAt: P.calendar.startAt });
    expect(isHalt(up)).toBe(true);
    expect((old as Partial<GameState>).calendar).toBeUndefined(); // the input is not mutated
    expect(upgradeSave(up)).toBe(up);
    expect(migrationNotes(JSON.stringify(up), up).some(n => /calendar/.test(n))).toBe(false);
  });
  it('no merc leaves in the first loaded weeks from a count that did not exist: the ladder starts at 0', () => {
    let s = upgradeSave(oldSave());
    s.base.fedSince = 1; // even with Food counting from the first week played
    s = weekOn(s);
    expect(s.roster.mercs).toHaveLength(3);
    expect(s.roster.mercs.every(m => (m.hunger ?? 0) <= 1)).toBe(true);
    s = weekOn(s);
    expect(s.roster.mercs).toHaveLength(3);
  });
});
