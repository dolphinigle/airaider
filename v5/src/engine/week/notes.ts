// D-0600 (designer: "the end of week dialgoue should include also: "leveled up", "tried to level up but no morale", "got a lot of
// gold", "got a recurit ticket", etc (it should comment on more)"): the week's notable things, one list, built once with the report
// and stored on it (WeekReport.notes): who speaks of each, its rank and `why` in plain words. The stock lines and the AI's speakers
// (text/ai.ts reportRequest) both read it, so the reason beside the bubble is the same either way (quest/dialogue.ts reportTalk).
// D-0607: every merc whose level-up Morale holds speaks first, on top of the others. Dialogue only: no rule, no rng (hashed).
// D-1180 (D-1103 point 714: "Mercs should COMMENT on context"): each note sits in a topic section (TOPIC_OF), under that section's facts
// (week/topics.ts); D-1103 point 745: as many bubbles as before the sections (pickNotes), so a section may hold none or one.
import { unmetShown } from './unmet';
import { P } from '../params';
import type { GameEvent, GameState, Merc, NoteKind, ReportNote, ReportTopic, Ticket, WeekReport } from '../types';
import { CONVERT_ING, hungerStatus, moraleNeed, unitStar, xpBar } from '../roster';
import { activeDefs, eventsOver } from '../events/read';
import { seasonAt } from '../calendar';
import { rungsPaid, standingAt } from '../base/ladder';
import { reportComment } from '../quest/dialogue';
import { MEMORY_KINDS } from '../chronicle';
import { moraleLevelFor } from '../base/week';
import { levelTable } from '../roster';
import { allUnits, findMerc, findUnit, hash } from '../util';
import { needName } from '../data/content';

/** How notable each kind is (higher first): a death or a leaving, a level-up, a held one, an injury, a Prestige rung, a find, a
 *  rich quest, a skill up, the quest's result, a newcomer, a building, a need gone short, a big Morale swing, then the plain weeks. */
const NOTE_RANK: Record<NoteKind, number> = {
  death: 100, left: 95, leveled: 90, rare: 88, demoted: 86, held: 85, hurt: 80, rung: 75, healed: 72, ticket: 70, rich: 65, eventOver: 64, event: 62, skill: 60, win: 55, loss: 55,
  request: 54, newcomer: 50, trained: 48, taught: 25, raised: 45, shortage: 42, runout: 41, hungry: 40, sank: 36, cheered: 35, tie: 30, season: 21, lesson: 20, patient: 16,
  hardWon: 61, hardLost: 61, // D-1103 point 2857 (the designer: "add merc new comment option: commenting on hard/nightmare quest"): just above a skill up, so it is heard; in place of the plain win or loss
  loan: 53, // D-1103 point 1438 (the designer: "add a new merc comment end of week: commenting on being sent on loans"): with the company's news, under a request finished (was 18, under the plain weeks, so it was rarely spoken)
  escaped: 94, // D-1103 point 1394: a captive or thrall got away, just under a merc leaving
  built: 92, // D-1103 point 1443 (the designer: "new buildings built is a \"high priority\" comment on end of week"): above a good first made, and pickNotes gives it a speaker of its own (was 78, point 768)
  joined: 89, joinedThrall: 89, // D-1103 point 1517 (the designer: "a merc/thrall should comment the week they joined", "in the \"new this week\" part"): the newcomer's own line, a speaker of its own (pickNotes)
  taste: 63, enjoy: 52, stall: 91, // D-1103 point 1409 (the designer: "the comment is high priority?"): a good first made, above a level-up, and pickNotes gives its maker a line of its own (point 1294: 58, under a skill up) // D-1103 point 1183: a new need good above the week's event (else it never got a speaker); a good enjoyed (dealt P.ai.enjoyShare of the weeks) above a newcomer
  idle: 12, work: 10, // D-0629, D-0630: shortage, runout, request, event, season (just above the plain weeks), rare; D-1103 point 768: a new
  // building with the big news (was 45, raised's now); point 769: a relationship notice low (tie)
};
/** the plain weeks' top rank: a merc speaks a second time only of a note ranked above it */
const PLAIN = NOTE_RANK.lesson;
/** D-1180: the section a note's kind sits in (a find's own section by where it was found: the quest's, else the company's). The routine
 *  work and lessons are the ungrouped banter, 'base' ("Around the base"). */
export const TOPIC_OF: Record<NoteKind, ReportTopic> = {
  leveled: 'level', held: 'level', demoted: 'level', skill: 'skill', rung: 'prestige',
  win: 'quest', loss: 'quest', hardWon: 'quest', hardLost: 'quest', hurt: 'quest', rich: 'quest', death: 'quest', ticket: 'quest', rare: 'quest',
  idle: 'work', patient: 'work', healed: 'work',
  hungry: 'needs', shortage: 'needs', runout: 'needs', cheered: 'needs', sank: 'needs', taste: 'needs', enjoy: 'needs',
  newcomer: 'company', joined: 'company', joinedThrall: 'company', left: 'company', escaped: 'company', loan: 'company', request: 'company', tie: 'company', raised: 'base',
  built: 'base', stall: 'base', event: 'base', eventOver: 'base', season: 'base', work: 'base', lesson: 'base', trained: 'base', taught: 'base',
};
/** D-1103 point 2857: the difficulties the squad speaks of, in plain words for the reason and the AI */
const HARD_WORDS: Record<string, string | undefined> = { hard: 'a hard job', nightmare: 'a nightmare of a job, the hardest kind there is' };
const OUTCOME: Record<string, string> = { win: 'won', retreat: 'pulled back from', wipe: 'barely lived through', failed: 'failed' };
// E-0218 G (the designer: "dont mention "ticket" on dialogues etc."): a find in the player's words; the relic as the Unknowns screen names it
const KIND_WORDS: Record<Ticket['kind'], string> = { recruit: 'potential recruit', captive: 'captive', relic: 'unidentified relic' };
/** D-0630 (the designer: "by rare recurit its probably like talented, for captive probably valuable?"): how good a find is, by kind and
 *  star, in plain words: under 3★, under P.ai.rareStar, rare */
const GRADE: Record<Ticket['kind'], [string, string, string]> = { recruit: ['promising', 'talented', 'a rare talent'], captive: ['worth a little', 'valuable', 'worth a fortune'], relic: ['odd', 'fine', 'rare'] };
const grade = (kind: Ticket['kind'], star: number): string => GRADE[kind][star >= P.ai.rareStar ? 2 : star >= 3 ? 1 : 0];
const rare = (star: number): boolean => star >= P.ai.rareStar;
/** "found a talented potential recruit", "took a valuable captive", "found a rare talent, a potential recruit" */
const findWords = (kind: Ticket['kind'], star: number, verb = kind === 'captive' ? 'took' : 'found'): string => {
  const g = grade(kind, star);
  return kind === 'captive' ? (g.startsWith('worth') ? `${verb} a captive ${g}` : `${verb} a ${g} captive`) : g.startsWith('a ') ? `${verb} ${g}, ${an(KIND_WORDS[kind])}` : `${verb} ${an(`${g} ${KIND_WORDS[kind]}`)}`;
};
/** D-1103 point 1543 (the designer: "the trainer can comment to"): a Trainer's week, from its trainee's lesson line: the skill and how the
 *  trainee did (a level reached, the lesson done), or the conversion it worked on; undefined when it trained nobody. Its own kind ('taught'). */
const taughtWhy = (s: GameState, r: WeekReport, id: string): string | undefined => {
  const w = r.work.find(x => x.trainer === id && (x.note === 'lesson' || x.note === 'convert'));
  if (!w) return undefined;
  const st = [...allUnits(s), ...(s.roster.pens ?? [])].find(u => u.id === w.unit), who = st?.name.split(' ')[0] ?? 'a trainee';
  if (w.note === 'convert') { const l = (s.base.lessons ?? []).find(k => k.student === w.unit && k.convert); return l ? `worked on ${who}, a captive ${CONVERT_ING[l.convert!]}, at the ${w.building}` : `worked on ${who}, a captive, at the ${w.building}`; }
  const sx = r.skillXp?.find(k => k.unit === w.unit && k.skill === w.skill), ended = !(s.base.lessons ?? []).some(l => l.student === w.unit && l.skill === w.skill);
  return `taught ${who} ${w.skill} at the ${w.building}${sx && sx.level > sx.from ? `, and ${who} reached level ${sx.level}` : ''}${ended ? '; the lesson is done' : ''}`;
};
/** D-1103 point 1438: a loaned merc's week, from its resolved offer: who it worked for, at what, and what it paid the company */
const loanWhy = (s: GameState, m: Merc): string => {
  const o = (s.contracts?.offers ?? []).find(x => x.kind === 'loan' && x.status === 'done' && x.unit === m.id);
  if (!o || o.kind !== 'loan') return 'was sent out on loan for the week';
  return `was sent out on loan to ${o.client} for the week, doing ${o.skill} work; the company was paid ${o.pay ? `${o.pay.gold} gold${o.pay.drops.length ? ' and goods' : ''}` : `${o.fee} gold`} for it`;
};
const an = (w: string): string => `${/^[aeiou]/i.test(w) ? 'an' : 'a'} ${w}`;

/** a note before its speaker is chosen: one unit (its own week) or the units who may speak of it (the company's news), in hashed order */
export interface Raw { kind: NoteKind; why: string; who: string[]; big?: true; topic?: ReportTopic } // big: D-0629, a big occasion several speak of; topic: D-1180, when not TOPIC_OF its kind

/** The week's notes as resolveWeek has them (after the level-ups): `away` the squad, `evs` this week's resolution events. Sets
 *  r.heldMore: the held mercs past the P.ai.heldSpeakers who speak. */
export function weekNotes(s: GameState, r: WeekReport, away: string[], evs: GameEvent[]): ReportNote[] {
  const { notes, heldMore } = pickNotes(s, r.week, noteCandidates(s, r, away, evs));
  r.heldMore = heldMore;
  return notes;
}
/** Every possible note of the week, before the pick (weekNotes): the tests read what a unit could say. */
export function noteCandidates(s: GameState, r: WeekReport, away: string[], evs: GameEvent[]): Raw[] {
  const key = (x: string): number => hash(`${s.seed}:${r.week}:${x}:note`);
  const order = (ids: string[]): string[] => [...ids].sort((a, b) => key(a) - key(b) || (a < b ? -1 : 1));
  // D-1103 point 1140 (the designer: "(make thralls also able tocomment, eg on end of week)"): the thralls speak too, of their own week
  // (a level, a skill, an injury, new, their Job) and of the company's news; the Morale notes stay the mercs' (a thrall's score is Terror)
  const mercs = allUnits(s), all = order(mercs.map(m => m.id));
  const run = away.length ? s.quest.run : null;
  const squad = run ? order(run.squad.filter(id => findMerc(s, id))) : [];
  const there = squad.length ? squad : all; // the quest's news: a squad member who was there, else a hashed merc
  const raw: Raw[] = [];
  const own = (m: Merc, kind: NoteKind, why: string): void => { raw.push({ kind, why, who: [m.id] }); };

  // D-1103 point 1375 (the designer: "add mersc commenting on rare captives too not just rare mercs"): a rare captive kept in the pens
  // this week is the company's news, as a rare talent joining is (D-0630)
  for (const c of s.roster.pens.filter(x => x.joined === s.week && x.ticket && rare(unitStar(x)))) {
    raw.push({ kind: 'rare', why: `saw ${c.name} brought to the pens, a captive ${grade('captive', unitStar(c))}`, who: all, topic: 'company' });
  }
  for (const f of s.roster.fallen.filter(x => x.week === s.week && (x.cause === 'hunger' || x.cause === 'thirst'))) { // D-1121: a sold unit's card is not a leave
    raw.push({ kind: 'left', why: `saw ${f.name} leave the company`, who: all });
  }
  // D-1103 point 1394 (the designer: "add new comment option: commenting on an successfu captive escape (ie they escaped)"): a captive or
  // thrall whose escape was not stopped (D-1127), spoken of by a merc
  for (const f of s.roster.fallen.filter(x => x.week === s.week && x.cause === 'escaped')) {
    raw.push({ kind: 'escaped', why: `saw ${f.name}, a ${f.was === 'thrall' ? 'thrall' : 'captive'}, escape and get away for good`, who: all });
  }
  for (const m of mercs) {
    const x = r.xp?.[m.id], bar = xpBar(m), up = (r.skillUps ?? []).find(u => u.unit === m.id), hurt = m.injuries.find(i => i.week === s.week);
    if (x?.leveled) own(m, 'leveled', 'levelled up');
    if (!m.thrall && bar.full && bar.blocked && !bar.frozen && m.level < P.roster.topLevel) own(m, 'held', 'wanted to level up but Morale is too low');
    if (hurt) own(m, 'hurt', `came home hurt, a ${hurt.name.toLowerCase()}`);
    // D-0642 (the designer: "injury recovery should be a comment"): an injury healed this week (the Infirmary's heal event), unless a new one came the same week
    const healed = evs.find(e => e.t === 'injury' && e.healed && e.unit === m.id);
    if (healed && healed.t === 'injury' && !hurt) own(m, 'healed', `recovered from a ${healed.injury.toLowerCase()}`);
    if (up) own(m, 'skill', `got better at ${up.skill}`);
    if (m.joined === s.week) { // D-0630: and how talented the newcomer is; a rare talent met (not a starter) is the company's news too
      const st = unitStar(m), conv = evs.find(e => (e.t === 'enthrall' || e.t === 'winOver') && e.unit === m.id);
      const by = conv && (conv.t === 'enthrall' || conv.t === 'winOver') && conv.by && conv.by !== m.id && findUnit(s, conv.by) ? conv.by : undefined;
      // D-1103 point 1493 (the designer: "new merc/thrall should allow mercs to comment"): the company speaks of its newcomer (its
      // Trainer first for one made a thrall or won over, else another unit), not the newcomer of itself; a rare one met or converted is the 'rare' note below
      const others = all.filter(id => id !== m.id), says = by ? [by, ...others.filter(id => id !== by)] : others;
      const starter = r.week === 1 && !m.origin && !conv; // the starting company is not news (as the report's new-units panel)
      // D-1103 point 1517: the newcomer speaks of itself, its line under its face in the report's New this week box
      if (!starter) own(m, m.thrall ? 'joinedThrall' : 'joined', m.thrall ? (conv?.t === 'enthrall' ? `was made a thrall of the company this week${by ? ` by ${findUnit(s, by)!.name}` : ''}` : 'came to the company this week as a thrall')
        : conv?.t === 'winOver' ? `was won over and joined the company this week as a merc${by ? `, by ${findUnit(s, by)!.name}` : ''}` : 'joined the company this week as a merc');
      if (!starter && !(rare(st) && (conv || m.ticket)) && says.length) raw.push({ kind: 'newcomer', topic: 'company', who: says,
        why: conv?.t === 'enthrall' ? `saw ${m.name} made a thrall this week, ${grade('captive', st)}` : conv?.t === 'winOver' ? `saw ${m.name} won over to join the company as a merc, ${grade('recruit', st)}` : `saw ${m.name} join the company this week, ${grade('recruit', st)}` });
      // D-1103 point 1457 (the designer: "merc should comment on a new rare thrall too (ie x broke a new thrall etc)"): a rare captive
      // made a thrall (or won over) in the Pit is the company's news, its Trainer the one who speaks of it (else a hashed unit)
      if (rare(st) && conv) raw.push({ kind: 'rare', topic: 'company', who: by ? [by] : all.filter(id => id !== m.id),
        why: conv.t === 'enthrall' ? `${by ? 'broke' : 'saw'} ${m.name}, a captive ${grade('captive', st)}, ${by ? 'into a thrall' : 'broken into a thrall'} in the Training Pit`
          : `${by ? 'won' : 'saw'} ${m.name}, a rare talent, ${by ? 'over' : 'won over'} to join the company as a merc` });
      else if (rare(st) && m.ticket) raw.push({ kind: 'rare', why: `saw ${m.name} join, a rare talent`, who: all.filter(id => id !== m.id), topic: 'company' });
    }
    const short = hungerStatus(m)[0]?.need ?? m.unmet?.find(n => unmetShown(s, n)); // D-1103 point 758
    if (short) own(m, 'hungry', `went without ${short.toLowerCase()}`);
    const mo = m.thrall ? undefined : r.morale.find(y => y.unit === m.id), swing = m.joined === s.week ? undefined : mo; // D-1180: a newcomer had no Morale before this week, so no swing
    if (swing && swing.after - swing.before >= P.ai.moraleSwing) own(m, 'cheered', 'is in better spirits');
    if (swing && swing.before - swing.after >= P.ai.moraleSwing) own(m, 'sank', 'is in low spirits');
    // D-1101 point 4 (the designer: "end of week: add comment when a merc level is lowered to due morale dropping low"): the level its
    // Morale supports fell this week, so it now works below the level it had (its own level never falls; Morale caps its skills)
    if (mo) { const was = Math.min(m.level, moraleLevelFor(mo.before, levelTable(m))), now = Math.min(m.level, moraleLevelFor(mo.after, levelTable(m)));
      if (now < was) own(m, 'demoted', 'lost a level: Morale fell too low to hold it'); }
    if (x && x.did !== 'quest') {
      const at = x.at ?? '';
      // D-1103 point 1533 (the designer: "add possible end of week comment: commenting on training pit / training ground results"): the
      // lesson's result, its skill, XP and level; a level reached or the lesson finished is its own note ('trained', ranked above a lesson)
      const sx = x.did === 'lesson' ? r.skillXp?.find(k => k.unit === m.id && ((k.why.lesson ?? 0) > 0 || (k.why.pit ?? 0) > 0)) : undefined;
      const ended = !!sx && !(s.base.lessons ?? []).some(l => l.student === m.id && l.skill === sx.skill);
      const lb = r.work.find(w => w.unit === m.id && w.note === 'lesson')?.building ?? 'Training Ground'; // x.at is the lesson's skill
      const tw = x.did === 'work' ? taughtWhy(s, r, m.id) : undefined; // point 1543: a Trainer speaks of its trainee
      if (tw) own(m, 'taught', tw);
      else if (sx && (sx.level > sx.from || ended)) own(m, 'trained', `trained ${sx.skill} at the ${lb}${sx.level > sx.from ? ` and reached level ${sx.level}` : ''}${ended ? ', and the lesson is done' : ''}`);
      else own(m, x.did, x.did === 'lesson' ? (sx ? `took a ${sx.skill} lesson at the ${lb}, a little closer to level ${sx.level + 1}` : `took a ${at} lesson`) : x.did === 'patient' ? `rested in the ${at || 'sickbed'}` : x.did === 'loan' ? loanWhy(s, m)
        : x.did === 'idle' ? 'had no Job this week' : `worked at the ${at}`);
    }
  }
  if (run?.result) {
    const won = run.result === 'win', hard = HARD_WORDS[run.quest.difficulty]; // point 2857
    raw.push({ kind: hard ? (won ? 'hardWon' : 'hardLost') : won ? 'win' : 'loss', why: `${OUTCOME[run.result] ?? 'came back from'} ${hard ?? 'the job'}: ${run.quest.title}`, who: squad });
    const best = [...run.banked.tickets].sort((a, b) => b.star - a.star)[0];
    if (best) raw.push({ kind: rare(best.star) ? 'rare' : 'ticket', why: findWords(best.kind, best.star), who: there }); // D-0630: by kind and star
    const gold = run.paid ?? run.banked.gold;
    const past = s.history.slice(-P.ai.richWeeks).flatMap(h => (h.quest?.gold ? [h.quest.gold] : []));
    if (gold > 0 && past.length >= 2 && gold >= P.ai.richQuest * (past.reduce((a, b) => a + b, 0) / past.length)) raw.push({ kind: 'rich', why: 'brought home a rich purse', who: there });
  }
  // D-0629: the rung by its standing, how high in words, a small step or a NEW standing; D-0782 (designer): every rung paid is a big occasion
  const paid = evs.filter(e => e.t === 'prestige' && e.milestone).length;
  if (paid) {
    const now = standingAt(rungsPaid(s)), was = standingAt(rungsPaid(s) - paid), up = now.index > was.index;
    // D-1103 point 1184 (the designer: "the minor ones no need, and you can remove mercs commenting on them"): only a new standing is spoken of
    if (up) raw.push({ kind: 'rung', why: `saw the company rise to a new standing, ${now.name}, ${now.height}`, who: all, big: true });
  }
  // D-0630: finds met at the Inn or bought at the Market this week (a quest's are above)
  const shop = s.roster.tickets.filter(t => t.week === r.week && (t.from === 'inn' || t.from === 'market')).sort((a, b) => b.star - a.star)[0];
  if (shop && shop.star >= 3) raw.push({ kind: rare(shop.star) ? 'rare' : 'ticket', why: `${findWords(shop.kind, shop.star, shop.from === 'inn' ? 'heard of' : 'bought')} ${shop.from === 'inn' ? 'at the Inn' : 'at the Market'}`, who: all, topic: 'company' });
  // D-0629: a good the base needed ran out; D-0630: one that runs out in a week or two at this week's use and making
  const out = [...new Set(evs.flatMap(e => (e.t === 'shortage' ? [e.good.split('/')[0]!] : [])))][0];
  if (out) raw.push({ kind: 'shortage', why: `saw the company run out of ${out}`, who: all });
  const soon = Object.keys(r.used).filter(g => g !== out && (r.used[g] ?? 0) > 0 && (s.stock[g] ?? 0) > 1e-9 && (r.net?.[g] ?? 0) < -1e-9 && (s.stock[g] ?? 0) / -(r.net![g]!) <= 2).sort()[0];
  if (soon) raw.push({ kind: 'runout', why: `saw the ${soon} running low` /* D-1180: no count word for the AI ("a week or two"); the fact says when */, who: all });
  // D-0629: a request (contract) finished this week
  const done = (s.contracts?.offers ?? []).find(o => o.status === 'done' && o.result && o.kind !== 'loan'); // a loan is its merc's own note
  if (done) raw.push({ kind: 'request', why: `saw the company finish a request for ${done.client}`, who: all });
  // D-0629: the week's event, its name and what it did (its flavour line, when it holds no number)
  const ev0 = activeDefs(s)[0];
  if (ev0) raw.push({ kind: 'event', why: `lived through the week's event, ${ev0.title}${/\d/.test(ev0.flavor) ? '' : `: ${ev0.flavor.charAt(0).toLowerCase()}${ev0.flavor.slice(1).replace(/\.$/, '')}`}`, who: all });
  // D-1103 point 1527: a big event over this week (P.events.overStar and up, after more than a week), commented like the week's event
  for (const o of eventsOver(s, r.week)) raw.push({ kind: 'eventOver', why: `saw ${o.name} end after ${o.weeks} weeks (${o.good ? 'a good run, now over' : 'a hard time, now behind them'}): ${o.back}`, who: all });
  // D-0629: the season, only the week it starts or its last week (the third voice at most)
  const se = seasonAt(s, r.week);
  if (se.week === 1 || se.week === se.weeks) raw.push({ kind: 'season', why: se.week === 1 ? `saw ${se.name.toLowerCase()} come` : `saw ${se.name.toLowerCase()} nearly over`, who: all });
  // D-1103 point 768 (the designer: '"new building constructed" is an important event and should be commented'): a new building ranks
  // with the week's big news; a tier raised stays where 'built' was
  for (const b of s.raised ?? []) raw.push({ kind: b.built ? 'built' : 'raised', why: `saw the ${b.building} ${b.built ? 'built' : 'raised'}`, who: all });
  // D-1103 point 769 (the designer: "you can add a (low priority) merc ocmment commenting on relationship development too"): each
  // relationship notice this week (the chronicle's tie entries), spoken by one of the pair, of the other
  for (const e of (s.chronicle ?? []).filter(x => x.kind === 'tie' && x.week === r.week)) {
    const a = e.people.filter(p => p.role === 'who').map(p => p.id), b = e.people.filter(p => p.role === 'with').map(p => p.id);
    const how = MEMORY_KINDS.tie!.how?.[e.about?.ref ?? ''] ?? MEMORY_KINDS.tie!.how?.['*'] ?? 'grew close';
    const nm = (id: string): string => findUnit(s, id)?.name ?? '';
    const pair = [...a, ...b].filter(id => s.roster.mercs.some(m => m.id === id));
    if (pair.length) raw.push({ kind: 'tie', why: b.length ? `${how} ${nm(b[0]!)}` : `${how} ${a.slice(1).map(nm).join(' and ')}`.trim(), who: pair });
  }
  // D-1103 point 1183: a need good served the first time, by a unit who got it (a merc's need good, a thrall's dread good); and now and then
  // (P.ai.enjoyShare of the weeks, by hash) a merc of a good it used this week
  // D-1103 point 1294: a good made the first time, by a unit who made it (merc or thrall): the Market sells it from next week
  for (const x of s.base.newOnStall ?? []) if (findUnit(s, x.unit)) raw.push({ kind: 'stall', why: `made ${x.good} for the first time` /* D-1103 point 1432: the comment needs no Market */, who: [x.unit] });
  for (const t of s.base.tastes ?? []) if (findUnit(s, t.unit)) raw.push({ kind: 'taste', why: `started getting ${t.good} (${needName(t.need)}) for the first time`, who: [t.unit] });
  if (hash(`${s.seed}:${r.week}:enjoy`) % 1000 < P.ai.enjoyShare * 1000) {
    const got = order(Object.keys(s.base.servedNow ?? {}).filter(id => findMerc(s, id) && !findMerc(s, id)!.thrall));
    const id = got[0], items = id ? s.base.servedNow![id]! : [];
    if (id && items.length) { const it = items[hash(`${s.seed}:${r.week}:${id}:enjoy`) % items.length]!; raw.push({ kind: 'enjoy', why: `enjoyed the ${it.good} (${needName(it.need)}) this week`, who: [id] }); }
  }
  return raw;
}

/** D-1180: the sections in screen order (week/topics.ts TOPICS has their titles); the notes come out in it, so the AI's speakers do too */
const ORDER: ReportTopic[] = ['level', 'skill', 'prestige', 'quest', 'work', 'company', 'base', 'needs']; // D-1103 point 1525: needs last

/**
 * The speakers (D-1103 point 745: "keep around the same amount of dialogue aas before the refactor change where we group them. so its
 * fine for some boxes to ahve no or just one dialogues. as pefore some have higher priorities": D-1180's per-section picking undone, the
 * old amount and order back). The held mercs first (D-0607; at most P.ai.heldSpeakers, the closest to their next level's Morale need,
 * the rest returned as heldMore), then a big occasion by up to P.ai.bigSpeakers (D-0629, D-0782), then the most notable notes, two
 * always and a third only above the plain weeks (P.ai.reportSpeakers); a unit speaks once and a kind is spoken of once; P.ai.reportMax
 * bubbles in all. Ties by hash. Each gets its stock line; each sits in its topic section (D-1180), so a section may hold none or one.
 */
function pickNotes(s: GameState, week: number, raw: Raw[]): { notes: ReportNote[]; heldMore: string[] } {
  const tie = (n: Raw): number => hash(`${s.seed}:${week}:${n.kind}:${n.who[0] ?? ''}:${n.why}`);
  const sorted = [...raw].sort((a, b) => NOTE_RANK[b.kind] - NOTE_RANK[a.kind] || tie(a) - tie(b));
  const topic = (n: Raw): ReportTopic => n.topic ?? TOPIC_OF[n.kind];
  const used = new Set<string>(), kinds = new Set<NoteKind>(), lines = new Set<string>(), out: ReportNote[] = [];
  const take = (n: Raw, unit: string): void => {
    const line = reportComment(s.seed, week, unit, n.kind, lines);
    used.add(unit); lines.add(line); kinds.add(n.kind);
    out.push({ unit, kind: n.kind, why: n.why, rank: NOTE_RANK[n.kind], line, topic: topic(n) });
  };
  const gap = (id: string): number => { const m = findMerc(s, id); return m ? moraleNeed(m, m.level + 1) - m.morale : Infinity; };
  const held = sorted.filter(n => n.kind === 'held').sort((a, b) => gap(a.who[0]!) - gap(b.who[0]!) || tie(a) - tie(b));
  for (const n of held.slice(0, P.ai.heldSpeakers)) take(n, n.who[0]!);
  const heldMore = held.slice(P.ai.heldSpeakers).map(n => n.who[0]!);
  // D-1103 point 1409 (the designer: "the comment is high priority?"): a good first made always gets its maker's line, as a held merc
  // does, outside the 2-3 other speakers (so it crowds out no other news); one a week
  // D-1103 point 1443: a new building the same (one a week, its speaker a hashed unit who saw it), before the good
  // point 1493: a newcomer too, so a new merc or thrall always gets a word from the company (one a week)
  for (const kind of ['built', 'stall', 'newcomer'] as const) {
    const made = sorted.find(n => n.kind === kind), maker = made?.who.find(id => !used.has(id));
    if (made && maker && out.length < P.ai.reportMax) take(made, maker);
  }
  // D-0663: a held merc past the speaker is a fact of the Level ups section and may still speak of the week's other news
  const [min, max] = P.ai.reportSpeakers as [number, number];
  let others = 0;
  const big = sorted.find(n => n.big);
  if (big) {
    for (const unit of big.who.filter(id => !used.has(id)).slice(0, Math.min(P.ai.bigSpeakers, P.ai.reportMax - out.length))) take(big, unit);
    others = 1;
  }
  // D-1103 point 1517: every newcomer's own line (a few a week at most), outside the other speakers, after a big occasion's voices
  for (const n of sorted.filter(x => x.kind === 'joined' || x.kind === 'joinedThrall').slice(0, P.ai.newcomerSpeakers)) if (!used.has(n.who[0]!) && out.length < P.ai.reportMax) take(n, n.who[0]!);
  for (const n of sorted) {
    if (out.length >= P.ai.reportMax || others >= max || (others >= min && NOTE_RANK[n.kind] <= PLAIN)) break;
    if (n.kind === 'held' || kinds.has(n.kind)) continue;
    const unit = n.who.find(id => !used.has(id));
    if (!unit) continue;
    take(n, unit);
    others++;
  }
  const at = (n: ReportNote): number => ORDER.indexOf(n.topic ?? TOPIC_OF[n.kind]);
  return { notes: out.map((n, i) => ({ n, i })).sort((a, b) => at(a.n) - at(b.n) || a.i - b.i).map(x => x.n), heldMore };
}
