// engine/events/threats.ts: D-1127, events part 2 (docs/design/events.artifact.html "What events do", the Event list's threats, merc
// moments and company mood; D-1103 points 481-494), built on D-1126's postEvent and the director.
//
// Threats (points 481-487): an extra card on the board, one per live threat (quest/board makeThreatQuest), answering it is the week's one
// send, one try, a deadline (its card's `stands`), a consequence printed on the card that lands when it is left by the deadline or lost.
// Three sources: the bandits' raid clock (D-1153: while the Prestige held reaches P.threats.raidFromHeld, or a faction's favour is below 0; every 15-21 weeks, point 1257), a faction in debt (1 in 18 a week), the escape
// attempt (D-1103 point 1790: on this clock too, while captives or thralls are held; with the old director, its bad pool). `threatStart` deals the cards at the week's start, after the
// board, on its own dice stream (the seed and the week), so no other system's rolls move; `eventsWeek` lands what is due as the week
// resolves (before Morale is set, so the moodlets count this week): the threats' consequences, the mood events' moodlets, a solo moment
// and the paper's moment of the week (its line written ahead by the AI, a template with the AI off).

import { P } from '../params';
import type { GameEvent, GameState, Interaction, Merc, Quest, QuestThreat } from '../types';
import { chance, int, pick, seedRng } from '../rng';
import { findUnit, hash } from '../util';
import { FACTION } from '../data/factions';
import { raceWord } from '../data';
import { FACTIONS, factionsInDebt, favour, originOf } from '../factions';
import { runningRelations, shapeName } from '../factions/relations';
import { makeThreatQuest, questDir, questLocation, questValue } from '../quest/board';
import { breakOut, escapeUnit } from '../roster';
import { ESCAPE_NODE, activeNodes } from '../base';
import { dropMoodlet, giveMoodlet } from '../relations/moodlets';
import { familyOf, genderOf, kinName, kinTie, raceOf } from '../relations/kin';
import { isCouple, pairOf } from '../relations';
import { remember } from '../chronicle';
import { starTier } from '../inventory';
import { momentPlace, momentRequest } from '../text/ai';
import { dateShort } from '../calendar';
import { postEvent } from './post';
import { ESCAPE, EVENT_BY_ID, POSTS, SOLO } from './data';
import { longBefore } from './read';
import { RAIDER_WORDS, raidHeadline, raidersFor } from './raids';

const nameOf = (s: GameState, id: string): string => findUnit(s, id)?.name ?? id; // D-1103 point 1373: a thrall's name too
const first = (name: string): string => name.split(' ')[0]!;

// ------------------------------------------------------------ the threat card's words (both UIs)

/** D-1103 point 2108: the Raided points when the raiders took `taken` of `take` gold: the ordinary Raided at the full take, P.threats.raidedShort
 *  with nothing taken, in proportion between (whole points). */
export const raidedPoints = (taken: number, take: number): number => {
  const k = P.moodlets.kinds.raided!.points, miss = take > 0 ? Math.max(0, Math.min(1, 1 - taken / take)) : 0;
  return Math.round(k + (P.threats.raidedShort - k) * miss);
};
/** What the raiders would take: D-1153 (D-1103 point 638), 2x the raid's pay (its value: gold and drops); was point 486's 2-3x. */
export const raidTake = (q: Quest): number => Math.round(P.threats.raidTake * questValue(q));

/** The consequence printed on a threat card (point 486): what lands if it is left by its deadline or lost. */
export function threatStakes(s: GameState, q: Quest): string {
  const t = q.threat!, by = `${dateShort(s, t.due)} (week ${t.due})`, k = P.moodlets.kinds.raided!;
  if (t.kind === 'escape') return `if left by ${by} or lost: ${t.name ?? t.unit} is gone for good`;
  return `if left by ${by} or lost: the ${t.kind === 'debt' ? 'debt collectors' : 'raiders'} take ${raidTake(q)} gold (${P.threats.raidTake}x its pay) and everyone is "${k.label}" (−${Math.abs(k.points)} Morale points, fading over ${k.weeks} weeks; up to −${Math.abs(P.threats.raidedShort)} if the company holds less than that, the less it holds the more)${t.kind === 'debt' ? '; the debt stays either way' : ''}`;
}
/** D-1143: a threat card's deadline counted as the paper's COMING UP counts it (its due week from now), so the board and the paper
 *  read one number: "due this week", "due next week", "due in 3 weeks". */
export function dueText(s: GameState, q: Quest): string {
  const n = (q.stands ?? s.week) - s.week;
  return n <= 0 ? 'due this week (its last chance)' : n === 1 ? 'due next week' : `due in ${n} weeks`;
}
/** The card's threat line: what it is, its deadline (dueText), one try, the stakes. */
export function threatLine(s: GameState, q: Quest): string {
  const t = q.threat!, what = t.kind === 'raid' ? 'RAID' : t.kind === 'debt' ? `DEBT COLLECTORS (${FACTION[t.faction ?? '']?.name ?? t.faction})` : `ESCAPE (${t.name ?? t.unit})`;
  return `THREAT ${what}: ${dueText(s, q)}, one try; ${threatStakes(s, q)}`;
}

/** The card's title and hook (fixed words: the card is the warning, its stakes must read exactly; no AI card call). D-1103 point 887: a
 *  raid (the bandits' or a debtor's) attacks the fort and is fought in the hold, so its words name no place on the map. */
function threatText(s: GameState, q: Quest): { title: string; hook: string } {
  const t = q.threat!, place = questLocation(q).name.replace(/^The /, 'the '), by = `by ${dateShort(s, t.due)}`;
  if (t.kind === 'raid') { const w = RAIDER_WORDS[t.raiders ?? 'Bandits'] ?? RAIDER_WORDS.Bandits!; return { title: `${w.title} at the gates`, hook: `${w.who} are coming to raid the fort. Fight them off in the hold ${by}.` }; } // D-1103 point 1594
  if (t.kind === 'debt') { const f = FACTION[t.faction!]!; return { title: `${POSTS.debt.title} of ${f.name} at the gates`, hook: `${f.name} has sent soldiers to the fort to collect what the company owes. Fight them off in the hold ${by}.` }; }
  return { title: `${EVENT_BY_ID[ESCAPE]!.title}: ${t.name}`, hook: `${t.name} broke out and is hiding at ${place}. Catch them ${by}, or they are gone for good.` };
}

// ------------------------------------------------------------ the week's start: the threat cards dealt

/** The raid clock runs: the held read is rungsReached's (base/ladder.ts: the company's capacity with everyone home). */
const raidsOn = (s: GameState): boolean => Math.max(s.base.prestige.held, s.base.prestige.homeHeld ?? 0) >= P.threats.raidFromHeld || FACTIONS.some(f => favour(s, f.id) < 0);
/** D-1103 points 1089, 1240, 1790: the weeks between escapes: P.threats.escapeGap, plus escapeLocks.addWeeks for each Control building whose own
 *  upgrade runs (Iron Locks, Leg Irons, Night Patrols). */
export function escapeGapNow(s: GameState): number {
  const L = P.threats.escapeLocks, on = Object.keys(L.at).filter(n => { const b = s.base.buildings[n]; return !!b && !!activeNodes(s, b)[ESCAPE_NODE]; });
  return P.threats.escapeGap + L.addWeeks * on.length;
}
/** The gap since the last escape is over. */
export const escapeGapOver = (s: GameState, week = s.week): boolean => week - (s.events.escapeLast ?? -Infinity) >= escapeGapNow(s);
/** An escape may come this week on the threats' clock: the random events have started (P.events.fromTier), someone is held, the gap is over. */
const escapeOpen = (s: GameState): boolean => P.events.list && s.events.tiersDone >= P.events.fromTier && (s.roster.pens?.length ?? 0) + s.roster.thralls.length > 0 && escapeGapOver(s);

/** D-1103 point 1637 (the designer: "raider at the gate is an EVENT so it should occupty the weekly event slot too"): the raid or the debt
 *  collectors that take this week's one event slot, or null. A raid due in a week a must-happen event has, or the week after a long event,
 *  waits for the next free week; point 1790: an escape takes the slot the same way, when no raid or debt does; the list's roll gives way to it (director.ts drawEvents asks first; the same dice, so the same answer). */
export function weekThreat(s: GameState, rng = seedRng(hash(`${s.seed}:threats:${s.week}`))): { kind: 'raid' } | { kind: 'debt'; faction: string } | { kind: 'escape' } | null {
  const st = s.events;
  if (longBefore(s) || (st.log ?? []).some(e => e.week === s.week && e.start && e.poster === 'milestone')) return null;
  if (raidsOn(s) && s.week >= (st.raidNext ?? s.week)) return { kind: 'raid' };
  for (const f of factionsInDebt(s)) if (!s.quest.board.some(q => q.threat?.kind === 'debt' && q.threat.faction === f.id) && chance(rng, P.threats.debtChance)) return { kind: 'debt', faction: f.id };
  if (escapeOpen(s) && chance(rng, P.threats.escapeChance)) return { kind: 'escape' };
  return null;
}

/**
 * D-1127: the week's threats, at its start after the board is made (week/index.ts dealWeek), on their own dice stream: the bandits'
 * raid clock (D-1153, D-1103 point 637: running while the Prestige held reaches P.threats.raidFromHeld, the table's held at Lv 6, or while
 * any faction's favour is below 0; its first raid the week it first runs, then every 15-21 weeks, point 1257 (was 10-14, point 515); due in 4), each faction in debt (1 in 18 a
 * week, none while its own card is up; its weird mod half the time), and the escape attempt the director dealt this week (a captive or
 * thrall picked, its card due in 3). Each card is an extra card on the board, announced by its headline (the card is the warning).
 */
export function threatStart(s: GameState, ev: GameEvent[]): void {
  const T = P.threats, w = s.week, st = s.events, main = s.rng;
  s.rng = seedRng(hash(`${s.seed}:threats:${w}`));
  const due = (n: number): number => w + n - 1, specs: QuestThreat[] = [];
  for (const r of st.raidedDue ?? []) raided(s, r, ev);
  delete st.raidedDue;
  if (raidsOn(s) && st.raidNext == null) st.raidNext = w;
  const own = weekThreat(s, s.rng);
  if (own && own.kind !== 'escape') specs.push({ kind: own.kind, due: due(T.raidWeeks), ...(own.kind === 'raid' ? { raiders: raidersFor(s) } : { faction: own.faction }) });
  if (own?.kind === 'raid') st.raidNext = w + int(s.rng, T.raidEvery[0]!, T.raidEvery[1]!);
  const escaped = own?.kind === 'escape' || st.active.some(a => a.id === ESCAPE), held = [...(s.roster.pens ?? []), ...s.roster.thralls];
  if (escaped && held.length) { const u = pick(s.rng, held); specs.push({ kind: 'escape', due: due(T.escapeWeeks), unit: u.id, name: u.name }); breakOut(s, u.id); st.escapeLast = w; } // point 1080
  for (const t of specs) {
    const q = makeThreatQuest(s, t);
    Object.assign(q, threatText(s, q));
    s.quest.board.push(q);
    announce(s, q, ev);
  }
  for (const q of s.quest.board) if (q.threat?.kind === 'raid' && q.threat.due === w) warnDue(s, q, ev);
  if (escaped && !held.length) { const e = (st.log ?? []).find(x => x.id === ESCAPE && x.paper === w); if (e) e.gave = 'Nobody was held any more: nothing came of it.'; }
  s.rng = main;
}

/** A threat's headline (the card is its announcement); the escape's is posted here too, or is the old director's, given its card. */
function announce(s: GameState, q: Quest, ev: GameEvent[]): void {
  const t = q.threat!, stakes = threatStakes(s, q);
  if (t.kind === 'escape') {
    const d = EVENT_BY_ID[ESCAPE]!, who = [...(s.roster.pens ?? []), ...s.roster.thralls].find(x => x.id === t.unit);
    const e = (s.events.log ?? []).find(x => x.id === ESCAPE && x.paper === s.week)
      ?? postEvent(s, { id: ESCAPE, poster: 'threats', class: d.class, star: d.star, title: d.title, line: d.flavor ?? '', good: false, start: true,
        pic: `MT-187-t${who && genderOf(who) === 'woman' ? 2 : 1}` }, ev); // the list's The Gate Left Open, a pen left open
    e.deals = [q.id];
    e.gave = `${t.name} broke out: the card "${q.title}" is on the board, ${stakes}.`;
    return;
  }
  const f = t.faction ? FACTION[t.faction] : undefined, P_ = t.kind === 'raid' ? POSTS.raid : POSTS.debt;
  if (t.kind === 'raid') {
    // D-1103 point 1594: the raid's headline is one of its raiders' raid events: its title, a news line, its picture, what drew it
    const h = raidHeadline(s, t.raiders ?? 'Bandits'), gave = `Their attack is on the board ("${q.title}"), ${stakes}.`; // point 1639: the story alone in the line, the stakes its chips (paper.ts threatChips)
    postEvent(s, { id: P_.id, poster: 'threats', class: P_.class, star: P_.star, title: h.title, line: h.news, gave, good: false, start: true, deals: [q.id], pic: h.pic, ...(h.why ? { why: h.why } : {}) }, ev);
    return;
  }
  // D-1103 point 1621: told three ways (by the raid), its picture the faction's
  const told = DEBT_TOLD[hash(`${s.seed}:${s.week}:debt:${f!.id}`) % DEBT_TOLD.length]!.replace(/\{f\}/g, f!.name);
  const gave = `${f!.name} wants its debt (favour ${Math.round(favour(s, f!.id))}) and sends soldiers to the fort to collect, to be fought in the hold. Their attack is on the board ("${q.title}")${q.faction?.weird ? ', with their own weird mod' : ''}, ${stakes}.`;
  postEvent(s, { id: P_.id, poster: 'threats', class: P_.class, star: P_.star, title: f ? `${P_.title} from ${f.name}` : P_.title, line: told, gave, good: false, start: true, deals: [q.id], ...(f ? { faction: f.id, pic: `KE-DEBT-${f.id}-t1` } : {}) }, ev);
}
/** The designer (2026-12-17): "when raider at the gate is at its deadline week, this event should warn you about it. it has no effect just
 *  a warning", "just one event per faction is fine": one 1★ notice per raider kind, the week its card is due, with the raid's own picture. */
const RAID_DUE: Readonly<Record<string, [string, string]>> = {
  Bandits: ['Bandit Fires on the Ridge', "The bandits' campfires burn on the ridge above the fort. They will come at the gate this week unless we ride out first."],
  Slavers: ["The Slavers' Wagons", "The slavers' cage wagons are camped an hour from the gate, chains piled ready. They mean to come this week."],
  Soldiers: ['Ladders on the Road', 'The rogue soldiers have built their ladders and drawn up on the road. They march on the gate this week.'],
  Tribesmen: ['War Drums at Dusk', "The tribal raiders' drums began at dusk and have not stopped. Their warriors will be at our walls this week."],
  Beasts: ['Tracks at the Wall', 'Every morning the tracks around the wall come closer to the gate. The beasts will come in force this week.'],
};
function warnDue(s: GameState, q: Quest, ev: GameEvent[]): void {
  const r = q.threat!.raiders ?? 'Bandits', [title, line] = RAID_DUE[r] ?? RAID_DUE.Bandits!, P_ = POSTS.raidDue;
  const pic = (s.events.log ?? []).find(x => x.id === POSTS.raid.id && x.deals?.includes(q.id))?.pic;
  postEvent(s, { id: P_.id, poster: 'threats', class: P_.class, star: P_.star, title, line, gave: `Their attack ("${q.title}") is due this week: its last chance.`, good: false, start: true, deals: [q.id], ...(pic ? { pic } : {}) }, ev);
}
/** D-1103 point 1621: the debt collectors' arrival, told several ways (the facts follow). */
const DEBT_TOLD = [
  'A polite letter came from the {f} first, then a less polite one. Now there are soldiers on the road.',
  'A rider from the {f} counted our walls and our people and left without a word. The soldiers came into sight an hour later.',
  'Soldiers of the {f} are camped within sight of the fort. Their captain has a list of what we owe, and is reading it out loud.',
];

// ------------------------------------------------------------ the week's resolution

/**
 * D-1127, the week resolves (week/index.ts resolveWeek, after the relationships' week, before Morale is set): the threats due land, the
 * mood events give their moodlets, a solo moment may come, and the week's moment is picked for the paper. Returns the report's lines.
 */
export function eventsWeek(s: GameState, away: string[], ev: GameEvent[]): string[] {
  const lines = threatEnd(s, away, ev);
  moodWeek(s);
  lines.push(...soloWeek(s, ev));
  // D-1103 point 1551 (events.md "The moment of the week and presentation", the designer: "moment can be removed then"): with the
  // E-0516 list on, its pair events take the moment's job; the week's interactions (D-1123) still step the relations as before
  if (!P.events.list) momentOfWeek(s);
  return lines;
}

/** Points 486-487: a threat sent on and lost, or left on its deadline week, lands its consequence; a win pays as usual (its quest memory). */
function threatEnd(s: GameState, away: string[], ev: GameEvent[]): string[] {
  const run = away.length ? s.quest.run : null, out: string[] = [];
  for (const q of s.quest.board) {
    if (!q.threat) continue;
    const sent = run?.quest.id === q.id;
    if (sent ? run!.result === 'win' : q.stands !== s.week) continue;
    const line = land(s, q, sent, ev);
    if (line) out.push(line);
  }
  return out;
}

/** The consequence (point 486): a raid takes 2x its pay in gold (D-1153, point 638) and everyone gets Raided; a company holding less loses what it holds,
 *  never going into debt, and is Raided harder, by the share it could not pay (raidedPoints: D-1166, point 2108); an escape's unit is gone. */
function land(s: GameState, q: Quest, lost: boolean, ev: GameEvent[]): string {
  const t = q.threat!;
  if (t.kind === 'escape') return escapeUnit(s, t.unit ?? '', ev) ? `${t.name} got away: the escape was ${lost ? 'not stopped (the quest was lost)' : 'never answered'}. They are gone for good.` : '';
  const pic = (s.events.log ?? []).find(x => (x.id === POSTS.raid.id || x.id === POSTS.debt.id) && x.deals?.includes(q.id))?.pic;
  (s.events.raidedDue ??= []).push({ kind: t.kind, ...(t.raiders ? { raiders: t.raiders } : {}), ...(t.faction ? { faction: t.faction } : {}), take: raidTake(q), lost, card: q.title, ...(pic ? { pic } : {}) });
  const who = t.kind === 'debt' ? `The debt collectors of ${FACTION[t.faction!]?.name ?? t.faction}` : 'The raiders';
  const line = `${who} ${lost ? 'beat the squad sent against them' : 'came unopposed'} ("${q.title}"): they reach the fort next week.`;
  return line;
}

/** The designer (2026-12-17): "not doing a quest should result in the event. it should have two variations: one where you have enough gold,
 *  and one you dont. if you have enough gold, the morale peanlty is small. if you dont, its larger. you never go below 0 gold from events":
 *  a raid left or lost lands the next week as this event, which takes the gold (2x its pay, D-1153; never below 0, D-1166) and gives
 *  everyone Raided (−10, or raidedPoints' more when the chest held less: point 2108); its story per raider type (point 1711's "one event per
 *  faction"), told for a full chest or a bare one; its picture the raid's own. */
const RAIDED_TOLD: Readonly<Record<string, [string, string, string, string]>> = { // [title, line] with the gold, then without
  Bandits: ['The Bandits Came', 'Bandits came over the wall at night, broke open the strongroom and rode off with a fat share of our gold.',
    'The Bandits Found Little', "Bandits came over the wall at night and found the strongroom nearly empty. They took the last coins and smashed what they couldn't carry."],
  Slavers: ['Slavers in the Yard', 'The slavers forced the gate at dawn and held the yard while their men carried off our gold.',
    'The Slavers Left Angry', 'The slavers forced the gate at dawn and took every coin we had. There was so little that they beat whoever stood in their way.'],
  Soldiers: ['The Soldiers Took Their Pay', 'The rogue soldiers marched in through the gate, counted our gold out on the yard table and took the pile they wanted.',
    'Not Enough for the Soldiers', 'The rogue soldiers emptied the strongroom and still came up short. They wrecked the hall before they marched off.'],
  Tribesmen: ['The Gate Burned', 'The tribal raiders burned the gate and swept through the fort, and left with chests of our gold.',
    'Empty Chests', 'The tribal raiders burned the gate and found the chests almost empty. They took the last coins and smashed everything else.'],
  Beasts: ['The Beasts Broke In', 'The beasts broke through the gate at night and tore through the stores. Mending the damage cost a heap of gold.',
    'Nothing Left to Mend With', "The beasts broke through the gate at night and tore the fort apart. Every coin went on repairs, and it wasn't enough."],
  debt: ['The {f} Collected', 'Soldiers of the {f} walked into the strongroom and counted out what we owe, in front of everyone.',
    'The {f} Took Everything', 'Soldiers of the {f} emptied the strongroom and still called us short. They left promising to come back.'],
};
/** The week's threats on the real state once the week has opened (week/index.ts startNextWeek): threatStart runs on the prepared copy, whose
 *  gold and units are dropped, so the raid told on the paper takes its gold and gives Raided here, and a unit on the run leaves its Job here. */
export function openThreats(s: GameState): void {
  for (const r of s.events.raidedNow ?? []) {
    s.gold -= Math.min(r.taken, Math.max(0, s.gold));
    for (const m of s.roster.mercs) giveMoodlet(m, 'raided', s.week, r.points);
  }
  delete s.events.raidedNow;
  for (const q of s.quest.board) if (q.threat?.kind === 'escape' && q.threat.unit) breakOut(s, q.threat.unit);
}
function raided(s: GameState, r: NonNullable<GameState['events']['raidedDue']>[number], ev: GameEvent[]): void {
  const now = (s.events.raidedNow ??= []), had = Math.max(0, s.gold - now.reduce((a, x) => a + x.taken, 0)), taken = Math.min(r.take, had), short = taken < r.take, k = P.moodlets.kinds.raided!, points = short ? raidedPoints(taken, r.take) : k.points;
  now.push({ taken, points }); // landed by openThreats, on the real state
  const f = r.faction ? FACTION[r.faction] : undefined, told = RAIDED_TOLD[r.kind === 'debt' ? 'debt' : r.raiders ?? 'Bandits'] ?? RAIDED_TOLD.Bandits!;
  const [title, line] = (short ? told.slice(2) : told.slice(0, 2)).map(x => x.replace(/\{f\}/g, f?.name ?? 'faction'));
  const how = r.lost ? 'They beat the squad sent against them' : 'Nobody met them', what = short ? `all the company held, ${Math.round(taken)} gold of the ${r.take} they came for` : `${taken} gold`;
  const gave = `${how} ("${r.card}"). They took ${what}. Everyone is ${k.label} (−${Math.abs(points)} Morale points${short ? ', the company was left bare' : ''}, fading over ${k.weeks} weeks).${r.kind === 'debt' ? ' The debt stays.' : ''}`;
  postEvent(s, { id: POSTS.raided.id, poster: 'threats', class: POSTS.raided.class, star: POSTS.raided.star, title: title!, line: line!, gave, gaves: [`−${Math.round(taken)} gold`, `Everyone: ${k.label} (−${Math.abs(points)} Morale points, ${k.weeks} weeks)`], good: false, start: true, ...(r.faction ? { faction: r.faction } : {}), ...(r.pic ? { pic: r.pic } : {}) }, ev);
}

/** Point 494: this week's mood events give their moodlets (everyone, the race or the gender picked when it happened), felt this week; the
 *  week's projection (week/index.ts projectHome) runs it too, since the headline is known. */
export function moodWeek(s: GameState): void {
  for (const a of s.events?.active ?? []) {
    const m = EVENT_BY_ID[a.id]?.mood;
    if (m) for (const x of s.roster.mercs) if (m.who === 'all' || (m.who === 'race' ? raceOf(x) : genderOf(x)) === a.who) giveMoodlet(x, m.moodlet, s.week);
  }
}

// ------------------------------------------------------------ solo moments (point 492)

/** An origin faction's running conflict, if any. */
const conflictOf = (s: GameState, id: string) => runningRelations(s).find(e => e.stance === 'conflict' && (e.a === id || e.b === id));
/** The merc's off-screen kin (the family tree's people who are not units), for the letters. */
const homeKin = (s: GameState, m: Merc): string[] => familyOf(s, m.id).filter(k => s.relations?.kin[k] && !s.relations.kin[k]!.unit);

/** Who a solo moment fits (the Event list): off-screen kin (the letters), the only one of their race 12+ weeks in, an origin faction, one at war. */
export function soloFits(s: GameState, m: Merc, id: string): boolean {
  switch (id) {
    case 'letter': case 'badNews': return homeKin(s, m).length > 0;
    case 'homesick': return s.week - m.joined >= P.moments.homesickWeeks && !s.roster.mercs.some(x => x !== m && raceOf(x) === raceOf(m));
    case 'comrade': return !!originOf(s, m);
    case 'worried': { const f = originOf(s, m); return !!f && !!conflictOf(s, f.id) && !m.moodlets?.some(x => x.kind === 'worried'); }
    default: return false;
  }
}
/** The moment's line (plain words, the template; Claude's wording). */
function soloLine(s: GameState, m: Merc, id: string): string {
  const kin = homeKin(s, m), k = kin.length ? kinName(s, kin[hash(`${s.seed}:${s.week}:${m.id}:kin`) % kin.length]!) : 'family', f = originOf(s, m);
  switch (id) {
    case 'letter': return `${m.name} got a letter from ${k}: all is well at home.`;
    case 'badNews': return `${m.name} got a letter from ${k}, and the news from home is bad.`;
    case 'homesick': return `${m.name} is the only ${raceWord(raceOf(m))} in the company and misses their own people.`;
    case 'comrade': return `An old comrade from ${f?.name ?? 'home'} sends ${m.name} word from home.`;
    default: { const e = f ? conflictOf(s, f.id) : undefined, other = e ? FACTION[e.a === f!.id ? e.b : e.a]?.name : undefined; return `${f?.name ?? 'Home'} is in a ${e ? shapeName(e).toLowerCase() : 'conflict'}${other ? ` with ${other}` : ''}, and ${m.name} worries for home.`; }
  }
}

/**
 * Point 492: a solo moment, on a 1-in-3 weekly clock (its own dice stream), to a merc it fits and who had none within 6 weeks: a ±3
 * Morale moodlet and a news item. Worried lasts while its faction's conflict runs (dropped here when it ends).
 */
function soloWeek(s: GameState, ev: GameEvent[]): string[] {
  const M = P.moments, r = seedRng(hash(`${s.seed}:solo:${s.week}`)), st = (s.events.solo ??= {});
  for (const m of s.roster.mercs) { const f = originOf(s, m); if (m.moodlets?.some(x => x.kind === 'worried') && !(f && conflictOf(s, f.id))) dropMoodlet(m, 'worried'); }
  for (const id of Object.keys(st)) if (s.week - st[id]! >= M.soloGapWeeks || !s.roster.mercs.some(m => m.id === id)) delete st[id];
  if (!chance(r, M.soloChance)) return [];
  const ok = s.roster.mercs.filter(m => st[m.id] == null && SOLO.some(([id]) => soloFits(s, m, id)));
  if (!ok.length) return [];
  const m = pick(r, ok), [id, title, star, moodlet] = pick(r, SOLO.filter(([x]) => soloFits(s, m, x)));
  giveMoodlet(m, moodlet, s.week + 1); // felt from next week, when the paper tells it (the week's Morale preview cannot foresee it)
  st[m.id] = s.week;
  const k = P.moodlets.kinds[moodlet]!, line = soloLine(s, m, id);
  const gave = `${m.name}: ${k.label} (${k.points > 0 ? '+' : '−'}${Math.abs(k.points)} Morale points, ${k.weeks ? `${k.weeks} weeks` : 'while it lasts'}).`;
  postEvent(s, { id: `solo.${id}`, poster: 'company', class: 'news', star, title, line, good: k.points > 0, people: [m.id], gave }, ev);
  return [`${title}: ${line} ${gave}`];
}

// ------------------------------------------------------------ the moment of the week (point 492)

/** The template line with the AI off (plain words; Claude's wording), hashed from the pair and the week. */
export function momentTemplate(s: GameState, i: Interaction): string {
  const a = first(nameOf(s, i.a)), b = first(nameOf(s, i.b)), at = momentPlace(i);
  // D-1103 point 1426: a pair with a thrall in it (a merc and its thrall, or two thralls) has its own lines, the master named first
  const ua = findUnit(s, i.a), ub = findUnit(s, i.b), ta = !!ua?.thrall, tb = !!ub?.thrall;
  const [m, t] = ta && !tb ? [b, a] : [a, b];
  const good = ta && tb ? [`${a} and ${b} kept each other going ${at}.`, `${a} shared a crust with ${b} ${at}.`, `${a} covered for ${b} ${at}.`]
    : ta || tb ? [`${m} let ${t} rest a while ${at}.`, `${m} praised ${t}'s work ${at}.`, `${m} slipped ${t} something to eat ${at}.`]
    : [`${a} and ${b} worked well together ${at}.`, `${a} helped ${b} out ${at}.`, `${a} and ${b} shared a laugh ${at}.`];
  const bad = ta && tb ? [`${a} and ${b} fought over a blanket ${at}.`, `${a} blamed ${b} for a beating ${at}.`, `${a} told on ${b} ${at}.`]
    : ta || tb ? [`${m} punished ${t} for slacking ${at}.`, `${t} spat at ${m}'s feet ${at}.`, `${m} caught ${t} shirking ${at}.`]
    : [`${a} and ${b} argued ${at}.`, `${a} and ${b} got in each other's way ${at}.`, `${a} said something that stung ${b} ${at}.`];
  const xs = i.good ? good : bad;
  return xs[hash(`${s.seed}:${s.week}:${i.a}:${i.b}:moment`) % xs.length]!;
}

/**
 * Point 492: one interaction of the week (D-1123 records them, `s.relations.week`) is the paper's moment of the week: a 1★ notice and a
 * `moment` memory, a tied pair preferred (a status, a couple or kin), picked on its own dice stream. Its line is the AI's, asked now and
 * written ahead of the paper (text/ai.ts momentRequest); the template stands with the AI off.
 */
function momentOfWeek(s: GameState): void {
  const here = (id: string): boolean => s.roster.mercs.some(m => m.id === id) || s.roster.thralls.some(m => m.id === id); // D-1103 point 1426: a thrall pair too
  const xs = (s.relations?.week ?? []).filter(i => here(i.a) && here(i.b));
  if (!xs.length) return;
  const tied = xs.filter(i => { const p = pairOf(s, i.a, i.b); return (!!p && (p.status !== 0 || isCouple(p))) || !!kinTie(s, i.a, i.b); });
  const i = pick(seedRng(hash(`${s.seed}:moment:${s.week}`)), tied.length ? tied : xs), line = momentTemplate(s, i);
  const dir = i.where === 'quest' && s.quest.run ? questDir(s.quest.run.quest) : undefined;
  remember(s, { kind: 'moment', people: [{ id: i.a, role: 'who' }, { id: i.b, role: 'who' }], ...(dir ? { place: dir } : {}), line, rarity: starTier(POSTS.moment.star) });
  // D-1103 point 1297 (the designer: "moment of the week should use a building's room or when outdoors in the outdoor section of rhte fort. ai can choose where but dont use too much tokens added to the prompt"): a moment at home is set in a room or outdoors; with the AI off its building's room (one built), else outdoors
  const room = i.where === 'quest' ? undefined : i.where === 'building' && i.at && s.base.buildings[i.at] ? i.at : 'outdoors';
  postEvent(s, { id: POSTS.moment.id, poster: 'relations', class: POSTS.moment.class, star: POSTS.moment.star, title: POSTS.moment.title, line, good: i.good, people: [i.a, i.b], memory: false, ...(room ? { room } : {}) });
  momentRequest(s, i, line);
}
