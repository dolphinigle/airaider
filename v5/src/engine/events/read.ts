// engine/events/read.ts: the conditions in force (D-1126, D-1103 points 472-476), the ONE list the player reads, and what the other
// systems read off it. Base, quest, roster and fight call these in their own hooks (output multipliers in runHomeWork, baskets in
// consumeNeeds, foes and pay on the board, the Market at the week's restock, the squad's HP at departure); no state is changed here but
// spawnCondition's, and nothing here imports a system that imports it (no cycles: the calendar and the factions' relation events are pure).
//
// The list is read, not copied: the conditions the director's and the milestones' events spawned come off the events that happened
// (`active` this week, `past` before it) and their table rows, so the same condition again refreshes (its newest spawn sets its weeks);
// the calendar's winter comes off the calendar; a relation event between two factions off the factions' own state; any other system's
// off `conds` (spawnCondition). Different conditions add up and nothing drops below zero.

import { P } from '../params';
import type { Condition, GameState, PastEvent, Quest } from '../types';
import { isHalt, nextHalt } from '../calendar';
import { activeNodes } from '../base/rules';
import { WINTER_NODE } from '../base/tree';
import { locationAt, type Location } from '../data/locations';
import { FACTION } from '../data/factions';
import { relationsOf, shapeName, KIND_DEALS } from '../factions/relations';
import { CALENDAR_EVENTS, EVENT_BY_ID, REGION, WINTER, regionOfBiome, type CondEffect, type ConditionDef, type EventDef } from './data';

/** D-1126: one condition in force (or announced, for a week ahead): its row, its span, where it came from, its target in words. */
export interface ConditionView {
  id: string; name: string; good: boolean; effect: CondEffect;
  from: number; to: number;      // the weeks it is in force, both in
  source: string;                // the event that spawned it, by title
  target?: string;               // its target in words when the row needs one (a relation event's two factions)
}

/** The conditions other systems spawn by id (spawnCondition): the director's rows and winter's; part 2's add theirs here. */
export const CONDITIONS: Record<string, ConditionDef> = Object.fromEntries([
  ...Object.values(EVENT_BY_ID).flatMap(d => (d.condition ? [d.condition] : [])), WINTER,
].map(c => [c.id, c]));

/**
 * D-1126: spawn a condition of the table from week `week` for `weeks` (another system's door; the director's and the calendar's are read
 * off their events). The same condition (id and target) again refreshes it: the newer span stands.
 */
export function spawnCondition(s: GameState, id: string, weeks: number, opts: { target?: string; source?: string; week?: number } = {}): Condition {
  const ev = s.events, w = opts.week ?? s.week;
  const c: Condition = { id, week: w, to: w + Math.max(1, weeks) - 1, ...(opts.target ? { target: opts.target } : {}), ...(opts.source ? { source: opts.source } : {}) };
  ev.conds = [...(ev.conds ?? []).filter(x => !(x.id === id && x.target === opts.target)), c];
  return c;
}

/** D-1103 point 1631 (the designer: "when you trigger a multi week event, it should not have an event on the next week" / "eg say it triggers a
 *  3 week event, then it can have event 2 weeks after but not directly the week after"): an event of last week spawned a condition that runs on. */
export const longBefore = (s: GameState): boolean => (s.events.conds ?? []).some(c => c.week === s.week - 1 && c.to >= s.week);

/** A director event's rumour is out by `now` (posted as far ahead as its forecast). */
export const rumoured = (p: Pick<PastEvent, 'id' | 'week'>, now: number): boolean => { const d = EVENT_BY_ID[p.id]; return !!d && d.forecast > 0 && p.week - d.forecast <= now; };

/** The director's and milestones' events whose conditions can be in force at `week`: those that happened, and ahead of now the rumoured ones. */
function spawners(s: GameState, week: number): { id: string; week: number }[] {
  const E = s.events, now = s.week;
  const out: { id: string; week: number }[] = [...(E?.past ?? []).filter(p => p.week < now), ...(E?.active ?? []).map(a => ({ id: a.id, week: a.week ?? now }))];
  if (week > now) out.push(...(E?.ahead ?? []).filter(p => p.week > now && rumoured(p, now)));
  return out;
}

/** D-1103 point 1527: the big events (P.events.overStar and up) whose conditions, after more than a week, end at `week`: the report's
 *  news that each is over, with what is back to normal, and a voice on it (week/topics.ts, week/notes.ts). */
export interface EventOver { name: string; good: boolean; weeks: number; back: string }
export function eventsOver(s: GameState, week = s.week): EventOver[] {
  const back = (e: CondEffect): string => {
    switch (e.kind) {
      case 'output': return `the ${e.building} works as before`;
      case 'drain': case 'free': return `${e.need === 'ThrallFood' ? "the thralls' Food" : e.need} is back to normal`;
      case 'quest': return e.region ? `the roads in ${REGION[e.region]?.name ?? e.region} are back to normal` : 'the roads are back to normal';
      case 'marketClosed': return 'the Market opens again';
      case 'eff': return `the ${e.building} works as before`;
      case 'use': return `${e.item} is used as before`;
      default: return 'things are back to normal';
    }
  };
  return conditions(s, week).filter(c => c.to === week && c.to > c.from && (EVENT_BY_ID[c.id]?.star ?? 0) >= P.events.overStar)
    .map(c => ({ name: c.name, good: c.good, weeks: c.to - c.from + 1, back: back(c.effect) }));
}

/** D-1126: every condition in force at `week` (default this week), buffs first, in a fixed order. Ahead of now: the announced ones. */
export function conditions(s: GameState, week = s.week): ConditionView[] {
  const out: ConditionView[] = [], seen = new Map<string, ConditionView>();
  for (const e of spawners(s, week)) {
    const d = EVENT_BY_ID[e.id], c = d?.condition;
    if (!c) continue;
    const to = e.week + c.weeks - 1;
    if (e.week > week || to < week) continue;
    const old = seen.get(c.id);
    if (old && old.from >= e.week) continue; // refreshed: the newest spawn's span stands
    const v: ConditionView = { id: c.id, name: c.name, good: c.good, effect: c.effect, from: e.week, to, source: d.title };
    if (old) out.splice(out.indexOf(old), 1, v); else out.push(v);
    seen.set(c.id, v);
  }
  for (const c of s.events?.conds ?? []) {
    const d = CONDITIONS[c.id];
    if (d && c.week <= week && week <= c.to) out.push({ id: c.id, name: d.name, good: d.good, effect: d.effect, from: c.week, to: c.to, source: c.source ?? d.name, ...(c.target ? { target: c.target } : {}) });
  }
  // the calendar's winter (point 478: "turning winter into an event/condition is a good idea"): the halt season's weeks
  if (isHalt(s, week)) { const h = nextHalt(s, week)!; out.push({ id: WINTER.id, name: WINTER.name, good: false, effect: WINTER.effect, from: h.from, to: h.to, source: CALENDAR_EVENTS.winter.title }); }
  // the factions' relation events (D-1124): forecast and running, so the calendar shows their span; +0.5 of the two factions' work a week
  for (const r of relationsOf(s)) if (r.starts <= week && week <= r.ends) {
    const sides = `${FACTION[r.a]?.name ?? r.a} and ${FACTION[r.b]?.name ?? r.b}`;
    out.push({ id: `rel.${r.kind}.${r.stance}`, name: shapeName(r), good: true, effect: { kind: 'work', deals: P.factionDeals.relation.deals, what: KIND_DEALS[r.kind] }, from: r.starts, to: r.ends, source: `${shapeName(r)} between ${sides}`, target: sides });
  }
  return [...out.filter(c => c.good), ...out.filter(c => !c.good)];
}

const of = <K extends CondEffect['kind']>(s: GameState, kind: K, week = s.week): (ConditionView & { effect: Extract<CondEffect, { kind: K }> })[] =>
  conditions(s, week).filter((c): c is ConditionView & { effect: Extract<CondEffect, { kind: K }> } => c.effect.kind === kind);

/** D-1126: the conditions on a production building's goods, each with its share (the "why": "Shaft Collapse −50%"); winter's food halt listed apart. */
export function outputParts(s: GameState, building: string, week = s.week): { name: string; pct: number }[] {
  return of(s, 'output', week).filter(c => c.effect.building === building).map(c => ({ name: c.name, pct: c.effect.pct }));
}
/** D-1103 point 1541 (list row 4): the conditions on a building's Effectiveness this week, each its points ("Stuffy Rooms −10"). */
export function effParts(s: GameState, building: string, week = s.week): { name: string; pts: number }[] {
  return of(s, 'eff', week).filter(c => c.effect.building === building).map(c => ({ name: c.name, pts: c.effect.pts }));
}
/** D-1103 point 1541 (list row 9): the factor on one item's draw in a need this week (1 = none), matched by the item's label or good. */
export function useMult(s: GameState, need: string, label: string, good: string | null, week = s.week): number {
  const k = (x: string | null): string => (x ?? '').toLowerCase();
  return Math.max(0, 1 + of(s, 'use', week).filter(c => c.effect.need === need && (k(c.effect.item) === k(label) || k(c.effect.item) === k(good))).reduce((a, c) => a + c.effect.pct, 0));
}
/** D-0406, D-1126: the factor on a production building's goods this week (1 = none): 1 + the conditions' shares added, never below 0. Work output (labour) is exempt. */
export function outputMult(s: GameState, building: string, week = s.week): number {
  return Math.max(0, 1 + outputParts(s, building, week).reduce((a, p) => a + p.pct, 0));
}
/** D-0406, D-1126: the factor on a need's baskets this week (the conditions' factors multiply). */
export function drainMult(s: GameState, need: string): number {
  return of(s, 'drain').filter(c => c.effect.need === need).reduce((m, c) => m * c.effect.mult, 1);
}
/** D-0406, D-1126: this need is met free this week (every item ON, no stock drawn). */
export const needFree = (s: GameState, need: string): boolean => of(s, 'free').some(c => c.effect.need === need);
/** D-1103 point 1497: the Market's Winter Stall stands (it sells in a halt week, at P.calendar.winterStall.mult). */
export const winterStall = (s: GameState): boolean => { const b = s.base.buildings.Market; return !!b && !!activeNodes(s, b)[WINTER_NODE]; };
/** D-1103 point 1497 (the designer: "it should close on winters"): the Market shuts in a halt (winter) week, unless its Winter Stall stands. */
export const winterShut = (s: GameState, week = s.week): boolean => P.calendar.marketShut && isHalt(s, week) && !winterStall(s);
/** D-1126 (point 478, was Washed-Out Road): the Market is closed this week: no stall, nothing to buy (sales of relics and Unknowns still go
 *  through); point 1497: and in winter. */
export const marketClosed = (s: GameState): boolean => of(s, 'marketClosed').length > 0 || winterShut(s);
/** D-1103 point 1287 (the designer: "market closed event should ALWAYS have advance warning"): the weeks until the next rumoured Market
 *  Closed (1: next week), 0 when none is coming; the Market's screens show it beside the paper's Coming up. */
export const marketClosing = (s: GameState): number => {
  const ins = (s.events?.ahead ?? []).filter(p => p.week > s.week && rumoured(p, s.week) && EVENT_BY_ID[p.id]?.condition?.effect.kind === 'marketClosed').map(p => p.week - s.week);
  // point 1497: the winter shut, known from the calendar, said P.calendar.marketShutWarn weeks ahead
  for (let k = 1; k <= P.calendar.marketShutWarn; k++) if (!winterShut(s) && winterShut(s, s.week + k)) { ins.push(k); break; }
  return ins.length ? Math.min(...ins) : 0;
};

/** A quest's region (a biome group of its LOCATION's biome, read straight from locations.json). */
export function questRegion(q: Pick<Quest, 'place'>): string | undefined {
  const l = q.place?.dir ? (locationAt(q.place.dir) as (Location & { biome?: string }) | undefined) : undefined;
  return regionOfBiome(l?.biome);
}
/** D-1103 point 1012: the regions a quest condition names this week (a region's danger or boon), each once. */
export const conditionRegions = (s: GameState): string[] => [...new Set(of(s, 'quest').flatMap(c => (c.effect.region ? [c.effect.region] : [])))];
/** The quest conditions on one quest: every all-quests one, and its region's. */
export const questConds = (s: GameState, q: Pick<Quest, 'place'>): (ConditionView & { effect: Extract<CondEffect, { kind: 'quest' }> })[] => {
  const r = questRegion(q);
  return of(s, 'quest').filter(c => !c.effect.region || c.effect.region === r);
};
/**
 * D-0406, D-1126: what to stamp on a quest card when the board is made: its foes, rewards (its loot budget) and gold factors, the
 * conditions' shares added (never below 0), and the names behind them (the card's "why").
 */
export function questStamp(s: GameState, q: Pick<Quest, 'place'>): Pick<Quest, 'foeMult' | 'rewardMult' | 'goldMult' | 'conds'> {
  const cs = questConds(s, q), sum = (f: (e: Extract<CondEffect, { kind: 'quest' }>) => number | undefined): number => cs.reduce((a, c) => a + (f(c.effect) ?? 0), 0);
  const out: Pick<Quest, 'foeMult' | 'rewardMult' | 'goldMult' | 'conds'> = {};
  const foes = sum(e => e.foes), rewards = sum(e => e.rewards), gold = sum(e => e.gold);
  if (foes) out.foeMult = Math.max(0, 1 + foes);
  if (rewards) out.rewardMult = Math.max(0, 1 + rewards);
  if (gold) out.goldMult = Math.max(0, 1 + gold);
  if (cs.length) out.conds = cs.map(c => c.name);
  return out;
}
/** D-1103 point 248 (D-1114, Claude's mapping): a quest condition's weather, which wins over the place's dealt weather: Dread Fog fog, Blood Moon a
 *  clear night (the moon shows: the quest starts at 22:00); D-1126: a regional danger its sky where it has one (Blizzard snow, Sandstorm, Floods rain). */
const REGION_SKY: Record<string, string> = { north: 'snowfall', dry: 'sandstorm', waters: 'rain' };
export function questSky(s: GameState, q: Pick<Quest, 'place'>): Partial<Pick<Quest['place'], 'weather' | 'hour'>> {
  const out: Partial<Pick<Quest['place'], 'weather' | 'hour'>> = {}, cs = questConds(s, q);
  for (const c of cs) if (c.effect.region && !c.good && REGION_SKY[c.effect.region]) out.weather = REGION_SKY[c.effect.region];
  if (cs.some(c => c.id === 'danger.moon')) Object.assign(out, { weather: 'clear', hour: 22 });
  if (cs.some(c => c.id === 'danger.fog')) out.weather = 'fog';
  return out;
}
/** D-0406 Dread Fog: the share of its HP a squad starts a quest with (the conditions' shares multiply). */
export const startHpShare = (s: GameState): number => of(s, 'quest').filter(c => !c.effect.region && c.effect.startHp != null).reduce((m, c) => m * c.effect.startHp!, 1);

/** This week's director and milestone events (the report's dialogue reads the first). */
export function activeDefs(s: GameState): EventDef[] {
  return (s.events?.active ?? []).map(a => EVENT_BY_ID[a.id]).filter((d): d is EventDef => !!d);
}

// ------------------------------------------------------------ a condition in words (both UIs, the paper, the "why")

const pc = (x: number): string => `${x < 0 ? '−' : '+'}${Math.round(Math.abs(x) * 100)}%`;
/** What a condition changes, in plain numbers: "Mine goods −50%", "Hygiene used ×2", "quests in the north (tundra, taiga): foes +25%, rewards +25%". */
export function effectText(e: CondEffect): string {
  switch (e.kind) {
    case 'output': return `${e.building} goods ${pc(e.pct)}`;
    case 'drain': return `${needWord(e.need)} used ×${e.mult}`;
    case 'free': return `${needWord(e.need)} met free (every item on, nothing drawn)`;
    case 'marketClosed': return 'the Market is closed: no goods to buy';
    case 'quest': {
      const where = e.region ? `quests in ${REGION[e.region]?.name ?? e.region} (${REGION[e.region]?.biomes.join(', ') ?? ''})` : 'all quests';
      const parts = [e.foes ? `foes ${pc(e.foes)}` : '', e.startHp != null ? `the squad starts at ${Math.round(e.startHp * 100)}% HP` : '', e.rewards ? `rewards ${pc(e.rewards)}` : '', e.gold ? `gold ${pc(e.gold)}` : ''].filter(Boolean);
      return `${where}: ${parts.join(', ')}`;
    }
    case 'halt': return `${e.buildings.join(', ')}: food goods −100%; the Market's food ×${e.foodPrice}`;
    case 'work': return `+${e.deals} of the two factions' work a week (${e.what})`;
    case 'eff': return `${e.building} Effectiveness ${e.pts > 0 ? '+' : '−'}${Math.abs(e.pts)}%`;
    case 'use': return `${e.item} used ${pc(e.pct)}`;
  }
}
const needWord = (n: string): string => (n === 'ThrallFood' ? "thralls' Food" : n === 'Discipline' || n === 'Wellbeing' ? `thralls' ${n}` : n);
/** How long a condition has left at `week`: "this week", "3 weeks left". */
export const leftText = (c: Pick<ConditionView, 'to'>, week: number): string => (c.to <= week ? 'this week' : `${c.to - week + 1} weeks left`);
/** One condition as a line: "Shaft Collapse (debuff): Mine goods −50% · from Shaft Collapse · this week". */
export const conditionLine = (c: ConditionView, week: number): string =>
  `${c.name}${c.target && !c.name.includes(c.target) ? ` (${c.target})` : ''}: ${effectText(c.effect)} · from ${c.source} · ${leftText(c, week)}`;
/** D-1126 (the "why"): a number's conditions in words, "Shaft Collapse −50%, Winter −100% food"; '' with none. */
export function outputWhy(s: GameState, building: string): string {
  const parts = outputParts(s, building).map(p => `${p.name} ${pc(p.pct)}`);
  if (isHalt(s) && P.calendar.haltBuildings.includes(building)) parts.push(`${WINTER.name} −100% food`);
  return parts.join(', ');
}
