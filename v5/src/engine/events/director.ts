// engine/events/director.ts: the director (D-0406, design/events.md "Director and weights"; D-1126, the Events page "Who posts events")
// and the week's start: the director's events, the milestones (key events) and the calendar's, all posted through postEvent.
//
// When it runs: `startNextWeek` (week/dealWeek) calls `drawEvents` right after the week number advances and before the board, the Inn and
// the Market are made, so every condition (the board's foes and pay, the Market, the home work and needs when the week resolves, Dread
// Fog at departure) sees the same events.
// D-1126 (point 468, the forecast): the director draws ahead, P.events.leadWeeks weeks (the longest forecast), each drawn week on its own
// dice stream (the seed and that week), so the draw is the same whenever it is made. Every bad event posts a Rumour as far ahead as its
// forecast, and forecasts always come true: an event drawn happens on its week. Good surprises need no forecast and stay hidden.
// The pacing (D-1153, D-1103 point 635: "yes one random event a week AT MOST. sometimes can be no events too (liek 20% of the time or
// something?) -- also events should only start from like week 10."): no random event before P.events.firstWeek (10); from it ONE roll a
// week: with P.events.noEventShare (0.2) no event, otherwise one, its side (bad, good, a mood bad or good) picked by P.events.sides among
// the sides that have an event to deal (the bad side out within the spacing of the last bad event; D-1131: no calm), then a type among
// the side's weights, then a target by fit. Scarier is rarer and later: the type weights, the week gates (minWeek, any past week 10
// kept) and the scariness curve are P.events's. The events the player's own doing causes are not the director's roll: the milestones
// (below), the calendar's, the threats (events/threats.ts), the factions', the relationships', the moments come on top.

import { P, workW } from '../params';
import { chance, float, int, pick, seedRng, weighted } from '../rng';
import { NEED_BUILDING } from '../data';
import { FACTIONS, FACTION_OF_RACE } from '../data/factions';
import type { GameEvent, GameState, PastEvent, Ticket } from '../types';
import { ESCAPE_NODE, activeNodes, goodValue, joinBlock, manpowerFits, needServing, ownGoods } from '../base';
import { prestigeTierOf } from '../base/ladder';
import { drawStarAtOdds, fromEvent, innLeans, newTicket, promiseLean, prepareUnit, pushFind, rareTicket, ticketShown } from '../roster';
import { freePens } from '../roster/captives';
import { difficultyOdds, levelTier } from '../loot/table';
import { worldLevel } from '../quest/board';
import { effTarget } from '../contracts';
import { hash, tally } from '../util';
import { giftItem, giveItem, itemLabel } from '../inventory';
import { addFavour } from '../factions';
import { raceOf } from '../relations/kin';
import { isHalt, seasonAt, yearOf, yearWeek } from '../calendar';
import { memoryText } from '../chronicle';
import { CALENDAR_EVENTS, POSTS, EVENTS, EVENT_BY_ID, INVENTORY_HELP, KEY_EVENTS, WINTER, moodText, type EventDef, type EventKey } from './data';
import { effectText, longBefore } from './read';
import { genderOf } from '../relations/kin';
import { raceWord } from '../data';
import { keyTelling, winterTelling } from './fixed';
import { postEvent, pruneLog } from './post';
import { listWeek } from './list/fire';
import { postFirst } from './firsts';
import { nextMust, postTier, queueMust } from './tiers';
import { weekThreat } from './threats';

const staffed = (s: GameState, building: string): boolean => (s.base.output[building] ?? 0) > 0;
const DIFFS = ['easy', 'medium', 'hard', 'nightmare'] as const;
/** The difficulty whose star odds an event's free Unknown draws at, as an index of DIFFS: the stage of the Prestige tier (T1 easy to T4
 *  nightmare; D-1103 point 1605: Prestige drives every reward; was the board's hardest open difficulty, D-1101 point 3). */
const hardest = (s: GameState): number => prestigeTier(s) - 1;
/** D-1126 (point 478): the company's Prestige tier, the tier (P.quest.tierStart) of the world level its Prestige rungs reach. */
export const prestigeTier = (s: GameState): number => levelTier(prestigeTierOf(s));
const roomFree = (s: GameState): boolean => !joinBlock(s, 'merc') && manpowerFits(s, 'merc'); // D-0813, D-0839: a free room under the manpower limit

/**
 * How well an event fits the base now, 0 (cannot happen) to 1, for the week it is drawn for. A bad event needs something to bend (a
 * built and staffed building, a built need, a Market, a squad to send); a good one wants a use (an idle building is only a quarter as
 * likely); a gift its room or a free cell (a relic always); D-1126 (point 478): a production event only on a built building, a thrall need's
 * only while thralls are held, a rarer ticket only at its Prestige tier.
 */
export function fit(s: GameState, d: EventDef, week = s.week): number {
  const b = s.base.buildings, e = d.condition?.effect, g = d.give;
  if (d.tier && prestigeTier(s) < d.tier) return 0;
  if (d.thralls && !s.roster.thralls.length) return 0;
  // D-1127 (point 487): the escape only while captives or thralls are held, one escape card at a time; (point 494) a mood event needs
  // mercs to feel it, and its season (Warm Spell not in winter, Blossom Week in spring)
  if (d.key === 'escape') {
    // D-1103 point 1089: at most one escape in P.threats.escapeGap weeks (from the last one dealt)
    const last = Math.max(-Infinity, ...(s.events.log ?? []).filter(x => x.id === d.id).map(x => x.week));
    if (week - last < escapeGapNow(s)) return 0;
    return (s.roster.pens?.length ?? 0) + s.roster.thralls.length > 0 && !s.quest.board.some(q => q.threat?.kind === 'escape') ? 1 : 0;
  }
  if (d.mood) { const se = seasonAt(s, week).name; return !s.roster.mercs.length || (d.mood.season === 'spring' && se !== 'Spring') || (d.mood.season === 'notWinter' && se === 'Winter') ? 0 : 1; }
  if (e) switch (e.kind) {
    // D-0426: in a halt week (winter) the calendar already stops a halt building's food: no output event lands on it (no double halt, no wasted Bumper Harvest)
    case 'output': return !b[e.building] || (isHalt(s, week) && P.calendar.haltBuildings.includes(e.building)) ? 0 : staffed(s, e.building) ? 1 : e.pct > 0 ? 0.25 : 0;
    case 'drain': { const nb = NEED_BUILDING[e.need as keyof typeof NEED_BUILDING]; return nb && b[nb] && needServing(s, e.need) ? 1 : 0; }
    case 'free': { const nb = NEED_BUILDING[e.need as keyof typeof NEED_BUILDING]; return nb && b[nb] ? (needServing(s, e.need) ? 1 : 0.5) : 0; }
    case 'quest': return s.roster.mercs.length ? 1 : 0;
    // D-1126 (D-0426's "no double halt", one rule): the Market is winter's answer for food, so it does not close in a halt week
    case 'marketClosed': return b.Market && !isHalt(s, week) ? 1 : 0;
    default: return 1;
  }
  if (g?.kind === 'ticket') return g.ticket === 'recruit' ? (roomFree(s) ? 1 : 0) : g.ticket === 'relic' ? 1 : freePens(s) > 0 ? 1 : 0; // D-1178: a relic from week 1
  if (g?.kind === 'refugees') return roomFree(s) ? 1 : 0;
  return 1;
}

/** D-1103 points 1089, 1240: the weeks between escapes: P.threats.escapeGap, x escapeLock.gapMult while the Torture Chamber's Iron Locks run. */
export function escapeGapNow(s: GameState): number {
  const L = P.threats.escapeLock, b = s.base.buildings[L.building];
  return P.threats.escapeGap * (b && activeNodes(s, b)[ESCAPE_NODE] ? L.gapMult : 1);
}

/** The director's events that happened and those drawn ahead (its spacing, cooldowns and target rule read both). */
const history = (s: GameState): PastEvent[] => [...(s.events?.past ?? []), ...(s.events?.ahead ?? [])];
/** D-1127: a company mood event (its own roll: never counted in the bad and good rolls' spacing). */
const isMood = (p: PastEvent): boolean => !!EVENT_BY_ID[p.id]?.mood;

/**
 * The events of a pool that can be dealt for `week`, each with its weight (its fit, cut by the cooldown): a type before its week gate,
 * a target already hit that week (`taken`) or within P.events.targetRepeatWeeks, an event past its forecast's reach are out. D-1126: a bad
 * event is drawn only as far ahead as its forecast reaches (`lead`, the weeks from now), so its rumour always comes in time. D-1127: `mood`
 * the company mood's pool (the mood side only).
 */
function candidates(s: GameState, good: boolean, taken: ReadonlySet<string>, week: number, lead: number, mood: boolean): { d: EventDef; w: number }[] {
  const E = P.events, pool = good ? 'good' : 'bad', past = history(s);
  return EVENTS.filter(d => d.good === good && !!d.mood === mood && week >= (E.minWeek[pool][d.key] ?? 0) && d.forecast <= lead && !taken.has(d.target)
    && !past.some(p => p.target === d.target && p.week <= week && week - p.week < E.targetRepeatWeeks))
    .map(d => ({ d, w: fit(s, d, week) * (past.some(p => p.id === d.id && p.week <= week && week - p.week < E.cooldownWeeks) ? E.cooldownCut : 1) }))
    .filter(x => x.w > 0 && typeW(good, x.d.key) > 0);
}
/** A type's weight in its pool (P.events.weights; a bad type's also by the scariness curve). */
const typeW = (good: boolean, k: EventKey): number => (P.events.weights[good ? 'good' : 'bad'][k] ?? 0) * (good ? 1 : (P.events.scarinessWeightCurve[P.events.scariness[k] ?? 0] ?? 1));
/** Deal from candidates: a type by its weight, then a target among the type's events by fit. */
function dealFrom(s: GameState, good: boolean, cands: { d: EventDef; w: number }[]): EventDef | null {
  if (!cands.length) return null;
  const key = weighted(s.rng, [...new Set(cands.map(x => x.d.key))], k => typeW(good, k));
  return weighted(s.rng, cands.filter(x => x.d.key === key), x => x.w).d;
}

/** Deal one event of a pool for `week`, or null when none can be dealt (see `candidates` and `dealFrom`). */
export function pickEvent(s: GameState, good: boolean, taken: ReadonlySet<string>, week = s.week, lead = P.events.leadWeeks, mood = false): EventDef | null {
  return dealFrom(s, good, candidates(s, good, taken, week, lead, mood));
}

/**
 * Draw one week ahead (`wk`) on that week's own stream: the one random roll (see the file header), against the events already drawn and
 * happened. The sides' weights are P.events.sides (the mood side split by mood.goodShare); a side with nothing to deal is out, so a week
 * past firstWeek deals an event at 1 - noEventShare whenever any side can.
 */
function drawWeek(s: GameState, wk: number, taken: Set<string>): void {
  const E = P.events, main = s.rng, ahead = (s.events.ahead ??= []), lead = wk - s.week;
  s.rng = seedRng(hash(`${s.seed}:director:${wk}`));
  for (const p of ahead) if (p.week === wk) taken.add(p.target);
  if (wk >= E.firstWeek && !chance(s.rng, E.noEventShare)) {
    const lastBad = history(s).filter(p => p.week < wk && !isMood(p) && !p.good).reduce((a, p) => Math.max(a, p.week), 0);
    const sides = [
      { good: false, mood: false, w: wk - lastBad >= E.spacing.badGapWeeks ? E.sides.bad : 0 },
      { good: true, mood: false, w: E.sides.good },
      { good: false, mood: true, w: E.sides.mood * (1 - E.mood.goodShare) },
      { good: true, mood: true, w: E.sides.mood * E.mood.goodShare },
    ].filter(x => x.w > 0).map(x => ({ ...x, cands: candidates(s, x.good, taken, wk, lead, x.mood) })).filter(x => x.cands.length);
    if (sides.length) {
      const side = weighted(s.rng, sides, x => x.w), d = dealFrom(s, side.good, side.cands)!;
      ahead.push({ week: wk, id: d.id, target: d.target, good: d.good });
    }
  }
  s.rng = main;
}

/**
 * What an event gives, when it happens (the conditions are read off it all its weeks, events/read.ts). Returns the note shown with the
 * event. Every Unknown an event gives free goes through `free`, so a rare one (rareTicket: D-0442 item 5) lands in `finds` and gets its
 * find moment after the event's line (D-0426 item 4).
 */
export function dealNow(s: GameState, d: EventDef, finds: Ticket[], told: { t: string; l: string } = { t: d.title, l: d.flavor ?? '' }): string | undefined {
  const E = P.events, g = d.give;
  if (!g) return undefined;
  const free = (t: Ticket): string => {
    s.roster.tickets.push(fromEvent(t, told)); // D-1103 point 1624
    prepareUnit(s, t); // D-0721 part 3: the recruit rolled now, its AI calls asked
    tally(s, 'unknown');
    if (rareTicket(t)) finds.push(t);
    return ticketShown(t);
  };
  // D-1101 point 3: an event's free Unknown draws its star at the rarity odds of the Prestige tier's stage (easy in T1); D-1126
  // (point 478): a rarer version that many difficulties higher, up to the nightmare's
  const oddsAt = (step: number): number[] => difficultyOdds(DIFFS[Math.min(DIFFS.length - 1, hardest(s) + step)]!);
  const recruit = (odds: number[]): Ticket => { const star = drawStarAtOdds(s, 'recruit', odds); return newTicket(s, 'recruit', star, 1, 'inn', innLeans(s, star >= 1.5 ? [promiseLean(s.rng, star)] : []), false); };
  const other = (kind: 'relic' | 'captive', odds: number[]): Ticket => {
    const star = drawStarAtOdds(s, kind === 'captive' ? 'captive' : 'recruit', odds);
    return newTicket(s, kind, star, prestigeTierOf(s), 'market', kind !== 'relic' && star >= 1.5 ? [promiseLean(s.rng, star)] : [], kind === 'relic');
  };
  const recruits = (n: number, odds: number[]): string => { const got = Array.from({ length: n }, () => free(recruit(odds))); return n === 1 ? `Free recruit: ${got[0]} (see Unknowns).` : `${n} free recruits: ${got.join('; ')} (see Unknowns).`; };
  switch (g.kind) {
    case 'ticket': {
      const odds = oddsAt(g.step);
      if (g.ticket === 'recruit') return recruits(1, odds);
      return `Free ${g.ticket} Unknown: ${free(other(g.ticket, odds))} (see Unknowns).`;
    }
    case 'recruits': return recruits(g.n, oddsAt(0)); // D-0603: the Inn's opening gives two
    case 'captive': return `Free captive Unknown: ${free(newTicket(s, 'captive', g.star, prestigeTierOf(s), 'market', [], false))} (see Unknowns).`; // D-1103 point 1218: the Prison's opening
    case 'refugees': return recruits(int(s.rng, E.refugees[0]!, E.refugees[1]!), difficultyOdds('easy')); // "low-star": the easy quests' odds
    case 'item': { const it = giftItem(s); giveItem(s, it); return `Free consumable: ${itemLabel(it)} (see the Inventory).`; } // D-0970
    case 'goods': {
      // point 478: worth about one or two mercs' WP a week (rolled); D-1131 (point 505): a merc's WP as the Core Balancing Table reads it,
      // base WP x (1 + the row's Effectiveness) at the board's world level (the level the quests and the Contracts Office read)
      const own = [...ownGoods(s)], good = own.length ? pick(s.rng, own) : 'wood';
      const share = E.windfallMercs[0]! + (E.windfallMercs[1]! - E.windfallMercs[0]!) * float(s.rng);
      const level = worldLevel(s), wp = share * workW(level) * (1 + effTarget(level));
      const qty = Math.max(1, Math.round(wp / (goodValue(good) || 1))); // D-1103 point 977: no floor on a unit's WP (a T1 unit is 0.379 WP now)
      s.stock[good] = (s.stock[good] ?? 0) + qty;
      return `${qty} ${good} added to the stock.`;
    }
    case 'favour': {
      // point 478: +10 favour with the faction of the race most of the mercs are (a random one on a tie)
      const n = new Map<string, number>();
      for (const m of s.roster.mercs) { const r = raceOf(m); if (FACTION_OF_RACE[r as keyof typeof FACTION_OF_RACE]) n.set(r, (n.get(r) ?? 0) + 1); }
      const top = Math.max(0, ...n.values()), races = [...n.keys()].filter(r => n.get(r) === top).sort();
      if (!races.length) return undefined;
      const f = FACTION_OF_RACE[pick(s.rng, races) as keyof typeof FACTION_OF_RACE]!;
      return addFavour(s, f.id, E.embassyFavour, d.title) ?? undefined;
    }
  }
}

/**
 * D-1127 (point 494): a mood event's people: everyone, one race present among the mercs or one gender (picked now); the moodlet itself is
 * given when the week resolves (events/threats.ts moodWeek), so it is felt this week. Returns the pick and the line it adds.
 */
function moodPick(s: GameState, d: EventDef): { who?: string; note: string } {
  const m = d.mood!, k = P.moodlets.kinds[m.moodlet]!, of = m.who === 'race' ? raceOf : genderOf;
  if (!s.roster.mercs.length) return { note: 'Nobody in the company to feel it.' }; // drawn ahead while mercs were here; all gone since
  const who = m.who === 'all' ? undefined : pick(s.rng, [...new Set(s.roster.mercs.map(x => of(x)))].sort());
  const whom = m.who === 'all' ? 'Everyone' : m.who === 'race' ? `Every ${raceWord(who!)}` : `Every ${who}`;
  return { ...(who ? { who } : {}), note: `${whom}: ${k.label} (${k.points > 0 ? '+' : '−'}${Math.abs(k.points)} Morale points, ${k.weeks === 1 ? '1 week' : `${k.weeks} weeks`}).` };
}

/** One event happens now (a director's or a milestone's): what it gives, this week's `active`, and its post (a headline). */
function happen(s: GameState, d: EventDef, poster: 'director' | 'milestone', ev: GameEvent[]): void {
  const later = d.give?.kind === 'item'; // D-1103 point 1604: a consumable is given when the week opens (tiers.ts openMust): the prepared copy's Inventory is dropped
  if (later) s.events.mustDue = { id: d.id, week: s.week };
  const told = poster === 'milestone' ? keyTelling(s, d.id) : undefined; // D-1103 point 1621: an opening's own telling this game (fixed.ts)
  const found: Ticket[] = [], mood = d.mood ? moodPick(s, d) : null, note = mood?.note ?? (later ? undefined : dealNow(s, d, found, told));
  s.events.active.push({ id: d.id, week: s.week, ...(note ? { note } : {}), ...(mood?.who ? { who: mood.who } : {}) });
  const c = d.condition;
  // {faction}: the one whose favour the Embassy's opening gave
  const f = told && FACTIONS.find(x => note?.startsWith(`${x.name} favour`));
  const line = told ? `${told.l.replace('{faction}', f?.name ?? 'nearest realm')}${d.id === 'key.warehouse' ? ` ${INVENTORY_HELP}` : ''}` : d.flavor;
  postEvent(s, { id: d.id, poster, class: d.class, star: d.star, title: told?.t ?? d.title, line, good: d.good, start: true,
    ...(told ? { pic: `${told.id}-t1`, why: `${d.title.replace(/ Opens$/, ' has opened')}` } : {}), ...(c ? { conds: [c.id] } : {}), ...(note ? { gave: note } : {}) }, ev);
  for (const t of found) pushFind(ev, 'drop', t.kind, t.star, t.id, `${ticketShown(t)} (Lv ${t.level}; see Unknowns).`);
}

/** D-1126 (point 478): a bad event's Rumour, news only, posted as far ahead as its forecast: "word is, next week: Shaft Collapse". */
function rumour(s: GameState, d: EventDef, week: number, ev: GameEvent[]): void {
  const n = week - s.week, c = d.condition, when = n === 1 ? 'next week' : `in ${n} weeks (week ${week})`;
  postEvent(s, { id: 'rumour', poster: 'director', class: 'news', star: 1, title: 'Rumour', good: false, start: true, memory: false, about: { event: d.id, week },
    line: `Word is, ${when}: ${d.title}${c ? ` (${effectText(c.effect)}, ${c.weeks === 1 ? '1 week' : `${c.weeks} weeks`})` : d.mood ? ` (${moodText(d)})` : ''}.` }, ev);
}

/**
 * D-1126 (point 478): the calendar's events, on its own clock: Winter Comes (the winter condition, read off the calendar), Spring Returns,
 * The New Year (its first paper leads with the year just ended in review: its rarest memories).
 */
function calendarWeek(s: GameState, ev: GameEvent[]): void {
  const w = s.week, C = CALENDAR_EVENTS, winter = winterTelling(s);
  if (w > 1 && yearWeek(s, w) === 1) {
    const y = yearOf(s, w) - 1, mem = (s.chronicle ?? []).filter(e => yearOf(s, e.week) === y && e.kind !== 'event');
    const top = [...mem].sort((a, b) => b.rarity - a.rarity || a.week - b.week).slice(0, P.events.reviewLines);
    postEvent(s, { id: C.newYear.id, poster: 'calendar', class: C.newYear.class, star: C.newYear.star, title: C.newYear.title, start: true,
      line: `Year ${y + 1} begins. Year ${y} in review: ${top.length ? `${top.length} moments to remember` : 'a quiet year'}.`, review: top.map(e => memoryText(s, e)) }, ev);
  }
  if (isHalt(s, w) && !isHalt(s, w - 1)) postEvent(s, { id: C.winter.id, poster: 'calendar', class: C.winter.class, star: C.winter.star, title: winter.t, line: winter.l, good: false, start: true, conds: [WINTER.id], pic: `${winter.id}-t1`, why: 'winter has begun' }, ev);
  if (w > 1 && !isHalt(s, w) && isHalt(s, w - 1)) postEvent(s, { id: C.spring.id, poster: 'calendar', class: C.spring.class, star: C.spring.star, title: C.spring.title, line: C.spring.flavor, good: true, start: true }, ev);
  // D-1127 (point 493, the company's events): A year with the company, a 2★ notice, one per merc per year of service
  for (const m of s.roster.mercs) {
    const served = w - m.joined, years = served / P.calendar.yearWeeks;
    if (served > 0 && Number.isInteger(years)) {
      const text = `${m.name}: ${years === 1 ? 'a year' : `${years} years`} with the company.`;
      postEvent(s, { id: 'co.year', poster: 'company', class: 'notice', star: POSTS.year.star, title: text, line: text, good: true, people: [m.id], start: true }, ev);
    }
  }
}

/**
 * The week's start (see the file header): draws the weeks ahead, posts the rumours due, then the director's events of this week, the
 * milestones due (the building first stood last week or before, not yet fired) and the calendar's. Replaces `s.events.active`. Called
 * by week's `startNextWeek` after the week number advances, before the board is made.
 */
export function drawEvents(s: GameState, ev: GameEvent[]): void {
  const E = P.events, w = s.week, st = s.events;
  st.past = st.past.filter(p => w - p.week < E.keepWeeks);
  if (st.conds) st.conds = st.conds.filter(c => c.to >= w);
  pruneLog(s);
  st.active = [];
  // D-1103 point 1604: the must-happen events queue (tiers.ts): one a week, the rest wait their turn; point 1631: none the week after a long event
  queueMust(s);
  const done = st.keysDone, must = longBefore(s) ? undefined : nextMust(s), keys = KEY_EVENTS.filter(k => k.id === must);
  if (must && !keys.length && !postFirst(s, must, ev)) postTier(s, must, ev); // point 1657: a faction's first time, else a Prestige tier
  // D-0603: the milestones due this week take their targets first; D-1126: the director draws up to P.events.leadWeeks ahead
  // D-1103 point 1540: with the E-0516 list on, its roll (events/list/fire.ts) replaces the director's draw, rumours and mood roll
  if (E.list) {
    st.ahead = [];
    for (const d of keys) { happen(s, d, 'milestone', ev); done.push(d.id); }
    listWeek(s, ev, !!must || !!weekThreat(s)); // point 1637: a raid or the debt collectors are the week's event
    calendarWeek(s, ev);
    return;
  }
  const from = Math.max((st.drawn ?? 0) + 1, w);
  for (let wk = from; wk <= w + E.leadWeeks; wk++) drawWeek(s, wk, wk === w ? new Set(keys.map(k => k.target)) : new Set());
  st.drawn = Math.max(st.drawn ?? 0, w + E.leadWeeks);
  const ahead = st.ahead ?? [];
  for (const p of ahead) { const d = EVENT_BY_ID[p.id]; if (d && d.forecast > 0 && p.week - d.forecast === w) rumour(s, d, p.week, ev); }
  const now = ahead.filter(p => p.week === w);
  st.ahead = ahead.filter(p => p.week > w);
  const keyTargets = new Set(keys.map(k => k.target));
  for (const p of now) {
    const d = EVENT_BY_ID[p.id];
    if (!d || (d.good && keyTargets.has(d.target))) continue; // a hidden good one gives way to a milestone on its target (one event a target a week)
    happen(s, d, 'director', ev);
    st.past.push(p);
  }
  // D-0603: each due milestone, on top of the draw: in force this week like a dealt one, remembered as done; not in `past` (the
  // draw's spacing and cooldowns count only its own events)
  for (const d of keys) { happen(s, d, 'milestone', ev); done.push(d.id); }
  calendarWeek(s, ev);
}

export { EVENT_BY_ID };
