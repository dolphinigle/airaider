// engine/events/director.ts: the weekly events' director (D-0406, design/events.md "Director and weights").
//
// When it runs: `startNextWeek` calls `drawEvents` right after the week number advances and before the board, the Inn and the
// Market are made, so every effect (the board's foes and gold, the Inn and Market stock, the home work and needs when the week
// resolves, Dread Fog at departure) sees the same events. All randomness is s.rng, drawn in a fixed order
// (the bad roll, then the good roll, then a forced pick), so a seed and its commands replay the same weeks. Nothing is drawn
// in weeks 1 and 2.
//   weeks 1-2   nothing · week 3 a scripted good event · week 4 nothing · week 5 a scripted bad event
//   week 6 on   two independent rolls: bad (skipped for P.events.calmWeeks after a hard week, and within the spacing of the
//               last bad event), good; each deals an event with its perRollChance, picking a type among the weights and a
//               "none" entry (noneWeight), then a target by fit. No three weeks without an event: the third forces a good one.
// Scarier is rarer and later: the type weights, the week gates (minWeek) and the scariness curve are P.events's.

import { P } from '../params';
import { chance, pick, weighted } from '../rng';
import { NEED_BUILDING } from '../data';
import type { GameEvent, GameState, Ticket } from '../types';
import { buildingOutput, goodValue, joinBlock, manpowerFits, needServing, ownGoods } from '../base';
import { drawKind, drawStarAtOdds, innLeans, newTicket, promiseLean, prepareUnit, pushFind, rareTicket, ticketShown } from '../roster';
import { difficultyOdds } from '../loot/table';
import { hardOpen, mediumOpen, nightmareOpen } from '../quest/board';
import { tally } from '../util';
import { giftItem, giveItem, itemLabel } from '../inventory';
import { isHalt } from '../calendar';
import { EVENTS, EVENT_BY_ID, KEY_EVENTS, type EventDef, type EventKey } from './data';

const staffed = (s: GameState, building: string): boolean => (s.base.output[building] ?? 0) > 0;

/**
 * How well an event fits the base now, 0 (cannot happen) to 1. A bad event needs something to bend (a staffed building, a
 * built need, a Market, an Inn that recruits, someone hurt); a good one wants a use (an idle building is only a quarter as likely).
 */
export function fit(s: GameState, d: EventDef): number {
  const e = d.effect, b = s.base.buildings;
  switch (e.kind) {
    // D-0426: in a halt week (winter) the calendar already stops a halt building's food: no output event lands on it (no double halt, no wasted Bumper Harvest)
    case 'output': return !b[e.building] || (isHalt(s) && P.calendar.haltBuildings.includes(e.building)) ? 0 : staffed(s, e.building) ? 1 : e.dir > 0 ? 0.25 : 0;
    case 'drain': { const nb = NEED_BUILDING[e.need as keyof typeof NEED_BUILDING]; return nb && b[nb] && needServing(s, e.need) ? 1 : 0; }
    case 'free': { const nb = NEED_BUILDING[e.need as keyof typeof NEED_BUILDING]; return nb && b[nb] ? (needServing(s, e.need) ? 1 : 0.5) : 0; }
    case 'freeRecruit': return !joinBlock(s, 'merc') && manpowerFits(s, 'merc') ? 1 : 0; // a free room under the manpower limit (D-0813; D-0839: the limit no longer blocks a hire, but a free recruit is still not dealt to a company it would put over)
    case 'foulWeather': case 'bloodMoon': case 'dreadFog': return s.roster.mercs.length ? 1 : 0;
    case 'washedRoad': return b.Market ? 1 : 0;
    case 'merchant': return b.Market ? 0.5 : 1;
    case 'caravan': return !joinBlock(s, 'merc') && manpowerFits(s, 'merc') ? 1 : 0.3; // as before D-0839 (joinBlock held the manpower limit then)
    case 'quietRoad': return b.Inn && buildingOutput(s, 'Inn') > 0 ? 1 : 0;
    default: return 1;
  }
}

/**
 * Deal one event of a pool, or null. Types are weighed first (P.events.weights; a bad type's weight also by the scariness
 * curve; a type before its week gate or with no target left is out), with a "none" entry when `withNone`; then a target among
 * the type's events by fit, cut by the cooldown. `taken`: targets already hit this week.
 */
export function pickEvent(s: GameState, good: boolean, taken: ReadonlySet<string>, withNone: boolean): EventDef | null {
  const E = P.events, pool = good ? 'good' : 'bad', past = s.events.past;
  const cands = EVENTS.filter(d => d.good === good && s.week >= (E.minWeek[pool][d.key] ?? 0) && !taken.has(d.target)
    && !past.some(p => p.target === d.target && s.week - p.week < E.targetRepeatWeeks))
    .map(d => ({ d, w: fit(s, d) * (past.some(p => p.id === d.id && s.week - p.week < E.cooldownWeeks) ? E.cooldownCut : 1) }))
    .filter(x => x.w > 0);
  const keys = [...new Set(cands.map(x => x.d.key))];
  const typeW = (k: EventKey | 'none'): number => (k === 'none' ? E.noneWeight : (E.weights[pool][k] ?? 0) * (good ? 1 : (E.scarinessWeightCurve[E.scariness[k] ?? 0] ?? 1)));
  const types: (EventKey | 'none')[] = withNone ? [...keys, 'none'] : keys;
  if (!types.some(k => typeW(k) > 0)) return null;
  const key = weighted(s.rng, types, typeW);
  if (key === 'none') return null;
  return weighted(s.rng, cands.filter(x => x.d.key === key), x => x.w).d;
}

/** A hard week: a quest lost, someone hurt or dead, or the gold in debt (the history line of a resolved week). */
export function isHardWeek(s: GameState): boolean {
  const run = s.quest.run;
  return !!run && (run.result === 'wipe' || run.result === 'failed' || run.deaths.length > 0 || Object.keys(run.injuries).length > 0) || s.gold < 0;
}

const median = (xs: number[]): number => { const a = xs.slice().sort((x, y) => x - y); return a.length ? a[Math.floor(a.length / 2)]! : 1; };

/**
 * The one-shot events act when dealt; the others are read by the other systems all week (events/read.ts). Returns the note
 * shown with the event. Every Unknown an event gives free goes through `free`, so a rare one (rareTicket: D-0442 item 5) lands
 * in `finds` and gets its find moment after the event's line (D-0426 item 4).
 */
export function dealNow(s: GameState, d: EventDef, finds: Ticket[]): string | undefined {
  const E = P.events, e = d.effect;
  const free = (t: Ticket): string => {
    s.roster.tickets.push(t);
    prepareUnit(s, t); // D-0721 part 3: the recruit rolled now, its AI calls asked
    tally(s, 'unknown');
    if (rareTicket(t)) finds.push(t);
    return ticketShown(t);
  };
  // D-1101 point 3 (the designer: "i just got a ticket with guaranteed 4.5 star on intimidation from an event, that seems too OP for starting out
  // (im still in T1)"; "quick and dirty since itll be redone later"): an event's free Unknown draws its star at the rarity odds of the
  // hardest quest the board deals now (easy in T1: Common or Uncommon; medium, hard, nightmare as the War Room opens them), the loot's
  // own odds by difficulty, no longer the Inn's (D-1095, D-1099 point 5), which have no cap by tier.
  const odds = difficultyOdds(nightmareOpen(s) ? 'nightmare' : hardOpen(s) ? 'hard' : mediumOpen(s) ? 'medium' : 'easy');
  const freeKindTicket = (s0: typeof s) => { const k = drawKind(s0), star = drawStarAtOdds(s0, k === 'captive' ? 'captive' : 'recruit', odds); return newTicket(s0, k, star, median(s0.roster.mercs.map(m => m.level)), 'market', k !== 'material' && star >= 1.5 ? [promiseLean(s0.rng, star)] : [], k === 'material'); };
  const eventRecruit = (): Ticket => { const star = drawStarAtOdds(s, 'recruit', odds); return newTicket(s, 'recruit', star, 1, 'inn', [...(star >= 1.5 ? [promiseLean(s.rng, star)] : []), ...innLeans(s)], false); };
  const give = (n: number): string[] => Array.from({ length: n }, () => free(eventRecruit()));
  switch (e.kind) {
    case 'freeRecruit': { const n = d.times ?? 1, got = give(n); return n === 1 ? `Free recruit: ${got[0]} (see Unknowns).` : `${n} free recruits: ${got.join('; ')} (see Unknowns).`; }
    case 'caravan': return `${E.caravanTickets} recruit Stranger${E.caravanTickets === 1 ? '' : 's'} on top of the Inn's: ${give(E.caravanTickets).join('; ')} (see Unknowns).`;
    case 'freeUnknown': return `Free Unknown: ${free(freeKindTicket(s))} (see Unknowns).`;
    case 'freeItem': { const it = giftItem(s); giveItem(s, it); return `Free consumable: ${itemLabel(it)} (see the Inventory).`; } // D-0970
    case 'freeGoods': {
      const own = [...ownGoods(s)], g = own.length ? pick(s.rng, own) : 'wood', qty = Math.max(1, Math.round(E.freeGoodsWp / Math.max(0.5, goodValue(g))));
      s.stock[g] = (s.stock[g] ?? 0) + qty;
      return `${qty} ${g} added to the stock.`;
    }
    default: return undefined;
  }
}

/**
 * Deal this week's events (see the file header). Replaces `s.events.active`; the one-shot gifts are given now. Called by
 * week's `startNextWeek` after the week number advances, before the board is made.
 */
export function drawEvents(s: GameState, ev: GameEvent[]): void {
  const E = P.events, w = s.week;
  s.events ??= { active: [], past: [] };
  s.events.past = s.events.past.filter(p => w - p.week < E.keepWeeks);
  s.events.active = [];
  // D-0603: the key events due this week (the milestone reached last week or before, not yet fired): their targets are taken first
  const done = (s.events.keysDone ??= []), keys = KEY_EVENTS.filter(k => !done.includes(k.id) && !!s.base.buildings[k.milestone.built]);
  const picks: EventDef[] = [], taken = new Set<string>(keys.map(k => k.target));
  const add = (d: EventDef | null): void => { if (d) { picks.push(d); taken.add(d.target); } };
  if (w === E.firstGoodWeek) add(pickEvent(s, true, taken, false));
  else if (w === E.firstBadWeek) add(pickEvent(s, false, taken, false));
  else if (w >= E.rollsFrom) {
    const lastOf = (good?: boolean): number => s.events.past.filter(p => good === undefined || p.good === good).reduce((a, p) => Math.max(a, p.week), 0);
    const calm = s.history.slice(-E.calmWeeks).some(h => h.hard);
    if (!calm && w - lastOf(false) >= E.spacing.badGapWeeks && chance(s.rng, E.perRollChance.bad)) add(pickEvent(s, false, taken, true));
    if (chance(s.rng, E.perRollChance.good)) add(pickEvent(s, true, taken, true));
    if (!picks.length && w - lastOf() >= E.spacing.maxQuietWeeks) add(pickEvent(s, true, taken, false));
  }
  for (const d of picks) {
    const found: Ticket[] = [], note = dealNow(s, d, found);
    s.events.active.push({ id: d.id, week: w, ...(note ? { note } : {}) });
    s.events.past.push({ week: w, id: d.id, target: d.target, good: d.good });
    ev.push({ t: 'event', event: d.id, text: `${d.good ? 'Good' : 'Bad'} news, ${d.title}: ${d.flavor}${note ? ` ${note}` : ''}` });
    for (const t of found) pushFind(ev, 'drop', t.kind, t.star, t.id, `${ticketShown(t)} (Lv ${t.level}; see Unknowns).`);
  }
  // D-0603: each due key event, on top of the draw: in force this week like a dealt one (banner, report, text UI), remembered as done;
  // not in `past` (the draw's spacing and cooldowns count only its own events)
  for (const d of keys) {
    const found: Ticket[] = [], note = dealNow(s, d, found);
    s.events.active.push({ id: d.id, week: w, ...(note ? { note } : {}) });
    done.push(d.id);
    ev.push({ t: 'event', event: d.id, text: `Good news, ${d.title}: ${d.flavor}${note ? ` ${note}` : ''}` });
    for (const t of found) pushFind(ev, 'drop', t.kind, t.star, t.id, `${ticketShown(t)} (Lv ${t.level}; see Unknowns).`);
  }
}

export { EVENT_BY_ID };
