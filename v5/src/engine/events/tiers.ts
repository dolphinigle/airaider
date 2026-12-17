// engine/events/tiers.ts: the events that must happen (D-1103 point 1604). The designer: "there should be an event for each prestige
// upgrade. to keep them varied, vary them by the region ... If player upgrades two or more prestige at the same time, these events should
// fire in sequence for the weeks ("queued"). you can some of the prestige rewards to these events isntead", then "in general some events
// can be queued, the mandatory ones. for example, the inn opening event should also be queued if its conflicting".
//
// The queue (s.events.queue): the milestones (data.ts KEY_EVENTS, once their building stands) and the Prestige tiers reached, in the order
// they came due; one a week, in the week's event slot (no list event beside it). A tier's event brings the reward of the rung its tier
// starts on (base/ladder.ts: kept back when the rung is paid); it is given when the week opens, on the real state (openMust), as is the
// Warehouse's consumable: a prepared week's copy drops what goes to the Inventory.
//
// A tier's event is one of its region's (the compass ninth the fort stands in, each one people's homeland) written for that tier
// (data/tier-events.json, dealt by hash); a tier with none written yet says plainly what happened. The tiers' names are the scenario's
// (P.prestige.standings), so a text may name the tier by {tier} (point 1608: the names say how famous the company is: an adjective).

import { P } from '../params';
import type { GameEvent, GameState } from '../types';
import { hashPick } from '../util';
import { payRung, rungAt, rungsPaid, standingAt } from '../base/ladder';
import { giftItem, giveItem, itemLabel } from '../inventory';
import { baseCell, regionOf, type Region } from '../world/map';
import TIER_JSON from '../data/tier-events.json';
import { KEY_EVENTS } from './data';
import { openFirst } from './firsts';
import { postEvent } from './post';

export interface TierEvent { id: string; region: Region; tier: number; t: string; l: string }
export const TIER_EVENTS: readonly TierEvent[] = TIER_JSON as unknown as TierEvent[];
const TIER = /^tier\.(\d+)$/;

/** Put what came due since last week at the queue's end: the milestones whose building stands, then the tiers reached, lowest first. */
export function queueMust(s: GameState): void {
  const st = s.events, q = st.queue, done = st.keysDone, tier = standingAt(rungsPaid(s)).index + 1;
  for (const k of KEY_EVENTS) if (!done.includes(k.id) && !q.includes(k.id) && s.base.buildings[k.milestone.built]) q.push(k.id);
  for (let n = st.tiersDone + 1; n <= tier; n++) q.push(`tier.${n}`);
  st.tiersDone = Math.max(st.tiersDone, tier);
}

/** The week's must-happen event, off the queue's front (undefined: none waits). */
export const nextMust = (s: GameState): string | undefined => s.events.queue.shift();
export const tierOfEvent = (id: string): number | null => { const m = TIER.exec(id); return m ? Number(m[1]) : null; };

/** The fort's region and the event written for it at tier `n` (undefined: none yet). */
export function tierEvent(s: GameState, n: number): TierEvent | undefined {
  const c = baseCell(s), region = c == null ? 'centre' : regionOf(c), xs = TIER_EVENTS.filter(e => e.region === region && e.tier === n);
  return xs.length ? hashPick(`${s.seed}:tier:${n}`, xs) : undefined;
}

/** Post a tier's event; its reward is given when the week opens (openMust). */
export function postTier(s: GameState, id: string, ev: GameEvent[]): void {
  const n = tierOfEvent(id)!, row = P.prestige.standings[n - 1]!, e = tierEvent(s, n), fill = (x: string): string => x.replace(/\{tier\}/g, row[1]);
  s.events.mustDue = { id, week: s.week };
  postEvent(s, { id, poster: 'milestone', class: 'headline', star: 3, title: fill(e?.t ?? 'Prestige tier {n}: {tier}'.replace('{n}', String(n))), good: true, start: true,
    line: fill(e?.l ?? 'Word of the company has spread, and a gift has come to the gate. The company is now {tier}.'),
    why: `Prestige tier ${n} reached: ${row[1]} (◆${rungAt(row[0] - 1)})`, ...(e ? { pic: `${e.id}-t1` } : {}) }, ev);
}

/** The week's must-happen event's gift, on the real state once the week has opened (week/index.ts startNextWeek). */
export function openMust(s: GameState, ev: GameEvent[]): void {
  const due = s.events?.mustDue;
  if (!due) return;
  delete s.events.mustDue;
  if (due.week !== s.week) return;
  const n = tierOfEvent(due.id);
  const post = (s.events.log ?? []).find(p => p.paper === s.week && p.id === due.id), act = s.events.active.find(a => a.id === due.id);
  let gave = '';
  const first = openFirst(s, due.id, ev); // D-1103 point 1657: a faction's first gift of its kind
  if (first != null) gave = first;
  else if (n != null) { const p = payRung(s, P.prestige.standings[n - 1]![0] - 1, ev, post ? { t: post.title, l: post.line } : undefined); gave = `Gift: ${p.reward}${p.where}.`; }
  else { const it = giftItem(s); giveItem(s, it); gave = `Free consumable: ${itemLabel(it)} (see the Inventory).`; } // D-0970: the Warehouse's
  if (post) post.gave = gave;
  if (act) act.note = gave;
}
