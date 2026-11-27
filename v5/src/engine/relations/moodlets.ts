// engine/relations/moodlets: D-1123, the Morale moodlets (D-1103 points 434, 443-445, 447; design/relationships.artifact.html "The Morale
// moodlets"). A general system for temporary Morale: a moodlet has points and a length in weeks and fades evenly week by week (a 6-week
// moodlet counts 6/6, 5/6 ... 1/6 of its points); length 0 is "while", held at full points until its writer drops it. A point is 1% of the
// Morale the merc's level needs (P.morale.forLevel): Morale = points × 1% × that, rounded, at least 1; a kind with a fixed `morale` gives
// that at every level instead (Beside a rival −1, D-1103 point 516; moodletMoraleOf). Each kind is counted once: a new
// one of a kind replaces the old. setMorale adds moodletMorale as one more term. Pure: params and types only.

import { P } from '../params';
import type { Merc, Moodlet } from '../types';

/** A moodlet's points this week: full for a "while" one, else its points × the weeks left ÷ its length (0 once its weeks are over). */
export function moodletPoints(md: Moodlet, week: number): number {
  if (md.weeks <= 0) return md.points;
  const age = week - md.week;
  return age < 0 || age >= md.weeks ? 0 : (md.points * (md.weeks - age)) / md.weeks;
}

/** Point 444: Morale = points × P.moodlets.pointShare × P.morale.forLevel[level], rounded to the nearest whole, at least 1 (its sign kept); 0 points give 0. */
export function pointsMorale(points: number, level: number): number {
  if (Math.abs(points) < 1e-9) return 0;
  const f = P.morale.forLevel, need = f[Math.max(0, Math.min(f.length - 1, Math.round(level)))] ?? 0;
  return Math.sign(points) * Math.max(1, Math.round(Math.abs(points) * P.moodlets.pointShare * need));
}

/** A moodlet's Morale this week at a level, its points `pts` faded: a kind with a fixed Morale (D-1103 point 516: Beside a rival, −1 at every
 *  level) gives that, faded by the same share as its points (rounded, at least 1, its sign kept); every other kind pointsMorale. */
export function moodletMoraleOf(md: Moodlet, pts: number, level: number): number {
  const fixed = P.moodlets.kinds[md.kind]?.morale;
  if (fixed == null) return pointsMorale(pts, level);
  if (Math.abs(pts) < 1e-9 || Math.abs(md.points) < 1e-9) return 0;
  return Math.sign(fixed) * Math.max(1, Math.round(Math.abs(fixed * (pts / md.points))));
}

/** A kind's label (P.moodlets.kinds), or the kind itself. */
export const moodletLabel = (kind: string): string => P.moodlets.kinds[kind]?.label ?? kind;

/** Give a moodlet of a kind (its table's points and weeks unless given): it replaces one of the same kind (each kind counted once). */
export function giveMoodlet(m: Merc, kind: string, week: number, points?: number, weeks?: number): void {
  const k = P.moodlets.kinds[kind];
  const md: Moodlet = { kind, points: points ?? k?.points ?? 0, week, weeks: weeks ?? k?.weeks ?? 1 };
  m.moodlets = [...(m.moodlets ?? []).filter(x => x.kind !== kind), md];
}
/** Drop a kind (a "while" moodlet whose condition ended). */
export const dropMoodlet = (m: Merc, kind: string): void => { if (m.moodlets?.some(x => x.kind === kind)) m.moodlets = m.moodlets.filter(x => x.kind !== kind); };
/** Drop the moodlets whose weeks are over (the weekly step, before new ones are given). */
export function pruneMoodlets(m: Merc, week: number): void {
  if (m.moodlets?.length) m.moodlets = m.moodlets.filter(x => x.weeks <= 0 || week - x.week < x.weeks);
}

/** One row of a merc's moodlets this week: its label, points now (faded), Morale and the weeks left (null: while it lasts). */
export interface MoodletRow { kind: string; label: string; points: number; morale: number; left: number | null }
export function moodletRows(m: Pick<Merc, 'moodlets' | 'level'>, week: number): MoodletRow[] {
  return (m.moodlets ?? []).flatMap(md => {
    const pts = moodletPoints(md, week);
    if (Math.abs(pts) < 1e-9) return [];
    return [{ kind: md.kind, label: moodletLabel(md.kind), points: Math.round(pts * 100) / 100, morale: moodletMoraleOf(md, pts, m.level), left: md.weeks <= 0 ? null : md.weeks - (week - md.week) }];
  });
}
/** The moodlets' Morale this week (setMorale's term; mercs only). */
export const moodletMorale = (m: Pick<Merc, 'moodlets' | 'level'>, week: number): number => moodletRows(m, week).reduce((a, r) => a + r.morale, 0);
