// D-0605 the timer on a met Stranger (mercs.md): it waits P.roster.metWeeks weeks (the week it is met and two more), then leaves at
// the week's end with a report line.
import { describe, expect, it } from 'vitest';
import { P, choices, metWeeksLeft, newGame, step } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { resolveWeek, startNextWeek } from '../src/engine/week';
import { newTicket } from '../src/engine/roster';
import { renderScreen } from '../src/cli/screen';
import type { GameEvent, GameState } from '../src/engine/types';

/** Resolve this week (nobody away) and start the next, as leaving the report does. */
function nextWeek(s: GameState, ev: GameEvent[] = []): GameState {
  resolveWeek(s, [], ev);
  s.phase = 'report';
  startNextWeek(s, ev);
  return s;
}
const text = (s: GameState): string => renderScreen(s, choices(s));

describe('D-0605: the timer on a met Stranger', () => {
  /** A game with one recruit and one captive met this week (plan phase), and rooms and pens full enough to leave them waiting. */
  function met(seed = 6): GameState {
    let s = newGame({ seed });
    s.screen = { name: 'unknowns' };
    s.roster.tickets = [];
    s.roster.tickets.push(newTicket(s, 'recruit', 1, 1, 'inn'), newTicket(s, 'captive', 1, 1, 'quest'));
    s = step(s, { t: 'reveal', ticket: 'all' }).state;
    expect(s.roster.met).toHaveLength(2);
    return s;
  }

  it('it waits the week it is met and two more, then leaves at the third week\'s end with the report line (a recruit and a captive)', () => {
    const s = met(), w0 = s.week, [r, c] = s.roster.met;
    expect(r!.metWeek).toBe(w0);
    expect(metWeeksLeft(s, r!)).toBe(P.roster.metWeeks - 1);
    expect(text({ ...s, screen: { name: 'unknowns' } })).toContain(`(leaves in ${P.roster.metWeeks - 1} wk)`);
    for (let i = 1; i < P.roster.metWeeks; i++) { nextWeek(s); expect(s.roster.met.map(m => m.id)).toEqual([r!.id, c!.id]); }
    expect(metWeeksLeft(s, r!)).toBe(0);
    expect(text({ ...s, screen: { name: 'unknowns' } })).toContain('(leaves this week)');
    resolveWeek(s, [], []);
    expect(s.roster.met).toEqual([]);
    expect(s.report!.lines).toContain(`${r!.name} LEFT: nobody hired them.`);
    expect(s.report!.lines).toContain(`${c!.name} LEFT: nobody kept them.`);
  });

  it('one hired (or kept) in time stays', () => {
    let s = met();
    for (let i = 1; i < P.roster.metWeeks; i++) nextWeek(s);
    const [r, c] = s.roster.met;
    s.screen = { name: 'unknowns' };
    s.base.buildings.Prison = makeBuilding('Prison', 20); // D-1063: the pens are the Prison's
    s.base.buildings.Dormitory!.rooms.push({ variant: 3, occupant: null }); // D-1144: 3 rooms at build (the manpower row at Lv 2); the 4th merc's room is bought
    s = step(s, { t: 'hire', unit: r!.id }).state;
    s = step(s, { t: 'keep', unit: c!.id }).state;
    resolveWeek(s, [], []);
    expect(s.roster.mercs.some(m => m.id === r!.id)).toBe(true);
    expect(s.roster.pens.some(m => m.id === c!.id)).toBe(true);
    expect(s.report!.lines.some(l => / LEFT: nobody/.test(l))).toBe(false);
  });

  it('met after the week resolved (the report still this week\'s): its wait starts next week; an old save\'s counts from now', () => {
    let s = newGame({ seed: 7 });
    resolveWeek(s, [], []);
    s.phase = 'plan'; s.screen = { name: 'unknowns', from: 'base' }; // D-1102 point 6: the Unknowns open on their screen only
    s.roster.tickets = [newTicket(s, 'recruit', 1, 1, 'inn')];
    s = step(s, { t: 'reveal', ticket: s.roster.tickets[0]!.id }).state;
    expect(s.roster.met[0]!.metWeek).toBe(s.week + 1);
    const o = s.roster.met[0]!;
    delete o.metWeek;
    expect(metWeeksLeft(s, o)).toBe(P.roster.metWeeks - 1);
  });
});
