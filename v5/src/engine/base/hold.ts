// The hold (D-1193, D-1194, D-1199, D-1200, D-1206): a side-on grid of slots, P.hold.cols wide, from floor P.hold.low (dug) to
// P.hold.high (built up); floor 0 is the ground. Pure reads over BaseState.hold; the commands (open, move, stair) are in actions.ts.
// A slot is earth (absent, below ground), air (absent, above), an open empty room ('') or a building (its name). Where a building
// stands changes no number (the work order is the ledger's, D-0317): only placement rules and the opening price read it.

import { P } from '../params';
import { GATE, bedWord, isHousing } from './tree';
import type { GameState, HoldState } from '../types';

export type Cell = { col: number; floor: number };
export const cellKey = (c: Cell): string => `${c.col},${c.floor}`;
export const parseCell = (k: string): Cell => { const [col, floor] = k.split(',').map(Number); return { col: col!, floor: floor! }; };

/** The Gate's slot: the ground floor's middle (D-1103 point 1826). */
export const GATE_AT: Cell = { col: Math.floor(P.hold.cols / 2), floor: 0 };
/** The opening layout: the Gate in the ground floor's middle (point 1826), the other start buildings left to right, the rest of the ground open
 *  (D-1200: ground lots are always open). The last one stands upstairs, over the column before the Gate (a new floor's stair stands under
 *  its first room: over the Gate it would cross the arch), so the ground keeps two open lots for the first buildings (the Farm needs one). */
export function newHold(start: readonly string[]): HoldState {
  const slots: Record<string, string> = {}, rest = start.filter(n => n !== GATE), gated = rest.length < start.length, over = gated ? rest.pop() : undefined;
  for (let col = 0; col < P.hold.cols; col++) slots[cellKey({ col, floor: 0 })] = gated && col === GATE_AT.col ? GATE : rest.shift() ?? '';
  if (over) slots[cellKey({ col: GATE_AT.col - 1, floor: 1 })] = over;
  return { slots, stairs: over ? { 0: GATE_AT.col - 0.5 } : {}, decor: [], chest: [] };
}

/** Top floor first, then left to right: the hold's reading order. */
const order = (a: Cell, b: Cell): number => b.floor - a.floor || a.col - b.col;
const inBounds = (c: Cell): boolean => Number.isInteger(c.col) && Number.isInteger(c.floor) && c.col >= 0 && c.col < P.hold.cols && c.floor >= P.hold.low && c.floor <= P.hold.high;

/** A building's cells, in hold order (housing may hold several, D-1200). */
export const slotOf = (s: GameState, name: string): Cell[] =>
  Object.entries(s.base.hold.slots).filter(([, v]) => v === name).map(([k]) => parseCell(k)).sort(order);

/** D-1200: can this slot be opened now? In bounds and still earth or air; above ground it stands on a building, a foundation or a
 *  higher room, or an open empty room (a ground lot too: D-1103 point 1001); floor -1 is dug from the ground; deeper, it is dug under or beside a dug slot.
 *  Support is read only here: moving a room later never brings anything down. */
export function canOpen(s: GameState, c: Cell): boolean {
  const at = (col: number, floor: number): string | undefined => s.base.hold.slots[cellKey({ col, floor })];
  if (!inBounds(c) || at(c.col, c.floor) !== undefined) return false;
  if (c.floor > 0) return at(c.col, c.floor - 1) !== undefined; // D-1103 point 1001: an open empty room, a ground lot too, holds a room above it
  if (c.floor === -1) return true;
  return at(c.col, c.floor + 1) !== undefined || at(c.col - 1, c.floor) !== undefined || at(c.col + 1, c.floor) !== undefined;
}
/** D-1103 point 1059 (the designer: "it should be 10 20 30 40 50 etc. toherwise thrall builds are at disadvatnage"; was point 928's
 *  doubling): 10 g x the floors away from the ground, the same up and down. */
export const openPrice = (c: Cell): number => P.hold.first * Math.abs(c.floor);
/** Every slot that can be opened now, in hold order. */
export function frontier(s: GameState): Cell[] {
  const out: Cell[] = [];
  for (let floor = P.hold.high; floor >= P.hold.low; floor--) for (let col = 0; col < P.hold.cols; col++) if (canOpen(s, { col, floor })) out.push({ col, floor });
  return out;
}

/** D-1200: why a build or another housing slot waits: no open slot it may stand on. */
export const OPEN_SLOT = 'needs an open slot';

/** D-1199, D-1103 point 828: why a building can't stand on this slot ('' it can): Farm and Pasture on the ground floor only, the Mine
 *  below ground only, the Port on the ground floor or below (point 1268), everything else anywhere. */
export function placeWhy(name: string, c: Cell): string {
  if ((name === 'Farm' || name === 'Pasture') && c.floor !== 0) return 'goes on the ground floor only';
  if (name === 'Mine' && c.floor >= 0) return 'goes below ground only';
  if (name === 'Port' && c.floor > 0) return 'goes on the ground floor or below only'; // D-1103 point 1268: "its only on ground floor OR undergournd, cannot be built upstairs."
  return '';
}

/** D-1200: why the building on `from` can't move to `to` ('' it can): to an open slot or onto another building (the two swap), never
 *  onto another slot of its own; the placement rules hold for both. The move command and the Build mode's drag read this one rule. */
export function moveWhy(s: GameState, from: string, to: string): string {
  const slots = s.base.hold.slots, a = slots[from], b = slots[to];
  if (!a) return 'No building stands there';
  if (b === undefined) return 'That slot is not open yet';
  if (a === GATE || b === GATE) return 'The Gate stays in the middle of the ground floor'; // D-1103 point 1826
  if (a === b) return from === to ? `${a} is already there` : `${a} already stands there`;
  const wa = placeWhy(a, parseCell(to)), wb = b ? placeWhy(b, parseCell(from)) : '';
  return wa ? `${a}: ${wa}` : wb ? `${b}: ${wb}` : '';
}

/** D-1103 point 2841 (the designer: "make prison and dormitory demolishable if they are not occupied to avoid softlock"): why the room on
 *  `at` can't be demolished ('' it can): a Dormitory's or a Prison's only, with a room's worth of beds (cells) free, whoever sleeps there
 *  moving over; a Prison's pens emptied as well; the last Dormitory stays. */
export function demolishWhy(s: GameState, at: string): string {
  const name = s.base.hold.slots[at], b = name ? s.base.buildings[name] : undefined, beds = P.base.housing.beds;
  if (!name || !b || !isHousing(name)) return 'Only a Dormitory or a Prison can be demolished';
  const rooms = slotOf(s, name).length, free = b.rooms.filter(r => !r.occupant).length, jail = name !== 'Dormitory';
  if (!jail && rooms <= 1) return 'The last Dormitory stays';
  if (free < beds) return `Needs ${beds} free ${bedWord(name)}, ${free} free now`;
  const pens = P.captives.pens * (rooms - 1), held = s.roster.pens?.length ?? 0;
  if (jail && held > pens) return `Its pens are needed: ${held} captive${held === 1 ? '' : 's'} held, room for ${pens} left without it`;
  return '';
}

/** Floors nearest the ground first (0, 1, -1, 2, -2, -3), each left to right: where a new building goes. */
const searchFloors = (): number[] => {
  const out = [0];
  for (let d = 1; d <= Math.max(P.hold.high, -P.hold.low); d++) { if (d <= P.hold.high) out.push(d); if (-d >= P.hold.low) out.push(-d); }
  return out;
};
/** The first open slot a building may stand on (null: none). */
export function firstSlotFor(s: GameState, name: string): Cell | null {
  for (const floor of searchFloors()) for (let col = 0; col < P.hold.cols; col++) {
    const c = { col, floor };
    if (s.base.hold.slots[cellKey(c)] === '' && !placeWhy(name, c)) return c;
  }
  return null;
}

/** The floor's first and last column (null: the floor has no slot). */
export function span(s: GameState, floor: number): { min: number; max: number } | null {
  const cols = Object.keys(s.base.hold.slots).map(parseCell).filter(c => c.floor === floor).map(c => c.col);
  return cols.length ? { min: Math.min(...cols), max: Math.max(...cols) } : null;
}
/** A stair's x (columns, its centre) kept where both its floors are: between the first and last column centres the two floors share
 *  (null: one floor has no slot). */
export function stairClamp(s: GameState, floor: number, x: number): number | null {
  const a = span(s, floor), b = span(s, floor + 1);
  if (!a || !b) return null;
  const lo = Math.max(a.min, b.min) + 0.5, hi = Math.min(a.max, b.max) + 0.5;
  return Math.min(hi, Math.max(lo, x));
}

/** D-1205, D-1207: a floor's walkway in columns, its left end to its right end (where a decoration may stand): over its slots, the
 *  ground floor's run on over the dirt walk a column each side (null: the floor has no slot). */
export function walkSpan(s: GameState, floor: number): { min: number; max: number } | null {
  const sp = span(s, floor);
  return !sp ? null : floor === 0 ? { min: -1, max: P.hold.cols + 1 } : { min: sp.min, max: sp.max + 1 };
}

/** Building names by their first slot, top floor first, then left to right; a building with no slot (a hand-made state) after, as stored. */
export function holdOrder(s: GameState): string[] {
  const placed = Object.entries(s.base.hold.slots).filter(([, v]) => v).map(([k, v]) => ({ c: parseCell(k), v })).sort((a, b) => order(a.c, b.c));
  const out = [...new Set(placed.map(x => x.v))].filter(n => s.base.buildings[n]);
  return [...out, ...Object.keys(s.base.buildings).filter(n => !out.includes(n))];
}
