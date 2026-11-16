// engine/base/manpower: the three limits on the company's size (D-0813) and the Thrall masters' handling (D-0812 point 3, D-0814, D-0816).
// 1. Mercs: the Dormitory's rooms. 2. Thralls: the Captive Quarters' cells. 3. Overall manpower: mercs + P.base.thrallHousing x thralls
// may not pass P.prestige.manpower.base + perRung x the Prestige ladder's rungs paid (D-0815; rungs are paid once, so it never falls).
// Captives in the pens count for none. Rooms and cells are never blocked by it; a hire or a thrall upgrade over it is.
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
/** Only the decimals needed, at most two: 13, 13.5, 13.25 (a thrall at 0.75 makes quarters; one decimal would show 5.25 as 5.3, and a thrall that fits would look blocked). */
export const mpText = (x: number): string => String(Math.round(x * 100) / 100);
/** What one more merc or thrall takes of the overall limit. */
export const manpowerTake = (kind: ManKind): number => (kind === 'merc' ? 1 : P.base.thrallHousing);
/** The overall limit at `rungs` rungs paid (default: the game's now). */
export const manpowerLimit = (s: GameState, rungs = rungsPaid(s)): number => P.prestige.manpower.base + P.prestige.manpower.perRung * rungs;
/** Manpower used: mercs + thrallHousing x thralls (captives in the pens take none). */
export const manpowerUsed = (s: GameState): number => s.roster.mercs.length + P.base.thrallHousing * s.roster.thralls.length;
/** Does one more merc (thrall) fit under the overall limit? */
export const manpowerFits = (s: GameState, kind: ManKind): boolean => manpowerUsed(s) + manpowerTake(kind) <= manpowerLimit(s) + EPS;

/** The first rung not yet paid whose payment lets one more `kind` fit (no kind: the next rung): its Prestige level and the limit after it. */
export function manpowerRung(s: GameState, kind?: ManKind): { at: number; limit: number; rungs: number } {
  const paid = rungsPaid(s), need = kind ? manpowerUsed(s) + manpowerTake(kind) : -Infinity;
  let k = paid;
  while (kind && manpowerLimit(s, k + 1) + EPS < need && k < paid + 400) k++;
  return { at: rungAt(k), limit: manpowerLimit(s, k + 1), rungs: k + 1 - paid };
}

/** The line both UIs show when a hire (an upgrade to a thrall) would pass the overall limit; '' when it fits. */
export function manpowerFull(s: GameState, kind: ManKind): string {
  if (manpowerFits(s, kind)) return '';
  const r = manpowerRung(s, kind), word = kind === 'merc' ? 'a merc takes 1' : `a thrall takes ${mpText(P.base.thrallHousing)}`;
  const raise = r.rungs === 1 ? `the next Prestige rung (◆${r.at}) raises the limit to ${mpText(r.limit)}` : `the Prestige rung at ◆${r.at} raises the limit to ${mpText(r.limit)}`;
  const or = kind === 'merc' ? 'or dismiss a merc (its card)' : 'or sell a thrall (Market)';
  return `Manpower full (${mpText(manpowerUsed(s))} of ${mpText(manpowerLimit(s))}; ${word}): ${raise}; ${or}.`;
}

export interface ManpowerView {
  used: number; limit: number; mercs: number; thralls: number; share: number;
  full: boolean;           // no merc fits
  next: { at: number; limit: number }; // the next rung and the limit after it
  text: string;            // "Manpower 13.3 / 15.5"
  breakdown: string;       // "mercs 10, thralls 3 x 0.75"
}
/** The top bar's figures, both UIs. */
export function manpowerView(s: GameState): ManpowerView {
  const used = manpowerUsed(s), limit = manpowerLimit(s), mercs = s.roster.mercs.length, thralls = s.roster.thralls.length, share = P.base.thrallHousing;
  const r = manpowerRung(s);
  return {
    used, limit, mercs, thralls, share, full: !manpowerFits(s, 'merc'), next: { at: r.at, limit: r.limit },
    text: `Manpower ${mpText(used)} / ${mpText(limit)}`, breakdown: `mercs ${mercs}, thralls ${thralls} x ${mpText(share)}`,
  };
}

/** The three limits and what is used, for the screens that sell a room or a cell (both UIs). */
export function limitLines(s: GameState): string[] {
  const d = s.base.buildings.Dormitory, q = s.base.buildings['Captive Quarters'], v = manpowerView(s);
  return [
    `Mercs ${v.mercs} of ${d ? `${d.rooms.length} rooms` : 'no rooms (build the Dormitory)'}`,
    `Thralls ${v.thralls} of ${q ? `${q.rooms.length} cells` : 'no cells (build the Captive Quarters)'}`,
    `Manpower ${mpText(v.used)} of ${mpText(v.limit)} (${v.breakdown}); the next Prestige rung (◆${v.next.at}) raises it to ${mpText(v.next.limit)}`,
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

/** Why one more merc (a hire) or thrall (a captive's upgrade) cannot join now: no free room (cell) first, then the overall limit; '' when it can. Both UIs, the choices and the commands. */
export function joinBlock(s: GameState, kind: ManKind): string {
  const h = s.base.buildings[kind === 'merc' ? 'Dormitory' : 'Captive Quarters'];
  const free = (h?.rooms.length ?? 0) - (kind === 'merc' ? s.roster.mercs.length : s.roster.thralls.length);
  if (free <= 0) return housingFull(s, kind === 'merc' ? 'room' : 'cell');
  return manpowerFull(s, kind);
}

/** D-0809 point 3: the soft cap in words for the Dormitory (Captive Quarters) screens: '' while the next room (cell) is within the top
 *  tier's cap; past it, how much dearer it is ("past the top tier's 17 rooms each costs 2x the last: this one x4"). */
export function pastCapText(s: GameState, name: 'Dormitory' | 'Captive Quarters'): string {
  const h = s.base.buildings[name], n = treeOf(name).find(x => x.kind === 'room');
  if (!h || !n) return '';
  const past = roomsPastCap(n, h.nodes[n.id] ?? 0), word = name === 'Dormitory' ? 'room' : 'cell', top = HOUSING[name]![4]!;
  return past > 0 ? `past the top tier's ${top} ${word}s each ${word} costs ${P.base.extraRoomGrowth}x more: this one x${Math.pow(P.base.extraRoomGrowth, past)} the usual price` : '';
}
