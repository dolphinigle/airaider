// engine/base/training.ts: the lessons of the Training Ground (a merc trainee) and the Training Pit (a captive or a thrall trainee), ONE
// rule for both (D-1094 points 30, 32 (1), 32 (2), 32 (5), 36a; D-1096 points 21 to 24, 40 to 44; design/captives.md section 3).
// - A building has one trainee at a time and one Trainer place (its Trainer Job's first slot); the tier-3 upgrade ("Trainer slot") opens a
//   second Trainer place on the same trainee. Each Trainer has its own Lesson (the skill it teaches, a target level); two Trainers teach the
//   same skill or two, and their XP adds (D-1096 point 40).
// - A Trainer works at the skill it teaches (base/rules workJob: OBEDIENCE on Intimidation), and its lesson gives the trainee
//   P.training.xpPerWp skill XP a point of its work, stopping at the Trainer's own level in that skill (D-1094 point 32 (2)). The trainee's
//   caps hold as well (Morale or Terror, Obedience, its star's soft cap), through gainSkillXp.
// - At the Pit a Trainer on Intimidation teaches Obedience; captives and thralls never learn Intimidation (D-1096 point 22).
// - The Trainer's week is teaching; a trainee's home Job idles that week. A lesson that cannot run pauses with a reason and charges nothing.
// Choice ids: on the Training Ground ('training' screen) tn<student> choose, tp<student>t<trainer>k<skill>l<target> pick, tx<trainer> stop,
// tt<trainer>l<target> retarget, tov back; on the Pens screen (the Pit) the same with a `p` in place of the `t` (pn pp px pt pov).
// Student and trainer numbers are their id numbers; skill numbers ALL_SKILLS' places (1-based), 0 for Obedience.

import { P } from '../params';
import { ALL_SKILLS, JOBS, type SkillName } from '../data';
import type { BaseCommand, Choice, GameEvent, GameState, Lesson, Merc, WorkLine } from '../types';
import { OBEDIENCE, baseLevel, isLocked, lessonWeeks, skillCap, skillCapWhy, skillStateOf, teacherSkill } from '../roster';
import { err, findUnit, idNum, info, round1 } from '../util';
import { loanedOut } from '../contracts/read';
import { activeNodes, activeSlots, jobsOf } from './rules';
import { workerWp } from './wp';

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
  const ok = (m: Merc): boolean => !isTrainer(s, m.id) && !isLocked(s, m.id); // D-0859: a locked Warden or captive takes no lesson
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
  reach: number;           // how far the trainee can get now: the goal held to its caps (Morale or Terror, Obedience)
  wp: number;              // the Trainer's work (preview: toggles not counted)
  xpWeek: number;          // raw skill XP a week (before the star-cap cut)
  weeks: number | null;    // weeks to the goal, by the real rules; null: never (capped)
}

/** One lesson as the week would play it. `away`: the ids on the quest (default: this plan's squad). */
export function lessonStatus(s: GameState, l: Lesson, away: string[] = awayNow(s), withWeeks = true): LessonStatus {
  const student = unitAt(s, l.student), trainer = findUnit(s, l.trainer), tk = teacherSkill(l.skill);
  const level = student ? baseLevel(student, l.skill) : 0, trainerLevel = trainer ? baseLevel(trainer, tk) : 0;
  const goal = Math.min(l.target, trainerLevel);
  const b = s.base.buildings[l.building], wp = b && trainer ? trainerOutput(s, trainer, l.skill, l.building) : 0, xpWeek = P.training.xpPerWp * wp;
  const reach = student ? Math.min(goal, Math.max(level, skillCap(student, l.skill))) : goal;
  const pause = (reason: string): LessonStatus => ({ teaching: false, reason, level, trainerLevel, goal, reach, wp, xpWeek, weeks: null });
  if (!student || !skillStateOf(student, l.skill)) return pause('the trainee no longer holds the skill');
  if (!b) return pause(`no ${l.building}`);
  if (b.eff <= 0) return pause(`the ${l.building} is dark (Prestige short)`);
  if (!trainer || !trainersOf(s, l.building).some(t => t.id === trainer.id)) return pause(`Trainer missing: ${trainer?.name ?? 'the Trainer'} is not in a Trainer place`);
  if (lessonsOf(s, l.building).some(x => x.student !== l.student)) return pause('one trainee at a time');
  if (away.includes(trainer.id)) return pause(`${trainer.name} is away ${loanedOut(s).includes(trainer.id) ? 'on loan' : 'on the quest'}`);
  if (away.includes(student.id)) return pause(`${student.name} is away ${loanedOut(s).includes(student.id) ? 'on loan' : 'on the quest'}`);
  if (isTrainer(s, student.id)) return pause(`${student.name} is a Trainer: a Trainer's week is teaching`);
  if (isPatient(s, student.id)) return pause(`${student.name} is resting in the Infirmary`);
  if (level >= l.target) return pause(`target reached (Lv ${l.target}): stop it or set a higher target`);
  if (trainerLevel <= level) return pause(`Trainer too low: ${trainer.name} has ${tk} ${trainerLevel || 'none'}, ${student.name} is at ${level}`);
  if (level >= skillCap(student, l.skill)) return pause(`skill capped at Lv ${skillCap(student, l.skill)} (${skillCapWhy(student, l.skill)})`);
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
  const head = `${student?.name ?? l.student}: ${l.skill} Lv ${st.level} → ${l.target} from ${trainer?.name ?? l.trainer}`, idle = idlesText(s, l.student);
  return st.teaching ? `${head} · +${round1(st.xpWeek)} XP a week${idle ? ` · ${idle}` : ''}${st.goal < l.target ? ` (stops at Lv ${st.goal}, the Trainer's level)` : ''} · ${weeksText(st.weeks)} to Lv ${st.reach}${student ? capNote(student, st.goal, l.skill) : ''}`
    : `${head} · PAUSED: ${st.reason}`;
}

// ------------------------------------------------------------ the week

/** The trainee lines of the week: one per teaching lesson, its Trainer's work (its share of the building's) as the line's WP. */
export function lessonLines(s: GameState, building: string, present: Merc[], powers: number[], out: number, away: string[]): WorkLine[] {
  const raw = powers.reduce((a, x) => a + x, 0);
  return activeLessons(s, away).filter(x => x.lesson.building === building).flatMap(({ lesson, st }) => {
    const i = present.findIndex(m => m.id === lesson.trainer);
    if (i < 0 || raw <= 0) return [];
    return [{ unit: lesson.student, building, job: 'Student', wp: out * (powers[i]! / raw), made: {}, note: 'lesson', skill: lesson.skill, trainer: lesson.trainer, target: st.goal }];
  });
}

/** Report lines for the week's lessons (after the XP): who learned what, who finished, who is paused and why. */
export function lessonSummary(s: GameState, work: WorkLine[], away: string[]): string[] {
  const out: string[] = [], taught = new Set(work.filter(w => w.note === 'lesson').map(w => `${w.unit}:${w.trainer}`));
  for (const l of lessonsOf(s)) {
    const student = unitAt(s, l.student), trainer = findUnit(s, l.trainer);
    if (!student) continue;
    const lvl = baseLevel(student, l.skill), st = lessonStatus(s, l, away);
    if (taught.has(`${l.student}:${l.trainer}`)) {
      if (lvl >= l.target) out.push(`Lesson done: ${student.name} reaches ${l.skill} ${lvl} (taught by ${trainer?.name ?? '?'}); stop it or set a higher target.`);
      else out.push(`Lesson: ${student.name} learns ${l.skill} from ${trainer?.name ?? '?'} (Lv ${lvl}, target ${l.target}${st.teaching ? `, ${weeksText(st.weeks)} left` : st.reason ? `; ${st.reason}` : ''}).`);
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
export function dropLessons(s: GameState, unit: string): void {
  if (s.base.lessons) s.base.lessons = s.base.lessons.filter(l => l.student !== unit && l.trainer !== unit);
}

// ------------------------------------------------------------ choices (the 'training' screen; the Pit's on the 'pens' screen)

const skillNo = (k: string): number => (k === OBEDIENCE ? 0 : ALL_SKILLS.indexOf(k as SkillName) + 1);
/** The skills a trainee may learn at a building: its held skills (a merc's; a captive's or a thrall's without Intimidation, D-1096 point 22) and, at the Pit, Obedience. */
export function learnable(student: Merc, building: string): string[] {
  const held = (Object.keys(student.skills) as SkillName[]).filter(k => building === TRAINING || k !== 'Intimidation').sort((a, b) => ALL_SKILLS.indexOf(a) - ALL_SKILLS.indexOf(b));
  return building === PIT && student.obedience ? [OBEDIENCE, ...held] : held;
}
/** Skills a Trainer could teach a trainee now: the trainee may learn it and the Trainer's level in the skill it teaches with is above the trainee's. */
export function teachable(student: Merc, trainer: Merc, building: string = TRAINING): string[] {
  return learnable(student, building).filter(k => baseLevel(trainer, teacherSkill(k)) > baseLevel(student, k));
}

/** The lesson a pick would make, previewed: the weekly XP and the weeks to its goal, by the same rules the week plays. */
function previewOf(s: GameState, building: string, student: Merc, trainer: Merc, skill: string, target: number): Record<string, unknown> {
  const wp = trainerOutput(s, trainer, skill, building), xpWeek = P.training.xpPerWp * wp, goal = Math.min(target, baseLevel(trainer, teacherSkill(skill)));
  const reach = Math.min(goal, Math.max(baseLevel(student, skill), skillCap(student, skill)));
  return { building, skill, from: baseLevel(student, skill), target, goal, reach, trainer: trainer.id, wp: round1(wp), xpWeek: round1(xpWeek), weeks: lessonWeeks(student, skill, reach, xpWeek), cap: capNote(student, goal, skill).trim(), idles: idlesText(s, student.id) };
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
  const cur = traineeOf(s, building);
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
            label: `${t.name} teaches ${picked.name} ${k} Lv ${baseLevel(picked, k)} → ${target} (+${pv.xpWeek} XP a week, ${weeksText(pv.weeks as number | null)}${pv.cap ? ' ' + pv.cap : ''}${pv.idles ? `; ${pv.idles}` : ''})${cur && cur !== picked.id ? `; replaces ${unitAt(s, cur)?.name}'s lessons (one trainee at a time)` : ''}`,
            cmd: { t: 'lesson', building, student: picked.id, trainer: t.id, skill: k, target }, preview: pv,
          });
        }
      }
    }
    return out;
  }
  for (const l of lessonsOf(s, building)) {
    const student = unitAt(s, l.student), trainer = findUnit(s, l.trainer);
    if (!student || !trainer) continue;
    const n = idNum(trainer.id);
    out.push({ id: `${x}x${n}`, label: `Stop ${trainer.name}'s ${l.skill} lesson to ${student.name}`, group: 'lesson', cmd: { t: 'endLesson', building, trainer: l.trainer } });
    if (trainersOf(s, building).some(t => t.id === trainer.id)) {
      for (let L = baseLevel(student, l.skill) + 1; L <= baseLevel(trainer, teacherSkill(l.skill)); L++) {
        if (L === l.target) continue;
        const pv = previewOf(s, building, student, trainer, l.skill, L);
        out.push({ id: `${x}t${n}l${L}`, label: `Set ${student.name}'s ${l.skill} target from ${trainer.name} to Lv ${L} (${weeksText(pv.weeks as number | null)}${pv.cap ? ' ' + pv.cap : ''})`, group: 'lesson', cmd: { t: 'lesson', building, student: l.student, trainer: l.trainer, skill: l.skill, target: L }, preview: pv });
      }
    }
  }
  for (const m of studentsOf(s, building)) {
    if (!trainers.some(t => t.id !== m.id && teachable(m, t, building).length)) continue;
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
    return info(ev, `${findUnit(s, cmd.trainer)?.name} stops the ${l.skill} lesson.`);
  }
  const student = studentsOf(s, cmd.building).find(m => m.id === cmd.student), trainer = trainersOf(s, cmd.building).find(t => t.id === cmd.trainer);
  if (!student) return err(ev, cmd.building === PIT ? 'Only captives and thralls train at the Pit.' : 'Only mercs train at the Training Ground.');
  if (!trainer) return err(ev, 'That unit is not in a Trainer place.');
  if (trainer.id === student.id) return err(ev, 'Nobody teaches themselves.');
  if (!learnable(student, cmd.building).includes(cmd.skill)) return err(ev, `${student.name} cannot learn ${cmd.skill} here.`);
  const top = baseLevel(trainer, teacherSkill(cmd.skill));
  if (cmd.target <= baseLevel(student, cmd.skill) || cmd.target > top) return err(ev, `${trainer.name} teaches ${cmd.skill} from Lv ${baseLevel(student, cmd.skill) + 1} up to Lv ${top}, their own level.`);
  // one trainee at a time (D-1094 point 36a): a new trainee replaces the building's lessons; one lesson a Trainer
  s.base.lessons = [...s.base.lessons.filter(l => l.building !== cmd.building || (l.student === student.id && l.trainer !== trainer.id)),
    { building: cmd.building, student: student.id, trainer: trainer.id, skill: cmd.skill, target: cmd.target }];
  const scr = lessonScreen(cmd.building);
  if (s.screen.name === scr && s.screen.id) s.screen = { name: scr, ...(s.screen.from ? { from: s.screen.from } : {}) };
  info(ev, `${trainer.name} will teach ${student.name} ${cmd.skill} up to Lv ${cmd.target}.`);
}
