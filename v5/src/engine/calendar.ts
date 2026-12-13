// engine/calendar.ts: D-0426 item 2, the calendar (design/base.md "Calendar"). A year of P.calendar.yearWeeks weeks in four
// seasons; in a halt season (winter) the halt buildings (P.calendar.haltBuildings) gather none of their food goods, the Market's
// food costs P.calendar.winterFoodMult times as much, and the top bar forecasts the halt P.calendar.forecastWeeks ahead.
// Food does not spoil (D-0301): stockpiling and the Market are the answers. Pure reads of s.week and s.calendar; no rng.
// Imports nothing from the systems, so base, roster, quest, events and week all read it without a cycle.

import { P } from './params';
import { FOOD_GOODS } from './stock';
import type { GameState } from './types';

export { FOOD_GOODS };

/** The year's week (1-based) a game week falls on (a state without s.calendar reads the params' start). */
export function yearWeek(s: Pick<GameState, 'calendar'>, week: number): number {
  const n = P.calendar.yearWeeks, at = s.calendar?.startAt ?? P.calendar.startAt;
  return ((((week - 1 + at - 1) % n) + n) % n) + 1;
}
/** The year (1-based) a game week falls in. */
export const yearOf = (s: Pick<GameState, 'calendar'>, week: number): number => Math.floor((week - 1 + (s.calendar?.startAt ?? P.calendar.startAt) - 1) / P.calendar.yearWeeks) + 1;

export interface SeasonAt { name: string; index: number; week: number; weeks: number; halt: boolean } // week: the season's own week (1-based)
/** The season a game week falls in. */
export function seasonAt(s: Pick<GameState, 'calendar'>, week: number): SeasonAt {
  let w = yearWeek(s, week);
  const ss = P.calendar.seasons;
  for (let i = 0; i < ss.length; i++) {
    if (w <= ss[i]!.weeks) return { name: ss[i]!.name, index: i, week: w, weeks: ss[i]!.weeks, halt: ss[i]!.halt };
    w -= ss[i]!.weeks;
  }
  const last = ss[ss.length - 1]!; // the seasons sum short of the year: the rest is the last season
  return { name: last.name, index: ss.length - 1, week: last.weeks, weeks: last.weeks, halt: last.halt };
}
/** D-1121: a week's season as a short label ("Y1 Spr"), and a number that is the same for every week of one season of one year (the
 *  chronicle groups and folds by it). */
export const seasonLabel = (s: Pick<GameState, 'calendar'>, week: number): string => `Y${yearOf(s, week)} ${seasonAt(s, week).name.slice(0, 3)}`;
export const seasonKey = (s: Pick<GameState, 'calendar'>, week: number): number => yearOf(s, week) * P.calendar.seasons.length + seasonAt(s, week).index;

/** D-1126 (D-1103 point 469): a week's date, "Year 2, Winter, week 3", short "Y2 Winter 3" (the season's own week). The game opens Year 1, Spring, week 2. */
export const dateText = (s: Pick<GameState, 'calendar'>, week: number): string => { const se = seasonAt(s, week); return `Year ${yearOf(s, week)}, ${se.name}, week ${se.week}`; };
export const dateShort = (s: Pick<GameState, 'calendar'>, week: number): string => { const se = seasonAt(s, week); return `Y${yearOf(s, week)} ${se.name} ${se.week}`; };

/** A halt week (winter): food gathering stops. */
export const isHalt = (s: Pick<GameState, 'calendar' | 'week'>, week = s.week): boolean => seasonAt(s, week).halt;

/** The halt now (inWeeks 0) or the next one: its first and last game week and its season's name; null with no halt season. */
export function nextHalt(s: Pick<GameState, 'calendar' | 'week'>, week = s.week): { from: number; to: number; inWeeks: number; name: string } | null {
  if (!P.calendar.seasons.some(x => x.halt)) return null;
  let from = week;
  if (isHalt(s, week)) while (isHalt(s, from - 1) && from > 1) from--;
  else while (!isHalt(s, from)) from++;
  let to = from;
  while (isHalt(s, to + 1)) to++;
  return { from, to, inWeeks: Math.max(0, from - week), name: seasonAt(s, from).name };
}

/** D-0426: the halt buildings make none of their food goods in a halt week (base's `produce`). */
export const haltsGood = (s: Pick<GameState, 'calendar' | 'week'>, building: string, good: string): boolean =>
  isHalt(s) && P.calendar.haltBuildings.includes(building) && FOOD_GOODS.has(good);

/** D-0426: the Market's price factor for a good this week (food dearer in a halt week). */
/** A good's winter price factor: in a halt week the stall sells only with the Market's Winter Stall, at its mult on everything (D-1103 point
 *  1497); before the winter shut (P.calendar.marketShut off) it was food x winterFoodMult (D-0426). */
export const marketMult = (s: Pick<GameState, 'calendar' | 'week'>, good: string): number =>
  (!isHalt(s) ? 1 : P.calendar.marketShut ? P.calendar.winterStall.mult : FOOD_GOODS.has(good) ? P.calendar.winterFoodMult : 1);

export interface CalendarView {
  year: number; weekInYear: number; yearWeeks: number;
  season: string; seasonWeek: number; seasonWeeks: number; halt: boolean;
  next: { from: number; to: number; inWeeks: number; name: string } | null;
  forecast: string | null;  // the top bar's line: the halt now, or the next one within P.calendar.forecastWeeks (null otherwise)
  label: string;            // D-1126 (point 469): the date, "Year 1, Spring, week 2"
  short: string;            // "Y1 Spring 2"
}
/** Both UIs' calendar: the top bar, the CLI header, the Week plan. */
export function calendarView(s: Pick<GameState, 'calendar' | 'week'>, week = s.week): CalendarView {
  const se = seasonAt(s, week), next = nextHalt(s, week), n = P.calendar.yearWeeks;
  const span = (h: { from: number; to: number }): string => (h.from === h.to ? `week ${h.from}` : `weeks ${h.from} to ${h.to}`);
  const forecast = !next ? null
    : next.inWeeks === 0 ? `${next.name}: no food is gathered (${haltNames()}) until week ${next.to + 1}${next.to > week ? `, ${next.to - week + 1} weeks left` : ', last week'}; the Market's food costs ×${P.calendar.winterFoodMult}`
    : next.inWeeks <= P.calendar.forecastWeeks ? `${next.name} in ${next.inWeeks} week${next.inWeeks === 1 ? '' : 's'} (${span(next)}): no food is gathered then; stock Food now`
    : null;
  return {
    year: yearOf(s, week), weekInYear: yearWeek(s, week), yearWeeks: n,
    season: se.name, seasonWeek: se.week, seasonWeeks: se.weeks, halt: se.halt, next, forecast,
    label: dateText(s, week), short: dateShort(s, week),
  };
}
const haltNames = (): string => P.calendar.haltBuildings.join(', ');
