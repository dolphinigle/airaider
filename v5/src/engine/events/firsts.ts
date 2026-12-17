// engine/events/firsts.ts: the factions' first-time events (D-1103 point 1657). The designer: "add an event (queued) for each faction for the
// first time you reach 10 favor with each faction, and the event guarantees a faction quest from them that week. Also add event for each
// faction when: (1) they deliver a blueprint, (2) the first time they deliver a recruit from the favour 20, 80, 320, and 1000. (3) the
// first time they give a gift from 40, 160, 640. these are queued." / "these are events that a player will likely see in every playthrough,
// ESPECIALLY the 10 favour one, sof or those, make variations".
//
// They wait in the must-happen queue (tiers.ts), one a week; factions/index.ts queues them and holds each one's reward (s.factions.held)
// until its event comes. Each is told several ways (data/faction-events.json, dealt by the game's seed); a recruit's telling says whether a
// man or a woman comes, and the Unknown is that. With none written the event says plainly what happened.

import { P } from '../params';
import FIRST_JSON from '../data/faction-events.json';
import { FACTION, type FactionDef } from '../data/factions';
import type { GameEvent, GameState } from '../types';
import { hashPick } from '../util';
import { blueprintNews, deliverReward, firstId } from '../factions';
import { postEvent } from './post';

export interface FirstTelling { id: string; faction: string; what: string; t: string; l: string; gender?: 'man' | 'woman' }
export const FIRST_EVENTS: readonly FirstTelling[] = FIRST_JSON as FirstTelling[];
const parse = (id: string): { f: FactionDef; what: string } | null => { const m = /^faction\.([a-z]+)\.(quests|race|t5|recruit\d+|gift\d+)$/.exec(id), f = m && FACTION[m[1]!]; return f ? { f, what: m![2]! } : null; };

/** This game's telling of a faction's first-time event (undefined: none written). */
export const firstTelling = (s: GameState, faction: string, what: string): FirstTelling | undefined => {
  const xs = FIRST_EVENTS.filter(e => e.faction === faction && e.what === what);
  return xs.length ? hashPick(`${s.seed}:first:${firstId(faction, what)}`, xs) : undefined;
};

/** What happened, plainly: the AI's fact, and the line where no telling is written. */
function fact(f: FactionDef, what: string): string {
  const step = /\d+$/.exec(what)?.[0];
  if (what === 'quests') return `${f.name} trusts the company enough to bring it work, and sends its first quest (favour ${P.factions.questsAt})`;
  if (what === 'race' || what === 't5') return `${f.name} sends a blueprint: ${blueprintNews({ kind: what, faction: f.id, name: what === 'race' ? f.race : f.t5 }).headline.replace(/^The /, 'the ')}`;
  return what.startsWith('recruit') ? `${f.name} sends one of its own people to join the company, the first at favour ${step}` : `${f.name} sends the company a gift, the first at favour ${step}`;
}

/** Post the week's event if it is a faction's first time (false: it is not); its reward comes when the week opens (openFirst). */
export function postFirst(s: GameState, id: string, ev: GameEvent[]): boolean {
  const x = parse(id);
  if (!x) return false;
  const { f, what } = x, e = firstTelling(s, f.id, what), held = s.factions?.held?.[id], why = fact(f, what), bp = what === 'race' || what === 't5';
  const use = bp ? ` ${blueprintNews({ kind: what, faction: f.id, name: what === 'race' ? f.race : f.t5 }).lines.slice(1).join(' ')}` : '';
  const star = bp ? (what === 't5' ? 5 : 3) : what.startsWith('recruit') ? held?.star ?? 3 : 2 + P.factions.value.filter(v => v.step <= Number(/\d+$/.exec(what)?.[0] ?? 40)).length;
  if (what === 'quests') (s.factions ??= { lanes: {}, blueprints: [] }).questFrom = { id: f.id, week: s.week };
  else s.events.mustDue = { id, week: s.week };
  postEvent(s, { id, poster: 'factions', class: 'headline', star: Math.max(3, star), title: e?.t ?? `${what === 'quests' ? 'Work' : bp ? 'A blueprint' : what.startsWith('recruit') ? 'A recruit' : 'A gift'} from ${f.name}`, good: true, start: true, faction: f.id,
    line: `${e?.l ?? `${why}.`}${use}`, why, ...(what === 'quests' ? { gave: `Quest: ${f.name} has work on this week's board.` } : {}), ...(e ? { pic: `${e.id}-t1` } : {}) }, ev);
  return true;
}

/** The held reward, on the real state once the week has opened (tiers.ts openMust): what it gave, or null when the event is no faction's. */
export function openFirst(s: GameState, id: string, ev: GameEvent[]): string | null {
  const x = parse(id), r = s.factions?.held?.[id];
  if (!x || !r) return null;
  delete s.factions!.held![id];
  const got: GameEvent[] = [];
  deliverReward(s, x.f, r, got, { gender: firstTelling(s, x.f.id, x.what)?.gender });
  ev.push(...got);
  const g = got.flatMap(e => (e.t === 'info' && e.gift ? [e.gift] : []))[0];
  return `Gift: ${g?.items.join(' + ') || 'nothing'}.`;
}
