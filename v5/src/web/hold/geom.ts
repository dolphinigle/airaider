// The hold's geometry (D-1205, D-1207; the E-0428 slice's numbers): every length is in units of a 270-high room, so the art set and the
// scene share one scale. The world is the hold's columns plus one column of dirt walk each side, and the floors in use plus one band
// of sky over the top floor. Pure; scene.ts lays the draw items out with it.

import { P } from '../../engine/index';

export const RW = 480, RH = 270;                         // a room: a 16:9 cell
export const CORR_TOP = 48, CORR_H = 60;                 // the corridor band: 48 above the floor line to 12 below (the overhang)
export const WALK = 32, DECOR = 16, POST = 50;           // feet above the floor line: walkers, decorations' base, workers at posts
export const PLATE = 18, MH = 140;                       // the name plate's offset from the room's top; a merc's frame height
export const FOOT = 24;                                  // earth under the lowest floor (the corridor's overhang and the end piece)
/** End pieces (drawn as left ends, mirrored for the right): scene height and the offset of their top from the corridor's top. */
export const EDGE = { upper: { h: 104, dy: -4 }, ground: { h: 70, dy: -7 }, below: { h: 72, dy: -8 } } as const;
/** The roof: a segment over each roofed room (its top 42 over the room's, 46 high, 29 wider each side), a corner pier 58 high. */
export const ROOF = { top: -42, h: 46, out: 29, cap: 58, capTop: -54 } as const;
/** A pillar: over every seam and at each run's ends, from just over the room's top down to the corridor's top. */
export const PILLAR = { w: 58, top: -4 } as const;

export type Rect = { x: number; y: number; w: number; h: number };
/** A stair picture's read (E-0428 stairanchor.py): the top tread and bottom step as fractions of its height, its pixel size. */
export type Anchor = { top: number; bot: number; w: number; h: number; steps?: number };
/** The floors the world shows: the ground always, and every floor a slot stands on. `hw` is the hold's own width (its columns and the two
 *  dirt-walk columns), which the view fits and centres; `w` is the world's, wider than hw by the decorative gatehouse's band when it stands
 *  right of the hold (D-1103 point 891; scene.ts). */
export type Frame = { top: number; bot: number; w: number; h: number; hw: number };

export function frameOf(floors: number[]): Frame {
  const top = Math.max(0, ...floors), bot = Math.min(0, ...floors), w = RW * (P.hold.cols + 2);
  return { top, bot, w, h: RH * (top - bot + 3) + FOOT, hw: w }; // a row of sky over the top floor, the floors, and a row of earth under the lowest (D-1103 point 951: the view drags one level below it)
}
/** The decorative gatehouse right of the hold (D-1103 point 891; Claude's numbers): 1.3 room heights tall, its width from its picture's
 *  aspect (gatehouse.json; 1.8 when unknown), a quarter room's gap of ground on each side of it. */
export const GATE = { h: 1.3 * RH, aspect: 1.8, gap: RW / 4, sink: 10 } as const; // sink: its base 10 below the ground line, so its road meets the dirt walk (a Haiku read of the GUI: it sat on the grass line, reading as hovering)

/** The view's scale at zoom 1 (D-1103 point 913, the designer: "you want the five rooms to span the entire screen"): the hold's room
 *  columns span the stage's width; the dirt walks either side and floors taller than the stage are panned to, or seen by zooming out.
 *  The gatehouse's band never shrinks it. */
export const fitOf = (f: Frame, vw: number, vh: number): number => (vw && vh ? vw / (f.hw - 2 * RW) : 0);
/** The world's offset on the stage for a view centred on world point (fx, fy) at scale S. Held (free false): a world narrower than the stage
 *  sits centred (bottom-aligned in height), a wider one inside its edges. The gatehouse's band only lets the view pan further right: the
 *  left bound and the rest position are the hold's own, so the view opens on the hold as before. */
export function viewAt(f: Frame, vw: number, vh: number, S: number, fx: number, fy: number, free = false): { tx: number; ty: number } {
  let tx = vw / 2 - fx * S, ty = vh / 2 - fy * S;
  if (!free) {
    const ww = f.hw * S, wh = f.h * S, hi = ww <= vw ? (vw - ww) / 2 : 0;
    tx = Math.min(hi, Math.max(Math.min(hi, vw - f.w * S), tx));
    ty = wh <= vh ? vh - wh : Math.min(0, Math.max(vh - wh, ty));
  }
  return { tx, ty };
}
/** A column's left edge (column 0 starts one dirt-walk column in). x in columns (a stair's or a decoration's) maps the same way. */
export const colX = (col: number): number => RW * (col + 1);
export const rowTop = (f: Frame, floor: number): number => RH * (1 + f.top - floor);
/** The floor line: the bottom of the floor's rooms. */
export const floorLine = (f: Frame, floor: number): number => rowTop(f, floor) + RH;
/** Where walkers' feet go on this floor's corridor. */
export const walkLine = (f: Frame, floor: number): number => floorLine(f, floor) - WALK;
export const groundLine = (f: Frame): number => floorLine(f, 0);
export const cellRect = (f: Frame, col: number, floor: number): Rect => ({ x: colX(col), y: rowTop(f, floor), w: RW, h: RH });

/** The hold cell under a world point (null: off the hold's columns or the world's floors). */
export function cellAt(f: Frame, wx: number, wy: number): { col: number; floor: number } | null {
  const col = Math.floor(wx / RW) - 1, floor = f.top + 1 - Math.floor(wy / RH);
  return col >= 0 && col < P.hold.cols && floor <= f.top && floor >= f.bot ? { col, floor } : null;
}

/** A stair flight from `lower` up one floor, centred on x (columns): its bottom step on the lower walking line, its top tread on the
 *  upper one (the slice's H = 270 / (bot - top)). */
export function stairRect(f: Frame, a: Anchor, x: number, lower: number): Rect {
  const H = RH / (a.bot - a.top), W = (H * a.w) / a.h, walk = walkLine(f, lower);
  return { x: colX(x) - W / 2, y: walk - RH - a.top * H, w: W, h: H };
}
/** The stair picture's read when its anchors.json row is missing (the slice's flights are all about this). */
export const STAIR_DEFAULT: Anchor = { top: 0.005, bot: 0.994, w: 485, h: 670 };
