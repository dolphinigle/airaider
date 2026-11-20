// engine/base/training.ts: the Training Ground's trainer slots and student places (D-0405, D-0385, D-0386; design/training.md
// "Trainer rows and student places"). A staffed Trainer slot (the Training Ground's one Job, Leadership) opens a student place
// (P.training.places; the "Student place 2" upgrade makes it two). A program (`Lesson`, one per student) is a skill the student
// holds plus a target BASE level, taught by one trainer, who teaches only up to the trainer's own BASE level in that skill.
// Pace: P.training.xpPerWp skill XP a week per WP of the trainer's output (each student gets the trainer's whole output). The
// trainer's week is teaching; a taught student's home Job idles that week. A program that cannot run pauses with a reason and
// charges nothing (the student keeps working at home). Progress is the student's own skill XP, so the star soft cap, the
// unit's cap and D-0390's one bar of overflow apply as they do for every skill. Thrall lessons are not built
// (D-0404; D-0428 gives captives the Pit's skill lessons, a later stage): students are mercs. Ids: tr tn tc tx tt tp tov.
// The Level lesson (the designer, 2026-11-20: "training ground should be the main way to level up new mercs"): Lesson.skill is
// LEVEL_LESSON; each week it teaches, the student's merc level jumps to levelLessonTo (the mean of the two working levels, rounded
// up, at least one level) with an empty bar. The same week as a skill lesson (the trainer's week is teaching, the home Job idles);
// it runs while set, one jump a week, until the player ends it.

import { P } from '../params';
import { ALL_SKILLS, JOBS, type SkillName } from '../data';
import type { BaseCommand, Choice, GameEvent, GameState, Lesson, Merc, WorkLine } from '../types';
import { LEVEL_LESSON, baseLevel, isLevelLesson, isLocked, lessonWeeks, levelLessonTo, skillCap, skillCapWhy, skillXpToReach, workingLevel } from '../roster';
import { err, findUnit, info, round1 } from '../util';
import { loanedOut } from '../contracts/read';
import { activeNodes, activeSlots, jobsOf } from './rules';
import { workerWp } from './wp';

export const TRAINING = 'Training Ground';
/** The Training Ground's upgrade that opens the second student place per trainer (the card's special "Student place 2"). */
const STUDENT_NODE = 'special:Student place 2';

// ------------------------------------------------------------ reads

export const lessonsOf = (s: GameState): Lesson[] => s.base.lessons ?? [];
export const lessonFor = (s: GameState, student: string): Lesson | undefined => lessonsOf(s).find(l => l.student === student);

/** Units in the Training Ground's usable Trainer slots (the staffed slots, away or not). */
export function trainersOf(s: GameState): Merc[] {
  const b = s.base.buildings[TRAINING];
  if (!b || !b.jobs[0]) return [];
  return b.jobs[0].workers.slice(0, activeSlots(activeNodes(s, b), 0, TRAINING)).map(id => findUnit(s, id)).filter((m): m is Merc => !!m);
}
/** Student places each staffed trainer opens now (D-0405: one; two with the upgrade). */
export function placesPerTrainer(s: GameState): number {
  const b = s.base.buildings[TRAINING];
  return b && (activeNodes(s, b)[STUDENT_NODE] ?? 0) > 0 ? P.training.placesUpgraded : P.training.places;
}
/** Student places per trainer that the "Student place 2" upgrade would still add (0 once it runs): the GUI's locked seat. */
export const placesLocked = (s: GameState): number => Math.max(0, P.training.placesUpgraded - placesPerTrainer(s));
/** The pace rule in words, for the screens' tips: "Each student gets 30 XP a week per work of the trainer". */
export const paceRule = (): string => `Each student gets ${P.training.xpPerWp} XP a week per work of the trainer`;
/** A trainer's pace as its sum, for the tips: "2.4 work a week × 30 XP". */
export const paceText = (s: GameState, trainer: Merc): string => `${round1(trainerOutput(s, trainer))} work a week × ${P.training.xpPerWp} XP`;
/** Free student places on one staffed trainer (0 if the unit is not a staffed trainer). */
export function placesLeft(s: GameState, trainer: string): number {
  if (!trainersOf(s).some(t => t.id === trainer)) return 0;
  return Math.max(0, placesPerTrainer(s) - lessonsOf(s).filter(l => l.trainer === trainer).length);
}
/** Mercs who could be students: not thralls, not a trainer. */
export const studentsOf = (s: GameState): Merc[] => s.roster.mercs.filter(m => !trainersOf(s).some(t => t.id === m.id) && !isLocked(s, m.id)); // D-0859: a locked Warden takes no lesson
export const isTrainer = (s: GameState, unit: string): boolean => trainersOf(s).some(t => t.id === unit);

/** Who is away this week: a full squad on the quest (End week sends only a full one) and the mercs on a Merc loan (D-0405). */
export function awayNow(s: GameState): string[] {
  const plan = s.quest.plan, q = s.quest.board.find(x => x.id === plan.quest);
  const squad = s.phase === 'plan' && q && plan.squad.length === q.size ? plan.squad : [];
  return [...squad, ...loanedOut(s).filter(u => !squad.includes(u))];
}

/** A trainer's output in WP a week as runHomeWork counts it (toggles not counted): the one per-worker figure, workerWp. */
export function trainerOutput(s: GameState, trainer: Merc): number {
  return workerWp(s, trainer, TRAINING, 0);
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
  level: number;           // the student's BASE level in the skill now
  trainerLevel: number;    // the trainer's BASE level in it (0 if none)
  goal: number;            // what this week's lessons aim at: the target held to the trainer's level
  reach: number;           // how far the student can get now: the goal held to what its level and Morale let the skill train to
  wp: number;              // the trainer's output (preview: toggles not counted)
  xpWeek: number;          // raw skill XP a week (before the star-cap cut)
  weeks: number | null;    // weeks to the goal, by the real rules; null: never (capped)
}

/** One program as the week would play it. `away`: the ids on the quest (default: this plan's squad). */
export function lessonStatus(s: GameState, l: Lesson, away: string[] = awayNow(s), withWeeks = true): LessonStatus {
  const student = findUnit(s, l.student), trainer = findUnit(s, l.trainer), skill = l.skill as SkillName, lv = isLevelLesson(l);
  // a Level lesson: the student's merc level now, the trainer's working level, and this week's jump (levelLessonTo) as its goal
  const level = student ? (lv ? student.level : baseLevel(student, skill)) : 0, trainerLevel = trainer ? (lv ? workingLevel(trainer) : baseLevel(trainer, skill)) : 0;
  const goal = lv ? (student && trainer ? levelLessonTo(student, trainer) : level) : Math.min(l.target, trainerLevel);
  const b = s.base.buildings[TRAINING], wp = b && trainer ? trainerOutput(s, trainer) : 0, xpWeek = lv ? 0 : P.training.xpPerWp * wp;
  const reach = lv ? goal : student ? Math.min(goal, Math.max(level, skillCap(student))) : goal;
  const pause = (reason: string): LessonStatus => ({ teaching: false, reason, level, trainerLevel, goal, reach, wp, xpWeek, weeks: null });
  if (!student || (!lv && !student.skills[skill])) return pause('the student no longer holds the skill');
  if (!b) return pause('no Training Ground');
  if (b.eff <= 0) return pause('the Training Ground is dark (Prestige short)');
  if (!trainer || !trainersOf(s).some(t => t.id === trainer.id)) return pause(`trainer missing: ${trainer?.name ?? 'the trainer'} is not in a Trainer slot`);
  // student places hold at run time (D-0405): the trainer's first `placesPerTrainer` programs (list order) teach, the later ones pause
  // (the upgrade went dark, or a command/old save put too many on one trainer)
  const per = placesPerTrainer(s);
  if (lessonsOf(s).filter(x => x.trainer === trainer.id).findIndex(x => x.student === l.student) >= per) {
    return pause(`no free student place: ${trainer.name} has ${per}${per < P.training.placesUpgraded ? ' (the Student place 2 upgrade is dark or not bought)' : ''}`);
  }
  if (away.includes(trainer.id)) return pause(`${trainer.name} is away ${loanedOut(s).includes(trainer.id) ? 'on loan' : 'on the quest'}`);
  if (away.includes(student.id)) return pause(`${student.name} is away ${loanedOut(s).includes(student.id) ? 'on loan' : 'on the quest'}`);
  if (isTrainer(s, student.id)) return pause(`${student.name} is a trainer: a trainer's week is teaching`);
  if (isPatient(s, student.id)) return pause(`${student.name} is resting in the Infirmary`);
  if (lv && student.level >= P.roster.maxLevel) return pause(`${student.name} is at the top level (Lv ${P.roster.maxLevel})`);
  if (lv && goal <= level) return pause(`trainer too low: ${trainer.name} works at Lv ${trainerLevel}, ${student.name} is at Lv ${level} (the average, rounded down, must be above it)`);
  if (lv) return { teaching: true, reason: '', level, trainerLevel, goal, reach, wp, xpWeek, weeks: 1 };
  if (level >= l.target) return pause(`target reached (Lv ${l.target}): stop it or set a higher target`);
  if (trainerLevel <= level) return pause(`trainer too low: ${trainer.name} has ${skill} ${trainerLevel || 'none'}, ${student.name} is at ${level}`);
  if (level >= skillCap(student)) return pause(`skill capped at Lv ${skillCap(student)} (${skillCapWhy(student)})`);
  return { teaching: true, reason: '', level, trainerLevel, goal, reach, wp, xpWeek, weeks: withWeeks ? lessonWeeks(student, skill, reach, xpWeek) : null };
}

/** The programs that run this week, with their status (`away`: the squad). */
export function activeLessons(s: GameState, away: string[] = awayNow(s)): { lesson: Lesson; st: LessonStatus }[] {
  return lessonsOf(s).map(lesson => ({ lesson, st: lessonStatus(s, lesson, away, false) })).filter(x => x.st.teaching);
}
/** Students whose home Job idles this week (D-0405: a taught student's week is the lesson). */
export const taughtStudents = (s: GameState, away: string[]): Set<string> => new Set(activeLessons(s, away).map(x => x.lesson.student));

/** "3 weeks", "99+ weeks", "never (capped)": a program's time to its goal. */
export function weeksText(weeks: number | null): string {
  if (weeks == null) return 'never (capped)';
  if (weeks > P.training.previewWeeks) return `${P.training.previewWeeks}+ weeks`;
  return weeks === 1 ? '1 week' : `${weeks} weeks`;
}
/** The Level lesson's rule in words, for the lines and tips. */
export const levelRule = 'a week takes the student to the average of both working levels, rounded down, so the trainer must work at least two levels above; it runs until stopped';
/** A merc can take a Level lesson: not yet at the game's top level. */
export const canLevelLesson = (m: Merc, trainer?: Merc): boolean => m.level < P.roster.maxLevel && (!trainer || levelLessonTo(m, trainer) > m.level);

/** When the unit's own level or Morale stops a lesson short of its goal: " (then capped at Lv 2: Morale 0 supports Lv 2)". */
export function capNote(student: Merc, goal: number): string {
  return skillCap(student) < goal ? ` (then capped at Lv ${skillCap(student)}: ${skillCapWhy(student)})` : '';
}
/** A program as one line for the screens and the report. */
export function lessonLine(s: GameState, l: Lesson): string {
  const student = findUnit(s, l.student), trainer = findUnit(s, l.trainer), st = lessonStatus(s, l);
  if (isLevelLesson(l)) {
    const lead = `${student?.name ?? l.student}: Level lesson from ${trainer?.name ?? l.trainer}`, idle = idlesText(s, l.student);
    return st.teaching ? `${lead} · Lv ${st.level} → ${st.goal} this week${idle ? ` · ${idle}` : ''} · ${levelRule}` : `${lead} · Lv ${st.level} · PAUSED: ${st.reason}`;
  }
  const head = `${student?.name ?? l.student}: ${l.skill} Lv ${st.level} → ${l.target} from ${trainer?.name ?? l.trainer}`, idle = idlesText(s, l.student);
  return st.teaching ? `${head} · +${round1(st.xpWeek)} XP a week${idle ? ` · ${idle}` : ''}${st.goal < l.target ? ` (stops at Lv ${st.goal}, the trainer's level)` : ''} · ${weeksText(st.weeks)} to Lv ${st.reach}${student ? capNote(student, st.goal) : ''}`
    : `${head} · PAUSED: ${st.reason}`;
}

// ------------------------------------------------------------ the week

/** The student lines of the week: one per taught student, the trainer's output (its share of the building's) as their WP. */
export function lessonLines(s: GameState, present: Merc[], powers: number[], out: number, away: string[]): WorkLine[] {
  const raw = powers.reduce((a, x) => a + x, 0);
  return activeLessons(s, away).flatMap(({ lesson, st }) => {
    const i = present.findIndex(m => m.id === lesson.trainer);
    if (i < 0 || raw <= 0) return [];
    return [{ unit: lesson.student, building: TRAINING, job: 'Student', wp: out * (powers[i]! / raw), made: {}, note: 'lesson', skill: lesson.skill, trainer: lesson.trainer, target: st.goal }];
  });
}

/** Report lines for the week's lessons (after the XP): who learned what, who finished, who is paused and why. */
export function lessonSummary(s: GameState, work: WorkLine[], away: string[]): string[] {
  const out: string[] = [], taught = new Set(work.filter(w => w.note === 'lesson').map(w => w.unit));
  for (const l of lessonsOf(s)) {
    const student = findUnit(s, l.student), trainer = findUnit(s, l.trainer);
    if (!student) continue;
    if (isLevelLesson(l)) {
      const st = lessonStatus(s, l, away);
      if (taught.has(l.student)) out.push(`Level lesson: ${student.name} reaches Lv ${student.level} under ${trainer?.name ?? '?'} (next week Lv ${student.level} → ${st.goal}; it runs until you stop it).`);
      else if (!st.teaching) out.push(`Lesson paused: ${student.name}'s Level lesson from ${trainer?.name ?? '?'} (${st.reason}).`);
      continue;
    }
    const lvl = baseLevel(student, l.skill as SkillName);
    if (taught.has(l.student)) {
      if (lvl >= l.target) out.push(`Lesson done: ${student.name} reaches ${l.skill} ${lvl} (taught by ${trainer?.name ?? '?'}); the place is free once you stop it.`);
      else {
        const st = lessonStatus(s, l, away);
        out.push(`Lesson: ${student.name} learns ${l.skill} from ${trainer?.name ?? '?'} (Lv ${lvl}, target ${l.target}${st.teaching ? `, ${weeksText(st.weeks)} left` : st.reason ? `; ${st.reason}` : ''}).`);
      }
    } else {
      const st = lessonStatus(s, l, away);
      if (!st.teaching && !st.reason.startsWith('target reached')) out.push(`Lesson paused: ${student.name}'s ${l.skill} from ${trainer?.name ?? '?'} (${st.reason}).`);
    }
  }
  return out;
}

/** One short clause for the End week choice: how many lessons run and why the rest pause. */
export function lessonNote(s: GameState): string | null {
  const ls = lessonsOf(s);
  if (!ls.length) return null;
  const sts = ls.map(l => ({ l, st: lessonStatus(s, l, awayNow(s), false) })), run = sts.filter(x => x.st.teaching).length, off = sts.filter(x => !x.st.teaching && !x.st.reason.startsWith('target reached'));
  const idles = sts.filter(x => x.st.teaching).flatMap(x => { const h = homeJobsOf(s, x.l.student); return h.length ? [`${findUnit(s, x.l.student)?.name} idles ${h.join(', ')}`] : []; });
  return `Lessons: ${run} teaching${idles.length ? ` (${idles.join('; ')})` : ''}${off.length ? `, ${off.length} paused (${off.slice(0, 2).map(x => `${findUnit(s, x.l.student)?.name}: ${x.st.reason}`).join('; ')}${off.length > 2 ? '; …' : ''})` : ''}`;
}

/** Take a unit's programs out (it died, was dismissed or sold): as student or trainer. */
export function dropLessons(s: GameState, unit: string): void {
  if (s.base.lessons) s.base.lessons = s.base.lessons.filter(l => l.student !== unit && l.trainer !== unit);
}

// ------------------------------------------------------------ choices (screen 'training')

const unitNo = (s: GameState, m: Merc): number => s.roster.mercs.indexOf(m) + 1;
const skillNo = (k: string): number => ALL_SKILLS.indexOf(k as SkillName) + 1;

/** Skills a trainer could teach a student now: both hold it and the trainer's BASE level is above the student's (D-0405). */
export function teachable(student: Merc, trainer: Merc): SkillName[] {
  return (Object.keys(student.skills) as SkillName[]).filter(k => baseLevel(trainer, k) > baseLevel(student, k)).sort((a, b) => ALL_SKILLS.indexOf(a) - ALL_SKILLS.indexOf(b));
}

/** The program a pick would make, previewed: the weekly XP and the weeks to its goal, by the same rules the week plays. */
function previewOf(s: GameState, student: Merc, trainer: Merc, skill: SkillName, target: number): Record<string, unknown> {
  const wp = trainerOutput(s, trainer), xpWeek = P.training.xpPerWp * wp, goal = Math.min(target, baseLevel(trainer, skill));
  const reach = Math.min(goal, Math.max(baseLevel(student, skill), skillCap(student)));
  return { skill, from: baseLevel(student, skill), target, goal, reach, trainer: trainer.id, wp: round1(wp), xpWeek: round1(xpWeek), weeks: lessonWeeks(student, skill, reach, xpWeek), cap: capNote(student, goal).trim(), idles: idlesText(s, student.id) };
}

/** Choices on the Training Ground screen: the overview (stop, retarget, pick a student) and, with a student's id, the program picker. */
export function trainingChoices(s: GameState): Choice[] {
  if (!s.base.buildings[TRAINING]) return [];
  const out: Choice[] = [], trainers = trainersOf(s), picked = s.screen.id ? s.roster.mercs.find(m => m.id === s.screen.id && !isLocked(s, m.id)) : undefined;
  if (picked) {
    out.push({ id: 'tov', label: 'Back to the Training Ground', group: 'open', cmd: { t: 'open', screen: 'training' } });
    const cur = lessonFor(s, picked.id);
    for (const t of trainers) {
      if (t.id === picked.id || (placesLeft(s, t.id) <= 0 && cur?.trainer !== t.id)) continue;
      for (const k of teachable(picked, t)) {
        // one option per target from the next level up to the trainer's own level (the trainer's level first: the usual pick)
        for (let target = baseLevel(t, k); target > baseLevel(picked, k); target--) {
          const pv = previewOf(s, picked, t, k, target);
          out.push({
            id: `tp${unitNo(s, picked)}t${unitNo(s, t)}k${skillNo(k)}l${target}`, group: 'lesson',
            label: `${t.name} teaches ${picked.name} ${k} Lv ${baseLevel(picked, k)} → ${target} (+${pv.xpWeek} XP a week, ${weeksText(pv.weeks as number | null)}${pv.cap ? ' ' + pv.cap : ''}${pv.idles ? `; ${pv.idles}` : ''})`,
            cmd: { t: 'lesson', student: picked.id, trainer: t.id, skill: k, target }, preview: pv,
          });
        }
      }
      // the Level lesson after the skills: this week's jump, shown as "Lv 1 → 6"
      if (canLevelLesson(picked, t)) {
        const to = levelLessonTo(picked, t), idles = idlesText(s, picked.id);
        out.push({
          id: `tp${unitNo(s, picked)}t${unitNo(s, t)}lv`, group: 'lesson',
          label: `${t.name} teaches ${picked.name} Level: Lv ${picked.level} → ${to} this week, then a jump each week until stopped${idles ? `; ${idles}` : ''}`,
          cmd: { t: 'lesson', student: picked.id, trainer: t.id, skill: LEVEL_LESSON, target: to },
          preview: { skill: LEVEL_LESSON, from: picked.level, target: to, goal: to, reach: to, trainer: t.id, wp: round1(trainerOutput(s, t)), xpWeek: 0, weeks: 1, cap: '', idles },
        });
      }
    }
    return out;
  }
  for (const l of lessonsOf(s)) {
    const student = findUnit(s, l.student), trainer = findUnit(s, l.trainer);
    if (!student || (!isLevelLesson(l) && !student.skills[l.skill as SkillName]) || student.thrall) continue;
    const n = unitNo(s, student);
    out.push({ id: `tx${n}`, label: `Stop ${student.name}'s ${l.skill} lesson`, group: 'lesson', cmd: { t: 'endLesson', student: l.student } });
    out.push({ id: `tc${n}`, label: `Change ${student.name}'s lesson (skill or trainer)`, group: 'open', cmd: { t: 'open', screen: 'training', id: student.id } });
    if (!isLevelLesson(l) && trainer && trainersOf(s).some(t => t.id === trainer.id)) {
      for (let L = baseLevel(student, l.skill as SkillName) + 1; L <= baseLevel(trainer, l.skill as SkillName); L++) {
        if (L === l.target) continue;
        const pv = previewOf(s, student, trainer, l.skill as SkillName, L);
        out.push({ id: `tt${n}t${L}`, label: `Set ${student.name}'s ${l.skill} target to Lv ${L} (${weeksText(pv.weeks as number | null)}${pv.cap ? ' ' + pv.cap : ''})`, group: 'lesson', cmd: { t: 'lesson', student: l.student, trainer: l.trainer, skill: l.skill, target: L }, preview: pv });
      }
    }
  }
  for (const m of studentsOf(s)) {
    if (lessonFor(s, m.id) || !trainers.some(t => t.id !== m.id && placesLeft(s, t.id) > 0 && (canLevelLesson(m, t) || teachable(m, t).length))) continue;
    out.push({ id: `tn${unitNo(s, m)}`, label: `Choose a lesson for ${m.name}`, group: 'open', cmd: { t: 'open', screen: 'training', id: m.id } });
  }
  return out;
}

/** Apply a lesson command (already checked against choices()). */
export function applyLessonCommand(s: GameState, cmd: Extract<BaseCommand, { t: 'lesson' | 'endLesson' }>, ev: GameEvent[]): void {
  s.base.lessons ??= [];
  if (cmd.t === 'endLesson') {
    const l = lessonFor(s, cmd.student);
    if (!l) return err(ev, 'That student has no lesson.');
    s.base.lessons = s.base.lessons.filter(x => x !== l);
    return info(ev, `${findUnit(s, cmd.student)?.name} stops the ${l.skill} lesson.`);
  }
  const student = s.roster.mercs.find(m => m.id === cmd.student), trainer = trainersOf(s).find(t => t.id === cmd.trainer), skill = cmd.skill as SkillName;
  if (!student) return err(ev, 'Only mercs can be students.');
  if (!trainer) return err(ev, 'That unit is not in a Trainer slot.');
  if (trainer.id === student.id || isTrainer(s, student.id)) return err(ev, 'A trainer cannot be a student, and nobody teaches themselves.');
  if (isLevelLesson(cmd)) {
    if (!canLevelLesson(student)) return err(ev, `${student.name} is at the top level (Lv ${P.roster.maxLevel}).`);
    if (!canLevelLesson(student, trainer)) return err(ev, `${trainer.name} works at Lv ${workingLevel(trainer)}: too close to ${student.name}'s Lv ${student.level} for a Level lesson (the average, rounded down, must be above it).`);
    const cur = lessonFor(s, student.id);
    if (cur?.trainer !== trainer.id && placesLeft(s, trainer.id) <= 0) return err(ev, `${trainer.name} has no free student place.`);
    s.base.lessons = [...s.base.lessons.filter(l => l.student !== student.id), { student: student.id, trainer: trainer.id, skill: LEVEL_LESSON, target: 0 }];
    if (s.screen.name === 'training' && s.screen.id) s.screen = { name: 'training', ...(s.screen.from ? { from: s.screen.from } : {}) };
    return info(ev, `${trainer.name} will teach ${student.name} a level each week: Lv ${student.level} → ${levelLessonTo(student, trainer)} this week.`);
  }
  if (!student.skills[skill]) return err(ev, `${student.name} does not hold ${skill}.`);
  if (cmd.target <= baseLevel(student, skill) || cmd.target > baseLevel(trainer, skill)) return err(ev, `${trainer.name} teaches ${skill} from Lv ${baseLevel(student, skill) + 1} up to Lv ${baseLevel(trainer, skill)}, their own level.`);
  const cur = lessonFor(s, student.id);
  if (cur?.trainer !== trainer.id && placesLeft(s, trainer.id) <= 0) return err(ev, `${trainer.name} has no free student place.`);
  s.base.lessons = [...s.base.lessons.filter(l => l.student !== student.id), { student: student.id, trainer: trainer.id, skill, target: cmd.target }];
  if (s.screen.name === 'training' && s.screen.id) s.screen = { name: 'training', ...(s.screen.from ? { from: s.screen.from } : {}) };
  info(ev, `${trainer.name} will teach ${student.name} ${skill} up to Lv ${cmd.target}.`);
}
