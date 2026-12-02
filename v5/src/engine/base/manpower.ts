// engine/base/manpower: the three limits on the company's size (D-0813) and the Thrall masters' Control (D-1063).
// 1. Mercs: the Dormitory's rooms. 2. Thralls: the Prison's cells. 3. Overall manpower: mercs + P.base.thrallHousing x thralls
// against P.prestige.manpower.base + the manpower of the Prestige ladder's rungs paid (D-0815, ladder's manpowerAt; rungs are paid once, so it never falls).
// Captives in the pens count for none. Rooms and cells block a join; the overall limit is a soft cap (D-0839, D-0840): nothing is
// blocked, but while the company is over it every merc's Morale and every thrall's Terror supports ceil(points over x
// P.prestige.manpower.overLevels) levels fewer, floor Lv 1, from the moment it goes over to the moment it is back within (syncOver
// keeps it on the units after every step; roster's `supported` takes it off).
// D-1063: Control (the Torture Chamber's Thrall masters' work x P.captives.controlPerWp) against the thralls' summed Defiance (by earned
// level); short, every thrall's Terror x Control / Defiance.

import { P } from '../params';
import type { GameState, Merc } from '../types';
import { manpowerAt, rungAt, rungManpower, rungsHeld, rungsPaid } from './ladder';
import { buildingWp, figText, staffOf, wpCtx } from './wp';
import { awayIds } from '../contracts/read';
import { housingFull } from './actions';
import { PRISON, bedWord, housingCapAt, roomsPastCap, treeOf } from './tree';

export type ManKind = 'merc' | 'thrall';
const EPS = 1e-9;
/** Only the decimals needed, at most two: 13, 13.5, 13.25 (one decimal would show 5.25 as 5.3, and a unit that fits would look over). */
export const mpText = (x: number): string => String(Math.round(x * 100) / 100);
/** What one more merc or thrall takes of the overall limit. */
export const manpowerTake = (kind: ManKind): number => (kind === 'merc' ? 1 : P.base.thrallHousing);
/** The overall limit with `rungs` rungs counted (default: the game's now, D-1076: the paid rungs the Prestige held still reaches). */
export const manpowerLimit = (s: GameState, rungs = rungsHeld(s)): number => manpowerAt(rungs);
/** Manpower used: mercs + thrallHousing x thralls (captives in the pens take none). */
export const manpowerUsed = (s: GameState): number => s.roster.mercs.length + P.base.thrallHousing * s.roster.thralls.length;
/** Does one more merc (thrall) fit under the overall limit? (Nothing is blocked by it, D-0839: the warning and the auto-player read this.) */
export const manpowerFits = (s: GameState, kind: ManKind): boolean => manpowerUsed(s) + manpowerTake(kind) <= manpowerLimit(s) + EPS;

/** D-0840: the levels lost at `used` against `limit`: ceil(points over x overLevels), 0 within (used and limit are in halves and
 *  quarters, exact in binary; the EPS guards a rounding from a future share). */
export function levelsLostAt(used: number, limit: number): number {
  const over = used - limit;
  return over > EPS ? Math.ceil(over * P.prestige.manpower.overLevels - EPS) : 0;
}
/** D-0840: manpower points over the limit now (0 within it). */
export const manpowerOver = (s: GameState): number => Math.max(0, manpowerUsed(s) - manpowerLimit(s));
/** D-0840: the levels every merc's Morale (thrall's Terror) supports fewer now. */
export const levelsLost = (s: GameState): number => levelsLostAt(manpowerUsed(s), manpowerLimit(s));
/** D-0840: keep the penalty on the units (Merc.over), after every step as syncWorn does: mercs and thralls, never captives. */
export function syncOver(s: GameState): void {
  const lost = levelsLost(s);
  for (const m of [...s.roster.mercs, ...s.roster.thralls]) { if (lost && !m.captive) m.over = lost; else delete m.over; }
  for (const m of [...(s.roster.pens ?? []), ...s.roster.met]) delete m.over;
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
/** D-0840: whose levels fall, in words: mercs' Morale, and thralls' Terror once there are any (or one joins). */
const whose = (s: GameState, thrall = false): string => (thrall || s.roster.thralls.length ? "everyone's Morale and Terror" : "everyone's Morale");

/**
 * D-0839, D-0840: the warning both UIs show BEFORE a hire (an upgrade to a thrall, any join) that would put or keep the company over
 * the overall limit: what it costs and the way back; '' when it fits. Nothing is blocked by it.
 */
export function manpowerWarn(s: GameState, kind: ManKind): string {
  if (manpowerFits(s, kind)) return '';
  const used = manpowerUsed(s), limit = manpowerLimit(s), after = used + manpowerTake(kind), lost = levelsLostAt(after, limit), now = levelsLostAt(used, limit);
  const take = kind === 'merc' ? 'a merc takes 1' : `a thrall takes ${mpText(P.base.thrallHousing)}`, what = kind === 'merc' ? 'this hire' : 'this thrall';
  const cost = `${whose(s, kind === 'thrall')} will support ${lost} level${lost === 1 ? '' : 's'} fewer${now ? ` (${now} now)` : ''}`;
  // E-0357 (D-0848): a thrall's warning names both ways back (mercs may be what put the company over; was "or sell a thrall" alone)
  return `${now ? 'Still over' : 'Over'} the manpower limit with ${what} (${mpText(after)} of ${mpText(limit)}; ${take}): ${cost}. Back within: ${wayBack(s, after, kind === 'merc' ? 'merc' : 'both')}.`;
}
/** D-0840: the line in every merc's Morale (thrall's Terror) list while over; '' within the limit. */
export function overLine(s: GameState): string {
  const lost = levelsLost(s);
  return lost ? `Over the manpower limit by ${mpText(manpowerOver(s))}: supports ${lost} level${lost === 1 ? '' : 's'} fewer` : '';
}
/** D-0840: End week's warning while over; '' within the limit. */
export function overWarning(s: GameState): string {
  const lost = levelsLost(s);
  if (!lost) return '';
  return `Over the manpower limit (${mpText(manpowerUsed(s))} of ${mpText(manpowerLimit(s))}): ${whose(s)} supports ${lost} level${lost === 1 ? '' : 's'} fewer while it lasts. Back within: ${wayBack(s, manpowerUsed(s), s.roster.thralls.length ? 'both' : 'merc')}.`;
}

export interface ManpowerView {
  used: number; limit: number; mercs: number; thralls: number; share: number;
  full: boolean;           // no merc fits without going over
  over: number;            // D-0840: points over the limit (0 within)
  lost: number;            // D-0840: the levels everyone's Morale (Terror) supports fewer (0 within)
  cost: string;            // D-0840: "everyone −3 levels" while over, else ''
  next: ManpowerNext | null; // the next rung that adds manpower (most add none) and the limit after it; null when none is left
  text: string;            // "Manpower 13.5 / 15.5", and while over ": everyone −3 levels"
  breakdown: string;       // "mercs 10, thralls 3 x 0.5"
}
/** The top bar's figures, both UIs. */
export function manpowerView(s: GameState): ManpowerView {
  const used = manpowerUsed(s), limit = manpowerLimit(s), mercs = s.roster.mercs.length, thralls = s.roster.thralls.length, share = P.base.thrallHousing;
  const lost = levelsLostAt(used, limit), cost = lost ? `everyone −${lost} level${lost === 1 ? '' : 's'}` : '';
  return {
    used, limit, mercs, thralls, share, full: !manpowerFits(s, 'merc'), over: Math.max(0, used - limit), lost, cost, next: nextManpower(s),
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
/** The Thrall masters at work: mercs in the Torture Chamber's worker Job, home (not on the quest or a loan, not taught). `away`: the
 *  units away (default: this plan's squad and loans while planning, nobody otherwise). */
export function mastersAtWork(s: GameState, away: string[] = s.phase === 'plan' ? awayIds(s) : []): Merc[] {
  const b = s.base.buildings[TORTURE];
  return b ? staffOf(s, b, wpCtx(s, away)).present.filter(m => !m.thrall) : [];
}
/** D-1063: Control = P.captives.controlPerWp x the Torture Chamber's work points: its Thrall masters at work, at its Effectiveness
 *  (tier steps, toggles the stock covers, relic, gold levels), as buildingWp counts any building. No Torture Chamber: 0. */
export function controlNow(s: GameState, away: string[] = s.phase === 'plan' ? awayIds(s) : []): number {
  return s.base.buildings[TORTURE] ? P.captives.controlPerWp * buildingWp(s, TORTURE, { ctx: wpCtx(s, away) }).wp : 0;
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

/** Control and Defiance now; Control from this week as planned (the masters home). */
export interface ControlView { control: number; defiance: number; share: number; masters: number; thralls: number; built: boolean; text: string }
/** "Control 23 / Defiance 36: Terror at 64%", both UIs (the Torture Chamber, the thralls' Terror list, End week, the plan warning). */
export function controlView(s: GameState, control = controlNow(s)): ControlView {
  const defiance = defianceSum(s), share = controlShare(control, defiance), thralls = s.roster.thralls.length, built = !!s.base.buildings[TORTURE];
  const head = `Control ${figText(control)} / Defiance ${figText(defiance)}`;
  const text = !thralls ? `${head}: no thralls to hold` : `${head}: Terror at ${Math.round(share * 100)}%${built ? '' : ` (no ${TORTURE}: its Thrall masters give Control)`}`;
  return { control, defiance, share, masters: mastersAtWork(s).length, thralls, built, text };
}
/** End week's (the plan's) warning while the thralls' Defiance is over Control this week as planned; '' when Control covers it. */
export function controlWarning(s: GameState): string {
  const v = controlView(s);
  if (v.share >= 1 - EPS) return '';
  const short = v.defiance - v.control;
  const fix = !v.built ? `Build the ${TORTURE}: its Thrall masters give Control`
    : !v.masters ? `Put a merc on the ${TORTURE} as Thrall master: each gives ${figText(P.captives.controlPerWp)} Control a point of its work`
    : (() => { const each = v.control / v.masters, more = Math.ceil(short / each - EPS); return `About ${more} more Thrall master${more === 1 ? '' : 's'} at your masters' ${figText(each)} Control each (or raise the ${TORTURE}'s Effectiveness)`; })();
  return `Thralls under-held: ${v.text}; ${figText(short)} more Control needed. ${fix}.`;
}

/** Why one more merc (a hire) or thrall (a captive's upgrade) cannot join now: no free room (cell); '' when it can. The overall
 *  limit blocks nothing (D-0839): its warning is manpowerWarn. Both UIs, the choices and the commands. */
export function joinBlock(s: GameState, kind: ManKind): string {
  const h = s.base.buildings[kind === 'merc' ? 'Dormitory' : PRISON];
  const free = (h?.rooms.length ?? 0) - (kind === 'merc' ? s.roster.mercs.length : s.roster.thralls.length);
  return free <= 0 ? housingFull(s, kind === 'merc' ? 'room' : 'cell') : '';
}

/** D-0809 point 3: the soft cap in words for the Dormitory (Prison) screens: '' while the next room (cell block) is within the top
 *  tier's band; past it, how much dearer it is ("past the top tier's 48 beds each room costs 2x more: this one x4 the usual price"). */
export function pastCapText(s: GameState, name: 'Dormitory' | typeof PRISON): string {
  const h = s.base.buildings[name], n = treeOf(name).find(x => x.kind === 'room');
  if (!h || !n) return '';
  const past = roomsPastCap(n, h.nodes[n.id] ?? 0), word = name === 'Dormitory' ? 'room' : 'cell block';
  return past > 0 ? `past the top tier's ${housingCapAt(4)} ${bedWord(name)} each ${word} costs ${P.base.extraRoomGrowth}x more: this one x${Math.pow(P.base.extraRoomGrowth, past)} the usual price` : '';
}
