// engine/base/training.ts: the lessons of the Training Ground (a merc trainee) and the Training Pit (a captive or a thrall trainee), ONE
// rule for both (D-1094 points 30, 32 (1), 32 (2), 32 (5), 36a; D-1096 points 21 to 24, 40 to 44; design/captives.md section 3).
// - A building has one trainee at a time and one Trainer place (its Trainer Job's first slot); the tier-3 upgrade ("Trainer slot") opens a
//   second Trainer place on the same trainee. Each Trainer has its own Lesson (the skill it teaches, a target level); two Trainers teach the
//   same skill or two, and their XP adds (D-1096 point 40).
// - A Trainer works at the skill it teaches (base/rules workJob: OBEDIENCE on Intimidation), and its lesson gives the trainee
//   P.training.xpPerWp skill XP a point of its work, stopping at the Trainer's own level in that skill (D-1094 point 32 (2)). The trainee's
//   caps hold as well (Morale or Terror, its star's soft cap; D-1244: Obedience caps nothing), through gainSkillXp.
// - At the Pit a Trainer on Intimidation teaches a captive Obedience (D-1244: captives only, the requests' ask; a thrall has none);
//   captives and thralls never learn Intimidation (D-1096 point 22). Any merc may take either building's Trainer seat (D-1103 points
//   1054, 1056): it teaches the skills it is better at. D-1103 point 1095: a thrall too, teaching any skill but Obedience; a captive's
//   conversion (make a thrall, win over) stays a merc Trainer's.
// - The Trainer's week is teaching; a trainee's home Job idles that week. A lesson that cannot run pauses with a reason and charges nothing.
// - D-1244 (D-1103 point 1056; was D-1188's tick on the Obedience lesson): a captive's conversion is a Pit lesson of its own (`convert`, no
//   skill taught): make a thrall (a Trainer holding Intimidation, at any level, works on it; 1 week) or win over as a merc (the Trainer works
//   on Leadership, D-1103 point 1060; roster/convert.ts: the old Warden formula on that work). While it runs it is the captive's one Pit lesson. No
//   upgrade opens it.
// Choice ids: on the Training Ground ('training' screen) tn<student> choose, tp<student>t<trainer>k<skill>l<target> pick, tx<trainer> stop,
// tt<trainer>l<target> retarget, tov back; on the Pens screen (the Pit) the same with a `p` in place of the `t` (pn pp px pt pov).
// D-1244: pp<captive>t<trainer>th / wo a conversion lesson (make a thrall / win over; also on the Pens list with the best Trainer for
// each, the captive cards' buttons).
// Student and trainer numbers are their id numbers; skill numbers ALL_SKILLS' places (1-based), 0 for Obedience.

import { P } from '../params';
import { ALL_SKILLS, JOBS, type SkillName } from '../data';
import type { BaseCommand, Choice, Convert, GameEvent, GameState, Lesson, Merc, WorkLine } from '../types';
import { CONVERT_ING, OBEDIENCE, baseLevel, laidUp, convertForecast, convertProgress, convertShort, convertText, convertTrainer, lessonWeeks, skillCap, skillCapWhy, skillStateOf, teacherSkill } from '../roster';
import { manpowerWarn } from './manpower';
import { thrallRequest } from '../text';
import { err, findUnit, idNum, info, round1 } from '../util';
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
export const lessonScreen = (building: string): 'training' | 'pens' => (building === PIT ? 'pens' : 'training');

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

/** Units in a building's usable Trainer places (its first Job's staffed slots, away or not). */
export function trainersOf(s: GameState, building: string = TRAINING): Merc[] {
  const b = s.base.buildings[building];
  if (!b || !b.jobs[0]) return [];
  return b.jobs[0].workers.slice(0, activeSlots(activeNodes(s, b), 0, building)).map(id => findUnit(s, id)).filter((m): m is Merc => !!m);
}
/** D-1096 point 40: the Trainer places a building runs now (1; 2 with its tier-3 "Trainer slot" upgrade). */
export const trainerPlaces = (s: GameState, building: string): number => { const b = s.base.buildings[building]; return b ? activeSlots(activeNodes(s, b), 0, building) : 0; };
/** The Trainer places the upgrade would still add (the GUI's locked place). */
export const trainerPlacesLocked = (s: GameState, building: string): number => Math.max(0, (JOBS[building]?.[0]?.max ?? 1) - trainerPlaces(s, building));
/** Is the unit in either building's Trainer places? */
export const isTrainer = (s: GameState, unit: string): boolean => LESSON_BUILDINGS.some(b => trainersOf(s, b).some(t => t.id === unit));
/** The building whose Trainer the unit is (null if none). */
export const trainerAt = (s: GameState, unit: string): string | null => LESSON_BUILDINGS.find(b => trainersOf(s, b).some(t => t.id === unit)) ?? null;
/** The pace rule in words, for the screens' tips. */
export const paceRule = (): string => `Each lesson gives ${P.training.xpPerWp} skill XP a week per point of its Trainer's work`;

/** Who may be a building's trainee: the Training Ground's mercs (not a Trainer, not locked); the Pit's captives in the pens and the thralls. */
export function studentsOf(s: GameState, building: string = TRAINING): Merc[] {
  const ok = (m: Merc): boolean => !isTrainer(s, m.id) && !laidUp(m); // D-1103 point 1422: a laid-up unit takes no lesson
  return building === PIT ? [...(s.roster.pens ?? []), ...s.roster.thralls].filter(ok) : s.roster.mercs.filter(ok);
}

/** Who is away this week: a full squad on the quest (End week sends only a full one) and the mercs on a Merc loan (D-0405). */
export function awayNow(s: GameState): string[] {
  const plan = s.quest.plan, q = s.quest.board.find(x => x.id === plan.quest);
  const squad = s.phase === 'plan' && q && plan.squad.length === q.size ? plan.squad : [];
  return [...squad, ...loanedOut(s).filter(u => !squad.includes(u))];
}

/** A Trainer's work in WP a week teaching `skill` (it works at the skill it teaches, D-1094 point 32; toggles not counted): workerWp. */
export function trainerOutput(s: GameState, trainer: Merc, skill: string, building: string = TRAINING): number {
  return workerWp(s, trainer, building, 0, teacherSkill(skill));
}

/** The buildings where the unit holds a worker Job: the home Job a lesson idles for the week (D-0405). */
export function homeJobsOf(s: GameState, unit: string): string[] {
  return Object.values(s.base.buildings).filter(b => b.jobs.some((j, k) => jobsOf(b.name)[k]?.kind === 'worker' && j.workers.includes(unit))).map(b => b.name);
}
/** "idles Mess Hall": what a lesson costs the base this week (empty when the student has no worker Job). */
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

/** Why a lesson's two units cannot meet this week ('' when they can): the building, the Trainer's place, one trainee, away, busy. */
function seatReason(s: GameState, l: Lesson, student: Merc, trainer: Merc | undefined, away: string[]): string {
  const b = s.base.buildings[l.building];
  if (!b) return `no ${l.building}`;
  if (b.eff <= 0) return `the ${l.building} is dark (Prestige short)`;
  if (!trainer || !trainersOf(s, l.building).some(t => t.id === trainer.id)) return `Trainer missing: ${trainer?.name ?? 'the Trainer'} is not in a Trainer place`;
  if (lessonsOf(s, l.building).some(x => x.student !== l.student)) return 'one trainee at a time';
  if (away.includes(trainer.id)) return `${trainer.name} is away ${loanedOut(s).includes(trainer.id) ? 'on loan' : 'on the quest'}`;
  if (away.includes(student.id)) return `${student.name} is away ${loanedOut(s).includes(student.id) ? 'on loan' : 'on the quest'}`;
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
/** Trainees whose home Job idles this week (D-0405: a taught trainee's week is the lesson). */
export const taughtStudents = (s: GameState, away: string[]): Set<string> => new Set(activeLessons(s, away).map(x => x.lesson.student));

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
  const idles = [...new Set(sts.filter(x => x.st.teaching).map(x => x.l.student))].flatMap(id => { const h = homeJobsOf(s, id); return h.length ? [`${unitAt(s, id)?.name} idles ${h.join(', ')}`] : []; });
  return `Lessons: ${run} teaching${idles.length ? ` (${idles.join('; ')})` : ''}${off.length ? `, ${off.length} paused (${off.slice(0, 2).map(x => `${unitAt(s, x.l.student)?.name}: ${x.st.reason}`).join('; ')}${off.length > 2 ? '; …' : ''})` : ''}`;
}

/** Take a unit's lessons out (it died, was dismissed, sold or converted): as trainee or Trainer. */
/**
 * D-1103 point 1110 (the designer: "once training pit/ground is finished, both trainer/trianee should be unasignd band become idle"): after
 * the week's XP, a skill lesson whose trainee reached its goal (the target, or the Trainer's own level when that is lower) ends; a conversion
 * that converted its captive has ended already (`before`: the lessons at the week's start). Each ended lesson's Trainer and trainee leave
 * every Job (idle; a thrall keeps its cell), unless one still has another lesson. Report lines.
 */
export function endFinishedLessons(s: GameState, before: readonly Lesson[]): string[] {
  const lines: string[] = [], ended: Lesson[] = [];
  for (const l of [...lessonsOf(s)]) {
    if (l.convert) continue;
    const student = unitAt(s, l.student), trainer = findUnit(s, l.trainer);
    if (!student || !trainer) continue;
    const lvl = baseLevel(student, l.skill), goal = Math.min(l.target, baseLevel(trainer, teacherSkill(l.skill)));
    if (lvl < goal) continue;
    ended.push(l);
    lines.push(`Lesson done: ${student.name} reaches ${l.skill} ${lvl} (taught by ${trainer.name}); both are idle now.`);
  }
  s.base.lessons = (s.base.lessons ?? []).filter(l => !ended.includes(l));
  const now = lessonsOf(s), gone = [...ended, ...before.filter(l => l.convert && !now.some(x => x.student === l.student && x.convert === l.convert))];
  for (const l of gone) for (const u of [l.trainer, l.student]) {
    if (now.some(x => x.trainer === u || x.student === u)) continue;
    for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(w => w !== u);
    // D-1103 point 1454: a Trainer goes back to the Job seat it left for the Trainer place, when that seat is still there and free
    const m = findUnit(s, u), to = m?.backTo, b = to ? s.base.buildings[to.building] : undefined, j = to ? JOBS[to.building]?.[to.job] : undefined;
    if (m && to) {
      delete m.backTo;
      if (b && j && b.jobs[to.job] && canWork(m, j) && b.jobs[to.job]!.workers.length < activeSlots(activeNodes(s, b), to.job, b.name)) {
        b.jobs[to.job]!.workers.push(m.id);
        lines.push(`${m.name} goes back to work as ${j.name} at the ${b.name}.`);
      } else lines.push(`${m.name}'s old place as ${j?.name ?? 'worker'} at the ${to.building} is taken: idle now.`);
    }
  }
  // D-1103 point 1469: a seat remembered by an unassign is for the Trainer place taken next; a unit in no Trainer place forgets it
  for (const m of [...s.roster.mercs, ...s.roster.thralls]) if (m.backTo && !LESSON_BUILDINGS.some(n => s.base.buildings[n]?.jobs[0]?.workers.includes(m.id))) delete m.backTo;
  return lines;
}

/**
 * D-1103 point 1469 (the designer: "trainer sometimes bugged: x not in place. is often shown at end of screen after shuffling"): a lesson
 * whose Trainer left the building's Trainer place (moved to another Job or unassigned on the Job board) ends with the move, rather than
 * waiting paused for a Trainer who is gone. A conversion's progress ends with it. Called after the Job board's assign and unassign.
 */
export function endLeftLessons(s: GameState, ev: GameEvent[]): void {
  const left = lessonsOf(s).filter(l => !s.base.buildings[l.building]?.jobs[0]?.workers.includes(l.trainer));
  if (!left.length) return;
  s.base.lessons = lessonsOf(s).filter(l => !left.includes(l));
  for (const l of left) {
    const who = unitAt(s, l.student)?.name ?? 'the trainee', t = findUnit(s, l.trainer)?.name ?? 'The Trainer';
    info(ev, `${t} left the ${l.building}'s Trainer place: ${l.convert ? `${l.convert === 'thrall' ? `making ${who} a thrall` : `winning ${who} over`} stops (its progress is lost)` : `${who}'s ${l.skill} lesson ends`}.`);
  }
}

export function dropLessons(s: GameState, unit: string): void {
  if (s.base.lessons) s.base.lessons = s.base.lessons.filter(l => l.student !== unit && l.trainer !== unit);
}

// ------------------------------------------------------------ choices (the 'training' screen; the Pit's on the 'pens' screen)

const skillNo = (k: string): number => (k === OBEDIENCE ? 0 : ALL_SKILLS.indexOf(k as SkillName) + 1);
/** The skills a trainee may learn at a building: its held skills (a merc's; a captive's or a thrall's without Intimidation, D-1096 point 22) and, at the Pit, a captive's Obedience (D-1244: never a thrall's). */
export function learnable(student: Merc, building: string): string[] {
  const held = (Object.keys(student.skills) as SkillName[]).filter(k => building === TRAINING || k !== 'Intimidation').sort((a, b) => ALL_SKILLS.indexOf(a) - ALL_SKILLS.indexOf(b));
  return building === PIT && skillStateOf(student, OBEDIENCE) ? [OBEDIENCE, ...held] : held;
}
/** Skills a Trainer could teach a trainee now: the trainee may learn it and the Trainer's level in the skill it teaches with is above the trainee's. */
export function teachable(student: Merc, trainer: Merc, building: string = TRAINING): string[] {
  return learnable(student, building).filter(k => !(trainer.thrall && k === OBEDIENCE) && baseLevel(trainer, teacherSkill(k)) > baseLevel(student, k)); // D-1103 point 1095: a thrall teaches all but Obedience
}

/** The lesson a pick would make, previewed: the weekly XP and the weeks to its goal, by the same rules the week plays. */
function previewOf(s: GameState, building: string, student: Merc, trainer: Merc, skill: string, target: number): Record<string, unknown> {
  const wp = trainerOutput(s, trainer, skill, building), xpWeek = P.training.xpPerWp * wp, goal = Math.min(target, baseLevel(trainer, teacherSkill(skill)));
  const reach = Math.min(goal, Math.max(baseLevel(student, skill), lessonCap(s, student, skill)));
  return { building, skill, from: baseLevel(student, skill), target, goal, reach, trainer: trainer.id, wp: round1(wp), xpWeek: round1(xpWeek), weeks: lessonWeeks(student, skill, reach, xpWeek), cap: capNote(atNextWeek(s, student), goal, skill).trim(), idles: idlesText(s, student.id) };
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
  const out: Choice[] = [], cur = traineeOf(s, PIT);
  if (t.id === c.id || !c.captive) return out;
  for (const to of ['thrall', 'merc'] as const) {
    if (lessonsOf(s, PIT).some(l => l.student === c.id && l.trainer === t.id && l.convert === to)) continue; // already running
    const w = convertWords(s, c, t, to);
    if (!w) continue;
    const others = lessonsOf(s, PIT).filter(l => l.student === c.id && !(l.trainer === t.id && l.convert === to)).length;
    out.push({
      id: `pp${idNum(c.id)}t${idNum(t.id)}${TICK[to]}`, group: 'lesson',
      label: `${t.name} ${w.text}${cur && cur !== c.id ? `; replaces ${unitAt(s, cur)?.name}'s lessons (one trainee at a time)` : others ? `; in place of ${c.name}'s other lessons (a conversion is its one lesson)` : ''}`,
      cmd: { t: 'lesson', building: PIT, student: c.id, trainer: t.id, skill: w.pv.skill as string, target: 0, convert: to }, preview: w.pv,
    });
  }
  return out;
}

/** The open screen's building for lessons: the Training Ground on 'training', the Pit on 'pens' (or its card). */
function screenBuilding(s: GameState): string | null {
  const sc = s.screen;
  if (sc.name === 'training') return s.base.buildings[TRAINING] ? TRAINING : null;
  if ((sc.name === 'pens' || (sc.name === 'building' && sc.id === PIT)) && s.base.buildings[PIT]) return PIT;
  return null;
}

/** Choices on a lesson screen: the overview (stop, retarget, pick a trainee) and, with a trainee's id, the lesson picker. */
export function trainingChoices(s: GameState): Choice[] {
  const building = screenBuilding(s);
  if (!building || s.phase !== 'plan') return [];
  const x = PREFIX[building]!, scr = lessonScreen(building), out: Choice[] = [], trainers = trainersOf(s, building);
  const pickedId = s.screen.name === scr ? s.screen.id : undefined, picked = pickedId ? studentsOf(s, building).find(m => m.id === pickedId) : undefined;
  const cur = traineeOf(s, building), conv = picked ? lessonsOf(s, building).find(l => l.student === picked.id && l.convert) : undefined;
  if (picked) {
    out.push({ id: `${x}ov`, label: `Back to the ${building === PIT ? 'Pens' : TRAINING}`, group: 'open', cmd: { t: 'open', screen: scr } });
    for (const t of trainers) {
      if (t.id === picked.id) continue;
      for (const k of teachable(picked, t, building)) {
        // one option per target from the next level up to the Trainer's own level (the Trainer's level first: the usual pick)
        for (let target = baseLevel(t, teacherSkill(k)); target > baseLevel(picked, k); target--) {
          const pv = previewOf(s, building, picked, t, k, target);
          out.push({
            id: `${x}p${idNum(picked.id)}t${idNum(t.id)}k${skillNo(k)}l${target}`, group: 'lesson',
            label: `${t.name} teaches ${picked.name} ${k} Lv ${baseLevel(picked, k)} → ${target} (+${pv.xpWeek} XP a week, ${weeksText(pv.weeks as number | null)}${pv.cap ? ' ' + pv.cap : ''}${pv.idles ? `; ${pv.idles}` : ''})${cur && cur !== picked.id ? `; replaces ${unitAt(s, cur)?.name}'s lessons (one trainee at a time)` : conv ? `; ends ${picked.name}'s ${CONVERT_ING[conv.convert!]} (its progress is lost)` : ''}`,
            cmd: { t: 'lesson', building, student: picked.id, trainer: t.id, skill: k, target }, preview: pv,
          });
        }
      }
      if (building === PIT) out.push(...convertChoices(s, picked, t)); // D-1244: its conversion, a lesson of its own
    }
    return out;
  }
  for (const l of lessonsOf(s, building)) {
    const student = unitAt(s, l.student), trainer = findUnit(s, l.trainer);
    if (!student || !trainer) continue;
    const n = idNum(trainer.id);
    out.push({ id: `${x}x${n}`, label: l.convert ? `Stop ${trainer.name} ${l.convert === 'thrall' ? `making ${student.name} a thrall` : `winning ${student.name} over`} (the progress is lost)` : `Stop ${trainer.name}'s ${l.skill} lesson to ${student.name}`, group: 'lesson', cmd: { t: 'endLesson', building, trainer: l.trainer } });
    if (!l.convert && trainersOf(s, building).some(t => t.id === trainer.id)) {
      for (let L = baseLevel(student, l.skill) + 1; L <= baseLevel(trainer, teacherSkill(l.skill)); L++) {
        if (L === l.target) continue;
        const pv = previewOf(s, building, student, trainer, l.skill, L);
        out.push({ id: `${x}t${n}l${L}`, label: `Set ${student.name}'s ${l.skill} target from ${trainer.name} to Lv ${L} (${weeksText(pv.weeks as number | null)}${pv.cap ? ' ' + pv.cap : ''})`, group: 'lesson', cmd: { t: 'lesson', building, student: l.student, trainer: l.trainer, skill: l.skill, target: L }, preview: pv });
      }
    }
  }
  // D-1188 (point 775: plain for a new player), D-1244: each captive's quick conversions with the best Trainer for each (the Pens cards' buttons)
  if (building === PIT) for (const c of studentsOf(s, PIT).filter(m => m.captive)) for (const to of ['thrall', 'merc'] as const) {
    const t = convertTrainer(s, to, c.id);
    if (t) out.push(...convertChoices(s, c, t).filter(ch => (ch.cmd as { convert?: Convert }).convert === to));
  }
  for (const m of studentsOf(s, building)) {
    if (!trainers.some(t => t.id !== m.id && (teachable(m, t, building).length || (building === PIT && convertChoices(s, m, t).length)))) continue;
    out.push({ id: `${x}n${idNum(m.id)}`, label: `${m.id === cur ? 'Change' : 'Choose'} a lesson for ${m.name}${cur && cur !== m.id ? ` (in place of ${unitAt(s, cur)?.name}: one trainee at a time)` : ''}`, group: 'open', cmd: { t: 'open', screen: scr, id: m.id } });
  }
  return out;
}

/** Apply a lesson command (already checked against choices()). */
export function applyLessonCommand(s: GameState, cmd: Extract<BaseCommand, { t: 'lesson' | 'endLesson' }>, ev: GameEvent[]): void {
  s.base.lessons ??= [];
  if (cmd.t === 'endLesson') {
    const l = lessonsOf(s, cmd.building).find(x => x.trainer === cmd.trainer);
    if (!l) return err(ev, 'That Trainer has no lesson.');
    s.base.lessons = s.base.lessons.filter(x => x !== l);
    const who = unitAt(s, l.student)?.name ?? 'the captive';
    return info(ev, `${findUnit(s, cmd.trainer)?.name} stops ${l.convert ? `${l.convert === 'thrall' ? `making ${who} a thrall` : `winning ${who} over`} (its progress is lost)` : `the ${l.skill} lesson`}.`);
  }
  const student = studentsOf(s, cmd.building).find(m => m.id === cmd.student), trainer = trainersOf(s, cmd.building).find(t => t.id === cmd.trainer);
  if (!student) return err(ev, cmd.building === PIT ? 'Only captives and thralls train at the Pit.' : 'Only mercs train at the Training Ground.');
  if (!trainer) return err(ev, 'That unit is not in a Trainer place.');
  if (trainer.id === student.id) return err(ev, 'Nobody teaches themselves.');
  const scr = lessonScreen(cmd.building);
  const back = (): void => { if (s.screen.name === scr && s.screen.id) s.screen = { name: scr, ...(s.screen.from ? { from: s.screen.from } : {}) }; };
  // D-1244 (D-1103 point 1056): a captive's conversion, a Pit lesson of its own and, while it runs, the Pit's one lesson; the same
  // conversion set again with the same Trainer keeps its progress
  if (cmd.convert) {
    if (cmd.building !== PIT || !student.captive) return err(ev, `Only a captive in the pens is made a thrall or won over, at the ${PIT}.`);
    const f = convertForecast(s, student, trainer, cmd.convert);
    if (f.refused) return err(ev, `${student.name}: ${f.refused}.`);
    const prev = s.base.lessons.find(l => l.building === PIT && l.student === student.id && l.trainer === trainer.id && l.convert === cmd.convert);
    s.base.lessons = [...s.base.lessons.filter(l => l.building !== PIT),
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
  // the trainee's conversion (its one lesson while it runs)
  s.base.lessons = [...s.base.lessons.filter(l => l.building !== cmd.building || (l.student === student.id && l.trainer !== trainer.id && !l.convert)),
    { building: cmd.building, student: student.id, trainer: trainer.id, skill: cmd.skill, target: cmd.target }];
  back();
  info(ev, `${trainer.name} will teach ${student.name} ${cmd.skill} up to Lv ${cmd.target}.`);
}
