// engine/roster/convert: a captive becomes a thrall or a merc in its own Training Pit lesson (D-1244, D-1103 point 1056; D-1188 had it
// ride on the captive's Obedience lesson as a tick; both replace the Captive Yard's Warden of D-0857, D-0859, D-0902).
// The conversion lesson (base/training: a Lesson with `convert`) puts the captive in the Pit with one Trainer; no upgrade opens it:
// - make a thrall: the Trainer must hold Intimidation (any level) and works on it that week (its Job XP goes there); the captive becomes
//   one when the lesson week runs (1 week, the designer's);
// - win over as a merc: the old Warden formula, weeks = 1 + P.captives.slope x (1 - share), share = the Trainer's Leadership work (D-1103 point 1060; was its best work
//   skill (roster convertSkill; it works and gains XP there), at the Pit / the captive's Resistance (P.captives.resistance by its unit star,
//   x P.captives.winOverMult), at most 1; under P.captives.minShare refused.
// Each week the lesson runs (its Trainer and the captive home), progress += 1 / weeks; at 1 the captive converts into a free cell (a
// thrall) or a free Dormitory room (a merc), else it waits in the lesson (End week warns). Stopping or replacing the lesson loses the
// progress. While it runs the conversion is the captive's one Pit lesson. The new unit drops its Obedience (D-1244: a thrall's skills are
// held by Terror alone) and its Pit lessons.
// Also D-0857 point 1: a thrall goes back to the pens, free (a captive again, its Obedience from Lv 1).
//
// Choice ids (ARCHITECTURE.md "Choice ids"): `pb<thrall id number>` sends a thrall back to the pens (on `pens` and the thrall's card).
// The conversion's own choices are lesson choices (base/training: pp<captive>t<trainer>th / wo).
// Hook contract as in index.ts: commands get the state step() cloned; nothing here draws from s.rng.

import { P } from '../params';
import type { Choice, Convert, GameEvent, GameState, Lesson, Merc, WorkLine } from '../types';
import { err, findUnit, idNum, round1, tally } from '../util';
import { starText, thrallRequest } from '../text';
import { awayNow, dropLessons, evictUnit, freeCells, freeRooms, houseUnit, lessonsOf, manpowerWarn, trainerCandidates, trainerOutput } from '../base';
import { baseLevel, convertSkill, maxHp, topLevel, unitStar } from './index';
import { PIT, findCaptive, freePens } from './captives';
import { dispositionOf } from './archetypes';
import { dropAiLines } from './body';

const EPS = 1e-9;
export const CONVERTS: readonly Convert[] = ['thrall', 'merc'];
/** The conversion in words ("make a thrall"), what it makes ("a thrall"), the doing ("becoming a thrall"). */
export const CONVERT_WORD: Record<Convert, string> = { thrall: 'make a thrall', merc: 'win over as a merc' };
export const CONVERT_INTO: Record<Convert, string> = { thrall: 'a thrall', merc: 'a merc' };
export const CONVERT_ING: Record<Convert, string> = { thrall: 'becoming a thrall', merc: 'being won over into a merc' };

// ------------------------------------------------------------ the formula (the old Warden's, D-0857 points 3 and 4, D-0902)

/** D-0857 point 3: the work winning a captive over needs (its Resistance): P.captives.resistance by its unit star (a half star midway), x winOverMult. */
export function resistance(c: Merc): number {
  const t = P.captives.resistance, x = Math.max(1, Math.min(t.length, unitStar(c))), lo = Math.floor(x), hi = Math.ceil(x);
  return round1((t[lo - 1]! + (t[hi - 1]! - t[lo - 1]!) * (x - lo)) * P.captives.winOverMult);
}
/** D-0857 point 4, D-0902: the weeks a share of the Resistance takes (null: under minShare, refused). */
export function convertWeeks(share: number): number | null {
  if (share < P.captives.minShare - EPS) return null;
  return 1 + P.captives.slope * (1 - Math.min(1, share));
}
/** Whole weeks left from `progress` at `weeks` a conversion (the week it converts counted). */
export const convertWeeksLeft = (weeks: number, progress: number): number => Math.max(1, Math.ceil((1 - progress) * weeks - EPS));

export interface ConvertForecast {
  to: Convert;
  skill: string;                             // the skill the Trainer works on: Intimidation (a thrall), Leadership (a merc, point 1060); '' if none
  work: number; need: number; share: number; // the Trainer's work a week on that skill at the Pit, the Resistance (0 for a thrall), work / Resistance
  weeks: number | null;                      // a whole conversion at this pace (null: refused)
  left: number | null;                       // whole weeks left from the progress (null: refused)
  refused: string;                           // '' or why ("too strong for this Trainer: needs work 3.3")
}
/** What Trainer `t` would do converting captive `c` `to` a thrall or a merc, from `progress` (both UIs and the auto-player). */
export function convertForecast(s: GameState, c: Merc, t: Merc | undefined, to: Convert, progress = 0): ConvertForecast {
  const skill = t ? convertSkill(t, to) ?? '' : '';
  const work = t && skill && s.base.buildings[PIT] ? round1(trainerOutput(s, t, skill, PIT)) : 0;
  const no = (refused: string): ConvertForecast => ({ to, skill, work, need: 0, share: 0, weeks: null, left: null, refused });
  if (!t) return no('no Trainer in the Training Pit');
  if (t.thrall) return no(`${t.name} is a thrall: only a merc Trainer converts a captive`); // D-1103 point 1095
  if (!skill) return no(to === 'thrall' ? `${t.name} holds no Intimidation (making a thrall needs it, at any level)` : `${t.name} holds no Leadership (winning over needs it)`);
  if (to === 'thrall') return { to, skill, work, need: 0, share: 1, weeks: 1, left: 1, refused: '' };
  const need = resistance(c), share = need > 0 ? work / need : 1, weeks = convertWeeks(share);
  return { to, skill, work, need, share, weeks, left: weeks == null ? null : convertWeeksLeft(weeks, progress), refused: weeks == null ? `too strong for this Trainer: needs work ${round1(need * P.captives.minShare)}` : '' };
}
const weeksWord = (n: number): string => `${n} week${n === 1 ? '' : 's'}`;
/** "1 week", "about 4 weeks" (or why refused). */
export const convertText = (f: ConvertForecast): string => (f.left == null ? f.refused : f.to === 'thrall' ? 'this lesson week' : `about ${weeksWord(f.left)}`);

/** The housing a conversion needs, '' when there is one free: a cell (a thrall) or a Dormitory room (a merc). */
export function convertShort(s: GameState, to: Convert): string {
  if (to === 'thrall') return !s.base.buildings['Prison'] ? 'no Prison (build it: its cells hold thralls)' : freeCells(s) <= 0 ? 'no free cell (buy one at the Prison, or send a thrall back to the pens)' : '';
  return freeRooms(s) <= 0 ? 'no free Dormitory bed (build another Dormitory from the build menu)' : '';
}

// ------------------------------------------------------------ reads

/** The Pit lesson converting captive `id` (its conversion lesson), or undefined. */
export const convertLesson = (s: GameState, id: string): Lesson | undefined => lessonsOf(s, PIT).find(l => l.student === id && !!l.convert);
/**
 * D-1244: the Pit's best Trainer for a conversion (the quick buttons, the hint, the auto-player), `exclude` left out (the captive itself):
 * to make a thrall, the highest Intimidation (any level makes one; the higher earns no more, Claude's tie-break); to win over, the most
 * Leadership work (the fewest weeks; point 1060). Ties by id.
 */
export function convertTrainer(s: GameState, to: Convert = 'thrall', exclude?: string): Merc | undefined {
  return convertTrainers(s, to, exclude)[0];
}
/** D-1103 point 1514 (the designer: "i cant swap trainer for convert to thrall"): every Trainer who could give the conversion, best first
 *  (convertTrainer's order), for the Train popup's picker. */
export function convertTrainers(s: GameState, to: Convert = 'thrall', exclude?: string): Merc[] {
  // D-1103 point 1472: any free merc teaches from its own seat (trainerCandidates), one at home before one away
  const score = (t: Merc): number => (to === 'thrall' ? baseLevel(t, 'Intimidation') : trainerOutput(s, t, 'Leadership', PIT)), away = new Set(awayNow(s));
  return trainerCandidates(s, PIT, exclude).filter(t => !t.thrall && convertSkill(t, to)).sort((a, b) => Number(away.has(a.id)) - Number(away.has(b.id)) || score(b) - score(a) || a.id.localeCompare(b.id));
}

/** A conversion's progress in words: "2 of 4 weeks" (weeks worked, and the total at this week's pace); full: "done, waiting for a free cell". */
export function convertProgress(s: GameState, l: Lesson): { done: number; total: number; text: string; full: boolean } {
  const c = findCaptive(s, l.student), t = findUnit(s, l.trainer), to = l.convert ?? 'thrall', progress = l.progress ?? 0, done = l.weeks ?? 0, full = progress >= 1 - EPS;
  const f = c ? convertForecast(s, c, t, to, progress) : null;
  const left = full ? 0 : f?.left ?? 0, total = done + left;
  const text = full ? `done, waiting: ${convertShort(s, to) || 'converts at End week'}`
    : f?.left == null ? `${done} week${done === 1 ? '' : 's'} in, stalled (${f?.refused ?? 'no captive'})`
    : to === 'thrall' ? 'becomes a thrall when this lesson week runs' : `${done} of ${total} weeks, ${left} left`; // D-1103 point 1467: the weeks left
  return { done, total, full, text };
}

/** The Pens card's note on a captive in a conversion ('' when none), both UIs. */
export function captiveConvertNote(s: GameState, c: Merc): string {
  const l = convertLesson(s, c.id);
  const ing = l ? CONVERT_ING[l.convert!] : '';
  return l ? `${ing[0]!.toUpperCase()}${ing.slice(1)} in the ${PIT} with ${findUnit(s, l.trainer)?.name ?? '?'}: ${convertProgress(s, l).text}` : '';
}

/** D-1188 (point 775: "its very unclear to new players how to upgrade captive into thrall"), D-1244: the captive card's plain how-to, with the weeks. */
export function captiveConvertHint(s: GameState, c: Merc): string {
  const how = `a Trainer with any Intimidation makes a captive a thrall in 1 week; any Trainer wins one over as a merc in more weeks`;
  if (!s.base.buildings[PIT]) return `To make it a thrall or a merc: build the ${PIT}. There ${how}.`;
  const th = convertTrainer(s, 'thrall', c.id), mt = convertTrainer(s, 'merc', c.id);
  if (!th && !mt) return `To make it a thrall or a merc: put a Trainer in the ${PIT}. There ${how}.`;
  const m = mt ? convertForecast(s, c, mt, 'merc') : null;
  return `In the ${PIT}: make it a thrall in 1 week (${th ? `${th.name}, Intimidation ${baseLevel(th, 'Intimidation')}` : 'needs a Trainer with Intimidation'}), or win it over as a merc (${m && mt ? (m.left == null ? `${mt.name}: ${m.refused}` : `${mt.name} on ${m.skill}, about ${weeksWord(m.left)}`) : 'no Trainer'}).`;
}

/** D-0857 point 7: the End week warning when a conversion is done (or ends this week) and no cell or room is free; '' otherwise. */
export function convertWarning(s: GameState): string {
  for (const l of lessonsOf(s, PIT)) {
    const c = l.convert && findCaptive(s, l.student);
    if (!c) continue;
    const short = convertShort(s, l.convert!);
    if (!short) continue;
    const full = (l.progress ?? 0) >= 1 - EPS, f = convertForecast(s, c, findUnit(s, l.trainer), l.convert!, l.progress ?? 0);
    if (full || f.left === 1) return `${c.name} ${full ? 'waits to become' : 'becomes'} ${CONVERT_INTO[l.convert!]} ${full ? '' : 'this week '}in the ${PIT}: ${short}`;
  }
  return '';
}

// ------------------------------------------------------------ the week

/** A captive becomes a thrall or a merc (D-0857 point 8, D-1094 point 32 (8)): keeps identity, stars, skills (BASE levels and XP) and
 *  traits; its level stays its top skill (D-1094 point 33). D-1244: both drop Obedience (a thrall's skills are held by Terror alone: "when
 *  captive is turned into a thrall, obedience stop mattering") and the Pit lessons (the conversion was its one lesson). */
function convert(s: GameState, c: Merc, l: Lesson, ev: GameEvent[]): string {
  const ro = s.roster, to = l.convert!, thrall = to === 'thrall', over = manpowerWarn(s, thrall ? 'thrall' : 'merc'), t = findUnit(s, l.trainer);
  ro.pens = ro.pens.filter(x => x.id !== c.id);
  delete c.captive;
  delete c.obedience; delete c.mark; // FT-109: converting drops the Obedience done
  dropLessons(s, c.id);
  Object.assign(c, { thrall, level: topLevel(c), morale: 0, needs: {}, moraleLevel: 1, joined: s.week });
  c.hp = maxHp(c);
  if (thrall && !c.disposition && dispositionOf(c)) c.disposition = dispositionOf(c); // D-1103 point 1141: its disposition, stored as it becomes a thrall
  if (thrall) thrallRequest(s, c); // point 1388: asked at the lesson; again here only if no reply landed (none waits for a gagged one)
  else dropAiLines(c); // point 1388: a won-over merc drops the lines the AI wrote it as a thrall (the player's stay)
  (thrall ? ro.thralls : ro.mercs).push(c);
  houseUnit(s, c.id, thrall);
  tally(s, thrall ? 'enthrall' : 'winOver');
  const text = thrall ? `${t?.name ?? 'The Trainer'} made ${c.name} a thrall: in a cell (Lv ${c.level}, under Terror).${over ? ` ${over}` : ''}`
    : `${t?.name ?? 'The Trainer'} won ${c.name} over: a merc in a Dormitory bed (Lv ${c.level}, wage from next week).${over ? ` ${over}` : ''}`;
  ev.push({ t: thrall ? 'enthrall' : 'winOver', unit: c.id, text, ...(t ? { by: t.id } : {}) });
  return text;
}

/**
 * D-1188, D-1244 (End week, after the home work): each Pit conversion lesson that ran this week (its 'convert' line in `work`) gains
 * 1 / weeks of progress (a thrall: all of it); at 1 the captive converts into a free cell or room, else it waits. Report lines.
 */
export function convertWeek(s: GameState, work: WorkLine[], ev: GameEvent[]): string[] {
  const lines: string[] = [];
  for (const l of [...lessonsOf(s, PIT)]) {
    if (!l.convert) continue;
    const c = findCaptive(s, l.student), t = findUnit(s, l.trainer);
    if (!c) { delete l.convert; delete l.progress; delete l.weeks; continue; }
    if ((l.progress ?? 0) < 1 - EPS) {
      if (!work.some(w => w.note === 'convert' && w.unit === l.student && w.trainer === l.trainer)) { lines.push(`${PIT}: ${c.name}'s conversion did not run, so ${CONVERT_ING[l.convert]} made no progress.`); continue; }
      const f = convertForecast(s, c, t, l.convert, l.progress ?? 0);
      if (f.weeks == null) { lines.push(`${PIT}: ${c.name} is ${f.refused}; no progress this week.`); continue; }
      l.progress = Math.min(1, (l.progress ?? 0) + 1 / f.weeks);
      l.weeks = (l.weeks ?? 0) + 1;
      if (l.progress < 1 - EPS) { lines.push(`${PIT}: ${t?.name ?? 'The Trainer'} is winning ${c.name} over (${f.skill} work ${f.work} of Resistance ${f.need}): ${convertProgress(s, l).text}.`); continue; }
    }
    const short = convertShort(s, l.convert);
    if (short) {
      const text = `${PIT}: ${c.name} is ready to become ${CONVERT_INTO[l.convert]} but waits in the lesson: ${short}.`;
      ev.push({ t: 'info', text });
      lines.push(text);
      continue;
    }
    lines.push(convert(s, c, l, ev));
  }
  return lines;
}

// ------------------------------------------------------------ back to the pens (D-0857 point 1)

/** A thrall's way back to the pens (pb), on `pens` and the thrall's card. */
export function toPensChoices(s: GameState): Choice[] {
  if (s.phase !== 'plan') return [];
  const sc = s.screen, out: Choice[] = [];
  const thrallCard = sc.name === 'merc' && s.roster.thralls.find(t => t.id === sc.id);
  if ((sc.name === 'pens' || thrallCard) && freePens(s) > 0) {
    for (const t of thrallCard ? [thrallCard] : s.roster.thralls) out.push({
      id: `pb${idNum(t.id)}`, group: 'ward', cmd: { t: 'toPens', unit: t.id },
      label: `Send ${t.name} ${starText(unitStar(t))} back to the pens (free: keeps its skills and traits, a captive again, its Obedience to train again; frees its cell and ${P.base.thrallHousing} manpower)`,
    });
  }
  return out;
}

/** D-0857 point 1: a thrall back to the pens, free and at once: its skills and traits kept, Obedience from Lv 1 (D-1244: a thrall has none); its cell, Job, lessons and relic (D-1179: to the stock) freed. */
export function applyToPens(s: GameState, cmd: { t: 'toPens'; unit: string }, ev: GameEvent[]): void {
  const ro = s.roster, t = ro.thralls.find(x => x.id === cmd.unit);
  if (!t) return err(ev, 'No such thrall.');
  if (freePens(s) <= 0) return err(ev, 'No free pen.');
  evictUnit(s, t.id);
  const relic = ro.relics.find(r => r.holder === t.id);
  if (relic) { relic.holder = null; delete relic.given; }
  ro.thralls = ro.thralls.filter(x => x.id !== t.id);
  Object.assign(t, { thrall: false, captive: true, morale: 0, needs: {}, moraleLevel: 1, joined: s.week });
  t.obedience = 0; delete t.mark; // FT-109: its Obedience starts again at none, train only
  t.hp = maxHp(t);
  ro.pens.push(t);
  tally(s, 'toPens');
  ev.push({ t: 'toPens', unit: t.id, text: `${t.name} goes back to the pens (${ro.pens.length}/${ro.pens.length + freePens(s)}): a captive again, its skills and traits kept.${relic ? ` ${relic.name} goes back to the stock.` : ''}` });
}
