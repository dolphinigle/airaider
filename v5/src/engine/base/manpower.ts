// engine/base/manpower: the three limits on the company's size (D-0813) and the Thrall masters' Control (D-1063).
// 1. Mercs: the Dormitory's rooms. 2. Thralls: the Prison's cells. 3. Overall manpower: mercs + P.base.thrallHousing x thralls
// against P.prestige.manpower.base + the manpower of the Prestige ladder's rungs paid (D-0815, ladder's manpowerAt; rungs are paid once, so it never falls).
// Captives in the pens count for none. Rooms and cells block a join; the overall limit blocks none (D-0839), it caps the work
// (D-1103 point 1031, amends D-0840): the units at work (a worker seat, the quest squad, a loan) take at most the limit, the rest idle.
// A Patient bed, a trainee place and a lesson are not work. Over the limit nothing is refused and nobody is ever taken off a Job:
// End week waits (overWork) until the player idles enough (D-1103 point 1121).
// D-1063: Control (the Torture Chamber's Thrall masters' work x P.captives.controlPerWp) against the thralls' summed Defiance (by earned
// level); short, every thrall's Terror x Control / Defiance.

import { P } from '../params';
import type { GameState, Merc } from '../types';
import { manpowerAt, rungAt, rungManpower, rungsHeld, rungsPaid } from './ladder';
import { buildingWp, figText, staffOf, wpCtx } from './wp';
import { awayIds } from '../contracts/read';
import { findUnit } from '../util';
import { BUILDINGS } from '../data';
import { jobsOf } from './rules';
import { housingFull } from './actions';
import { PRISON, bedWord, housingCapAt, treeOf } from './tree';

export type ManKind = 'merc' | 'thrall';
const EPS = 1e-9;
/** Only the decimals needed, at most two: 13, 13.5, 13.25 (one decimal would show 5.25 as 5.3, and a unit that fits would look over). */
export const mpText = (x: number): string => String(Math.round(x * 100) / 100);
/** What one more merc or thrall takes of the overall limit. */
export const manpowerTake = (kind: ManKind): number => (kind === 'merc' ? 1 : P.base.thrallHousing);
/** The overall limit with `rungs` rungs counted (default: the game's now, D-1076: the paid rungs the Prestige held still reaches). */
export const manpowerLimit = (s: GameState, rungs = rungsHeld(s)): number => manpowerAt(rungs, s); // D-1103 point 1212: the difficulty's extra
/** Manpower used: mercs + thrallHousing x thralls (captives in the pens take none). */
export const manpowerUsed = (s: GameState): number => s.roster.mercs.length + P.base.thrallHousing * s.roster.thralls.length;
/** Does one more merc (thrall) fit under the overall limit? (Nothing is blocked by it, D-0839: the warning and the auto-player read this.) */
export const manpowerFits = (s: GameState, kind: ManKind): boolean => manpowerUsed(s) + manpowerTake(kind) <= manpowerLimit(s) + EPS;

/** D-0840: manpower points over the limit now (0 within it). */
export const manpowerOver = (s: GameState): number => Math.max(0, manpowerUsed(s) - manpowerLimit(s));
/** What a unit takes of the limit: a merc 1, a thrall thrallHousing, a captive none. */
const takeOf = (m: Merc): number => (m.captive ? 0 : manpowerTake(m.thrall ? 'thrall' : 'merc'));
/** Point 1031: the units at work now: a worker seat (a Patient bed and a trainee place are not work), the quest squad, a loan. D-1103 point
 *  1398 (the designer: "training pit thrall shoudl allow exceeding manpower"): a thrall in a Training Pit seat (its Trainer places) is not
 *  work either, so it may teach there past the limit. */
export function workingIds(s: GameState): Set<string> {
  const ids = new Set<string>(awayIds(s));
  const thralls = new Set(s.roster.thralls.map(m => m.id));
  for (const b of Object.values(s.base.buildings)) b.jobs.forEach((j, k) => {
    if (jobsOf(b.name)[k]?.kind === 'worker') for (const w of j.workers) if (!(b.name === 'Training Pit' && thralls.has(w))) ids.add(w);
  });
  return ids;
}
/** Point 1031: the manpower at work (`except`: leave one unit out, as when it moves from one Job to another). */
export function workingManpower(s: GameState, except?: string): number {
  let n = 0;
  for (const id of workingIds(s)) { const m = id === except ? undefined : findUnit(s, id); if (m) n += takeOf(m); }
  return n;
}
/** Point 1031: may `m` start work (a seat, the squad, a loan)? D-1103 point 1121 (the designer: "for the forced idle merc, just make it you cant
 *  end week if you dont have an idle merc" / "instead of blocking"): always; End week waits while the work is over the limit (overWork). */
export const workFits = (_s: GameState, _m: Merc): boolean => true;
/** D-1103 point 1121: why End week waits ('' when it may go): more manpower at work than the limit. */
export function overWork(s: GameState): string {
  const at = workingManpower(s), limit = manpowerLimit(s);
  return at > limit + EPS ? `Manpower: ${mpText(at)} at work of ${mpText(limit)}, so ${mpText(at - limit)} must idle first: take someone off a Job, the squad or a loan` : '';
}
/** Point 1031: why `m` cannot start work, both UIs; '' when it can. */
export function workBlock(s: GameState, m: Merc): string {
  if (workFits(s, m)) return '';
  const r = manpowerRung(s, undefined, workingManpower(s) + takeOf(m));
  return `Manpower full: ${mpText(workingManpower(s))} of ${mpText(manpowerLimit(s))} at work, so ${m.name} idles. Take someone off work first, or reach ◆${r.at} (limit → ${mpText(r.limit)}).`;
}
/** The first rung not yet paid whose payment brings `need` manpower within the limit (no need: the next rung): its Prestige level,
 *  the limit after it, and how many rungs away it is. `kind`: one more merc (thrall) on top of what is used now. */
export function manpowerRung(s: GameState, kind?: ManKind, need = kind ? manpowerUsed(s) + manpowerTake(kind) : -Infinity): { at: number; limit: number; rungs: number } {
  const held = rungsHeld(s); // D-1076: a rung fallen under counts again once held reaches it
  let k = held;
  while (manpowerLimit(s, k + 1) + EPS < need && k < held + 400) k++;
  return { at: rungAt(k), limit: manpowerLimit(s, k + 1), rungs: k + 1 - held };
}
/** The next rung not yet paid that adds manpower to the limit (most rungs add none): its place on the ladder, its Prestige level, how
 *  far held is from it, what it adds, the limit after it and how many rungs away it is; null when no rung left adds any. */
export interface ManpowerNext { index: number; at: number; left: number; adds: number; limit: number; rungs: number }
export function nextManpower(s: GameState): ManpowerNext | null {
  const paid = rungsPaid(s), end = Math.max(paid, P.prestige.ladder.rungs.length) + 1; // past the table every rung adds the last row's
  for (let k = paid; k < end; k++) {
    if (rungManpower(k) <= EPS) continue;
    return { index: k, at: rungAt(k), left: Math.max(0, rungAt(k) - s.base.prestige.held), adds: rungManpower(k), limit: manpowerLimit(s, k + 1), rungs: k + 1 - paid };
  }
  return null;
}
/** The next manpower in words, both UIs: "next +2 at ◆98 (limit → 9)"; '' when no rung left adds any. */
export const nextManpowerText = (n: ManpowerNext | null): string => (n ? `next +${mpText(n.adds)} at ◆${n.at} (limit → ${mpText(n.limit)})` : '');

/** The way back under the limit, both UIs: the rung that brings `need` within, or dismissing a merc (selling a thrall). */
function wayBack(s: GameState, need: number, kind: 'merc' | 'both'): string {
  const r = manpowerRung(s, undefined, need);
  const raise = r.rungs === 1 ? `the next Prestige rung (◆${r.at}) raises the limit to ${mpText(r.limit)}` : `the Prestige rung at ◆${r.at} raises the limit to ${mpText(r.limit)}`;
  const or = kind === 'merc' ? 'or dismiss a merc (its card)' : 'or dismiss a merc (its card), sell a thrall (Market) or send a thrall back to the pens (Pens)'; // D-0857: the third way back
  return `${raise}, ${or}`;
}

/**
 * D-0839, D-0840: the warning both UIs show BEFORE a hire (an upgrade to a thrall, any join) that would put or keep the company over
 * the overall limit: what it costs and the way back; '' when it fits. Nothing is blocked by it.
 */
export function manpowerWarn(s: GameState, kind: ManKind): string {
  if (manpowerFits(s, kind)) return '';
  const used = manpowerUsed(s), limit = manpowerLimit(s), after = used + manpowerTake(kind), now = used > limit + EPS;
  const take = kind === 'merc' ? 'a merc takes 1' : `a thrall takes ${mpText(P.base.thrallHousing)}`, what = kind === 'merc' ? 'this hire' : 'this thrall';
  const cost = `only ${mpText(limit)} manpower can work, ${mpText(after - limit)} must idle`; // point 1031 (was D-0840's lost levels)
  // E-0357 (D-0848): a thrall's warning names both ways back (mercs may be what put the company over; was "or sell a thrall" alone)
  return `${now ? 'Still over' : 'Over'} the manpower limit with ${what} (${mpText(after)} of ${mpText(limit)}; ${take}): ${cost}. Back within: ${wayBack(s, after, kind === 'merc' ? 'merc' : 'both')}.`;
}
/** Point 1031: End week's warning while over; '' within the limit. */
export function overWarning(s: GameState): string {
  const over = manpowerOver(s);
  if (over <= EPS) return '';
  return `Over the manpower limit (${mpText(manpowerUsed(s))} of ${mpText(manpowerLimit(s))}): only ${mpText(manpowerLimit(s))} can work, ${mpText(over)} must idle. Back within: ${wayBack(s, manpowerUsed(s), s.roster.thralls.length ? 'both' : 'merc')}.`;
}

export interface ManpowerView {
  used: number; limit: number; mercs: number; thralls: number; share: number;
  full: boolean;           // no merc fits without going over
  over: number;            // D-0840: points over the limit (0 within)
  working: number;         // point 1031: the manpower at work (seats, the squad, loans)
  cost: string;            // point 1031: "2 must idle" while over, else ''
  next: ManpowerNext | null; // the next rung that adds manpower (most add none) and the limit after it; null when none is left
  text: string;            // "Manpower 13.5 / 15.5", and while over ": 2 must idle"
  breakdown: string;       // "mercs 10, thralls 3 x 0.5"
}
/** The top bar's figures, both UIs. */
export function manpowerView(s: GameState): ManpowerView {
  const used = manpowerUsed(s), limit = manpowerLimit(s), mercs = s.roster.mercs.length, thralls = s.roster.thralls.length, share = P.base.thrallHousing;
  const over = Math.max(0, used - limit), cost = over > EPS ? `${mpText(over)} must idle` : '';
  return {
    used, limit, mercs, thralls, share, full: !manpowerFits(s, 'merc'), over, working: workingManpower(s), cost, next: nextManpower(s),
    text: `Manpower ${mpText(used)} / ${mpText(limit)}${cost ? `: ${cost}` : ''}`, breakdown: `mercs ${mercs}, thralls ${thralls} x ${mpText(share)}`,
  };
}

/** The three limits and what is used, for the screens that sell a room or a cell (both UIs). */
export function limitLines(s: GameState): string[] {
  const d = s.base.buildings.Dormitory, q = s.base.buildings[PRISON], v = manpowerView(s);
  return [
    `Mercs ${v.mercs} of ${d ? `${d.rooms.length} beds` : 'no beds (build the Dormitory)'}`,
    `Thralls ${v.thralls} of ${q ? `${q.rooms.length} cells` : `no cells (build the ${PRISON})`}`,
    `Manpower ${mpText(v.used)} of ${mpText(v.limit)} (${v.breakdown})${v.next ? `; ${nextManpowerText(v.next)}` : ''}${v.cost ? `; over the limit: ${v.cost}` : ''}`,
  ];
}

// ------------------------------------------------------------ Control and Defiance (D-1063; supersedes D-0816's headcount)

export const TORTURE = 'Torture Chamber';
/** D-1103 points 1784, 1786: the buildings whose Thrall masters give Control, each on its own skill (the Torture Chamber Intimidation, Pillory
 *  Hall Melee, the Watchtower Ranged): every building whose card's output is Control. "Thrall masters" = all their workers (a Torturer, a
 *  Punisher, an Overseer: the designer, "the jobs should be differently named"). Their Control sums; a company builds whichever fit its mercs. */
export const CONTROL_ROOMS: readonly string[] = Object.values(BUILDINGS).filter(b => b.base.text === 'Control').map(b => b.name);
export const builtControl = (s: GameState): string[] => CONTROL_ROOMS.filter(b => s.base.buildings[b]);
const orList = (xs: readonly string[]): string => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} or ${xs[xs.length - 1]}` : xs[0] ?? '');
/** The Control building a Control line opens: the built one with the most masters, else the first by name order of the cards. */
export const controlRoom = (s: GameState): string => builtControl(s).sort((a, b) => workersAt(s, b) - workersAt(s, a))[0] ?? TORTURE;
/** A Control building's Job name, for the words. */
const masterName = (b: string): string => jobsOf(b).find(j => j.kind === 'worker')?.name ?? 'Thrall master';
const workersAt = (s: GameState, b: string): number => s.base.buildings[b]!.jobs.reduce((a, j) => a + j.workers.length, 0);
/** The Thrall masters at work: mercs in the Control buildings' worker Jobs, home (not on the quest or a loan, not taught). `away`: the
 *  units away (default: this plan's squad and loans while planning, nobody otherwise). */
export function mastersAtWork(s: GameState, away: string[] = s.phase === 'plan' ? awayIds(s) : []): Merc[] {
  return builtControl(s).flatMap(n => staffOf(s, s.base.buildings[n]!, wpCtx(s, away)).present.filter(m => !m.thrall));
}
/** D-1063: Control = P.captives.controlPerWp x the Control buildings' work points: each one's Thrall masters at work, at its Effectiveness
 *  (tier steps, toggles the stock covers, relic, gold levels), as buildingWp counts any building. None built: 0. */
export function controlNow(s: GameState, away: string[] = s.phase === 'plan' ? awayIds(s) : []): number {
  return builtControl(s).reduce((a, n) => a + P.captives.controlPerWp * buildingWp(s, n, { ctx: wpCtx(s, away) }).wp, 0);
}
/** D-1063: a thrall's Defiance: P.captives.defiance at its EARNED level (never its Terror-capped one). */
export const defianceOf = (m: Pick<Merc, 'level'>): number => {
  const t = P.captives.defiance;
  return t[Math.max(1, Math.min(t.length - 1, m.level))] ?? 0;
};
/** The thralls' summed Defiance. */
export const defianceSum = (s: GameState): number => s.roster.thralls.reduce((a, m) => a + defianceOf(m), 0);
/** D-1063: the share of their Terror the thralls keep: min(1, Control / their summed Defiance); 1 with no thralls. */
export const controlShare = (control: number, defiance: number): number => (defiance > EPS ? Math.min(1, Math.max(0, control) / defiance) : 1);
/** The share the week applies: the Control this week's home work stored (s.base.control), else Control now with nobody away. */
export const weekControlShare = (s: GameState): number => controlShare(s.base.control ?? controlNow(s, []), defianceSum(s));

/**
 * D-1103 point 1532 (the designer: "my torture chamber total Wp is 84, yet my control is 156?"; "im guessing its the toggles"; "thats bugged"):
 * while planning, Control is read on the week as planned (week/views registers it: the projection's Control buildings' work, their toggles run
 * on the stock as the week will have it, the number its card shows and the week applies), not recounted on today's stock, which dropped
 * the toggles whose goods the week makes first (+140% of Effectiveness gone from the shown Control). Null: no projection (controlNow).
 */
let planned: ((s: GameState) => number | null) | null = null, planning = false;
export const setControlProjector = (f: (s: GameState) => number | null): void => { planned = f; };
const plannedControl = (s: GameState): number | null => {
  if (!planned || planning || s.phase !== 'plan') return null;
  planning = true;
  try { return planned(s); } catch { return null; } finally { planning = false; }
};

/** Control and Defiance now; Control from this week as planned (the masters home). */
export interface ControlView { control: number; defiance: number; share: number; masters: number; thralls: number; built: boolean; text: string }
/** "Control 23 / Defiance 36: Terror at 64%", both UIs (the Control buildings, the thralls' Terror list, End week, the plan warning). */
export function controlView(s: GameState, control = plannedControl(s) ?? controlNow(s)): ControlView {
  const defiance = defianceSum(s), share = controlShare(control, defiance), thralls = s.roster.thralls.length, built = builtControl(s).length > 0;
  const head = `Control ${figText(control)} / Defiance ${figText(defiance)}`;
  const text = !thralls ? `${head}: no thralls to hold` : `${head}: Terror at ${Math.round(share * 100)}%${built ? '' : ` (no ${orList(CONTROL_ROOMS)}: their Thrall masters give Control)`}`;
  return { control, defiance, share, masters: mastersAtWork(s).length, thralls, built, text };
}
/** End week's (the plan's) warning while the thralls' Defiance is over Control this week as planned; '' when Control covers it. */
export function controlWarning(s: GameState): string {
  const v = controlView(s);
  if (v.share >= 1 - EPS) return '';
  const short = v.defiance - v.control;
  const fix = !v.built ? `Build the ${orList(CONTROL_ROOMS)}: their Thrall masters give Control`
    : !v.masters ? `Put a merc to work as ${orList(builtControl(s).map(b => `${masterName(b)} at the ${b}`))}: each gives ${figText(P.captives.controlPerWp)} Control a point of its work`
    : (() => { const each = v.control / v.masters, more = Math.ceil(short / each - EPS); return `About ${more} more Thrall master${more === 1 ? '' : 's'} at your masters' ${figText(each)} Control each (or raise the ${orList(builtControl(s))}'s Effectiveness)`; })();
  return `Thralls under-held: ${v.text}; ${figText(short)} more Control needed. ${fix}.`;
}

/** Why one more merc (a hire) or thrall (a captive's upgrade) cannot join now: no free room (cell); '' when it can. The overall
 *  limit blocks nothing (D-0839): its warning is manpowerWarn. Both UIs, the choices and the commands. */
export function joinBlock(s: GameState, kind: ManKind): string {
  const h = s.base.buildings[kind === 'merc' ? 'Dormitory' : PRISON];
  const free = (h?.rooms.length ?? 0) - (kind === 'merc' ? s.roster.mercs.length : s.roster.thralls.length);
  return free <= 0 ? housingFull(s, kind === 'merc' ? 'room' : 'cell') : '';
}

