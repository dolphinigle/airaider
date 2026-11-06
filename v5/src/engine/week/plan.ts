// engine/week/plan.ts: the Week Plan view (D-0405 build slice B): one list of every unit and what it does this week (on the quest,
// working at <building>/<job>, teaching, studying, on loan, resting, idle) with the warnings that need a fix (units with no Job,
// needs unserved or short, paused lessons, a squad not full, an empty Broker seat, a Prestige dim) and where each fix is.
// A pure read of the state: no rules here, nothing changes. Both UIs render it (the CLI `weekplan` screen, the GUI Week plan).

import { JOBS } from '../data';
import type { GameState, ScreenName } from '../types';
import {
  activeLessons, activeNodes, activeSlots, jobOf, lessonStatus, lessonsOf, needsShort, placesLeft, prestigeInUse, studentsOf, teachable, trainersOf, unstaffedNeeds,
} from '../base';
import { OFFICE, loansOf } from '../contracts/read';
import { HALL, artisans, fillable, labourNow, queueWork } from '../craft';
import { idleUnits, previewWeek } from './index';
import { allUnits, findUnit } from '../util';

export type PlanKind = 'quest' | 'loan' | 'teach' | 'study' | 'work' | 'craft' | 'rest' | 'idle';
export interface PlanRow { unit: string; name: string; captive: boolean; kind: PlanKind; what: string; note?: string }
/** Where a warning is fixed: the screen to open (and its id, a building's name). The UIs match it to the listed `open` choice. */
export interface PlanFix { screen: ScreenName; id?: string; label: string }
export interface PlanWarning { text: string; fix?: PlanFix }
/** `links`: where to go from the plan whatever the warnings say (the Crafting desk once the Hall stands); the UIs match them to the `wf<n>` choices numbered after the warnings. */
export interface WeekPlan { rows: PlanRow[]; warnings: PlanWarning[]; links: PlanFix[]; counts: Record<PlanKind, number> }

export function weekPlan(s: GameState): WeekPlan {
  const plan = s.quest.plan, quest = s.quest.board.find(q => q.id === plan.quest);
  const full = !!quest && plan.squad.length === quest.size, loans = loansOf(s), lessons = activeLessons(s);
  const trainerIds = new Set(trainersOf(s).map(t => t.id));
  const rows: PlanRow[] = allUnits(s).map(m => {
    const base = { unit: m.id, name: m.name, captive: m.captive };
    if (plan.squad.includes(m.id)) return { ...base, kind: 'quest' as const, what: full ? `on the quest: ${quest!.title}` : `picked for ${quest?.title ?? 'the quest'} (squad ${plan.squad.length}/${quest?.size ?? '?'}: no quest unless it is filled)`, ...(full ? { note: 'home Job idles' } : {}) };
    const loan = loans.find(o => o.unit === m.id);
    if (loan) return { ...base, kind: 'loan' as const, what: `on loan to ${loan.client}: ${loan.skill}, ${loan.fee} gold + ${loan.xp} XP`, note: 'home Job idles' };
    const teaching = lessons.filter(x => x.lesson.trainer === m.id);
    if (teaching.length) return { ...base, kind: 'teach' as const, what: `teaching ${teaching.map(x => `${findUnit(s, x.lesson.student)?.name ?? '?'} ${x.lesson.skill}`).join(', ')}` };
    const learning = lessons.find(x => x.lesson.student === m.id);
    if (learning) return { ...base, kind: 'study' as const, what: `studying ${learning.lesson.skill} Lv ${learning.st.level} → ${learning.lesson.target} under ${findUnit(s, learning.lesson.trainer)?.name ?? '?'}`, note: 'home Job idles' };
    const home = jobOf(s, m.id), b = home ? s.base.buildings[home.building] : undefined, def = home ? JOBS[home.building]?.[home.job] : undefined;
    if (home && b && def) {
      const usable = b.jobs[home.job]!.workers.indexOf(m.id) < activeSlots(activeNodes(s, b), home.job, b.name);
      const paused = lessonsOf(s).filter(l => l.student === m.id || l.trainer === m.id).map(l => lessonStatus(s, l, undefined, false)).find(st => !st.teaching && !st.reason.startsWith('target reached'));
      if (def.kind === 'patient') return { ...base, kind: 'rest' as const, what: `resting in the ${home.building}` };
      if (!usable) return { ...base, kind: 'idle' as const, what: `no usable slot at ${home.building}/${def.name} (the slot is dark or not bought)` };
      if (home.building === HALL) { // D-0419: the Artisans' labour finishes the craft queue at End week
        const q = queueWork(s);
        return { ...base, kind: 'craft' as const, what: `crafting at ${HALL}: ${s.craft.queue.length ? `${s.craft.queue.length} in the queue (${q.wp} WP to go)` : 'nothing queued'}`, ...(paused ? { note: `lesson paused: ${paused.reason}` } : {}) };
      }
      return { ...base, kind: 'work' as const, what: `working at ${home.building}/${def.name}`, ...(paused ? { note: `lesson paused: ${paused.reason}` } : {}) };
    }
    const paused = lessonsOf(s).filter(l => l.student === m.id || l.trainer === m.id).map(l => lessonStatus(s, l, undefined, false)).find(st => !st.teaching && !st.reason.startsWith('target reached'));
    return { ...base, kind: 'idle' as const, what: trainerIds.has(m.id) ? 'trainer with no student' : 'no Job', ...(paused ? { note: `lesson paused: ${paused.reason}` } : {}) };
  });

  const warnings: PlanWarning[] = [];
  const idle = idleUnits(s).map(id => findUnit(s, id)?.name ?? id);
  if (idle.length) warnings.push({ text: `No Job (makes nothing this week): ${idle.join(', ')}`, fix: { screen: 'jobs', label: 'Job board' } });
  for (const u of unstaffedNeeds(s)) warnings.push({ text: `${u.need} NOT SERVED: nobody home at the ${u.building}; every merc's Morale falls`, fix: { screen: 'building', id: u.building, label: `Open ${u.building}` } });
  const short = needsShort(s);
  if (short.length) warnings.push({ text: `Short for the needs: ${short.map(x => `${x.good} ${x.have} of ${x.need}`).join(', ')} (unless this week's work makes it)`, fix: { screen: 'stock', label: 'Stock' } });
  for (const l of lessonsOf(s)) {
    const st = lessonStatus(s, l, undefined, false);
    if (!st.teaching && !st.reason.startsWith('target reached')) warnings.push({ text: `${findUnit(s, l.student)?.name ?? '?'}'s ${l.skill} lesson is paused: ${st.reason}`, fix: { screen: 'training', label: 'Training Ground' } });
  }
  if (s.base.buildings['Training Ground']) {
    const open = trainersOf(s).filter(t => placesLeft(s, t.id) > 0 && studentsOf(s).some(m => !lessonsOf(s).some(l => l.student === m.id) && teachable(m, t).length));
    if (open.length) warnings.push({ text: `${open.map(t => t.name).join(', ')} ${open.length > 1 ? 'have' : 'has'} a free student place and someone who could learn`, fix: { screen: 'training', label: 'Training Ground' } });
  }
  if (quest && !full) warnings.push({ text: `The squad for ${quest.title} is ${plan.squad.length}/${quest.size}: no quest this week unless it is filled`, fix: { screen: 'board', label: 'Quest board' } });
  const office = s.base.buildings[OFFICE];
  if (office) {
    if (!office.jobs[0]?.workers.length) warnings.push({ text: 'The Contracts Office has no Broker: no offers will come next week', fix: { screen: 'building', id: OFFICE, label: `Open ${OFFICE}` } });
    const open = (s.contracts?.offers ?? []).filter(o => o.status === 'open').length;
    if (open) warnings.push({ text: `${open} offer${open > 1 ? 's' : ''} still open on the Contracts board (they vanish at End week)`, fix: { screen: 'contracts', label: 'Contracts Office' } });
  }
  const hall = s.base.buildings[HALL];
  if (hall && s.craft?.opened && hall.eff > 0) {
    const open = s.craft.requests.filter(r => fillable(s, r)).length, crew = artisans(s).length;
    if (!crew) warnings.push({ text: `The ${HALL} has no Artisan at home: ${s.craft.queue.length ? 'the queued crafts get no labour' : 'nothing can be crafted'} this week`, fix: { screen: 'craft', label: 'Crafting desk' } });
    else if (!s.craft.queue.length) warnings.push({ text: `The Artisans' labour (${labourNow(s)} WP) goes unused: nothing is queued${open ? ` (${open} client request${open > 1 ? 's' : ''} your shelf can fill)` : ''}`, fix: { screen: 'craft', label: 'Crafting desk' } });
  }
  if (s.base.prestige.entries.length || prestigeInUse(s) > 0) {
    const dims = previewWeek(s).prestige.dims;
    if (dims.length) warnings.push({ text: `Prestige next week dims ${dims.map(d => `${d.label} ${Math.round(d.eff * 100)}%`).join(', ')}`, fix: { screen: 'prestige', label: 'Prestige sources' } });
  }
  const counts = { quest: 0, loan: 0, teach: 0, study: 0, work: 0, craft: 0, rest: 0, idle: 0 } as Record<PlanKind, number>;
  for (const r of rows) counts[r.kind]++;
  const links: PlanFix[] = s.base.buildings[HALL] && s.craft?.opened && hall!.eff > 0 ? [{ screen: 'craft', label: 'Crafting desk' }] : [];
  return { rows, warnings, links, counts };
}
