// engine/factions/relations: relation events between two factions (D-1124; docs/design/factions.artifact.html "Relation events: six shapes";
// D-1103 points 387-393, 488-489). Events, not a table: a 1-in-24 chance a week while fewer than 2 are forecast or running, the pair and
// the shape (a kind x a stance: War, Military alliance, Trade war, Trade alliance, Cold war, Intelligence alliance) at random, forecast 3
// weeks ahead, then 8-12 weeks (rolled) of work from both sides (deals.ts reads `runningRelations`), then an end: a conflict names a
// winner, flavour only. D-1153 (D-1103 point 645: "faction events should only proc after you build embassy"): only once the Embassy
// stands (was: before it too, as news).
// Its dice are their own stream (seeded by the seed and the week, as week/dealWeek's), so the game's main stream never draws for it and a
// seed plays as it did. Every announcement goes through `postRelation`, the one hook the events system will route into its paper and
// calendar; for now its line goes to the week's report.

import { P } from '../params';
import { FACTION, FACTIONS } from '../data/factions';
import type { FactionsState, GameEvent, GameState, RelationEvent, RelationKind, RelationStance } from '../types';
import { chance, int, pick, seedRng } from '../rng';
import { hash } from '../util';
import { postEvent } from '../events/post';
import { factionsOpen } from './keys';

export const RELATION_KINDS: readonly RelationKind[] = ['military', 'trade', 'intelligence'];
export const RELATION_STANCES: readonly RelationStance[] = ['conflict', 'alliance'];
/** D-1103 point 388: the six shapes' names, a kind x a stance. */
export const SHAPE: Record<RelationKind, Record<RelationStance, string>> = {
  military: { conflict: 'War', alliance: 'Military alliance' },
  trade: { conflict: 'Trade war', alliance: 'Trade alliance' },
  intelligence: { conflict: 'Cold war', alliance: 'Intelligence alliance' },
};
/** D-1103 points 387, 390-391: what a running event deals: military combat quests; trade Supply and relic requests; intelligence Merc loans and captive sales (D-1137). */
export const KIND_DEALS: Record<RelationKind, string> = { military: 'combat quests', trade: 'Supply and relic requests', intelligence: 'Merc loan requests and captive sales' };

const stateOf = (s: GameState): FactionsState => (s.factions ??= { lanes: {}, blueprints: [], searches: [] });
/** The relation events forecast or running. */
export const relationsOf = (s: GameState): RelationEvent[] => s.factions?.relations ?? [];
/** The relation events running this week (starts <= week <= ends). */
export const runningRelations = (s: GameState): RelationEvent[] => relationsOf(s).filter(e => e.starts <= s.week && s.week <= e.ends);
/** The relation events forecast, not started yet. */
export const forecastRelations = (s: GameState): RelationEvent[] => relationsOf(s).filter(e => e.starts > s.week);
/** The running relation event a faction is a side of, if any (a faction is in one event at most). */
export const relationOf = (s: GameState, id: string): RelationEvent | undefined => runningRelations(s).find(e => e.a === id || e.b === id);
/** The other side of an event. */
export const otherSide = (e: RelationEvent, id: string): string => (e.a === id ? e.b : e.a);
export const shapeName = (e: Pick<RelationEvent, 'kind' | 'stance'>): string => SHAPE[e.kind][e.stance];
const names = (e: RelationEvent): string => `${FACTION[e.a]?.name ?? e.a} and ${FACTION[e.b]?.name ?? e.b}`;

/** An event in words, both UIs: "War: Northern Jarldom and Orc Horde, weeks 14-23 (combat quests from both sides)". */
export function relationText(s: GameState, e: RelationEvent): string {
  const when = e.starts > s.week ? `starts week ${e.starts} (in ${e.starts - s.week} week${e.starts - s.week === 1 ? '' : 's'}), runs to week ${e.ends}` : `weeks ${e.starts}-${e.ends}, ${e.ends - s.week + 1} left`;
  const D = P.factionDeals, F = D.stance[e.stance]!, pc = (k: number): string => `${Math.round(Math.abs(k) * D.bonus.quest * 100)}% of a quest's budget (${Math.round(Math.abs(k) * D.bonus.weird * 100)}% with a weird mod)`;
  const favour = e.stance === 'conflict'
    ? `a side's quest pays its faction ${pc(F.side)} as free favour and costs the other side ${pc(F.other)}`
    : `an ally's quest pays each ally ${pc(F.side)} as free favour`;
  return `${shapeName(e)}: ${names(e)}, ${when}. Both sides bring ${KIND_DEALS[e.kind]}; ${favour}.`;
}

/**
 * The one hook every relation announcement goes through (forecast, start, end): today a line in the week's report and an info event;
 * the events system will route it into its paper and calendar instead. Returns the line.
 */
export function postRelation(s: GameState, e: RelationEvent, phase: 'forecast' | 'start' | 'end', ev: GameEvent[]): string {
  const shape = shapeName(e), w = FACTION[e.winner ?? '']?.name;
  const text = phase === 'forecast' ? `News: ${names(e)} are heading for a ${shape.toLowerCase()}; it starts in week ${e.starts} and lasts to week ${e.ends}. Both sides will bring ${KIND_DEALS[e.kind]}.`
    : phase === 'start' ? `News: the ${shape.toLowerCase()} between ${names(e)} begins next week (to week ${e.ends}).`
    : e.stance === 'conflict' ? `News: the ${shape.toLowerCase()} between ${names(e)} is over; ${w} came out on top.` : `News: the ${shape.toLowerCase()} between ${names(e)} has ended.`;
  ev.push({ t: 'info', text });
  // D-1126 (the Event list's factions rows): routed into the events, the paper's Abroad: the forecast a headline (3★), the start news (3★),
  // a conflict's end news (2★), an alliance's news (1★); only once the Embassy stands (D-1153, point 645)
  const star = phase === 'end' ? (e.stance === 'conflict' ? 2 : 1) : 3;
  postEvent(s, { id: `rel.${phase}`, poster: 'factions', class: phase === 'forecast' ? 'headline' : 'news', star, title: `${shape} between ${names(e)}${phase === 'start' ? ' begins' : phase === 'end' ? ' ends' : ''}`, line: text.replace(/^News: /, ''), faction: e.a });
  return text;
}

/**
 * Week step 7g (after factionWeek, before next week is dealt), from its own dice: the events whose last week this was end (a conflict's
 * winner drawn, flavour only); those starting next week are announced; with fewer than P.factionDeals.relation.max forecast or running, a
 * new one is rolled at its chance: a pair of factions in no event, a shape, its length; forecast to start P.factionDeals.relation.forecast
 * weeks after next. Returns the report's lines.
 */
export function relationWeek(s: GameState, ev: GameEvent[]): string[] {
  if (!factionsOpen(s)) return []; // D-1153 (D-1103 point 645): no faction event before the Embassy
  const R = P.factionDeals.relation, r = seedRng(hash(`${s.seed}:relations:${s.week}`)), lines: string[] = [];
  const all = relationsOf(s);
  for (const e of all.filter(x => x.ends <= s.week)) {
    if (e.stance === 'conflict') e.winner = pick(r, [e.a, e.b]);
    lines.push(postRelation(s, e, 'end', ev));
  }
  const kept = all.filter(x => x.ends > s.week);
  for (const e of kept) if (e.starts === s.week + 1) lines.push(postRelation(s, e, 'start', ev));
  if (kept.length < R.max && chance(r, R.chance)) {
    const busy = new Set(kept.flatMap(e => [e.a, e.b])), free = FACTIONS.filter(f => !busy.has(f.id));
    if (free.length >= 2) {
      const a = pick(r, free), b = pick(r, free.filter(f => f !== a)), kind = pick(r, RELATION_KINDS), stance = pick(r, RELATION_STANCES);
      const starts = s.week + 1 + R.forecast, ends = starts + int(r, R.weeks[0], R.weeks[1]) - 1;
      const e: RelationEvent = { id: `rel${s.week}`, a: a.id, b: b.id, kind, stance, announced: s.week, starts, ends };
      kept.push(e);
      lines.push(postRelation(s, e, 'forecast', ev));
    }
  }
  if (kept.length || s.factions?.relations) stateOf(s).relations = kept;
  return lines;
}
