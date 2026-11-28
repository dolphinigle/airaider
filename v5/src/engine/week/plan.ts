// engine/week/plan.ts: the Week Plan view (D-0405 build slice B): one list of every unit and what it does this week (on the quest,
// working at <building>/<job>, teaching, studying, on loan, resting, idle) with the warnings that need a fix (units with no Job,
// needs unserved or short, paused lessons, a squad not full, a Prestige dim) and where each fix is.
// A pure read of the state: no rules here, nothing changes. Both UIs render it (the CLI `weekplan` screen, the GUI Week plan).

import { JOBS } from '../data';
import type { GameState, ScreenName } from '../types';
import {
  activeLessons, activeNodes, activeSlots, jobOf, lessonScreen, lessonStatus, lessonsOf, needsShort, prestigeInUse, studentsOf, teachable, trainersOf, traineeOf, unstaffedNeeds,
} from '../base';
import { OFFICE, loansOf } from '../contracts/read';
import { hungerPreview, idleUnits, previewWeek, unmetText } from './index';
import { tileWastes } from './views';
import { NEED_BUILDING } from '../data';
import { P } from '../params';
import { forgeNote, lockText, maxHp, wardWarning } from '../roster';
import { calendarView } from '../calendar';
import { allUnits, findUnit } from '../util';
import { TORTURE, controlView, controlWarning, levelsLost, manpowerOver, overWarning } from '../base/manpower';

export type PlanKind = 'quest' | 'loan' | 'teach' | 'study' | 'work' | 'rest' | 'idle';
/** `building`/`job`: where a unit works or rests (its home Job), for the GUI's building badge (the same as `what` says). */
export interface PlanRow { unit: string; name: string; thrall: boolean; kind: PlanKind; what: string; note?: string; building?: string; job?: string }
/** Where a warning is fixed: the screen to open (and its id, a building's name). The UIs match it to the listed `open` choice. */
export interface PlanFix { screen: ScreenName; id?: string; label: string }
/** What a warning is about, for the GUI's alert cards (the same facts as `text`, as data: D-0467). */
export type PlanWarnKind = 'leaving' | 'hungry' | 'thirsty' | 'forge' | 'control' | 'forecast' | 'idle' | 'unstaffed' | 'short' | 'lesson' | 'trainer' | 'squad' | 'offers' | 'prestige' | 'manpower' | 'ward' | 'tiles';
/**
 * A warning: its sentence (`text`, both UIs' words) and the same facts as fields: `units` the unit ids involved, `need` and
 * `building`, `goods` short goods with have and need, `n` of `of` (a hunger streak of the leave ladder, a squad of its size, open
 * offers, the weeks until a winter halt: 0 while it halts), `dims` the Prestige sources that dim.
 */
export interface PlanWarning {
  text: string; fix?: PlanFix; kind: PlanWarnKind; units?: string[]; need?: string; building?: string;
  goods?: { good: string; have: number; need: number }[]; n?: number; of?: number; dims?: { label: string; eff: number }[];
  /** D-0637: on the short warning, each basic need this week leaves unmet: its Morale cost and the mercs (names) */
  unmet?: { need: string; penalty: number; names: string[] }[];
  /** D-1154: on the tiles warning, each production building whose work runs past its tiles this week, with the WP unused */
  wastes?: { building: string; unused: number }[];
}
export interface WeekPlan { rows: PlanRow[]; warnings: PlanWarning[]; counts: Record<PlanKind, number>; calendar: string; forecast: string | null } // D-0426: the season line and the winter forecast

export function weekPlan(s: GameState): WeekPlan {
  const plan = s.quest.plan, quest = s.quest.board.find(q => q.id === plan.quest);
  const full = !!quest && plan.squad.length === quest.size, loans = loansOf(s), lessons = activeLessons(s);
  const trainerIds = new Set(trainersOf(s).map(t => t.id));
  const rows: PlanRow[] = allUnits(s).map(m => {
    const base = { unit: m.id, name: m.name, thrall: m.thrall };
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
      const at = { building: home.building, job: def.name };
      if (def.kind === 'patient') return { ...base, ...at, kind: 'rest' as const, what: `resting in the ${home.building}` };
      if (!usable) return { ...base, ...at, kind: 'idle' as const, what: `no usable slot at ${home.building}/${def.name} (the slot is dark or not bought)` };
      // D-0857, D-0859: the Warden works only with a captive seated; locked, it says so
      if (def.kind === 'warden') return lockText(s, m.id) ? { ...base, ...at, kind: 'work' as const, what: `${def.name} at ${home.building}: ${lockText(s, m.id)}` } : { ...base, ...at, kind: 'idle' as const, what: `${def.name} at ${home.building} with no captive seated (seat one on Pens)` };
      return { ...base, ...at, kind: 'work' as const, what: `working at ${home.building}/${def.name}`, ...(paused ? { note: `lesson paused: ${paused.reason}` } : {}) };
    }
    const paused = lessonsOf(s).filter(l => l.student === m.id || l.trainer === m.id).map(l => lessonStatus(s, l, undefined, false)).find(st => !st.teaching && !st.reason.startsWith('target reached'));
    return { ...base, kind: 'idle' as const, what: trainerIds.has(m.id) ? 'trainer with no student' : 'no Job', ...(paused ? { note: `lesson paused: ${paused.reason}` } : {}) };
  });

  const warnings: PlanWarning[] = [];
  // D-0426, D-0449: a merc one short Food or Drink week from leaving, and the hungry and thirsty ones; fixed at the need's building
  // (its worker, its items) once built, else at the Stock (buy or make the ration good)
  const hunger = hungerPreview(s);
  const fixAt = (need: string): PlanFix => { const b = NEED_BUILDING[need as keyof typeof NEED_BUILDING]; return s.base.buildings[b] ? { screen: 'building', id: b, label: `Open ${b}` } : { screen: 'stock', label: 'Stock' }; };
  for (const h of hunger.filter(x => x.leaving)) warnings.push({ text: `${h.name} WILL LEAVE if ${h.need} is short this week (${h.streak} short weeks in a row; ${h.shortNow ? 'this week looks short' : `this week looks ${h.need === 'Food' ? 'fed' : 'watered'}`})`, fix: fixAt(h.need), kind: 'leaving', units: [h.unit], need: h.need, n: h.streak, of: P.food.leaveAt });
  for (const need of ['Food', 'Drink'] as const) {
    const xs = hunger.filter(h => h.need === need && !h.leaving);
    if (xs.length) warnings.push({ text: `${need === 'Food' ? 'Hungry' : 'Thirsty'} (${need} short last week): ${xs.map(h => `${h.name}${h.shortNow ? ', short again this week' : ''}`).join('; ')}`, fix: fixAt(need), kind: need === 'Food' ? 'hungry' : 'thirsty', units: xs.map(h => h.unit), need });
  }
  const ward = wardWarning(s); // D-0857 point 7: the captive converts (or is done) with no free cell or room: it waits locked
  if (ward) warnings.push({ text: ward, fix: { screen: 'pens', label: 'Open the Pens' }, kind: 'ward', building: "Captive Yard" });
  const forge = forgeNote(s); // D-0802: a Material and no Forger, a Forger and no Material, too little gold: nothing made
  if (forge) warnings.push({ text: forge, fix: { screen: 'forge', label: 'Open the Forge' }, kind: 'forge', building: 'Forge' });
  // D-1063: the thralls' Defiance over Control this week as planned (too few Thrall masters home): every thrall's Terror falls to the share
  const underHeld = controlWarning(s);
  if (underHeld) { const v = controlView(s); warnings.push({ text: underHeld, fix: { screen: 'building', id: TORTURE, label: `Open ${TORTURE}` }, kind: 'control', building: TORTURE, n: Math.round(v.control * 10) / 10, of: Math.round(v.defiance * 10) / 10 }); }
  // D-0840: over the manpower limit: every unit supports fewer levels while it lasts (n: points over, of: the levels lost)
  const over = overWarning(s);
  if (over) warnings.push({ text: over, fix: { screen: 'prestige', label: 'Prestige' }, kind: 'manpower', n: manpowerOver(s), of: levelsLost(s) });
  const cal = calendarView(s);
  if (cal.forecast) warnings.push({ text: cal.forecast, fix: { screen: 'stock', label: 'Stock' }, kind: 'forecast', n: cal.next?.inWeeks ?? 0 });
  const idleIds = idleUnits(s), idle = idleIds.map(id => findUnit(s, id)?.name ?? id);
  if (idle.length) warnings.push({ text: `No Job (makes nothing this week): ${idle.join(', ')}`, fix: { screen: 'jobs', label: 'Job board' }, kind: 'idle', units: idleIds });
  for (const u of unstaffedNeeds(s)) warnings.push({ text: `${u.need} NOT SERVED: nobody home at the ${u.building}; every merc's Morale falls`, fix: { screen: 'building', id: u.building, label: `Open ${u.building}` }, kind: 'unstaffed', need: u.need, building: u.building });
  const short = needsShort(s), unmetBy = previewWeek(s).unmet, unmet = unmetText(unmetBy); // D-0546: the needs left unmet ride on the short warning
  const unmetRows = Object.entries(unmetBy).filter(([, ns]) => ns.length).map(([need, names]) => ({ need, penalty: P.morale.unmetPenalty[need] ?? 0, names }));
  if (short.length || unmet) warnings.push({ ...(unmetRows.length ? { unmet: unmetRows } : {}), text: [short.length ? `Short for the needs: ${short.map(x => `${x.good} ${x.have} of ${x.need}`).join(', ')} (unless this week's work makes it)` : null, unmet].filter(Boolean).join('; '), fix: { screen: 'stock', label: 'Stock' }, kind: 'short', goods: short.map(x => ({ good: x.good, have: x.have, need: x.need })) });
  for (const l of lessonsOf(s)) {
    const st = lessonStatus(s, l, undefined, false);
    if (!st.teaching && !st.reason.startsWith('target reached')) warnings.push({ text: `${findUnit(s, l.student)?.name ?? s.roster.pens?.find(c => c.id === l.student)?.name ?? '?'}'s ${l.skill} lesson is paused: ${st.reason}`, fix: { screen: lessonScreen(l.building), label: l.building === 'Training Pit' ? 'Pens' : 'Training Ground' }, kind: 'lesson', units: [l.student, l.trainer] });
  }
  for (const b of ['Training Ground', 'Training Pit']) {
    if (!s.base.buildings[b]) continue;
    // a Trainer with no lesson while someone could learn from it (the building's trainee, or anyone while it has none)
    const cur = traineeOf(s, b), open = trainersOf(s, b).filter(t => !lessonsOf(s, b).some(l => l.trainer === t.id) && studentsOf(s, b).some(m => (!cur || m.id === cur) && teachable(m, t, b).length));
    if (open.length) warnings.push({ text: `${open.map(t => t.name).join(', ')} at the ${b} ${open.length > 1 ? 'teach' : 'teaches'} nobody, and someone could learn`, fix: { screen: lessonScreen(b), label: b === 'Training Pit' ? 'Pens' : 'Training Ground' }, kind: 'trainer', units: open.map(t => t.id) });
  }
  if (quest && !full) warnings.push({ text: `The squad for ${quest.title} is ${plan.squad.length}/${quest.size}: no quest this week unless it is filled`, fix: { screen: 'board', label: 'Quest board' }, kind: 'squad', units: [...plan.squad], n: plan.squad.length, of: quest.size });
  const office = s.base.buildings[OFFICE];
  if (office) {
    const open = (s.contracts?.offers ?? []).filter(o => o.status === 'open').length;
    if (open) warnings.push({ text: `${open} offer${open > 1 ? 's' : ''} still open on the Contracts board (they vanish at End week)`, fix: { screen: 'contracts', label: 'Contracts Office' }, kind: 'offers', n: open });
  }
  if (s.base.prestige.entries.length || prestigeInUse(s) > 0) {
    const dims = previewWeek(s).prestige.dims;
    if (dims.length) warnings.push({ text: `Prestige next week dims ${dims.map(d => `${d.label} ${Math.round(d.eff * 100)}%`).join(', ')}`, fix: { screen: 'prestige', label: 'Prestige sources' }, kind: 'prestige', dims });
  }
  // D-1154 (D-1103 point 636): the buildings whose work runs past their tiles this week, last so the wf links before it keep their numbers
  const wastes = tileWastes(s);
  if (wastes.length) warnings.push({ text: `Work wasted, no tile takes it: ${wastes.map(w => `${w.name} ${w.unused} WP (${w.skips.length ? `tiles skip: ${w.skips.join(', ')}` : `buy a tile, ${w.price} g`})`).join('; ')}`, fix: { screen: 'building', id: wastes[0]!.name, label: `Open ${wastes[0]!.name}` }, kind: 'tiles', building: wastes[0]!.name, n: Math.round(wastes.reduce((a, w) => a + w.unused, 0) * 10) / 10, wastes: wastes.map(w => ({ building: w.name, unused: w.unused })) });
  const counts = { quest: 0, loan: 0, teach: 0, study: 0, work: 0, rest: 0, idle: 0 } as Record<PlanKind, number>;
  for (const r of rows) counts[r.kind]++;
  for (const r of rows) { const hs = hunger.filter(x => x.unit === r.unit).map(h => h.text); if (hs.length) r.note = [r.note, ...hs].filter(Boolean).join(' · '); }
  return { rows, warnings, counts, calendar: cal.label, forecast: cal.forecast };
}
