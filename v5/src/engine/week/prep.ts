// D-0720 (designer: "create the quests when the end week is clicked so it becomes ready when the week start"), D-0721: the prepared
// week. At the End week click the foresee copy (quest/foresee.ts) is carried on through the week's resolution and the next week's
// start; what that start made is kept hidden in the real state (s.prep) and its AI calls are asked at once, in the real state's
// request list (their `week` is the prepared week's, so they live through the week turn). Leaving the report adopts it.
//
// Valid: the real week resolves to the copy's key (prepKey: the rng stream, the id counter, gold, stock, Prestige and the units).
// With no Retreat (D-0730) nothing in play should break it; the key stays as a safety net: anything that made the real week differ
// (a late AI answer that moved a fact the week reads) throws it away, and the next week is made at the report as before. Reward-screen choices (hire, keep, pass, a reveal) come after the check: they
// never throw it away (the one-week lag D-0721 accepts). The prepared content names no unit (the board, the Market, the Contracts
// offers and the events read the roster but keep no unit id), so a hire or a pass cannot leave it pointing at nobody.

import type { GameEvent, GameState, PrepWeek } from '../types';
import { allUnits } from '../util';
import { mergeNames } from '../names';

/** The resolved week's fingerprint: cheap, and any difference in the week's play moves it (the dice above all). */
export function prepKey(s: GameState): string {
  return JSON.stringify([s.rng, s.nextId, s.week, s.gold, s.stock, s.base.prestige.held, [...allUnits(s), ...(s.roster.pens ?? [])].map(m => [m.id, m.level, Object.values(m.skills).map(k => k?.xp ?? 0), m.obedience ?? 0, m.mark ?? '', m.hp, m.morale, m.injuries.length]), s.roster.tickets.map(t => t.id)]);
}

/** What the copy held before its next-week start, so the start's own additions can be told apart. */
export interface PrepMark { key: string; requests: Set<string>; tickets: Set<string>; hidden: Set<string>; stock: Record<string, number> }
export function prepMark(c: GameState): PrepMark {
  return {
    key: prepKey(c), requests: new Set(c.ai.requests.map(r => r.id)), tickets: new Set(c.roster.tickets.map(t => t.id)),
    hidden: new Set(Object.keys(c.roster.hidden ?? {})), stock: { ...c.stock },
  };
}

/** D-1126: the events state without its log (the real state keeps its own; the start's posts travel apart). */
const noLog = (e: GameState['events']): GameState['events'] => { const { log: _, ...rest } = e; void _; return rest; };

/** Keep the copy's next-week start in the real state (s.prep) and file its new AI requests there. */
export function keepPrep(s: GameState, c: GameState, mark: PrepMark, ev: GameEvent[]): void {
  const stock: Record<string, number> = {};
  for (const [g, n] of Object.entries(c.stock)) { const d = n - (mark.stock[g] ?? 0); if (Math.abs(d) > 1e-9) stock[g] = d; }
  const hidden = Object.fromEntries(Object.entries(c.roster.hidden ?? {}).filter(([id]) => !mark.hidden.has(id)));
  const prep: PrepWeek = {
    // D-1126: the events state without its log, and apart the events its start posted (the real week posts its own resolution's)
    week: c.week, key: mark.key, nextId: c.nextId, events: noLog(c.events), posted: (c.events?.log ?? []).filter(e => e.start && e.paper === c.week), board: c.quest.board, contracts: c.contracts, ...(c.broker ? { broker: c.broker } : {}),
    tickets: c.roster.tickets.filter(t => !mark.tickets.has(t.id)), hidden, stock, tally: { ...c.tally }, ev, ...(c.names ? { names: c.names } : {}),
  };
  s.prep = prep;
  s.ai.requests.push(...c.ai.requests.filter(r => !mark.requests.has(r.id) && !s.ai.requests.some(x => x.id === r.id)));
}

/** After the real week resolved: the prepared week stands if the week resolved as the copy's did (its ids reserved), else it goes. */
export function checkPrep(s: GameState): void {
  const p = s.prep;
  if (!p) return;
  if (p.week !== s.week + 1 || p.key !== prepKey(s)) { delete s.prep; return; } // pruneAi drops its requests
  s.nextId = Math.max(s.nextId, p.nextId);
}

/** Leaving the report with a prepared week: take what the copy made; s.rng draws nothing for it. */
export function adoptPrep(s: GameState, p: PrepWeek, ev: GameEvent[]): void {
  const log = [...(s.events?.log ?? []), ...(p.posted ?? [])]; // D-1126: the real week's posts, then the start's
  s.events = { ...p.events, ...(log.length ? { log } : {}) };
  s.quest.run = null;
  s.quest.plan = { quest: null, squad: [] };
  s.quest.board = p.board;
  s.contracts = p.contracts;
  if (p.broker) s.broker = p.broker;
  s.roster.tickets.push(...p.tickets);
  if (Object.keys(p.hidden).length) Object.assign(s.roster.hidden ??= {}, p.hidden);
  if (p.names) mergeNames(s, p.names); // D-1186: the names the copy dealt stay dealt
  for (const [g, n] of Object.entries(p.stock)) s.stock[g] = (s.stock[g] ?? 0) + n;
  for (const [k, n] of Object.entries(p.tally)) s.tally[k as keyof typeof s.tally] = (s.tally[k as keyof typeof s.tally] ?? 0) + (n ?? 0);
  s.nextId = Math.max(s.nextId, p.nextId);
  ev.push(...p.ev);
}

/** Read helper (the run's Skip waits on it, D-1101 point 2): the end-of-week report's AI call not answered yet (0 or 1). */
export const reportPending = (s: GameState): number => (s.report ? s.ai.requests.filter(r => r.kind === 'report' && r.ref === String(s.report!.week)).length : 0);

/** Read helper (the GUI's wait on Meet, D-1103 point 1376, the preload rule D-0720): the AI calls of the recruits hidden in these tickets
 *  ('all': every Unknown) not answered yet, its card (recruit) and then its abilities, so a ticket opens on a finished recruit. */
export const revealPending = (s: GameState, ticket: string): number => {
  const h = s.roster.hidden ?? {}, ids = new Set((ticket === 'all' ? Object.keys(h) : [ticket]).map(t => h[t]?.id).filter(Boolean));
  return ids.size ? s.ai.requests.filter(r => (r.kind === 'recruit' || r.kind === 'abilities') && ids.has(r.ref)).length : 0;
};

/** Read helper (the GUI's wait on leaving the report): the next paper's comments, its list event and this week's earned title (the cards are
 *  dealt, E-0470); D-1103 point 1889: the event and the title each their own call. */
export const prepPending = (s: GameState): number =>
  s.ai.requests.filter(r => r.kind === 'event' || r.kind === 'epithet' || (r.kind === 'report' && r.speakers.some(x => x.paper))).length;
