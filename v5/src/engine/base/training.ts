// engine/base/training.ts: the lessons of the Training Ground (a merc trainee) and the Training Pit (a captive or a thrall trainee), ONE
// rule for both (D-1094 points 30, 32 (1), 32 (2), 32 (5), 36a; D-1096 points 21 to 24, 40 to 44; design/captives.md section 3).
// - A building has one trainee at a time and one Trainer place; the tier-3 upgrade ("Trainer slot") opens a second Trainer place on the
//   same trainee. D-1103 point 1472 (the designer: "mercs/captives/thralls going on training ground / training pit should follow how they go
//   on quests, ie greyed out in their original workplaces"): a Trainer place is a lesson's slot, not a Job seat. The Trainer and the trainee
//   keep their Job seats; while their lesson runs both are away from them for the week (the seat idles, as a squad merc's does), and the
//   building's work is its teaching Trainers' (base/wp staffOf). The building's Trainer Job row stays as the places' count and the work's
//   rules (its slot upgrade, toggles and Effectiveness); nobody sits in it. Each Trainer has its own Lesson (the skill it teaches, a target level); two Trainers teach the
//   same skill or two, and their XP adds (D-1096 point 40).
// - A Trainer works at the skill it teaches (base/rules workJob: OBEDIENCE on Intimidation), and its lesson gives the trainee
//   P.training.xpPerWp skill XP a point of its work, stopping at the Trainer's own level in that skill (D-1094 point 32 (2)). The trainee's
//   caps hold as well (Morale or Terror, its star's soft cap; D-1244: Obedience caps nothing), through gainSkillXp.
// - FT-109 (D-1103 point 1661): the Pit converts a captive (below) or teaches a thrall its skills; it no longer trains a captive (the
//   Broker's Hall trains its Obedience). Thralls never learn Intimidation (D-1096 point 22). Any merc may take either building's Trainer
//   seat (D-1103 points 1054, 1056): it teaches the skills it is better at. D-1103 point 1095: a thrall too; a captive's conversion (make a
//   thrall, win over) stays a merc Trainer's.
// - The Trainer's week is teaching; both home Jobs idle that week. A lesson that cannot run pauses with a reason and charges nothing.
// - A unit is in one lesson at most, as the trainee or as a Trainer (point 1472).
// - D-1244 (D-1103 point 1056; was D-1188's tick on the Obedience lesson): a captive's conversion is a Pit lesson of its own (`convert`, no
//   skill taught): make a thrall (a Trainer holding Intimidation, at any level, works on it; 1 week) or win over as a merc (the Trainer works
//   on Leadership, D-1103 point 1060; roster/convert.ts: the old Warden formula on that work). While it runs it is the captive's one Pit lesson. No
//   upgrade opens it.
// Choice ids: on the Training Ground ('training' screen) tn<student> choose, tp<student>t<trainer>k<skill>l<target> pick, tx<trainer> stop,
// tt<trainer>l<target> retarget, tov back; on the Pens screen (the Pit) the same with a `p` in place of the `t` (pn pp px pt pov).
// Point 1472: `lesson` and `endLesson` are checked by their handler (engine/index OUTSIDE_CHOICES, as giveRelic): the GUI's Train rows
// start any lesson the rules allow without an engine picker step; the text UI's picker lists each skill's best Trainers.
// D-1244: pp<captive>t<trainer>th / wo a conversion lesson (make a thrall / win over; also on the Pens list with the best Trainer for
// each, the captive cards' buttons).
// Student and trainer numbers are their id numbers; skill numbers ALL_SKILLS' places (1-based), 0 for Obedience.

import { P } from '../params';
import { ALL_SKILLS, JOBS, type SkillName } from '../data';
import type { BaseCommand, Choice, Convert, GameEvent, GameState, Lesson, Merc, WorkLine } from '../types';
import { CONVERT_ING, OBEDIENCE, baseLevel, laidUp, convertForecast, convertProgress, convertShort, convertText, convertTrainer, convertTrainers, lessonWeeks, skillCap, skillCapWhy, skillStateOf, teacherSkill } from '../roster';
import { manpowerWarn } from './manpower';
import { thrallRequest } from '../text';
import { allUnits, err, findUnit, idNum, info, round1, squadLack } from '../util';
import { loanedOut } from '../contracts/read';
import { activeNodes, activeSlots, canWork, jobsOf } from './rules';
import { workerWp } from './wp';

/**
 * D-1103 point 1088 (the designer: "training grounds training should use the target's next week's morale cap, if any"): a lesson reads the
 * trainee's cap at its Morale (Terror) after this week, as the week sets it (resolveWeek step 5) before it pays the lesson's XP (step 7);
 * the current one only inside that projection itself (no recursion) or when no projection can be made.
 */
let projecting = false;
/** week/views registers previewMorale here (a direct import would make a module cycle: week imports base). */
let project: ((s: GameState) => Record<string, number>) | null = null;
export const setMoraleProjector = (f: (s: GameState) => Record<string, number>): void => { project = f; };
const nextMoraleOf = new WeakMap<GameState, Record<string, number>>();
function nextMorale(s: GameState): Record<string, number> | null {
  if (projecting || !project) return null;
  let m = nextMoraleOf.get(s);
  if (!m) { projecting = true; try { m = project(s); } catch { m = {}; } finally { projecting = false; } nextMoraleOf.set(s, m); }
  return m;
}
/** resolveWeek's first step: next week's Morale read once from the plan, before the week changes the state it reads (point 1088). */
export function seedNextMorale(s: GameState): void { nextMoraleOf.delete(s); nextMorale(s); }
/** The trainee as next week's Morale finds it (its own object when none is projected). */
const atNextWeek = (s: GameState, m: Merc): Merc => { const nm = nextMorale(s)?.[m.id]; return nm == null || nm === m.morale ? m : { ...m, morale: nm }; };
/** A lesson's cap: the trainee's skill cap at next week's Morale (Terror). */
export const lessonCap = (s: GameState, m: Merc, skill: string): number => Math.max(skillCap(m, skill), skillCap(atNextWeek(s, m), skill)); // the higher of now and next week (Claude's: a rise lifts a lesson at once; a fall never blocks one the week would still pay)

export const TRAINING = 'Training Ground';
const PIT = 'Training Pit'; // roster's PIT (a local copy: roster imports base, so its const is not ready when this module loads)
/** The two lesson buildings, the same rule (D-1096 point 40). */
export const LESSON_BUILDINGS = [TRAINING, PIT] as const;
const PREFIX: Record<string, string> = { [TRAINING]: 't', [PIT]: 'p' };
/** Where a building's lessons are set: the Training Ground's screen, the Pens (the Pit's trainees live there). */
// the designer, 2026-12-17 ("training pit, training ground, and pens each have their own pages"): the Pit's lessons on its own 'pit' screen
export const lessonScreen = (building: string): 'training' | 'pit' => (building === PIT ? 'pit' : 'training');

// ------------------------------------------------------------ reads

export const lessonsOf = (s: GameState, building?: string): Lesson[] => (s.base.lessons ?? []).filter(l => !building || l.building === building);
/** The lessons a unit takes as the trainee (one building's). */
export const lessonsFor = (s: GameState, student: string): Lesson[] => lessonsOf(s).filter(l => l.student === student);
/** A unit's first lesson as the trainee (the screens' one line), or as a Trainer with `asTrainer`. */
export const lessonFor = (s: GameState, unit: string, asTrainer = false): Lesson | undefined => lessonsOf(s).find(l => (asTrainer ? l.trainer : l.student) === unit);
/** The building's trainee now (its lessons' student), or null. */
export const traineeOf = (s: GameState, building: string): string | null => lessonsOf(s, building)[0]?.student ?? null;
/** The unit, wherever it lives: a merc, a thrall, or a captive in the pens. */
const unitAt = (s: GameState, id: string): Merc | undefined => findUnit(s, id) ?? s.roster.pens?.find(c => c.id === id);

/** Point 1472: the building's Trainers, its lessons' Trainers in lesson order (each once; away or not). */
export function trainersOf(s: GameState, building: string = TRAINING): Merc[] {
  return [...new Set(lessonsOf(s, building).map(l => l.trainer))].map(id => findUnit(s, id)).filter((m): m is Merc => !!m);
}
/** D-1096 point 40: the Trainer places a building runs now (1; 2 with its tier-3 "Trainer slot" upgrade). */
export const trainerPlaces = (s: GameState, building: string): number => { const b = s.base.buildings[building]; return b ? activeSlots(activeNodes(s, b), 0, building) : 0; };
/** The Trainer places the upgrade would still add (the GUI's locked place). */
export const trainerPlacesLocked = (s: GameState, building: string): number => Math.max(0, (JOBS[building]?.[0]?.max ?? 1) - trainerPlaces(s, building));
/** Does the unit teach a lesson (either building)? */
export const isTrainer = (s: GameState, unit: string): boolean => lessonsOf(s).some(l => l.trainer === unit);
/** The building whose Trainer the unit is (null if none). */
export const trainerAt = (s: GameState, unit: string): string | null => lessonsOf(s).find(l => l.trainer === unit)?.building ?? null;
/** Point 1472: is the unit in a lesson, as the trainee or a Trainer? */
export const inLesson = (s: GameState, unit: string): boolean => lessonsOf(s).some(l => l.student === unit || l.trainer === unit);
/**
 * Point 1472: who may teach `student` at `building` now: any merc or thrall the Trainer Job takes (canWork: not a captive, not laid up),
 * not the student, in no other lesson (a trainee anywhere, or a Trainer at the other building). The building's own Trainers stay in (a
 * new lesson there replaces theirs). Away units stay in too: their lesson pauses while they are away.
 */
export function trainerCandidates(s: GameState, building: string, student?: string): Merc[] {
  const j = JOBS[building]?.[0];
  if (!j || !s.base.buildings[building]) return [];
  const busy = (m: Merc): boolean => lessonsOf(s).some(l => l.student === m.id || (l.trainer === m.id && l.building !== building));
  return allUnits(s).filter(m => m.id !== student && canWork(m, j) && !busy(m));
}
/** The pace rule in words, for the screens' tips. */
export const paceRule = (): string => `Each lesson gives ${P.training.xpPerWp} skill XP a week per point of its Trainer's work`;

/** Who may be a building's trainee: the Training Ground's mercs (not a Trainer, not locked); the Pit's captives in the pens and the thralls. */
export function studentsOf(s: GameState, building: string = TRAINING): Merc[] {
  const ok = (m: Merc): boolean => !lessonsOf(s).some(l => l.trainer === m.id) && !laidUp(m); // D-1103 point 1422: a laid-up unit takes no lesson; point 1472: a Trainer teaches
  return building === PIT ? [...(s.roster.pens ?? []), ...s.roster.thralls].filter(ok) : s.roster.mercs.filter(ok);
}

/** Who is away this week: a full squad on the quest (End week sends only a full one) and the mercs on a Merc loan (D-0405). */
export function awayNow(s: GameState): string[] {
  const plan = s.quest.plan, q = s.quest.board.find(x => x.id === plan.quest);
  const squad = s.phase === 'plan' && q && !squadLack(s, q.size) ? plan.squad : [];
  return [...squad, ...loanedOut(s).filter(u => !squad.includes(u))];
}

/** A Trainer's work in WP a week teaching `skill` (it works at the skill it teaches, D-1094 point 32; toggles not counted): workerWp, as
 *  if it held the building's Trainer Job (point 1472: it keeps its own seat). */
export function trainerOutput(s: GameState, trainer: Merc, skill: string, building: string = TRAINING): number {
  return workerWp(s, trainer, building, 0, teacherSkill(skill));
}

/** The buildings where the unit holds a worker Job: the home Job a lesson idles for the week (D-0405). */
export function homeJobsOf(s: GameState, unit: string): string[] {
  return Object.values(s.base.buildings).filter(b => b.jobs.some((j, k) => jobsOf(b.name)[k]?.kind === 'worker' && j.workers.includes(unit))).map(b => b.name);
}
/** "idles Mess Hall": what a lesson costs the base this week (empty when the unit has no worker Job). */
export const idlesText = (s: GameState, unit: string): string => { const h = homeJobsOf(s, unit); return h.length ? `idles ${h.join(', ')}` : ''; };
/** A Patient resting in the Infirmary keeps healing: a lesson never takes the Patient Job (the injury comes first). */
const isPatient = (s: GameState, unit: string): boolean => Object.values(s.base.buildings).some(b => b.jobs.some((j, k) => jobsOf(b.name)[k]?.kind === 'patient' && j.workers.includes(unit)));

export interface LessonStatus {
  teaching: boolean;       // it runs this week
  reason: string;          // when paused: why (ready line); '' when teaching
  level: number;           // the trainee's BASE level in the skill now
  trainerLevel: number;    // the Trainer's BASE level in the skill it teaches with (0 if none)
  goal: number;            // what this week's lesson aims at: the target held to the Trainer's level
  reach: number;           // how far the trainee can get now: the goal held to its caps (Morale or Terror)
  wp: number;              // the Trainer's work (preview: toggles not counted)
  xpWeek: number;          // raw skill XP a week (before the star-cap cut)
  weeks: number | null;    // weeks to the goal, by the real rules; null: never (capped)
}

/** Why a lesson's two units cannot meet this week ('' when they can): the building, the Trainer places, one trainee, away, resting. */
function seatReason(s: GameState, l: Lesson, student: Merc, trainer: Merc | undefined, away: string[]): string {
  const b = s.base.buildings[l.building];
  if (!b) return `no ${l.building}`;
  if (b.eff <= 0) return `the ${l.building} is dark (Prestige short)`;
  if (!trainer) return 'the Trainer has left the company';
  if (trainersOf(s, l.building).findIndex(t => t.id === trainer.id) >= trainerPlaces(s, l.building)) return `only ${trainerPlaces(s, l.building)} Trainer place now (the second is dark)`; // point 1472
  if (lessonsOf(s, l.building).some(x => x.student !== l.student)) return 'one trainee at a time';
  if (away.includes(trainer.id)) return `${trainer.name} is away ${loanedOut(s).includes(trainer.id) ? 'on loan' : 'on the quest'}`;
  if (away.includes(student.id)) return `${student.name} is away ${loanedOut(s).includes(student.id) ? 'on loan' : 'on the quest'}`;
  if (laidUp(trainer)) return `${trainer.name} is laid up`;
  if (isPatient(s, trainer.id)) return `${trainer.name} is resting in the Infirmary`;
  if (isTrainer(s, student.id)) return `${student.name} is a Trainer: a Trainer's week is teaching`;
  if (isPatient(s, student.id)) return `${student.name} is resting in the Infirmary`;
  return '';
}

/** D-1244: a conversion lesson as the week would play it: it teaches no skill (level, goal and XP 0); `weeks` the conversion's weeks left. */
function convertStatus(s: GameState, l: Lesson, away: string[]): LessonStatus {
  const student = unitAt(s, l.student), trainer = findUnit(s, l.trainer);
  const f = student?.captive ? convertForecast(s, student, trainer, l.convert!, l.progress ?? 0) : null;
  const base = { level: 0, trainerLevel: trainer && f?.skill ? baseLevel(trainer, f.skill) : 0, goal: 0, reach: 0, wp: f?.work ?? 0, xpWeek: 0 };
  const pause = (reason: string): LessonStatus => ({ teaching: false, reason, ...base, weeks: null });
  if (!student || !f) return pause('the trainee is no longer a captive');
  const why = seatReason(s, l, student, trainer, away);
  if (why) return pause(why);
  if (f.refused) return pause(f.refused);
  return { teaching: true, reason: '', ...base, weeks: f.left };
}

/** One lesson as the week would play it. `away`: the ids on the quest (default: this plan's squad). */
export function lessonStatus(s: GameState, l: Lesson, away: string[] = awayNow(s), withWeeks = true): LessonStatus {
  if (l.convert) return convertStatus(s, l, away);
  const student = unitAt(s, l.student), trainer = findUnit(s, l.trainer), tk = teacherSkill(l.skill);
  const level = student ? baseLevel(student, l.skill) : 0, trainerLevel = trainer ? baseLevel(trainer, tk) : 0;
  const goal = Math.min(l.target, trainerLevel);
  const b = s.base.buildings[l.building], wp = b && trainer ? trainerOutput(s, trainer, l.skill, l.building) : 0, xpWeek = P.training.xpPerWp * wp;
  const reach = student ? Math.min(goal, Math.max(level, lessonCap(s, student, l.skill))) : goal;
  const pause = (reason: string): LessonStatus => ({ teaching: false, reason, level, trainerLevel, goal, reach, wp, xpWeek, weeks: null });
  if (!student || !skillStateOf(student, l.skill)) return pause('the trainee no longer holds the skill');
  const why = seatReason(s, l, student, trainer, away);
  if (why || !trainer) return pause(why);
  if (level >= l.target) return pause(`target reached (Lv ${l.target}): stop it or set a higher target`);
  if (trainerLevel <= level) return pause(`Trainer too low: ${trainer.name} has ${tk} ${trainerLevel || 'none'}, ${student.name} is at ${level}`);
  if (level >= lessonCap(s, student, l.skill)) return pause(`skill capped at Lv ${lessonCap(s, student, l.skill)} (${skillCapWhy(atNextWeek(s, student), l.skill)} after this week, now ${skillCapWhy(student, l.skill)})`);
  return { teaching: true, reason: '', level, trainerLevel, goal, reach, wp, xpWeek, weeks: withWeeks ? lessonWeeks(student, l.skill, reach, xpWeek) : null };
}

/** The lessons that run this week, with their status (`away`: the squad). */
export function activeLessons(s: GameState, away: string[] = awayNow(s)): { lesson: Lesson; st: LessonStatus }[] {
  return lessonsOf(s).map(lesson => ({ lesson, st: lessonStatus(s, lesson, away, false) })).filter(x => x.st.teaching);
}
/** The units whose home Job idles this week (D-0405: a taught trainee's week is the lesson; point 1472: its Trainer's too). */
export const taughtStudents = (s: GameState, away: string[]): Set<string> => new Set(activeLessons(s, away).flatMap(x => [x.lesson.student, x.lesson.trainer]));
/** Point 1472: each building's teaching Trainers this week (each once, in lesson order): its work's staff (base/wp staffOf). */
export function teachingTrainers(s: GameState, away: string[]): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const { lesson } of activeLessons(s, away)) { const t = (out[lesson.building] ??= []); if (!t.includes(lesson.trainer)) t.push(lesson.trainer); }
  return out;
}

/** "3 weeks", "99+ weeks", "never (capped)": a lesson's time to its goal. */
export function weeksText(weeks: number | null): string {
  if (weeks == null) return 'never (capped)';
  if (weeks > P.training.previewWeeks) return `${P.training.previewWeeks}+ weeks`;
  return weeks === 1 ? '1 week' : `${weeks} weeks`;
}

/** When the trainee's own caps stop a lesson short of its goal: " (then capped at Lv 2: Morale 0 supports Lv 2)". */
export function capNote(student: Merc, goal: number, skill?: string): string {
  return skillCap(student, skill) < goal ? ` (then capped at Lv ${skillCap(student, skill)}: ${skillCapWhy(student, skill)})` : '';
}
/** A lesson as one line for the screens and the report. */
export function lessonLine(s: GameState, l: Lesson): string {
  const student = unitAt(s, l.student), trainer = findUnit(s, l.trainer), st = lessonStatus(s, l);
  if (l.convert) { // D-1244: a conversion lesson
    const f = student?.captive ? convertForecast(s, student, trainer, l.convert, l.progress ?? 0) : null;
    const head = `${student?.name ?? l.student}: ${CONVERT_ING[l.convert]} with ${trainer?.name ?? l.trainer}${f?.skill ? ` (works ${f.skill}, work ${f.work}${l.convert === 'merc' ? ` of Resistance ${f.need}` : ''})` : ''}`;
    return st.teaching ? `${head} · ${convertProgress(s, l).text}` : `${head} · PAUSED: ${st.reason}`;
  }
  const head = `${student?.name ?? l.student}: ${l.skill} Lv ${st.level} → ${l.target} from ${trainer?.name ?? l.trainer}`, idle = idlesText(s, l.student);
  return st.teaching ? `${head} · +${round1(st.xpWeek)} XP a week${idle ? ` · ${idle}` : ''}${st.goal < l.target ? ` (stops at Lv ${st.goal}, the Trainer's level)` : ''} · ${weeksText(st.weeks)} to Lv ${st.reach}${student ? capNote(atNextWeek(s, student), st.goal, l.skill) : ''}`
    : `${head} · PAUSED: ${st.reason}`;
}

// ------------------------------------------------------------ the week

/** The trainee lines of the week: one per teaching lesson, its Trainer's work (its share of the building's) as the line's WP. D-1244: a
 *  conversion's line is a 'convert' note with no skill (the captive learns nothing; convertWeek reads it). */
export function lessonLines(s: GameState, building: string, present: Merc[], powers: number[], out: number, away: string[]): WorkLine[] {
  const raw = powers.reduce((a, x) => a + x, 0);
  return activeLessons(s, away).filter(x => x.lesson.building === building).flatMap(({ lesson, st }) => {
    const i = present.findIndex(m => m.id === lesson.trainer);
    if (i < 0 || raw <= 0) return [];
    const wp = out * (powers[i]! / raw);
    if (lesson.convert) return [{ unit: lesson.student, building, job: 'Student', wp, made: {}, note: 'convert', trainer: lesson.trainer }];
    return [{ unit: lesson.student, building, job: 'Student', wp, made: {}, note: 'lesson', skill: lesson.skill, trainer: lesson.trainer, target: st.goal }];
  });
}

/** Report lines for the week's lessons (after the XP): who learned what, who finished, who is paused and why. */
export function lessonSummary(s: GameState, work: WorkLine[], away: string[]): string[] {
  const out: string[] = [], taught = new Set(work.filter(w => w.note === 'lesson').map(w => `${w.unit}:${w.trainer}`));
  for (const l of lessonsOf(s)) {
    const student = unitAt(s, l.student), trainer = findUnit(s, l.trainer);
    if (!student || l.convert) continue; // D-1244: a conversion's lines are convertWeek's
    const lvl = baseLevel(student, l.skill), st = lessonStatus(s, l, away);
    if (taught.has(`${l.student}:${l.trainer}`)) {
      out.push(`Lesson: ${student.name} learns ${l.skill} from ${trainer?.name ?? '?'} (Lv ${lvl}, target ${l.target}${st.teaching ? `, ${weeksText(st.weeks)} left` : st.reason ? `; ${st.reason}` : ''}).`);
    } else if (!st.teaching && !st.reason.startsWith('target reached')) out.push(`Lesson paused: ${student.name}'s ${l.skill} from ${trainer?.name ?? '?'} (${st.reason}).`);
  }
  return out;
}

/** One short clause for the End week choice: how many lessons run and why the rest pause. */
export function lessonNote(s: GameState): string | null {
  const ls = lessonsOf(s);
  if (!ls.length) return null;
  const sts = ls.map(l => ({ l, st: lessonStatus(s, l, awayNow(s), false) })), run = sts.filter(x => x.st.teaching).length, off = sts.filter(x => !x.st.teaching && !x.st.reason.startsWith('target reached'));
  const idles = [...new Set(sts.filter(x => x.st.teaching).flatMap(x => [x.l.student, x.l.trainer]))].flatMap(id => { const h = homeJobsOf(s, id); return h.length ? [`${unitAt(s, id)?.name} idles ${h.join(', ')}`] : []; });
  return `Lessons: ${run} teaching${idles.length ? ` (${idles.join('; ')})` : ''}${off.length ? `, ${off.length} paused (${off.slice(0, 2).map(x => `${unitAt(s, x.l.student)?.name}: ${x.st.reason}`).join('; ')}${off.length > 2 ? '; …' : ''})` : ''}`;
}

/** Take a unit's lessons out (it died, was dismissed, sold or converted): as trainee or Trainer. */
/**
 * D-1103 point 1110 (the designer: "once training pit/ground is finished, both trainer/trianee should be unasignd band become idle"): after
 * the week's XP, a skill lesson whose trainee reached its goal (the target, or the Trainer's own level when that is lower) ends. Point 1472:
 * nobody left a seat, so both are back at work in their own seats next week. Report lines.
 */
export function endFinishedLessons(s: GameState, _before: readonly Lesson[] = []): string[] {
  const lines: string[] = [], ended: Lesson[] = [];
  for (const l of [...lessonsOf(s)]) {
    if (l.convert) continue;
    const student = unitAt(s, l.student), trainer = findUnit(s, l.trainer);
    if (!student || !trainer) continue;
    const lvl = baseLevel(student, l.skill), goal = Math.min(l.target, baseLevel(trainer, teacherSkill(l.skill)));
    if (lvl < goal) continue;
    ended.push(l);
    lines.push(`Lesson done: ${student.name} reaches ${l.skill} ${lvl} (taught by ${trainer.name}); both are back at work next week.`);
  }
  s.base.lessons = (s.base.lessons ?? []).filter(l => !ended.includes(l));
  return lines;
}

export function dropLessons(s: GameState, unit: string): void {
  if (s.base.lessons) s.base.lessons = s.base.lessons.filter(l => l.student !== unit && l.trainer !== unit);
}

// ------------------------------------------------------------ choices (the 'training' screen; the Pit's on the 'pens' screen)

const skillNo = (k: string): number => (k === OBEDIENCE ? 0 : ALL_SKILLS.indexOf(k as SkillName) + 1);
/** The skills a trainee may learn at a building: its held skills (a merc's; a thrall's without Intimidation, D-1096 point 22). FT-109 (D-1103
 *  point 1661): a captive learns nothing at the Pit (it is converted there, or trained by the Broker's Hall). */
export function learnable(student: Merc, building: string): string[] {
  if (student.captive) return [];
  return (Object.keys(student.skills) as SkillName[]).filter(k => building === TRAINING || k !== 'Intimidation').sort((a, b) => ALL_SKILLS.indexOf(a) - ALL_SKILLS.indexOf(b));
}
/** Skills a Trainer could teach a trainee now: the trainee may learn it and the Trainer's level in the skill it teaches with is above the trainee's. */
export function teachable(student: Merc, trainer: Merc, building: string = TRAINING): string[] {
  return learnable(student, building).filter(k => !(trainer.thrall && k === OBEDIENCE) && baseLevel(trainer, teacherSkill(k)) > baseLevel(student, k)); // D-1103 point 1095: a thrall teaches all but Obedience
}

/** The lesson a pick would make, previewed: the weekly XP and the weeks to its goal, by the same rules the week plays. */
export function previewOf(s: GameState, building: string, student: Merc, trainer: Merc, skill: string, target: number): LessonPreview {
  const wp = trainerOutput(s, trainer, skill, building), xpWeek = P.training.xpPerWp * wp, goal = Math.min(target, baseLevel(trainer, teacherSkill(skill)));
  const reach = Math.min(goal, Math.max(baseLevel(student, skill), lessonCap(s, student, skill)));
  return { building, skill, from: baseLevel(student, skill), target, goal, reach, trainer: trainer.id, wp: round1(wp), xpWeek: round1(xpWeek), weeks: lessonWeeks(student, skill, reach, xpWeek), cap: capNote(atNextWeek(s, student), goal, skill).trim(), idles: [idlesText(s, student.id), idlesText(s, trainer.id)].filter(Boolean).join('; ') };
}
/** A lesson pick's preview (the choices' and the GUI's Train rows'). */
export type LessonPreview = { building: string; skill: string; from: number; target: number; goal: number; reach: number; trainer: string; wp: number; xpWeek: number; weeks: number | null; cap: string; idles: string };

/**
 * Point 1472 (the designer: "i just want to train a captive in a certain skill very hard"): the Trainers who could teach `student` `skill` at
 * `building` now, best first: the fewest weeks to the highest target each can reach (its own level in the skill it teaches with, above the
 * trainee's), a Trainer at home before one away, then the higher target. Each with its top target's preview. The GUI's Train rows and the
 * text UI's picker read it.
 */
export function teachersFor(s: GameState, building: string, student: Merc, skill: string): { trainer: Merc; pv: LessonPreview; away: boolean }[] {
  const away = new Set(awayNow(s)), from = baseLevel(student, skill);
  if (!learnable(student, building).includes(skill)) return [];
  return trainerCandidates(s, building, student.id)
    .filter(t => !(t.thrall && skill === OBEDIENCE) && baseLevel(t, teacherSkill(skill)) > from)
    .map(t => ({ trainer: t, pv: previewOf(s, building, student, t, skill, baseLevel(t, teacherSkill(skill))), away: away.has(t.id) }))
    .sort((a, b) => Number(a.away) - Number(b.away) || (a.pv.weeks ?? 1e9) - (b.pv.weeks ?? 1e9) || b.pv.target - a.pv.target || a.trainer.id.localeCompare(b.trainer.id));
}
/** Point 1472: can anyone free teach `m` a skill at `building` now (no previews: the screens' quick test)? */
export function canLearnHere(s: GameState, building: string, m: Merc): boolean {
  const ts = trainerCandidates(s, building, m.id);
  return learnable(m, building).some(k => ts.some(t => !(t.thrall && k === OBEDIENCE) && baseLevel(t, teacherSkill(k)) > baseLevel(m, k)));
}
/** Point 1472: why nobody can teach `student` `skill` here now ('' when someone can): the line on a locked Train row. */
export function noTeacherWhy(s: GameState, building: string, student: Merc, skill: string): string {
  if (!s.base.buildings[building]) return `build the ${building}`;
  if (!learnable(student, building).includes(skill)) return `${student.name} cannot learn ${skill} here`;
  if (teachersFor(s, building, student, skill).length) return '';
  const top = Math.max(0, ...trainerCandidates(s, building, student.id).filter(t => !(t.thrall && skill === OBEDIENCE)).map(t => baseLevel(t, teacherSkill(skill))));
  return top ? `nobody free is above Lv ${baseLevel(student, skill)} in ${teacherSkill(skill)} (best: Lv ${top})` : `nobody free has ${teacherSkill(skill)}`;
}
/** Point 1472: what starting a lesson for `student` with `trainer` would end, in words ('' for nothing): the building's other trainee's lessons, a place's lesson, its conversion. */
export function replacesText(s: GameState, building: string, student: string, trainer: string, convert?: Convert): string {
  const cur = traineeOf(s, building), name = (id: string): string => unitAt(s, id)?.name ?? '?';
  if (cur && cur !== student) return `replaces ${name(cur)}'s lesson (one trainee at a time)`;
  const mine = lessonsOf(s, building).filter(l => l.student === student);
  if (convert) return mine.some(l => !(l.trainer === trainer && l.convert === convert)) ? `in place of ${name(student)}'s other lessons (a conversion is its one lesson)` : '';
  const conv = mine.find(l => l.convert);
  if (conv) return `ends ${name(student)}'s ${CONVERT_ING[conv.convert!]} (its progress is lost)`;
  const kept = mine.filter(l => l.trainer !== trainer);
  if (kept.length >= trainerPlaces(s, building)) return `replaces ${name(kept[0]!.trainer)}'s lesson (${trainerPlaces(s, building)} Trainer place${trainerPlaces(s, building) > 1 ? 's' : ''})`;
  return '';
}

const TICK: Record<Convert, string> = { thrall: 'th', merc: 'wo' };
/** D-1244: a conversion in words, with its preview: "makes NAME a thrall when the lesson week runs (1 week; NAME works Intimidation)", its housing, manpower. */
function convertWords(s: GameState, c: Merc, t: Merc, to: Convert): { text: string; pv: Record<string, unknown> } | null {
  const f = convertForecast(s, c, t, to);
  if (f.refused) return null;
  const room = convertShort(s, to), over = manpowerWarn(s, to);
  const text = `${to === 'thrall' ? `makes ${c.name} a thrall when the lesson week runs (1 week; ${t.name} works ${f.skill})` : `wins ${c.name} over as a merc (${convertText(f)}: ${t.name}'s ${f.skill} work ${f.work} of Resistance ${f.need})`}${room ? `; now ${room}` : ''}${over ? `. ${over}` : ''}`;
  return { text, pv: { building: PIT, convert: to, skill: f.skill, trainer: t.id, convertWeeks: f.left, work: f.work, need: f.need, room, over } };
}
/** D-1244 (D-1103 point 1056): the conversion lessons Trainer `t` could give captive `c` (make a thrall needs Intimidation; win over any Trainer), a running one left out. */
function convertChoices(s: GameState, c: Merc, t: Merc): Choice[] {
  const out: Choice[] = [];
  if (t.id === c.id || !c.captive) return out;
  for (const to of ['thrall', 'merc'] as const) {
    if (lessonsOf(s, PIT).some(l => l.student === c.id && l.trainer === t.id && l.convert === to)) continue; // already running
    const w = convertWords(s, c, t, to);
    if (!w) continue;
    const rep = replacesText(s, PIT, c.id, t.id, to);
    out.push({
      id: `pp${idNum(c.id)}t${idNum(t.id)}${TICK[to]}`, group: 'lesson',
      label: `${t.name} ${w.text}${rep ? `; ${rep}` : ''}`,
      cmd: { t: 'lesson', building: PIT, student: c.id, trainer: t.id, skill: w.pv.skill as string, target: 0, convert: to }, preview: w.pv,
    });
  }
  return out;
}

/** The open screen's building for lessons: the Training Ground on 'training', the Pit on 'pit' (and on 'pens' for a captive card's
 *  Make a thrall / Win over, and on its card). */
function screenBuilding(s: GameState): string | null {
  const sc = s.screen;
  if (sc.name === 'training') return s.base.buildings[TRAINING] ? TRAINING : null;
  if ((sc.name === 'pit' || sc.name === 'pens' || (sc.name === 'building' && sc.id === PIT)) && s.base.buildings[PIT]) return PIT;
  return null;
}

/** The text UI's picker: each skill's best Trainers listed (point 1472: up to this many a skill, each at its top target). */
const PICK_TRAINERS = 3;

/** Choices on a lesson screen: the overview (stop, retarget, pick a trainee) and, with a trainee's id, the lesson picker. */
export function trainingChoices(s: GameState): Choice[] {
  const building = screenBuilding(s);
  if (!building || s.phase !== 'plan') return [];
  const x = PREFIX[building]!, scr = lessonScreen(building), out: Choice[] = [];
  const pickedId = s.screen.name === scr ? s.screen.id : undefined, picked = pickedId ? studentsOf(s, building).find(m => m.id === pickedId) : undefined;
  const cur = traineeOf(s, building);
  if (picked) {
    out.push({ id: `${x}ov`, label: `Back to the ${building}`, group: 'open', cmd: { t: 'open', screen: scr } });
    for (const k of learnable(picked, building)) {
      for (const { trainer: t, pv } of teachersFor(s, building, picked, k).slice(0, PICK_TRAINERS)) {
        const rep = replacesText(s, building, picked.id, t.id);
        out.push({
          id: `${x}p${idNum(picked.id)}t${idNum(t.id)}k${skillNo(k)}l${pv.target}`, group: 'lesson',
          label: `${t.name} teaches ${picked.name} ${k} Lv ${pv.from} → ${pv.target} (+${pv.xpWeek} XP a week, ${weeksText(pv.weeks)}${pv.cap ? ' ' + pv.cap : ''}${pv.idles ? `; ${pv.idles}` : ''})${rep ? `; ${rep}` : ''}`,
          cmd: { t: 'lesson', building, student: picked.id, trainer: t.id, skill: k, target: pv.target }, preview: pv,
        });
      }
    }
    // D-1244: its conversion, a lesson of its own; point 1514 (the designer: "i cant swap trainer for convert to thrall"): with every
    // Trainer who could give it, best first (convertTrainers), so a running one's Trainer can be swapped (its progress kept)
    if (building === PIT && picked.captive) for (const to of ['thrall', 'merc'] as const) {
      for (const t of convertTrainers(s, to, picked.id)) out.push(...convertChoices(s, picked, t).filter(ch => (ch.cmd as { convert?: Convert }).convert === to));
    }
    return out;
  }
  for (const l of lessonsOf(s, building)) {
    const student = unitAt(s, l.student), trainer = findUnit(s, l.trainer);
    if (!student || !trainer) continue;
    const n = idNum(trainer.id);
    out.push({ id: `${x}x${n}`, label: l.convert ? `Stop ${trainer.name} ${l.convert === 'thrall' ? `making ${student.name} a thrall` : `winning ${student.name} over`} (the progress is lost)` : `Stop ${trainer.name}'s ${l.skill} lesson to ${student.name}`, group: 'lesson', cmd: { t: 'endLesson', building, trainer: l.trainer } });
    if (!l.convert) {
      for (let L = baseLevel(student, l.skill) + 1; L <= baseLevel(trainer, teacherSkill(l.skill)); L++) {
        if (L === l.target) continue;
        const pv = previewOf(s, building, student, trainer, l.skill, L);
        out.push({ id: `${x}t${n}l${L}`, label: `Set ${student.name}'s ${l.skill} target from ${trainer.name} to Lv ${L} (${weeksText(pv.weeks)}${pv.cap ? ' ' + pv.cap : ''})`, group: 'lesson', cmd: { t: 'lesson', building, student: l.student, trainer: l.trainer, skill: l.skill, target: L }, preview: pv });
      }
    }
  }
  // D-1188 (point 775: plain for a new player), D-1244: each captive's quick conversions with the best Trainer for each (the Pens cards' buttons)
  if (building === PIT) for (const c of studentsOf(s, PIT).filter(m => m.captive)) for (const to of ['thrall', 'merc'] as const) {
    const t = convertTrainer(s, to, c.id);
    if (t) out.push(...convertChoices(s, c, t).filter(ch => (ch.cmd as { convert?: Convert }).convert === to));
  }
  for (const m of studentsOf(s, building)) {
    if (!canLearnHere(s, building, m) && !(building === PIT && m.captive && (convertTrainer(s, 'thrall', m.id) || convertTrainer(s, 'merc', m.id)))) continue;
    out.push({ id: `${x}n${idNum(m.id)}`, label: `${m.id === cur ? 'Change' : 'Choose'} a lesson for ${m.name}${cur && cur !== m.id ? ` (in place of ${unitAt(s, cur)?.name}: one trainee at a time)` : ''}`, group: 'open', cmd: { t: 'open', screen: scr, id: m.id } });
  }
  return out;
}

/** Apply a lesson command. Point 1472: checked here in full (OUTSIDE_CHOICES): the GUI starts any lesson the rules allow. */
export function applyLessonCommand(s: GameState, cmd: Extract<BaseCommand, { t: 'lesson' | 'endLesson' }>, ev: GameEvent[]): void {
  s.base.lessons ??= [];
  if (s.phase !== 'plan') return err(ev, 'Lessons are set while planning the week.');
  if (cmd.t === 'endLesson') {
    const l = lessonsOf(s, cmd.building).find(x => x.trainer === cmd.trainer);
    if (!l) return err(ev, 'That Trainer has no lesson.');
    s.base.lessons = s.base.lessons.filter(x => x !== l);
    const who = unitAt(s, l.student)?.name ?? 'the captive';
    return info(ev, `${findUnit(s, cmd.trainer)?.name} stops ${l.convert ? `${l.convert === 'thrall' ? `making ${who} a thrall` : `winning ${who} over`} (its progress is lost)` : `the ${l.skill} lesson`}.`);
  }
  if (!s.base.buildings[cmd.building] || !LESSON_BUILDINGS.includes(cmd.building as typeof TRAINING)) return err(ev, `No ${cmd.building}.`);
  if (cmd.trainer === cmd.student) return err(ev, 'Nobody teaches themselves.');
  const student = studentsOf(s, cmd.building).find(m => m.id === cmd.student), trainer = trainerCandidates(s, cmd.building, cmd.student).find(t => t.id === cmd.trainer);
  if (!student) return err(ev, cmd.building === PIT ? 'Only captives and thralls train at the Pit (not a Trainer, not laid up).' : 'Only mercs train at the Training Ground (not a Trainer, not laid up).');
  if (!trainer) { const u = findUnit(s, cmd.trainer); return err(ev, u ? `${u.name} cannot teach now (a captive, laid up, or in another lesson).` : 'No such Trainer.'); }
  const scr = lessonScreen(cmd.building);
  const back = (): void => { if (s.screen.name === scr && s.screen.id) s.screen = { name: scr, ...(s.screen.from ? { from: s.screen.from } : {}) }; };
  // D-1244 (D-1103 point 1056): a captive's conversion, a Pit lesson of its own and, while it runs, the Pit's one lesson; the same
  // conversion set again keeps its progress; point 1514: with another Trainer too (a Trainer swap, the designer: "i cant swap trainer for
  // convert to thrall")
  if (cmd.convert) {
    if (cmd.building !== PIT || !student.captive) return err(ev, `Only a captive in the pens is made a thrall or won over, at the ${PIT}.`);
    const f = convertForecast(s, student, trainer, cmd.convert);
    if (f.refused) return err(ev, `${student.name}: ${f.refused}.`);
    const prev = s.base.lessons.find(l => l.building === PIT && l.student === student.id && l.convert === cmd.convert);
    s.base.lessons = [...s.base.lessons.filter(l => l.building !== PIT && l.trainer !== trainer.id),
      { building: PIT, student: student.id, trainer: trainer.id, skill: f.skill, target: 0, convert: cmd.convert, progress: prev?.progress ?? 0, weeks: prev?.weeks ?? 0 }];
    back();
    if (cmd.convert === 'thrall') thrallRequest(s, student); // D-1103 point 1388: its lines asked as its making is decided (preload, D-0720)
    return info(ev, `${trainer.name} will ${cmd.convert === 'thrall' ? `make ${student.name} a thrall when the lesson week runs (works ${f.skill})` : `win ${student.name} over as a merc (${convertText(f)}, works ${f.skill})`}.`);
  }
  if (!learnable(student, cmd.building).includes(cmd.skill)) return err(ev, `${student.name} cannot learn ${cmd.skill} here.`);
  if (trainer.thrall && cmd.skill === OBEDIENCE) return err(ev, `${trainer.name} is a thrall: only a merc Trainer teaches Obedience.`); // D-1103 point 1095
  const top = baseLevel(trainer, teacherSkill(cmd.skill)), lv = baseLevel(student, cmd.skill);
  if (cmd.target <= lv || cmd.target > top) return err(ev, `${trainer.name} teaches ${cmd.skill} from Lv ${lv + 1} up to Lv ${top}, their own level.`);
  // one trainee at a time (D-1094 point 36a): a new trainee replaces the building's lessons; one lesson a Trainer; D-1244: a lesson ends
  // the trainee's conversion (its one lesson while it runs); point 1472: the places full, the new Trainer takes the first one's place
  const rep = replacesText(s, cmd.building, student.id, trainer.id);
  let kept = s.base.lessons.filter(l => l.building === cmd.building && l.student === student.id && l.trainer !== trainer.id && !l.convert);
  if (kept.length >= trainerPlaces(s, cmd.building)) kept = kept.slice(kept.length - trainerPlaces(s, cmd.building) + 1);
  s.base.lessons = [...s.base.lessons.filter(l => l.building !== cmd.building && l.trainer !== trainer.id), ...kept,
    { building: cmd.building, student: student.id, trainer: trainer.id, skill: cmd.skill, target: cmd.target }];
  back();
  info(ev, `${trainer.name} will teach ${student.name} ${cmd.skill} up to Lv ${cmd.target}${rep ? `; ${rep.replace(/^replaces/, 'that replaces')}` : ''}.`);
}

/**
 * D-1103 point 1523 (the designer: "end of week screen should show training ground / pit result"): each lesson that ran last week (the
 * report's 'lesson' and 'convert' work lines), read after the week: a skill lesson's XP and levels (the report's skillXp) and its state
 * now (the weeks left, paused, or done when it ended); a conversion's progress, or what the captive became. Both UIs show these rows.
 */
export interface TrainingResult {
  building: string; unit: string; trainer: string; kind: 'lesson' | 'convert'; skill?: string;
  gained: number; from: number; to: number; what: string; state: string; done: boolean;
}
export function trainingResults(s: GameState): TrainingResult[] {
  const r = s.report;
  if (!r) return [];
  const seen = new Set<string>(), out: TrainingResult[] = [];
  for (const w of r.work) {
    if (w.note !== 'lesson' && w.note !== 'convert') continue;
    const key = `${w.building}:${w.unit}:${w.skill ?? ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const base = { building: w.building, unit: w.unit, trainer: w.trainer ?? '' };
    if (w.note === 'convert') {
      const l = lessonsOf(s).find(x => x.student === w.unit && x.convert), m = unitAt(s, w.unit);
      if (l) { const p = convertProgress(s, l); out.push({ ...base, kind: 'convert', gained: 0, from: 0, to: 0, what: CONVERT_ING[l.convert!], state: p.text, done: false }); continue; }
      const now = !m ? 'conversion ended' : m.thrall ? 'now a thrall' : !m.captive ? 'won over: now a merc' : 'conversion ended';
      out.push({ ...base, kind: 'convert', gained: 0, from: 0, to: 0, what: 'conversion', state: now, done: !!m && !m.captive });
      continue;
    }
    const x = r.skillXp?.find(k => k.unit === w.unit && k.skill === w.skill), m = unitAt(s, w.unit);
    const to = x?.level ?? (m && w.skill ? baseLevel(m, w.skill) : 0), from = x?.from ?? to;
    const l = lessonsOf(s).find(k => k.student === w.unit && k.skill === w.skill && !k.convert);
    let state: string, done = false;
    if (!m) state = 'left the company';
    else if (l) { const st = lessonStatus(s, l); state = st.teaching ? `${weeksText(st.weeks)} to Lv ${st.reach}` : `paused: ${st.reason}`; }
    else { done = true; state = `done: reached Lv ${to}, both back at work`; }
    out.push({ ...base, kind: 'lesson', skill: w.skill, gained: x?.gained ?? 0, from, to, what: w.skill ?? '', state, done });
  }
  return out;
}
