// engine/base/manpower: the three limits on the company's size (D-0813) and the Thrall masters' handling (D-0812 point 3, D-0814, D-0816).
// 1. Mercs: the Dormitory's rooms. 2. Thralls: the Captive Quarters' cells. 3. Overall manpower: mercs + P.base.thrallHousing x thralls
// against P.prestige.manpower.base + perRung x the Prestige ladder's rungs paid (D-0815; rungs are paid once, so it never falls).
// Captives in the pens count for none. Rooms and cells block a join; the overall limit is a soft cap (D-0839, D-0840): nothing is
// blocked, but while the company is over it every merc's Morale and every thrall's Terror supports ceil(points over x
// P.prestige.manpower.overLevels) levels fewer, floor Lv 1, from the moment it goes over to the moment it is back within (syncOver
// keeps it on the units after every step; roster's `supported` takes it off).
// Handling: one Thrall master at work (home, a merc) handles P.captives.thrallsPerMaster thralls; with fewer, every thrall's
// Discipline score is multiplied by masters x that / thralls.

import { P } from '../params';
import type { GameState } from '../types';
import { rungAt, rungsPaid } from './ladder';
import { staffOf, wpCtx } from './wp';
import { awayIds } from '../contracts/read';
import { housingFull } from './actions';
import { HOUSING, roomsPastCap, treeOf } from './tree';

export type ManKind = 'merc' | 'thrall';
const EPS = 1e-9;
/** Only the decimals needed, at most two: 13, 13.5, 13.25 (one decimal would show 5.25 as 5.3, and a unit that fits would look over). */
export const mpText = (x: number): string => String(Math.round(x * 100) / 100);
/** What one more merc or thrall takes of the overall limit. */
export const manpowerTake = (kind: ManKind): number => (kind === 'merc' ? 1 : P.base.thrallHousing);
/** The overall limit at `rungs` rungs paid (default: the game's now). */
export const manpowerLimit = (s: GameState, rungs = rungsPaid(s)): number => P.prestige.manpower.base + P.prestige.manpower.perRung * rungs;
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
  const paid = rungsPaid(s);
  let k = paid;
  while (manpowerLimit(s, k + 1) + EPS < need && k < paid + 400) k++;
  return { at: rungAt(k), limit: manpowerLimit(s, k + 1), rungs: k + 1 - paid };
}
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
  next: { at: number; limit: number }; // the next rung and the limit after it
  text: string;            // "Manpower 13.5 / 15.5", and while over ": everyone −3 levels"
  breakdown: string;       // "mercs 10, thralls 3 x 0.5"
}
/** The top bar's figures, both UIs. */
export function manpowerView(s: GameState): ManpowerView {
  const used = manpowerUsed(s), limit = manpowerLimit(s), mercs = s.roster.mercs.length, thralls = s.roster.thralls.length, share = P.base.thrallHousing;
  const r = manpowerRung(s), lost = levelsLostAt(used, limit), cost = lost ? `everyone −${lost} level${lost === 1 ? '' : 's'}` : '';
  return {
    used, limit, mercs, thralls, share, full: !manpowerFits(s, 'merc'), over: Math.max(0, used - limit), lost, cost, next: { at: r.at, limit: r.limit },
    text: `Manpower ${mpText(used)} / ${mpText(limit)}${cost ? `: ${cost}` : ''}`, breakdown: `mercs ${mercs}, thralls ${thralls} x ${mpText(share)}`,
  };
}

/** The three limits and what is used, for the screens that sell a room or a cell (both UIs). */
export function limitLines(s: GameState): string[] {
  const d = s.base.buildings.Dormitory, q = s.base.buildings['Captive Quarters'], v = manpowerView(s);
  return [
    `Mercs ${v.mercs} of ${d ? `${d.rooms.length} rooms` : 'no rooms (build the Dormitory)'}`,
    `Thralls ${v.thralls} of ${q ? `${q.rooms.length} cells` : 'no cells (build the Captive Quarters)'}`,
    `Manpower ${mpText(v.used)} of ${mpText(v.limit)} (${v.breakdown}); the next Prestige rung (◆${v.next.at}) raises it to ${mpText(v.next.limit)}${v.cost ? `; over the limit: ${v.cost}` : ''}`,
  ];
}

// ------------------------------------------------------------ the Thrall masters' handling (D-0812 point 3, D-0814, D-0816)

export const TORTURE = 'Torture Chamber';
/** The Thrall masters at work: mercs in the Torture Chamber's worker Job, home (not on the quest or a loan, not taught). `away`: the
 *  units away (default: this plan's squad and loans while planning, nobody otherwise). */
export function mastersAtWork(s: GameState, away: string[] = s.phase === 'plan' ? awayIds(s) : []): number {
  const b = s.base.buildings[TORTURE];
  return b ? staffOf(s, b, wpCtx(s, away)).present.filter(m => !m.thrall).length : 0;
}
/** The handled share: min(1, masters x thrallsPerMaster / thralls); 1 with no thrall. */
export const handledShare = (masters: number, thralls: number): number => (thralls > 0 ? Math.min(1, (masters * P.captives.thrallsPerMaster) / thralls) : 1);

export interface Handling { masters: number; thralls: number; handled: number; share: number; text: string }
/** "2 Thrall masters handle 8 of 12 thralls: Discipline at 67%", both UIs (the Torture Chamber, the thralls' Terror list, End week). */
export function handling(s: GameState, masters = mastersAtWork(s)): Handling {
  const thralls = s.roster.thralls.length, handled = Math.min(thralls, masters * P.captives.thrallsPerMaster), share = handledShare(masters, thralls);
  const who = `${masters} Thrall master${masters === 1 ? '' : 's'}`;
  const text = !s.base.buildings[TORTURE] ? `No ${TORTURE}: ${thralls ? `the ${thralls} thrall${thralls === 1 ? ' gets' : 's get'} no Discipline` : 'no Discipline yet'} (its Thrall masters handle ${P.captives.thrallsPerMaster} thralls each)`
    : !thralls ? `${who}, no thralls to handle (one handles ${P.captives.thrallsPerMaster})`
    : `${who} handle${masters === 1 ? 's' : ''} ${handled} of ${thralls} thrall${thralls === 1 ? '' : 's'}: Discipline at ${Math.round(share * 100)}%`;
  return { masters, thralls, handled, share, text };
}
/** End week's warning when thralls go unhandled this week as planned; '' when every thrall is handled. */
export function unhandledWarning(s: GameState): string {
  const h = handling(s);
  if (h.share >= 1 - EPS || !s.base.buildings[TORTURE]) return ''; // no Torture Chamber: Discipline is not served at all (its own line)
  const want = Math.ceil(h.thralls / P.captives.thrallsPerMaster);
  return `${h.thralls - h.handled} thrall${h.thralls - h.handled === 1 ? '' : 's'} unhandled: ${h.text}. Put ${want - h.masters} more merc${want - h.masters === 1 ? '' : 's'} on the ${TORTURE} as Thrall master (one handles ${P.captives.thrallsPerMaster}).`;
}

/** Why one more merc (a hire) or thrall (a captive's upgrade) cannot join now: no free room (cell); '' when it can. The overall
 *  limit blocks nothing (D-0839): its warning is manpowerWarn. Both UIs, the choices and the commands. */
export function joinBlock(s: GameState, kind: ManKind): string {
  const h = s.base.buildings[kind === 'merc' ? 'Dormitory' : 'Captive Quarters'];
  const free = (h?.rooms.length ?? 0) - (kind === 'merc' ? s.roster.mercs.length : s.roster.thralls.length);
  return free <= 0 ? housingFull(s, kind === 'merc' ? 'room' : 'cell') : '';
}

/** D-0809 point 3: the soft cap in words for the Dormitory (Captive Quarters) screens: '' while the next room (cell) is within the top
 *  tier's cap; past it, how much dearer it is ("past the top tier's 17 rooms each costs 2x the last: this one x4"). */
export function pastCapText(s: GameState, name: 'Dormitory' | 'Captive Quarters'): string {
  const h = s.base.buildings[name], n = treeOf(name).find(x => x.kind === 'room');
  if (!h || !n) return '';
  const past = roomsPastCap(n, h.nodes[n.id] ?? 0), word = name === 'Dormitory' ? 'room' : 'cell', top = HOUSING[name]![4]!;
  return past > 0 ? `past the top tier's ${top} ${word}s each ${word} costs ${P.base.extraRoomGrowth}x more: this one x${Math.pow(P.base.extraRoomGrowth, past)} the usual price` : '';
}
