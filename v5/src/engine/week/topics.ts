// D-1180 (D-1103 point 714; the designer: "there are sections to level up, skill xp up, new prestige reached, and idle work etc. Mercs
// should COMMENT on context ... reading currently hard because have to see "hwy does the merc ay that""; then: each card first says
// plainly what happened, then holds the comments: "the dialogue is not the content"). The week report's talk in topic sections: each
// section's facts, written out to read on their own, built once as the week resolves and stored on the report (WeekReport.topics),
// then the comments of the mercs it concerns (the week's notes, week/notes.ts, in their topic). A section shows when it has a fact or
// a comment, so a card stands even when nobody speaks of it. Both UIs print the same (reportSections). Read only: no rule, no rng.
import { unmetShown } from './unmet';
import { P } from '../params';
import type { GameEvent, GameState, Merc, ReportTopic, TopicFact, WeekReport } from '../types';
import { ATTR_NAME, BUILDINGS, RUNG_GLYPH } from '../data';
import { hungerStatus, injuryEffect, injuryFee, injuryLabel, injuryTenths, levelTable, unitStar } from '../roster';
import { ticketShown } from '../roster/tickets';
import { activeDefs, eventsOver } from '../events/read';
import { isHalt, seasonAt } from '../calendar';
import { nextRung, rungsPaid, standingAt } from '../base/ladder';
import { mpText } from '../base/manpower';
import { stallNews } from '../base/stall';
import { moraleLevelFor } from '../base/week';
import { reportTalk, type ReportTalk } from '../quest/dialogue';
import { allUnits, round1 } from '../util';
import { levelGain, levelSummary } from './views';
import { homecoming } from './homecoming';
import { TOPIC_OF } from './notes';

/** The sections in screen order, each with its icon and title. */
export const TOPICS: { topic: ReportTopic; icon: string; title: string }[] = [
  { topic: 'level', icon: '⤒', title: 'Level ups' },
  { topic: 'skill', icon: '📈', title: 'Skill ups' },
  { topic: 'prestige', icon: '◆', title: 'Prestige' },
  { topic: 'quest', icon: '⚔', title: 'The quest' },
  { topic: 'work', icon: '⚒️', title: 'Work and rest' },
  { topic: 'company', icon: '👥', title: 'The company' },
  { topic: 'base', icon: '🏠', title: 'Around the base' },
  // D-1103 point 1525 (the designer: "in end of week screen, neeeds etc should be placed at the bottom instead of above the company and around the base")
  { topic: 'needs', icon: '🍞', title: 'Needs and stock' },
];

const OUTCOME: Record<string, string> = { win: 'Won', retreat: 'Retreated from', wipe: 'Wiped out on', failed: 'Failed' };
const LEFT: Record<string, string> = { hunger: 'went hungry too long', thirst: 'went thirsty too long', dismissed: 'was dismissed', sold: 'was sold', escaped: 'escaped' };
const EPS = 1e-9;
/** D-1184: a ticket's head, its kind and star before the flavor ("Stranger 2★"), for the web's chip; the whole line is the fact's `more`. */
const ticketHead = (t: { text: string }): string => { const i = t.text.indexOf(': '); return i >= 0 ? t.text.slice(0, i) : t.text; };

/** The week's facts by topic, as resolveWeek has them (after the level-ups, the rungs paid and the needs): `away` the squad, `evs`
 *  this week's resolution events. Each fact is a whole sentence with its unit's name; numbers are facts, never the AI's. */
export function weekTopics(s: GameState, r: WeekReport, away: string[], evs: GameEvent[]): Partial<Record<ReportTopic, TopicFact[]>> {
  const out: Partial<Record<ReportTopic, TopicFact[]>> = {};
  const add = (t: ReportTopic, f: TopicFact): void => { (out[t] ??= []).push(f); };
  const units = allUnits(s), name = (m: Merc): string => m.name, ups = r.skillUps ?? [];
  const word = (m: Merc): string => (m.thrall ? 'Terror' : 'Morale');

  // Level ups: who levelled (the skill that took it there, the HP and Power it gave), who Morale holds (D-0607's red), who Morale demoted
  for (const m of units) {
    const lv = r.xp?.[m.id]?.leveled;
    if (!lv) continue;
    const g = levelGain(s, m, lv.from), sk = ups.filter(u => u.unit === m.id).map(u => `${u.skill} ${u.from} → ${u.to}`);
    const gain = [g.hp[1] !== g.hp[0] ? `❤ HP ${g.hp[0]} → ${g.hp[1]}` : '', !m.thrall && g.power[1] !== g.power[0] ? `⚔ Power ${round1(g.power[0])} → ${round1(g.power[1])}` : ''].filter(Boolean);
    add('level', { icon: '⤒', unit: m.id, tone: 'good', text: `${name(m)}: Lv ${lv.from} → ${lv.to}${sk.length ? ` (${sk.join(', ')})` : ''}${gain.length ? ` · ${gain.join(' · ')}` : ''}`,
      kind: 'level', short: `Lv ${lv.from} → ${lv.to}`, parts: [...ups.filter(u => u.unit === m.id).map(u => ({ skill: u.skill, from: u.from, to: u.to })),
        ...(g.hp[1] !== g.hp[0] ? [{ icon: '❤', from: g.hp[0], to: g.hp[1] }] : []), ...(!m.thrall && g.power[1] !== g.power[0] ? [{ icon: '⚔', from: round1(g.power[0]), to: round1(g.power[1]) }] : [])] });
  }
  for (const b of levelSummary(s).blocked) {
    const m = units.find(x => x.id === b.id);
    if (m) add('level', { icon: '🔒', unit: m.id, tone: 'bad', text: `${name(m)}: level-up held by ${word(m)} (Lv ${m.level + 1} needs ${round1(b.need)}, has ${round1(b.morale)})`,
      kind: 'held', short: `Lv ${m.level + 1} held`, parts: [{ icon: m.thrall ? '⛓' : '🙂', n: `${round1(b.morale)} / ${round1(b.need)}`, tone: 'bad' }] });
  }
  for (const x of r.morale) {
    const m = units.find(u => u.id === x.unit);
    if (!m) continue;
    const was = Math.min(m.level, moraleLevelFor(x.before, levelTable(m))), now = Math.min(m.level, moraleLevelFor(x.after, levelTable(m)));
    if (now < was) add('level', { icon: '▼', unit: m.id, tone: 'bad', text: `${name(m)}: ${word(m)} fell to ${round1(x.after)}, too low for Lv ${was}; works at Lv ${now} until it rises`,
      kind: 'demoted', short: `works at Lv ${now}`, parts: [{ text: 'Lv', from: was, to: now, tone: 'bad' }, { icon: m.thrall ? '⛓' : '🙂', n: round1(x.after), tone: 'bad' }] });
  }

  // Skill ups
  for (const u of ups) {
    const m = units.find(x => x.id === u.unit);
    if (m) add('skill', { icon: '⤒', unit: m.id, skill: u.skill, tone: 'good', text: `${name(m)}: ${u.skill} ${u.from} → ${u.to}`, kind: 'skill', parts: [{ skill: u.skill, from: u.from, to: u.to }] });
  }

  // Prestige: each rung paid with its standing (a new one or still the same), the manpower limit and the reward; then the next rung
  const rungs = r.rungs ?? [], paid = rungsPaid(s), miles = evs.filter((e): e is Extract<GameEvent, { t: 'prestige' }> => e.t === 'prestige' && !!e.milestone);
  let i = 0;
  for (const e of miles) {
    const g = e.rung;
    if (!g) { add('prestige', { icon: '🎁', tone: 'good', text: `◆ ${e.text.replace(/^Prestige /, '')}`, kind: 'box' }); continue; } // a box rung: its own line
    const k = paid - (rungs.length - 1 - i++), st = standingAt(k), fresh = st.index > standingAt(k - 1).index;
    const parts = [fresh ? `Prestige tier ${st.index + 1}, ${st.name}: quests are now Lv ${st.index + 1}` : `still ${st.name}`, g.limit != null ? `the manpower limit rises to ${mpText(g.limit)}` : '', `reward: ${g.reward}${g.detail ? ` (${g.detail})` : ''}`].filter(Boolean);
    add('prestige', { icon: g.prize ? '🎁' : '◆', tone: 'good', text: `◆ ${g.at} reached: ${parts.join('; ')}`, kind: 'rung', short: `◆ ${g.at}`,
      parts: [{ icon: '🏅', text: fresh ? `tier ${st.index + 1}: ${st.name}` : st.name, tone: fresh ? 'good' : undefined }, ...(g.limit != null ? [{ icon: '👥', n: mpText(g.limit) }] : []),
        { icon: g.prize ? '🎁' : RUNG_GLYPH[g.kind] ?? '🎁', text: g.reward }], more: g.detail });
  }
  if (miles.length) { const nx = nextRung(s); add('prestige', { icon: '▸', text: `Next: ◆ ${nx.at}, ${nx.reward} (${round1(nx.left)} to go)`, kind: 'next', short: `Next ◆ ${nx.at}`, parts: [{ text: nx.reward }, { icon: '◆', n: round1(nx.left), text: 'to go' }] }); }

  // The quest: the result and its pay, the finds, the MVP, who came home hurt
  const run = away.length ? s.quest.run : null;
  if (run?.result) {
    const gold = run.paid ?? run.banked.gold;
    add('quest', { icon: '⚔', tone: run.result === 'win' ? 'good' : 'bad', text: `${OUTCOME[run.result] ?? 'Came back from'} ${run.quest.title}${gold > 0 ? `: +${gold} 🪙` : ''}`,
      kind: 'quest', short: OUTCOME[run.result] ?? 'Came back from', parts: [{ text: run.quest.title }, ...(gold > 0 ? [{ icon: '🪙', n: `+${gold}`, tone: 'good' as const }] : [])] });
    for (const t of run.banked.tickets) add('quest', { icon: RUNG_GLYPH[t.kind] ?? '❔', tone: 'good', text: `Found: ${ticketShown(t)}`, kind: 'found', short: 'Found', parts: [{ icon: RUNG_GLYPH[t.kind] ?? '❔', text: ticketHead(t) }], more: ticketShown(t) });
    const mvp = homecoming(s, run).find(c => c.badges.some(b => b.kind === 'mvp'));
    if (mvp) add('quest', { icon: '👑', unit: mvp.present ? mvp.unit : undefined, text: `MVP: ${mvp.name} (${mvp.part.charAt(0).toLowerCase()}${mvp.part.slice(1)})`,
      kind: 'mvp', short: mvp.present ? 'MVP' : `MVP: ${mvp.name}`, parts: [{ text: `${mvp.part.charAt(0).toLowerCase()}${mvp.part.slice(1)}` }] });
  }
  for (const m of s.roster.mercs) for (const i of m.injuries.filter(x => x.week === s.week)) add('quest', { icon: '🩹', unit: m.id, tone: 'bad', text: `${name(m)} came home hurt: ${injuryLabel(i)}, ${injuryEffect(i)}`, kind: 'hurt', short: 'hurt', parts: [{ icon: '🩹', text: injuryLabel(i), tone: 'bad' }, { text: `${i.attr} −${Math.abs(injuryTenths(i)) / 10}`, tone: 'bad' }], more: `${ATTR_NAME[i.attr]} −${Math.abs(injuryTenths(i)) / 10} until healed; treatment ${injuryFee(i.star)} gold` });

  // Work and rest: no Job, the buildings whose work made nothing, the patients and who healed
  for (const m of units) if (r.xp?.[m.id]?.did === 'idle') add('work', { icon: '💤', unit: m.id, tone: 'warn', text: `${name(m)} has no Job this week.`, kind: 'idle', short: 'no Job' });
  const byB = new Map<string, typeof r.work>();
  for (const w of r.work) byB.set(w.building, [...(byB.get(w.building) ?? []), w]);
  for (const [b, ws] of byB) {
    const cat = BUILDINGS[b]?.category, made = ws.some(w => Object.values(w.made).some(n => n > 0.05));
    if (made || ws.some(w => w.note) || (cat !== 'Gatherers' && cat !== 'Workshops')) continue;
    const winter = isHalt(s, r.week) && P.calendar.haltBuildings.includes(b);
    add('work', { icon: '⚠', tone: 'warn', text: winter ? `The ${b} gathered nothing: no food grows in winter.` : `The ${b} made nothing: no ticked good it can make now.`,
      kind: 'nothing', building: b, short: 'made nothing', parts: [{ icon: winter ? '❄' : '⚠', text: winter ? 'no food grows in winter' : 'no ticked good it can make', tone: 'warn' }] });
  }
  for (const w of r.work.filter(x => x.note === 'patient')) {
    const m = units.find(x => x.id === w.unit), n = m?.injuries.length ?? 0;
    if (m) add('work', { icon: '🛌', unit: m.id, text: `${name(m)} rested in the ${w.building}${n ? ` (${n} ${n > 1 ? 'injuries' : 'injury'} left)` : ''}.`,
      kind: 'patient', building: w.building, short: `resting in the ${w.building}`, parts: n ? [{ icon: '🩹', n, text: 'left' }] : [] });
  }
  for (const e of evs) if (e.t === 'injury' && e.healed) { const m = units.find(x => x.id === e.unit); if (m) add('work', { icon: '💚', unit: m.id, tone: 'good', text: `${name(m)} recovered from a ${e.injury.toLowerCase()}.`, kind: 'healed', short: 'healed', parts: [{ icon: '💚', text: e.injury.toLowerCase(), tone: 'good' }] }); }

  // Needs and stock: what ran out, each basic need left unmet and for whom, the hunger and thirst streaks, what runs out soon, the big Morale swings
  const out0 = [...new Set(evs.flatMap(e => (e.t === 'shortage' ? [e.good.split('/')[0]!] : [])))];
  for (const g of out0) add('needs', { icon: '⚠', tone: 'bad', text: `Out of ${g}.`, kind: 'out', good: g, short: 'out' });
  const unmet = new Map<string, string[]>();
  for (const m of s.roster.mercs) for (const n of m.unmet ?? []) if (unmetShown(s, n)) unmet.set(n, [...(unmet.get(n) ?? []), m.name]); // D-1103 point 758
  const unmetIds = new Map<string, string[]>();
  for (const m of s.roster.mercs) for (const n of m.unmet ?? []) if (unmetShown(s, n)) unmetIds.set(n, [...(unmetIds.get(n) ?? []), m.id]);
  for (const [n, who] of unmet) add('needs', { icon: '🍽', tone: 'bad', text: `${n} unmet for ${who.length} merc${who.length === 1 ? '' : 's'}: ${who.join(', ')}`, kind: 'unmet', units: unmetIds.get(n), short: `${n} unmet` });
  for (const m of s.roster.mercs) for (const h of hungerStatus(m)) add('needs', { icon: h.need === 'Food' ? '🍞' : '💧', unit: m.id, tone: h.leaving ? 'bad' : 'warn', text: `${name(m)}: ${h.text}`,
    kind: 'hunger', short: h.leaving ? 'leaves if short again' : `${h.need} short`, parts: [{ icon: h.need === 'Food' ? '🍞' : '💧', n: `${h.streak} / ${P.food.leaveAt}`, text: 'weeks', tone: h.leaving ? 'bad' : 'warn' }] });
  for (const g of Object.keys(r.used).filter(g => !out0.includes(g) && (r.used[g] ?? 0) > 0 && (s.stock[g] ?? 0) > EPS && (r.net?.[g] ?? 0) < -EPS && (s.stock[g] ?? 0) / -(r.net![g]!) <= 2).sort()) {
    add('needs', { icon: '⏳', tone: 'warn', text: `${g.charAt(0).toUpperCase()}${g.slice(1)} runs out in a week or two: ${round1(s.stock[g] ?? 0)} left, ${round1(-(r.net![g]!))} fewer a week.`,
      kind: 'runout', good: g, short: 'runs low', parts: [{ n: round1(s.stock[g] ?? 0), text: 'left' }, { n: `▼${round1(-(r.net![g]!))}`, text: 'a week', tone: 'bad' }] });
  }
  for (const x of r.morale) {
    const m = s.roster.mercs.find(u => u.id === x.unit);
    if (m && m.joined !== s.week && Math.abs(x.after - x.before) >= P.ai.moraleSwing) add('needs', { icon: x.after > x.before ? '🙂' : '☹', unit: m.id, tone: x.after > x.before ? 'good' : 'bad', text: `${name(m)}: Morale ${round1(x.before)} → ${round1(x.after)}`,
      kind: 'swing', parts: [{ icon: '🙂', from: round1(x.before), to: round1(x.after), tone: x.after > x.before ? 'good' : 'bad' }] });
  }

  // The company: who joined, who left, who was out on loan, a request finished, a find at the Inn or the Market, the relationship notices
  for (const m of s.roster.mercs) if (m.joined === s.week) add('company', { icon: '👋', unit: m.id, tone: 'good', text: `${name(m)} joined the company (${unitStar(m)}★).`, kind: 'joined', short: 'joined', parts: [{ text: `${unitStar(m)}★` }] });
  // (a captive was never in the company: let go, sold or escaped, it is no "left the company")
  for (const f of s.roster.fallen.filter(x => x.week === s.week && x.was !== 'captive')) add('company', { icon: '🚪', tone: 'bad', text: `${f.name} left the company: ${LEFT[f.cause] ?? f.cause}.`, kind: 'left', short: `${f.name} left`, parts: [{ text: LEFT[f.cause] ?? f.cause, tone: 'bad' }] });
  for (const m of units) if (r.xp?.[m.id]?.did === 'loan') add('company', { icon: '🤝', unit: m.id, text: `${name(m)} was out on loan.`, kind: 'loan', short: 'on loan' });
  for (const o of (s.contracts?.offers ?? []).filter(o => o.status === 'done' && o.result)) add('company', { icon: '📜', tone: 'good', text: `Request done for ${o.client}: ${o.result}`, kind: 'request', short: o.client, parts: [{ icon: '✓', text: o.result!, tone: 'good' }] });
  for (const t of s.roster.tickets.filter(t => t.week === r.week && t.from === 'market')) add('company', { icon: RUNG_GLYPH[t.kind] ?? '❔', tone: 'good', text: `Bought at the Market: ${ticketShown(t)}`, kind: 'bought', short: 'Bought', parts: [{ icon: RUNG_GLYPH[t.kind] ?? '❔', text: ticketHead(t) }], more: ticketShown(t) });
  for (const l of r.company ?? []) add('company', { icon: '💬', text: l, kind: 'notice' });

  // Around the base: what was built, the week's event, the season's turn
  for (const b of s.raised ?? []) add('base', { icon: '🔨', tone: 'good', text: `The ${b.building} was ${b.built ? 'built' : 'raised a tier'}.`, kind: 'built', building: b.building, short: b.built ? 'built' : 'raised' });
  // D-1103 point 1294 (the designer: "unlocking a new goods in market should be notified in end of week screen btw. mercs and thralls can
  // comment on it"): the goods first made this week, on the stall from next week
  const news = stallNews(s); // point 1299: the GUI draws these as their own card (Report.tsx MarketNews)
  if (news.made.length) add('base', { icon: '🏪', tone: 'good', text: `First time produced (now available in the Market): ${news.made.join(', ')}.`, kind: 'stall', short: 'first time produced', parts: news.made.map(g => ({ good: g, text: g })) });
  if (news.opened.length) add('base', { icon: '🏪', tone: 'good', text: `The Market now sells: ${news.opened.join(', ')}.`, kind: 'stall', short: 'new at the Market', parts: news.opened.map(g => ({ good: g, text: g })) });
  const ev0 = activeDefs(s)[0];
  if (ev0) add('base', { icon: '📣', text: `This week's event: ${ev0.title}. ${ev0.flavor}`, kind: 'event', short: ev0.title, more: ev0.flavor });
  // D-1103 point 1527 (the designer: "when a crazy even tis over, there should be a news about it plus merc commenting"): a big event over
  for (const o of eventsOver(s, r.week)) add('base', { icon: '🏁', tone: o.good ? 'warn' : 'good', text: `${o.name} is over after ${o.weeks} weeks: ${o.back}.`, kind: 'eventOver', short: `${o.name} is over` });
  const se = seasonAt(s, r.week);
  if (se.week === 1 || se.week === se.weeks) add('base', { icon: '🍂', text: se.week === 1 ? `${se.name} has begun.` : `${se.name} is nearly over.`, kind: 'season', short: se.week === 1 ? `${se.name} begins` : `${se.name} ends soon` });
  return out;
}

/** A section's key number counts these facts: the level-ups, the skill-ups, the rungs paid, the units with no Job, the needs gone bad. */
const KEY: Partial<Record<ReportTopic, (f: TopicFact) => boolean>> = {
  level: f => f.icon === '⤒', skill: () => true, prestige: f => f.icon !== '▸', work: f => f.icon === '💤', needs: f => f.tone === 'bad',
};
/** One topic section as both UIs show it: its icon, title, key number (KEY's count, null: none), the loud red
 *  warning (a level-up held by Morale, D-0607), its facts, then its comments (face and bubble; flavor only, D-0467). */
export interface ReportSection { topic: ReportTopic; icon: string; title: string; key: number | null; warn: boolean; facts: TopicFact[]; talk: ReportTalk[] }
/** D-1180: the report's sections in order; a section with no fact and no comment is left out. */
export function reportSections(r: WeekReport): ReportSection[] {
  const talk = reportTalk(r), notes = r.notes ?? [];
  return TOPICS.flatMap(({ topic, icon, title }) => {
    const facts = r.topics?.[topic] ?? [], said = talk.filter((_, i) => (notes[i]?.topic ?? TOPIC_OF[notes[i]!.kind]) === topic);
    if (!facts.length && !said.length) return [];
    const key = facts.filter(f => KEY[topic]?.(f)).length;
    return [{ topic, icon, title, key: key || null, warn: facts.some(f => f.icon === '🔒') || said.some(t => t.about === 'held'), facts, talk: said }];
  });
}

/** D-1180: the text UI's sections: a heading per section with its count, its facts, then "Name: line" per comment. */
export function sectionLines(s: GameState, r: WeekReport): string[] {
  const nm = (id: string): string => allUnits(s).find(m => m.id === id)?.name ?? id;
  // D-1103 point 1406 (the designer: "new goods notice should be its own separate imprtant box in the end of week screen"): the Market
  // news ('stall' facts and their comments) is its own block, first, as the GUI's gold box under the banner
  const secs = reportSections(r), news = secs.flatMap(x => x.facts.filter(f => f.kind === 'stall')), said = secs.flatMap(x => x.talk.filter(t => t.about === 'stall'));
  const head = news.length ? ['  !! ✨ NEW GOODS', ...news.map(f => `    ${f.icon} ${f.text}`), ...said.map(t => `    ${nm(t.unit)}: “${t.line}”${t.face ? ` (${t.face})` : ''}`)] : [];
  // D-1103 point 1517: the week's newcomers (as the GUI's New this week box), their own lines and the company's words about them
  const NEW = new Set(['joined', 'joinedThrall', 'newcomer']), fresh = allUnits(s).filter(m => m.joined === r.week && !(r.week === 1 && !m.origin));
  const newSaid = fresh.length ? secs.flatMap(x => x.talk.filter(t => NEW.has(t.about ?? ''))).sort((a, b) => Number(a.about === 'newcomer') - Number(b.about === 'newcomer')) : [];
  const newHead = fresh.length ? [`  ✨ NEW THIS WEEK: ${fresh.map(m => `${m.name} (${m.thrall ? 'thrall' : 'merc'})`).join(', ')}`, ...newSaid.map(t => `    ${nm(t.unit)}: “${t.line}”${t.face ? ` (${t.face})` : ''}`)] : [];
  return [...head, ...newHead, ...secs.map(x => ({ ...x, facts: x.facts.filter(f => f.kind !== 'stall'), talk: x.talk.filter(t => t.about !== 'stall' && !(fresh.length && NEW.has(t.about ?? ''))) })).filter(x => x.facts.length + x.talk.length > 0).flatMap(x => [
    `  ${x.warn ? '! ' : ''}${x.icon} ${x.title.toUpperCase()}${x.key ? ` (${x.key})` : ''}`,
    ...x.facts.map(f => `    ${f.tone === 'bad' ? '! ' : ''}${f.icon} ${f.text}`),
    ...x.talk.map(t => `    ${t.about === 'held' ? '! ' : ''}${nm(t.unit)}: “${t.line}”${t.face ? ` (${t.face})` : ''}`),
  ])];
}
