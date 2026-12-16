// engine/events/post.ts: postEvent, the ONE door every system posts its events through (D-1126; D-1103 points 468-471): the director's
// week, the calendar, the milestones, the Relationships notices (D-1123's postRelationshipNotice), the factions' lane gifts and relation
// events (D-1122's deliverReward, D-1124's postRelation). An event happens on one week: its star, class and poster, its fixed words, the
// conditions it spawned, what it gave, its memory (the chronicle's `event` kind, its rarity the star's) and one merc's comment, written
// ahead (with the AI off, the templates here). The paper (events/paper.ts) and the calendar read the log.

import { P } from '../params';
import type { EventClass, GameEvent, GameState, PostedEvent, Poster } from '../types';
import { allUnits, hash } from '../util';
import { remember } from '../chronicle';
import { starTier } from '../inventory';
import { EVENT_BY_ID, REGION, type CondEffect } from './data';

export interface PostInput {
  id: string; poster: Poster; class: EventClass; star: number; title: string; line: string;
  good?: boolean; conds?: string[]; gave?: string; gaves?: string[]; people?: string[]; faction?: string; room?: string; // room: D-1103 point 1297
  /** The work it dealt (quest ids on the board; part 2's threat cards). */
  deals?: string[];
  about?: { event: string; week: number };
  /** Posted at a week's start (its paper is this week's; its memory waits for rememberStart). Else its paper is next week's. */
  start?: boolean;
  /** false: no memory (a rumour; a notice whose system wrote its own). */
  memory?: boolean;
  review?: string[];
  /** A list event's picture (its id and take). */
  pic?: string;
  /** D-1103 point 1573: a list event's triggers in words. */
  why?: string;
  /** D-1103 point 1636: a list event's facts in one or two sentences, for the AI. */
  fact?: string;
}

const log = (s: GameState): PostedEvent[] => (s.events.log ??= []);

/** D-1126: post one event. Returns the entry; `ev` gets its line (as the old weekly events did) when given. */
export function postEvent(s: GameState, x: PostInput, ev?: GameEvent[]): PostedEvent {
  const e: PostedEvent = {
    id: x.id, week: s.week, paper: x.start ? s.week : s.week + 1, poster: x.poster, class: x.class, star: x.star, title: x.title, line: x.line,
    ...(x.good != null ? { good: x.good } : {}), ...(x.conds?.length ? { conds: x.conds } : {}), ...(x.gave ? { gave: x.gave } : {}), ...(x.gaves?.length ? { gaves: x.gaves } : {}), ...(x.why ? { why: x.why } : {}), ...(x.fact ? { fact: x.fact } : {}),
    ...(x.people?.length ? { people: x.people } : {}), ...(x.deals?.length ? { deals: x.deals } : {}), ...(x.faction ? { faction: x.faction } : {}), ...(x.about ? { about: x.about } : {}), ...(x.room ? { room: x.room } : {}), // D-1103 point 1297
    ...(x.start ? { start: true } : {}), ...(x.memory === false ? { memory: false } : {}), ...(x.review ? { review: x.review } : {}), ...(x.pic ? { pic: x.pic } : {}),
  };
  const c = x.class === 'headline' ? comment(s, e) : null;
  if (c) e.comment = c;
  log(s).push(e);
  if (!x.start && x.memory !== false) rememberEvent(s, e);
  ev?.push({ t: 'event', event: x.id, text: `${x.class === 'headline' ? 'Headline' : x.class === 'news' ? 'News' : 'Notice'}: ${x.title}: ${x.line}${x.gave ? ` ${x.gave}` : ''}` });
  return e;
}

/** An event's memory (D-1121's `event` kind): the whole company lived it; its rarity the star's (D-1121 starTier). */
function rememberEvent(s: GameState, e: PostedEvent): void {
  remember(s, { kind: 'event', all: !e.people?.length, people: (e.people ?? []).map(id => ({ id, role: 'who' as const })), about: { ref: e.id, name: e.title, star: e.star }, line: e.line, rarity: starTier(e.star) });
}

/**
 * D-1126: the memories of the events posted at this week's start, written once the week is begun (startNextWeek): the prepared week's
 * start ran on a copy whose chronicle is dropped, so its events' memories are written here, on the real state, once.
 */
export function rememberStart(s: GameState): void {
  for (const e of s.events?.log ?? []) if (e.start && e.paper === s.week && e.memory !== false) rememberEvent(s, e);
}

/** D-1126: drop the log's entries older than P.events.keepWeeks. */
export function pruneLog(s: GameState): void {
  const L = s.events?.log;
  if (L) s.events.log = L.filter(e => s.week - e.paper < P.events.keepWeeks);
}

// ------------------------------------------------------------ one merc's comment, written ahead (the templates; the AI's later)

/** The comment templates by what the event does (plain words, D-0620's "who says that?"). */
function commentLine(e: PostedEvent): string {
  const d = EVENT_BY_ID[e.id], eff: CondEffect | undefined = d?.condition?.effect;
  if (eff?.kind === 'output') return eff.pct < 0 ? `The ${eff.building} will be slow this week. We can buy what we're short of.` : `The ${eff.building} is doing well this week. Let's make the most of it.`;
  if (eff?.kind === 'drain') return eff.mult < 1 ? `We'll need less than usual this week. The stores will last.` : eff.mult >= 2 ? `We'll go through twice the usual this week. Check the stores.` : `We'll go through more than usual this week. Check the stores.`; // D-1103 point 946: the mild pair
  if (eff?.kind === 'free') return `That's one less thing to worry about this week.`;
  if (eff?.kind === 'marketClosed') return `No market this week. Good thing we have some stock.`;
  if (eff?.kind === 'quest') {
    const where = eff.region ? REGION[eff.region]?.name : undefined;
    return eff.gold ? `Work in ${where ?? 'the field'} pays better this week. Worth a look.` : where ? `I'd think twice about going to ${where} this week. The pay is better, though.` : `Whatever we pick this week, it'll be a hard one.`;
  }
  if (d?.give?.kind === 'goods') return `Someone's bad luck is our good luck.`;
  if (d?.give?.kind === 'favour') return `Good. Friends in the right places never hurt.`;
  if (d?.give) return `More hands, or more to sell. I'll take it.`;
  return e.good === false ? `That's bad news. Let's be ready for it.` : `Good news for once.`;
}
/** The speaker: a merc or thrall (D-1103 point 1140) at the building the event bends when one works there, else one picked by a hash (no dice).
 *  D-1103 point 1629 (the designer: "when an event involves mercs/thralls, they should have ahigher chance of commetning on that event"): one of
 *  the event's own people on P.events.castSpeaks of them. */
function comment(s: GameState, e: PostedEvent): { unit: string; line: string } | null {
  const ms = allUnits(s);
  if (!ms.length) return null;
  const eff = EVENT_BY_ID[e.id]?.condition?.effect;
  const at = eff?.kind === 'output' ? (s.base.buildings[eff.building]?.jobs ?? []).flatMap(j => j.workers).filter(id => ms.some(m => m.id === id)) : [];
  const cast = (e.people ?? []).filter(id => ms.some(m => m.id === id)), own = cast.length && (hash(`${s.seed}:${e.week}:${e.id}:cast`) % 100) / 100 < P.events.castSpeaks;
  const pool = own ? cast : at.length ? at : ms.map(m => m.id);
  return { unit: pool[hash(`${s.seed}:${e.week}:${e.id}:comment`) % pool.length]!, line: commentLine(e) };
}
