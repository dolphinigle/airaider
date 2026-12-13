// D-0426 items 1 to 3, D-0449: Food (and Drink, test/rations.test.ts) is a requirement mercs leave over (mercs.md "Food and Drink
// leave", loop.md rule 14) and the calendar's winter halts food gathering (base.md "Calendar"). Ladder, leave order, winter halt,
// forecast, the Market's winter price, events, the calendar's migration.
import { forPick } from './board';
import { describe, expect, it } from 'vitest';
import { P, calendarView, choices, stockUpOrder, isHalt, nextHalt, newGame, step, topBar, weekPlan } from '../src/engine';
import { makeBuilding, runHomeWork } from '../src/engine/base';
import { applyRosterCommand, hungerStatus, hungerWeek, isAvatar, leavingMercs, rosterChoices, wage } from '../src/engine/roster';
import { traitMoraleOf } from '../src/engine/base/week';
import { WINTER_NODE, buyWhy, stallCost, stallUnit } from '../src/engine/base';
import { marketClosing, winterStall } from '../src/engine/events/read';
import type { FedShares } from '../src/engine/base';
import { fit } from '../src/engine/events/director';
import { EVENT_BY_ID } from '../src/engine/events/data';
import type { GameEvent, GameState } from '../src/engine/types';

function by(s: GameState, id: string): GameState {
  s = forPick(s, x => x.id === id);
  const c = choices(s).find(x => x.id === id);
  expect(c, `choice ${id} on ${s.phase}/${s.screen.name}: ${choices(s).map(x => x.id).join(' ')}`).toBeDefined();
  const r = step(s, c!.cmd);
  expect(r.events.filter(e => e.t === 'error')).toEqual([]);
  return r.state;
}
/** Skip the quest, end the week, read the report, on to the next board. */
const weekOn = (s: GameState): GameState => { let x = by(s, 'skip'); x = by(x, 'end'); return by(x, 'next'); };

/** A new game with a staffed Mess Hall (the Cook). */
function fedBase(seed = 7): GameState {
  const s = newGame({ seed });
  s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall');
  const cook = s.roster.mercs.find(m => m.skills.Cooking) ?? s.roster.mercs[0]!;
  s.base.buildings['Mess Hall'].jobs[0]!.workers = [cook.id];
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
    expect(topBar(w5).calendar.label).toBe('Year 1, Summer, week 3'); // D-1126 (point 469): the date with years
    const base = { ...w5, screen: { name: 'base' as const } };
    const end = choices(base).find(c => c.id === 'end')!;
    expect(end.label).toMatch(/Winter in 4 weeks/);
    expect(end.preview?.forecast).toMatch(/Winter in 4 weeks/);
    expect(weekPlan(w5).forecast).toMatch(/Winter in 4 weeks/);
    expect(weekPlan(w5).warnings.some(w => /Winter in 4 weeks/.test(w.text))).toBe(true);
  });
  it('in a winter week the Farm gathers no vegetables; the same work makes them in autumn; the Kitchen still cooks from stock', () => {
    const s = newGame({ seed: 1 }), [a, b] = s.roster.mercs;
    s.base.buildings.Farm = makeBuilding('Farm');
    s.base.buildings.Farm.jobs[0]!.workers = [a!.id];
    s.base.buildings.Kitchen = makeBuilding('Kitchen');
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
  it('D-1103 point 1497: the Market shuts in a winter week, warned ahead; its T4 Winter Stall keeps it open at ×mult on every good', () => {
    const s = newGame({ seed: 2 });
    s.base.buildings.Market = makeBuilding('Market');
    const at = (week: number): GameState => ({ ...JSON.parse(JSON.stringify(s)), week });
    const price = (week: number, good: string): number => stallCost(at(week), good, 5); // D-1138: any amount; five units
    const unit = (week: number, good: string): number => stallUnit(at(week), good);
    expect(isHalt(at(9))).toBe(true);
    expect(buyWhy(at(9), 'vegetables', 1)).toBe('the Market is closed this week');
    expect(buyWhy(at(8), 'vegetables', 1)).toBeNull();
    expect(marketClosing(at(8))).toBe(1); // the calendar says it ahead (P.calendar.marketShutWarn)
    expect(marketClosing(at(6))).toBe(3); expect(marketClosing(at(5))).toBe(0); // said from three weeks ahead
    // the Winter Stall: open in winter, every good at the mult (food no extra)
    s.base.buildings.Market!.tier = 4; s.base.buildings.Market!.nodes = { ...s.base.buildings.Market!.nodes, t2: 1, t3: 1, t4: 1, [WINTER_NODE]: 1 };
    expect(winterStall(at(9))).toBe(true);
    expect(buyWhy(at(9), 'vegetables', 1)).toBeNull();
    for (const g of ['vegetables', 'wood']) expect(unit(9, g)).toBeCloseTo(unit(8, g) * P.calendar.winterStall.mult, 9);
    expect(price(9, 'wood')).toBe(Math.round(5 * unit(8, 'wood') * P.calendar.winterStall.mult)); // the price rounds once, on the winter unit
  });
  it('D-1103 point 1520: before the Market shuts, Stock up buys stockUpWeeks of the shut weeks\' use (less what is held), one choice; none once shut or far off', () => {
    const s = newGame({ seed: 2 });
    s.base.buildings.Market = makeBuilding('Market');
    s.phase = 'plan'; s.screen = { name: 'market', from: 'base' } as never; s.gold = 5000; s.stock = { vegetables: 2 }; // little held
    const at = (week: number): GameState => ({ ...JSON.parse(JSON.stringify(s)), week });
    expect(stockUpOrder(at(5))).toEqual({}); // not warned yet
    expect(stockUpOrder(at(9))).toEqual({}); // shut
    const w = at(8), o = stockUpOrder(w);
    expect(Object.keys(o).length).toBeGreaterThan(0);
    for (const [g, n] of Object.entries(o)) { expect(n).toBeGreaterThan(0); expect(buyWhy(w, g, 1)).toBeNull(); }
    const c = choices(w).find(x => x.id === 'wst')!;
    expect(c.cmd).toEqual({ t: 'buyGoodsMany', goods: o });
    const r = step(w, c.cmd), after = r.state;
    for (const [g, n] of Object.entries(o)) expect(after.stock[g] ?? 0).toBeCloseTo((w.stock[g] ?? 0) + n, 6);
    expect(stockUpOrder(after)).toEqual({}); // stocked: nothing more to buy
    const poor = at(8); poor.gold = 3; // short of gold: buys what it can, in order, never into debt
    const p = step(poor, { t: 'buyGoodsMany', goods: o }).state;
    expect(p.gold).toBeGreaterThanOrEqual(0);
  });
  it('events: in winter no output event lands on a halt building (no double halt); elsewhere and in autumn it may', () => {
    const s = newGame({ seed: 1 });
    s.base.buildings.Farm = makeBuilding('Farm');
    s.base.output = { Farm: 2, 'Work Yard': 2 };
    const farmDown = EVENT_BY_ID['out.farm.down.strong']!, yardDown = EVENT_BY_ID['out.work yard.down.mild']!;
    expect(fit({ ...s, week: 8 }, farmDown)).toBe(1);
    expect(fit({ ...s, week: 9 }, farmDown)).toBe(0);
    expect(fit({ ...s, week: 9 }, yardDown)).toBe(1);
    expect(fit({ ...s, week: 9 }, EVENT_BY_ID['out.farm.up.strong']!)).toBe(0);
  });
});

/** Food shares as consumeNeeds writes them, every merc watered. */
const foodOnly = (s: GameState, food: Record<string, number>): FedShares => ({ Food: food, Drink: Object.fromEntries(s.roster.mercs.map(x => [x.id, 1])) });

describe('D-0426: Food is a requirement (the leave ladder)', () => {
  it('a short week makes a merc Hungry, the 2nd warns "will leave next week", a fed week resets the count', () => {
    const s = fedBase(), m = s.roster.mercs[1]!, ev: GameEvent[] = [];
    const fed = (share: number): FedShares => foodOnly(s, Object.fromEntries(s.roster.mercs.map(x => [x.id, x.id === m.id ? share : 1])));
    hungerWeek(s, fed(0), ev);
    expect(m.hunger).toBe(1);
    expect(hungerStatus(m)).toMatchObject([{ need: 'Food', streak: 1, leaving: false }]);
    expect(hungerStatus(m)[0]!.text).toMatch(/^Hungry/);
    hungerWeek(s, fed(P.food.fedShare / 2), ev); // a week well under its share is short (P.food.fedShare)
    expect(m.hunger).toBe(2);
    expect(hungerStatus(m)[0]!.leaving).toBe(true);
    expect(hungerStatus(m)[0]!.text).toMatch(/will leave next week/);
    expect(leavingMercs(s).map(x => x.id)).toEqual([m.id]);
    const lines = hungerWeek(s, fed(1), ev);
    expect(m.hunger).toBeUndefined();
    expect(hungerStatus(m)).toEqual([]);
    expect(lines.join(' ')).toMatch(/fed again/);
    expect(s.roster.mercs).toContain(m);
  });
  it('the 3rd short week in a row the merc leaves: off the roster, its Job freed, gone as hunger (no death), tallied leave', () => {
    const s = fedBase(), m = s.roster.mercs.find(x => !isAvatar(x) && !s.base.buildings['Mess Hall']!.jobs[0]!.workers.includes(x.id))!; // the avatar never leaves (D-1103 point 911)
    s.base.buildings['Work Yard']!.jobs[0]!.workers = [m.id];
    m.hunger = 2;
    const ev: GameEvent[] = [], fed = foodOnly(s, Object.fromEntries(s.roster.mercs.map(x => [x.id, x.id === m.id ? 0 : 1])));
    const lines = hungerWeek(s, fed, ev);
    expect(s.roster.mercs.some(x => x.id === m.id)).toBe(false);
    expect(s.base.buildings['Work Yard']!.jobs[0]!.workers).not.toContain(m.id);
    expect(s.roster.fallen.at(-1)).toMatchObject({ id: m.id, cause: 'hunger' });
    expect(s.tally.leave).toBe(1);
    expect(s.tally.death).toBeUndefined();
    expect(ev.some(e => e.t === 'leave' && e.unit === m.id)).toBe(true);
    expect(lines.join(' ')).toMatch(new RegExp(`${m.name} LEFT: Food was short 3 weeks in a row`));
  });
  it('leave order: at most P.food.leavePerWeek a week, the longest streak first, ties the lowest level; the rest stay warned', () => {
    const s = fedBase(), [a, b, c] = s.roster.mercs;
    a!.traits = a!.traits.filter(t => t.kind !== 'avatar'); // the order among ordinary mercs (the avatar never leaves, its own test below)
    a!.level = 3; b!.level = 1; c!.level = 2;
    a!.hunger = 2; b!.hunger = 2; c!.hunger = 3; // c: the longest streak
    const none = foodOnly(s, Object.fromEntries(s.roster.mercs.map(x => [x.id, 0])));
    hungerWeek(s, none, []);
    expect(s.roster.fallen.map(f => f.id)).toEqual([c!.id]);
    expect(leavingMercs(s).map(x => x.id)).toEqual([b!.id, a!.id]); // both at 3 now: the lower level goes first
    hungerWeek(s, foodOnly(s, Object.fromEntries(s.roster.mercs.map(x => [x.id, 0]))), []);
    expect(s.roster.fallen.map(f => f.id)).toEqual([c!.id, b!.id]);
  });
  it('D-0406: a Feast Day (Food met free) resets a streak, with nothing in stock', () => {
    const f = fedBase(), m = f.roster.mercs[0]!;
    m.hunger = 2;
    f.events.active = [{ id: 'need.food.free', week: f.week }];
    f.stock = { water: 50 };
    const r = weekOn(f);
    expect(r.roster.mercs.find(x => x.id === m.id)!.hunger).toBeUndefined(); // a free week is fed
  });
  it('through the week: a base with no food warns on End week and the Week plan, and a merc leaves on the 3rd short week', () => {
    let s = fedBase(3);
    s.stock = { water: 50, herbs: 50 }; // nothing to eat (water: only Food is short here)
    s = weekOn(s);
    expect(s.roster.mercs.every(m => m.hunger === 1)).toBe(true);
    expect(s.history.at(-1)!.tally.leave).toBeUndefined();
    s = weekOn(s);
    s.events.active = []; // week 3's scripted good event could be Feast Day (Food met free): this test wants a plain short week
    const base = by(s, 'skip'), end = choices(base).find(c => c.id === 'end')!;
    expect(end.label).toMatch(/LEAVING: .* goes if Food is short this week \(2 short weeks in a row; this week looks short\)/);
    expect((end.preview?.hunger as { leaving: boolean }[]).filter(h => h.leaving)).toHaveLength(2); // all but the avatar (D-1103 point 911)
    expect(weekPlan(base).warnings.filter(w => /WILL LEAVE/.test(w.text))).toHaveLength(2);
    expect(weekPlan(base).warnings.find(w => /WILL LEAVE/.test(w.text))!.fix).toMatchObject({ screen: 'building', id: 'Mess Hall' });
    const r = by(by(base, 'end'), 'next');
    expect(r.roster.mercs).toHaveLength(3 - P.food.leavePerWeek);
    expect(r.roster.fallen.filter(f => f.cause === 'hunger')).toHaveLength(P.food.leavePerWeek);
    expect(r.history.at(-1)!.tally.leave).toBe(P.food.leavePerWeek);
    expect(r.report!.lines.some(l => / LEFT: Food was short 3 weeks in a row/.test(l))).toBe(true);
  });
  it('D-1103 point 911: the avatar (the founder) goes Hungry but never leaves, draws no wage, is never dismissed, and has +2 Morale', () => {
    const s = fedBase(), av = s.roster.mercs[0]!, ev: GameEvent[] = [];
    expect(isAvatar(av)).toBe(true);
    expect(s.roster.mercs.filter(isAvatar)).toHaveLength(1);
    av.hunger = 5;
    hungerWeek(s, foodOnly(s, Object.fromEntries(s.roster.mercs.map(x => [x.id, x.id === av.id ? 0 : 1]))), ev);
    expect(s.roster.mercs).toContain(av);
    expect(hungerStatus(av)).toMatchObject([{ need: 'Food', streak: 6, leaving: false }]);
    expect(leavingMercs(s)).not.toContain(av);
    expect(wage(av)).toBe(0);
    av.level = 10; // a trait's Morale is its points × P.morale.traitShare of the next level's Morale (D-1054): none at Lv 1-2
    expect(traitMoraleOf(av)).toBeGreaterThan(traitMoraleOf({ ...av, traits: av.traits.filter(t => t.kind !== 'avatar') }));
    s.phase = 'plan'; s.screen = { name: 'merc', id: av.id };
    expect(rosterChoices(s).some(c => c.group === 'dismiss')).toBe(false);
    s.screen = { name: 'merc', id: s.roster.mercs[1]!.id };
    expect(rosterChoices(s).some(c => c.group === 'dismiss')).toBe(true); // an ordinary merc still can be
    applyRosterCommand(s, { t: 'dismiss', unit: av.id }, ev);
    expect(s.roster.mercs).toContain(av);
  });
});
