// engine/events/paper.ts: the week's paper and the calendar view (D-1126; D-1103 points 468, 469; the Events page "Seeing it"), both
// UIs' reads. The paper opens each week after the one headline popup, set out like a newspaper: the front page (the headlines, each
// with one merc's comment, and the news; a new year's first paper leads with the year just ended in review), This week (the conditions
// in force with their answer), Coming up (the next 6 weeks' announced events), Abroad (the factions' relation events, before the Embassy
// too) and In the company (the notices). The week's report stays as it is. The calendar: the year as 12 weeks in four season bands,
// past weeks with their headline from the chronicle, the announced events and the long conditions' spans.

import { P } from '../params';
import type { GameState, PostedEvent, Quest } from '../types';
import { FOOD_GOODS, dateShort, dateText, isHalt, nextHalt, seasonAt, yearOf, yearWeek } from '../calendar';
import { FACTION } from '../data/factions';
import { NEED_BUILDING } from '../data';
import { servedItems, unlockedGoods } from '../base';
import { relationText, relationsOf, shapeName } from '../factions/relations';
import { interactionChange } from '../relations';
import { giftsAhead, type GiftAhead } from '../factions';
import { MEMORY_KINDS } from '../chronicle';
import { CALENDAR_EVENTS, ESCAPE, EVENT_BY_ID, POSTS, SOLO, WINTER, moodText } from './data';
import { effectChips, postChips, type EventChip } from './banner';
import { raidTake, threatStakes } from './threats';
import { conditions, effectText, leftText, questRegion, rumoured, type ConditionView } from './read';

const r1 = (x: number): number => Math.round(x * 10) / 10;
const STAR = (n: number): string => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '');
const nameOf = (s: GameState, id: string): string => s.roster.mercs.find(m => m.id === id)?.name ?? s.roster.thralls.find(m => m.id === id)?.name ?? id;
const names = (xs: string[]): string => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

/** One paper item: an event as posted, with its comment's speaker named. */
export interface PaperItem {
  id: string; title: string; line: string; star: number; good?: boolean; gave?: string; comment?: { unit: string; name: string; line: string; face?: string };
  people?: string[]; // the units it names (D-1147: a solo moment's scene)
  pic?: string; // D-1103 point 1540: a list event's picture key
  why?: string; // D-1103 point 1573: what made it fire, in words ('winter · Ana is a southerner')
  chips: EventChip[]; // D-1187: its facts as chips (the banner's: the effect and its weeks, what it gave; a solo moment's moodlet)
}
/** D-1187: `chips` the effect and the weeks left; `staff` and `stock` the answer's facts as data where it has them (a building's workers and
 *  goods, a need's or the food's goods), the `answer` sentence the text UI's. */
export interface PaperCondition { name: string; good: boolean; text: string; left: string; source: string; answer: string; chips: EventChip[]; staff?: string[]; stock?: { good: string; n: number }[]; by?: string } // by: the building serving the need ('' none built)
/** D-1147: what a coming item is, for the paper's 12-week strip (its icon): a rumoured event, a threat's deadline, the seasons' turns, the
 * New Year, a wedding, a faction relation starting or ending. `star` where the thing has one on the game's star scale. */
export type ComingKind = 'event' | 'threat' | 'winter' | 'spring' | 'year' | 'wedding' | 'faction';
export interface PaperComing { week: number; date: string; in: number; title: string; text: string; bad: boolean; kind: ComingKind; star?: number; chips?: EventChip[] } // D-1187: a rumoured event's effect as chips
/** D-1147 (D-1103 point 618): one week of the paper's strip, this week first: its season, this week's headlines, the coming items. */
export interface AheadCell { week: number; date: string; season: string; seasonIndex: number; now: boolean; items: { kind: ComingKind | 'headline'; title: string; bad: boolean; star?: number }[] }
export interface PaperView {
  week: number; date: string;
  review: { year: number; lines: string[] } | null;  // a new year's first paper: the year just ended in review (its rarest memories)
  front: PaperItem[];      // the headlines (the popup's), the lead first
  news: PaperItem[];       // the news items (not the rumours, which are Coming up; not the factions', which are Abroad)
  thisWeek: PaperCondition[];
  coming: PaperComing[];
  abroad: string[];
  gifts: GiftAhead[] | null; // D-1103 point 1324: the factions' gifts under way, soonest first; null before the Embassy (no column)
  company: string[];       // the notices as the text UI prints them ("★★ Ren Sato joined the company: ...")
  notices: PaperItem[];    // D-1187: the same notices as items (their people's faces, their star)
  moment: PaperMoment | null; // D-1127 (point 492): the moment of the week (its line the AI's, written ahead; a template with the AI off)
}
/** D-1155 (D-1103 point 639): what the moment's interaction changed: the pair's opinion of each other (shared both ways, D-1123) by its
 * recorded moodlet, the opinion now, and a tie it tipped this week ("became friends"); `text` the one line both UIs print. */
export interface MomentChange { points: number; now: number; tie: { text: string; good: boolean } | null; text: string }
export interface PaperMoment { names: string[]; ids: string[]; good: boolean; line: string; change: MomentChange | null; room: string | null } // room: point 1297

const item = (s: GameState, e: PostedEvent): PaperItem => ({
  id: e.id, title: e.title, line: e.line, star: e.star, ...(e.good != null ? { good: e.good } : {}), ...(e.gave ? { gave: e.gave } : {}),
  ...(e.comment ? { comment: { ...e.comment, name: nameOf(s, e.comment.unit) } } : {}), ...(e.people?.length ? { people: e.people } : {}),
  chips: itemChips(s, e), ...(e.pic ? { pic: e.pic } : {}), ...(e.why ? { why: e.why } : {}),
});
/** D-1187: an item's chips: the banner's (a condition, a gift); a moodlet's (a solo moment's, a mood event's: its Morale points and weeks); a
 *  threat's (its camp on the board and its deadline, what it takes). */
function itemChips(s: GameState, e: PostedEvent): EventChip[] {
  const solo = e.id.startsWith('solo.') ? SOLO.find(([id]) => `solo.${id}` === e.id) : undefined, mood = EVENT_BY_ID[e.id]?.mood;
  const k = solo ? P.moodlets.kinds[solo[3]] : mood ? P.moodlets.kinds[mood.moodlet] : undefined;
  if (k) {
    const tone = k.points > 0 ? 'good' as const : 'bad' as const;
    return [{ icon: '🙂', text: `${k.points > 0 ? '+' : '−'}${Math.abs(k.points)} Morale`, tone }, { icon: '📅', text: k.weeks ? `${k.weeks} wk` : 'while it lasts', tone }];
  }
  const q = e.deals?.length ? s.quest.board.find(x => x.id === e.deals![0] && x.threat) : undefined, t = q?.threat;
  if (q && t) return threatChips(q);
  return postChips(s, e);
}
/** D-1103 point 1639: a threat as chips (the paper's, its card's on the board): its last week, then what is lost if it is left or lost. */
export function threatChips(q: Quest): EventChip[] {
  const t = q.threat!, c = (icon: string, text: string): EventChip => ({ icon, text, tone: 'bad' });
  return [c('⚔️', t.kind === 'escape' ? `Catch by W${t.due}` : `${t.kind === 'raid' ? 'Raid' : 'Debt'}: fight by W${t.due}`), c('💀', 'If lost:'), ...(t.kind === 'escape' ? [{ ...c('🏃', 'gone for good'), ...(t.unit ? { units: [t.unit] } : {}) }]
    : [c('🪙', `−${raidTake(q)}`), { ...c('🙁', `−${Math.abs(P.moodlets.kinds.raided!.points)}`), crowd: 'all' }])];
}
/** D-1187: the answer's facts as data: who works the building and its goods in stock; the building serving a need and its goods; the food in stock in winter. */
function answerParts(s: GameState, c: ConditionView): Pick<PaperCondition, 'staff' | 'stock' | 'by'> {
  const e = c.effect, stock = (gs: string[]): { good: string; n: number }[] => [...new Set(gs)].map(g => ({ good: g, n: r1(s.stock[g] ?? 0) }));
  if (e.kind === 'output') { const b = s.base.buildings[e.building]; return b ? { staff: b.jobs.flatMap(j => j.workers), stock: stock(unlockedGoods(s, b)) } : {}; }
  if (e.kind === 'drain' || e.kind === 'free') return { by: NEED_BUILDING[e.need as keyof typeof NEED_BUILDING] ?? '', stock: stock(servedItems(s, e.need).flatMap(i => i.goods)) };
  if (e.kind === 'halt') return { stock: stock([...FOOD_GOODS].filter(g => (s.stock[g] ?? 0) > 1e-9)) };
  return {};
}

/** The ties an interaction tips (relations: the statuses, and a good one's romance roll), the bad ones apart; words from the tie memory's. */
const TIPS = ['friend', 'goodFriend', 'bestFriend', 'rival', 'nemesis', 'drifted', 'hatchet', 'love', 'madeUp'], BAD_TIPS = ['rival', 'nemesis', 'drifted'];
const sg = (n: number): string => (n > 0 ? `+${n}` : `${n}`);

/** D-1155: the moment of the week's change, read off its recorded interaction (s.relations.week, still the posting week's until the next
 * week resolves) and the pair's tie notice in the same paper; null when the interaction or a merc is gone. */
export function momentChange(s: GameState, e: PostedEvent): MomentChange | null {
  const [a, b] = e.people ?? [], i = (s.relations?.week ?? []).find(x => x.week === e.week && x.a === a && x.b === b && x.good === (e.good !== false));
  const c = i && interactionChange(s, i);
  if (!c) return null;
  const n = (s.events?.log ?? []).find(x => x.paper === e.paper && x.id.startsWith('rel.') && TIPS.includes(x.id.slice(4))
    && x.people?.length === 2 && x.people.includes(a!) && x.people.includes(b!));
  const kind = n?.id.slice(4), tie = kind ? { text: MEMORY_KINDS.tie!.how![kind]!, good: !BAD_TIPS.includes(kind) } : null;
  const op = c.points ? `${c.points > 0 ? '▲' : '▼'} ${sg(c.points)} (now ${sg(c.now)})` : `no change (now ${sg(c.now)})`;
  return { ...c, tie, text: `Opinion of each other: ${op}${tie ? `; they ${tie.text}` : ''}.` };
}

/** A condition's answer (point 468: every bad event shows its answer): what the company has against it this week, in plain numbers. */
export function conditionAnswer(s: GameState, c: ConditionView): string {
  const e = c.effect, stock = (gs: string[]): string => [...new Set(gs)].map(g => `${r1(s.stock[g] ?? 0)} ${g}`).join(', ');
  switch (e.kind) {
    case 'output': {
      const b = s.base.buildings[e.building];
      if (!b) return `No ${e.building} built.`;
      const who = b.jobs.flatMap(j => j.workers).map(id => nameOf(s, id));
      const goods = unlockedGoods(s, b);
      return `${who.length ? `Your ${e.building} is staffed by ${names(who)}` : `Nobody works your ${e.building}`}${goods.length ? `; stock ${stock(goods)}` : ''}.`;
    }
    case 'drain': case 'free': {
      const goods = servedItems(s, e.need).flatMap(i => i.goods), nb = NEED_BUILDING[e.need as keyof typeof NEED_BUILDING];
      return `${nb ? `Served by the ${nb}` : 'Its building is not built'}${goods.length ? `; stock ${stock(goods)}` : ''}.`;
    }
    case 'marketClosed': return 'Nothing to buy this week; relics and Unknowns still sell.';
    case 'eff': { const b = s.base.buildings[e.building]; return b ? `Your ${e.building} works at this Effectiveness this week.` : `No ${e.building} built.`; } // point 1541
    case 'use': { const g = servedItems(s, e.need).find(i => i.label.toLowerCase() === e.item.toLowerCase())?.goods ?? []; return `${e.item} in ${e.need}${g.length ? `; stock ${stock(g)}` : ''}.`; }
    case 'quest': {
      const qs = s.quest.board.filter(q => !e.region || questRegion(q) === e.region);
      if (!e.region) return `Every quest on the board (${qs.length}).`;
      return qs.length ? `${qs.length} of this week's quests ${qs.length === 1 ? 'is' : 'are'} there: ${qs.map(q => `"${q.title}"`).join(', ')}.` : "None of this week's quests are there.";
    }
    case 'halt': { const food = [...FOOD_GOODS].filter(g => (s.stock[g] ?? 0) > 1e-9); return food.length ? `Food in stock: ${stock(food)}; the Market sells food at ×${e.foodPrice}.` : 'No food in stock: buy at the Market.'; }
    case 'work': return 'Their quests and requests come more often (see the board, the Contracts Office and Factions).';
  }
}

/** The announced events of one week ahead: rumoured director events, the calendar's, relation events starting or ending. */
function comingAt(s: GameState, wk: number): PaperComing[] {
  const out: PaperComing[] = [], at = (kind: ComingKind, title: string, text: string, bad: boolean, star?: number): void => {
    out.push({ week: wk, date: dateShort(s, wk), in: wk - s.week, title, text, bad, kind, ...(star != null ? { star } : {}) });
  };
  for (const p of s.events?.ahead ?? []) if (p.week === wk && rumoured(p, s.week)) {
    const d = EVENT_BY_ID[p.id]!, c = d.condition;
    at('event', d.title, c ? `${effectText(c.effect)}, ${c.weeks === 1 ? '1 week' : `${c.weeks} weeks`}` : d.mood ? moodText(d) : d.flavor, !d.good, d.star);
    if (c) out.at(-1)!.chips = effectChips(s, c.effect, c.weeks, d.good); // D-1187
  }
  if (isHalt(s, wk) && !isHalt(s, wk - 1)) { const h = nextHalt(s, wk)!; at('winter', CALENDAR_EVENTS.winter.title, `${effectText(WINTER.effect)}, weeks ${h.from} to ${h.to}`, true, CALENDAR_EVENTS.winter.star); }
  if (!isHalt(s, wk) && isHalt(s, wk - 1)) at('spring', CALENDAR_EVENTS.spring.title, "Winter's condition ends", false, CALENDAR_EVENTS.spring.star);
  if (yearWeek(s, wk) === 1) at('year', CALENDAR_EVENTS.newYear.title, `Year ${yearOf(s, wk)} begins; Year ${yearOf(s, wk) - 1} in review`, false, CALENDAR_EVENTS.newYear.star);
  // D-1127 (point 486): a threat card's deadline (on the card and the calendar); (point 491) a wedding, forecast by the engagement
  for (const q of s.quest.board) if (q.threat && q.stands === wk) {
    const star = q.threat.kind === 'escape' ? EVENT_BY_ID[ESCAPE]?.star : POSTS[q.threat.kind].star;
    at('threat', `Deadline: ${q.title}`, threatStakes(s, q).replace(/^if left by [^:]*: /, 'if left or lost: '), true, star);
    out.at(-1)!.chips = threatChips(q);
  }
  for (const p of Object.values(s.relations?.pairs ?? {})) if (p.romance === 'engaged' && p.wedding === wk) at('wedding', `The wedding of ${nameOf(s, p.a)} and ${nameOf(s, p.b)}`, 'both: Got married; everyone else: At the wedding', false);
  for (const r of relationsOf(s)) {
    const sides = `${FACTION[r.a]?.name ?? r.a} and ${FACTION[r.b]?.name ?? r.b}`;
    if (r.starts === wk) at('faction', `${shapeName(r)} between ${sides}`, `begins, to week ${r.ends}: more of their work`, false);
    if (r.ends + 1 === wk) at('faction', `${shapeName(r)} between ${sides}`, 'ends', false);
  }
  return out;
}

/** D-1103 point 1209: what is announced for next week (a rumoured event, a deadline, winter, a wedding, a faction's relation): the end-week screen's line. */
export const comingNextWeek = (s: GameState): PaperComing[] => comingAt(s, s.week + 1);

/** D-1126: the week's paper. */
export function paperView(s: GameState): PaperView {
  const now = (s.events?.log ?? []).filter(e => e.paper === s.week);
  const year = now.find(e => e.id === CALENDAR_EVENTS.newYear.id), moment = now.find(e => e.id === POSTS.moment.id);
  const notices = now.filter(e => e.class === 'notice' && e.id !== POSTS.moment.id);
  const coming: PaperComing[] = [];
  for (let wk = s.week + 1; wk <= s.week + P.events.paperWeeks; wk++) coming.push(...comingAt(s, wk));
  const abroad = [...now.filter(e => e.poster === 'factions' && e.id.startsWith('rel.')).map(e => e.line),
    ...relationsOf(s).filter(r => r.starts <= s.week && s.week <= r.ends).map(r => `Running: ${relationText(s, r)}`)];
  return {
    week: s.week, date: dateText(s, s.week),
    review: year ? { year: yearOf(s, s.week) - 1, lines: year.review ?? [] } : null,
    front: now.filter(e => e.class === 'headline').sort((a, b) => b.star - a.star).map(e => item(s, e)), // D-1127: the biggest leads
    news: now.filter(e => e.class === 'news' && e.id !== 'rumour' && !(e.poster === 'factions' && e.id.startsWith('rel.')) && e.id !== CALENDAR_EVENTS.newYear.id).map(e => item(s, e)),
    thisWeek: conditions(s).map(c => ({ name: c.name, good: c.good, text: effectText(c.effect), left: leftText(c, s.week), source: c.source, answer: conditionAnswer(s, c),
      chips: effectChips(s, c.effect, Math.max(1, c.to - s.week + 1), c.good), ...answerParts(s, c) })),
    coming, abroad, gifts: giftsAhead(s),
    company: notices.map(e => `${STAR(e.star)} ${e.title}`),
    notices: notices.map(e => item(s, e)),
    moment: moment ? { names: (moment.people ?? []).map(id => nameOf(s, id)), ids: moment.people ?? [], good: moment.good !== false, line: moment.line, change: momentChange(s, moment), room: moment.room ?? null } : null,
  };
}

/** D-1147 (D-1103 point 618): the paper's strip, this week and the next ones (P.calendar.yearWeeks in all, a year), each with its season
 * and what is on it: this week's headlines, then every announced item (comingAt, the calendar's and Coming up's one source). */
export function aheadView(s: GameState): AheadCell[] {
  const cells: AheadCell[] = [];
  for (let wk = s.week; wk < s.week + P.calendar.yearWeeks; wk++) {
    const se = seasonAt(s, wk), now = wk === s.week;
    // this week: its headlines, and a deadline or wedding falling on it (the rest of this week's dates are its headlines already)
    const heads: AheadCell['items'] = now ? (s.events?.log ?? []).filter(e => e.paper === s.week && e.class === 'headline').sort((a, b) => b.star - a.star)
      .map(e => ({ kind: 'headline' as const, title: e.title, bad: e.good === false, star: e.star })) : [];
    const items = [...heads, ...comingAt(s, wk).filter(c => !now || c.kind === 'threat' || c.kind === 'wedding' || c.kind === 'winter').map(c => ({ kind: c.kind, title: c.title, bad: c.bad, ...(c.star != null ? { star: c.star } : {}) }))];
    cells.push({ week: wk, date: dateShort(s, wk), season: se.name, seasonIndex: se.index, now, items });
  }
  return cells;
}

/** D-1147: the strip as one text line, the text paper's top ("W10 now: Raiders Sighted ★★★ · W11 · W12 Winter Comes ★★ · …"). A week's
 * season is named where it turns (and on the first week). */
export function aheadLine(s: GameState): string {
  return `NEXT ${P.calendar.yearWeeks} WEEKS: ` + aheadView(s).map((c, i, xs) => {
    const turn = i === 0 || xs[i - 1]!.season !== c.season ? ` (${c.season})` : '';
    const what = c.items.map(x => `${x.title}${x.star ? ` ${STAR(x.star)}` : ''}`).join(', ');
    return `W${c.week}${turn}${c.now ? ' now' : ''}${what ? `${c.now ? ':' : ''} ${what}` : ''}`;
  }).join(' · ');
}

/** The paper as text lines (the text game's screen; the web shows the same reads). */
export function paperLines(s: GameState): string[] {
  const v = paperView(s), out: string[] = [`THE WEEK'S PAPER · ${v.date} (week ${v.week})`, aheadLine(s)];
  if (v.review) out.push('', `YEAR ${v.review.year} IN REVIEW`, ...(v.review.lines.length ? v.review.lines.map(l => `  ${l}`) : ['  A quiet year.']));
  out.push('', 'FRONT PAGE');
  if (!v.front.length && !v.news.length) out.push('  A quiet week: no headlines.');
  for (const f of v.front) {
    out.push(`  ${f.good === false ? '[BAD]' : '[GOOD]'} ${f.title} ${STAR(f.star)}: ${f.line}${f.gave ? ` ${f.gave}` : ''}`);
    if (f.why) out.push(`    Why: ${f.why}`); // D-1103 point 1573
    if (f.comment) out.push(`    ${f.comment.name}: "${f.comment.line}"`);
  }
  for (const n of v.news) out.push(`  News: ${n.title}: ${n.line}${n.gave ? ` ${n.gave}` : ''}`, ...(n.why ? [`    Why: ${n.why}`] : []));
  out.push('', 'THIS WEEK (the conditions in force)');
  if (!v.thisWeek.length) out.push('  No conditions in force.');
  for (const c of v.thisWeek) out.push(`  ${c.good ? '+' : '-'} ${c.name}: ${c.text} (${c.left}; from ${c.source})`, `      ${c.answer}`);
  out.push('', `COMING UP (the next ${P.events.paperWeeks} weeks)`);
  if (!v.coming.length) out.push('  Nothing announced.');
  for (const c of v.coming) out.push(`  ${c.date} (${c.in === 1 ? 'next week' : `in ${c.in} weeks`}): ${c.title}: ${c.text}`);
  out.push('', 'ABROAD');
  out.push(...(v.abroad.length ? v.abroad.map(a => `  ${a}`) : ['  All quiet between the factions.']));
  if (v.gifts) out.push('', 'FACTION GIFTS (under way)', ...(v.gifts.length ? v.gifts.map(g => `  ${g.name}: ${g.text} (step ${g.step}), ${g.weeks === 1 ? 'next week' : `in ~${g.weeks} weeks`}`) : ['  None under way: raise favour at the Embassy.']));
  if (v.moment) out.push('', `MOMENT OF THE WEEK (${v.moment.names.join(' and ')}${v.moment.room ? `, ${v.moment.room === 'outdoors' ? 'outdoors at the fort' : `in the ${v.moment.room}`}` : ''})`, `  ${v.moment.line}`, ...(v.moment.change ? [`  ${v.moment.change.text}`] : []));
  out.push('', 'IN THE COMPANY');
  out.push(...(v.company.length ? v.company.map(a => `  ${a}`) : ['  Nothing new.']));
  return out;
}

/** D-1126: the soonest announced threat (a rumoured bad event or winter), for the top bar; null with none in the paper's weeks. */
export function nextThreat(s: GameState): string | null {
  for (let wk = s.week + 1; wk <= s.week + P.events.paperWeeks; wk++) {
    const c = comingAt(s, wk).find(x => x.bad);
    if (c) return `${c.title} ${c.in === 1 ? 'next week' : `in ${c.in} weeks`}`;
  }
  return null;
}

// ------------------------------------------------------------ the calendar view (point 469)

export interface CalendarCell {
  week: number; date: string; season: string; seasonIndex: number;
  when: 'before' | 'past' | 'now' | 'coming';
  headline: string | null;        // a past week's from the chronicle (its rarest event memory), this week's from the paper
  coming: string[];               // the announced events of a week ahead
  spans: string[];                // the long conditions in force that week (over a week long), with their weeks
}
/** D-1126: the year the date falls in, its 12 weeks in order (the season bands are the cells' seasons). */
export function yearView(s: GameState): { year: number; cells: CalendarCell[] } {
  const first = s.week - (yearWeek(s, s.week) - 1), cells: CalendarCell[] = [];
  for (let wk = first; wk < first + P.calendar.yearWeeks; wk++) {
    const se = seasonAt(s, wk), when: CalendarCell['when'] = wk < 1 ? 'before' : wk < s.week ? 'past' : wk === s.week ? 'now' : 'coming';
    let headline: string | null = null;
    if (when === 'past') {
      // D-1127: the week's headline from the log while it holds the week (a notice's memory is never the week's headline), else the chronicle
      const logged = (s.events?.log ?? []).filter(e => e.paper === wk && e.class === 'headline').sort((a, b) => b.star - a.star)[0];
      const mem = (s.chronicle ?? []).filter(e => e.week === wk && e.kind === 'event').sort((a, b) => b.rarity - a.rarity)[0];
      headline = logged?.title ?? mem?.about?.name ?? null;
    } else if (when === 'now') headline = (s.events?.log ?? []).find(e => e.paper === s.week && e.class === 'headline')?.title ?? null;
    const spans = wk < 1 ? [] : conditions(s, wk).filter(c => c.to > c.from).map(c => `${c.name} (weeks ${c.from}-${c.to})`);
    cells.push({ week: wk, date: dateShort(s, wk), season: se.name, seasonIndex: se.index, when, headline, coming: when === 'coming' ? comingAt(s, wk).map(c => `${c.title}: ${c.text}`) : [], spans });
  }
  return { year: yearOf(s, s.week), cells };
}

/** The year as a 12-line list (the text game's calendar). */
export function calendarLines(s: GameState): string[] {
  const v = yearView(s), threat = nextThreat(s);
  return [
    `CALENDAR · Year ${v.year} (${dateText(s, s.week)}, week ${s.week})${threat ? ` · next threat: ${threat}` : ''}`,
    ...v.cells.map(c => {
      const tag = c.when === 'now' ? '> ' : '  ', wk = c.week >= 1 ? `week ${String(c.week).padStart(2)}` : '(before the game)';
      const bits = [c.headline ? `headline: ${c.headline}` : '', ...c.coming.map(x => `coming: ${x}`), ...c.spans].filter(Boolean);
      return `${tag}${c.date.padEnd(14)} ${wk.padEnd(17)} ${c.when === 'past' ? `past · ${bits.join(' · ') || 'quiet'}` : bits.join(' · ')}`.trimEnd(); // D-1143: a past week says so
    }),
  ];
}

/** The Conditions panel (point 472): the list, buffs and debuffs apart, each line its name, what it changes, where it came from and the weeks left. */
export function conditionLines(s: GameState): string[] {
  const cs = conditions(s), row = (c: ConditionView): string => `  ${c.name}${c.target && !c.name.includes(c.target) ? ` (${c.target})` : ''}: ${effectText(c.effect)} · from ${c.source} · ${leftText(c, s.week)}`;
  const good = cs.filter(c => c.good), bad = cs.filter(c => !c.good);
  return [
    `CONDITIONS (the buffs and debuffs in force, ${dateText(s, s.week)})`,
    'Buffs:', ...(good.length ? good.map(row) : ['  none']),
    'Debuffs:', ...(bad.length ? bad.map(row) : ['  none']),
  ];
}
