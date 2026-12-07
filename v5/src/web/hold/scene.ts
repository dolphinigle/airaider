// The hold's scene as draw items (D-1205's order, D-1203, D-1204, D-1207; the E-0428 slice's layout): pure, from the state and the
// view's switches. Layers back to front: 0 the land (panorama, earth, grass), 1 rooms and open slots, 2 workers at posts (life, later),
// 3 pillars, 4 corridors with the dirt walk and the walkway ends, 5 the roof and its corner piers, 6 stairs, 7 walkers (later),
// 8 decorations; right of the hold, past its right dirt-walk column, the decorative gatehouse (D-1103 point 891: painted only, in the War
// Room's art tier, no slot or click; the world widens by its band, the view still fits the hold). Tiers: a room's art tier, an open or missing slot t1, a pillar the higher of its two sides, a corridor its own room's,
// a stair the lower floor's room at its x, an end piece its end room's. Chibi (D-1199) keeps the cells and flat corridor strips only.

import type { GameState } from '../../engine/types';
import { firstSlotFor, frontier, parseCell, walkSpan } from '../../engine/index';
import { decorName } from '../../engine/data';
import { artTier, chibiKey, entranceTier, decorH, fallbackOf, holdImg, roomKey } from './art';
import { CORR_H, CORR_TOP, DECOR, EDGE, GATE, PILLAR, RH, ROOF, RW, STAIR_DEFAULT, cellRect, colX, floorLine, frameOf, groundLine, rowTop, stairRect, type Anchor, type Frame, type Rect } from './geom';

export type Art = 'painted' | 'chibi';
export type Fg = 'full' | 'stairs' | 'faded' | 'hidden';
export type Layer = 'rooms' | 'jobs' | 'toggles' | 'build' | 'decor'; // D-1103 point 952: the Toggles layer; point 1223: Decorate apart from Build
/** D-1202 (Claude's opacities): [stairs, decorations] per foreground level. */
export const FG: Record<Fg, [number, number]> = { full: [1, 1], stairs: [0.2, 1], faded: [0.3, 0.3], hidden: [0, 0] };

/** gates: gatehouse.json's picture sizes by tier ("t1": [w, h]), for the gatehouse's aspect. */
export interface SceneOpts { art: Art; fg: Fg; layer: Layer; season: number; biome: string; tier?: number; anchors?: Record<string, Anchor>; gates?: Record<string, [number, number]> }
export interface Item {
  key: string; layer: number; rect: Rect; cls: string;
  src?: string; fb?: string;                // a picture (an img), or with `strip` a background image cut from its start or tiled
  strip?: string;                            // the strip's background-position and repeat ("left top", "right top repeat-x")
  mid?: boolean;                             // width auto, centred on rect.x (end pieces, decorations)
  flip?: boolean; opacity?: number;
  name?: string; col?: number; floor?: number; tier?: number; // a room's building ('' an open slot) and cell
}
export interface Scene { frame: Frame; items: Item[] }

const pic = (key: string): Pick<Item, 'src' | 'fb'> => { const fb = fallbackOf(key); return fb ? { src: holdImg(key), fb } : { src: holdImg(key) }; };
const place = (floor: number): 'above' | 'below' => (floor < 0 ? 'below' : 'above');

/** The slots as drawn: a building with no slot (a hand-made state: the engine always places one) shows in the first open slot it may take. */
function drawnSlots(s: GameState): Record<string, string> {
  const slots = { ...s.base.hold.slots }, placed = new Set(Object.values(slots)), view = { ...s, base: { ...s.base, hold: { ...s.base.hold, slots } } };
  for (const name of Object.keys(s.base.buildings)) {
    if (placed.has(name)) continue;
    const c = firstSlotFor(view, name);
    if (c) slots[`${c.col},${c.floor}`] = name;
  }
  return slots;
}

export function sceneOf(s: GameState, o: SceneOpts): Scene {
  const slots = drawnSlots(s), cells = Object.keys(slots).map(parseCell);
  // the Build layer shows the slots that can be opened too, so a floor not yet begun (dug or framed) is in the world
  const f0 = frameOf([...cells, ...(o.layer === 'build' ? frontier(s) : [])].map(c => c.floor)), items: Item[] = [], chibi = o.art === 'chibi';
  // the gatehouse (painted only): its tier the Prestige ladder's (entranceTier, D-1103 point 895), its band of ground widens the world to the right
  const gt = o.tier ?? entranceTier(s), gsz = o.gates?.[`t${gt}`];
  const gh = GATE.h, gw = gh * (gsz && gsz[1] > 0 ? gsz[0] / gsz[1] : GATE.aspect);
  const f: Frame = chibi ? f0 : { ...f0, w: f0.hw + 2 * GATE.gap + gw };
  const at = (col: number, floor: number): string | undefined => slots[`${col},${floor}`];
  const tierAt = (col: number, floor: number): number => { const n = at(col, floor), b = n ? s.base.buildings[n] : undefined; return b ? o.tier ?? artTier(b) : 1; };
  const floors: number[] = [];
  for (let fl = f.top; fl >= f.bot; fl--) floors.push(fl);
  const spanOf = (fl: number): [number, number] | null => { const cs = cells.filter(c => c.floor === fl).map(c => c.col); return cs.length ? [Math.min(...cs), Math.max(...cs)] : null; };
  const G = groundLine(f);

  // 0: the land (the sky and the season's weather are the backdrop's, behind the world)
  // the panorama over the hold's own width; past it, over the gatehouse's band, the same strip mirrored (both crop alike, so they meet clean)
  if (!chibi) {
    const w = f.hw * 1.1, h = w * 0.138, x = -f.hw * 0.05, p = pic(`pano/${o.biome}-s${o.season}`);
    items.push({ key: 'pano', layer: 0, cls: 'pano', rect: { x, y: G - h, w, h }, ...p });
    items.push({ key: 'pano:ext', layer: 0, cls: 'pano ext', flip: true, rect: { x: x + w, y: G - h, w, h }, ...p });
  }
  items.push({ key: 'earth', layer: 0, cls: 'earth', rect: { x: 0, y: G, w: f.w, h: f.h - G } });
  items.push({ key: 'grass', layer: 0, cls: `grass s${o.season}`, rect: { x: 0, y: G - 10, w: f.w, h: 14 } });
  // 1: the gatehouse, its base on the ground line (behind the dirt walk, as the rooms are)
  if (!chibi) items.push({ key: 'gate', layer: 1, cls: 'gate', tier: gt, rect: { x: f.hw + GATE.gap, y: G - gh + GATE.sink, w: gw, h: gh }, ...pic(`entrance/gatehouse-t${gt}`) });

  // 1: rooms and open slots
  for (const c of cells.sort((a, b) => b.floor - a.floor || a.col - b.col)) {
    const name = at(c.col, c.floor)!, t = tierAt(c.col, c.floor), rect = cellRect(f, c.col, c.floor), where = { name, col: c.col, floor: c.floor, tier: t };
    if (!name) items.push({ key: `open:${c.col},${c.floor}`, layer: 1, rect, cls: `room open ${place(c.floor)}`, ...where, ...(chibi ? {} : pic(`open/open-${place(c.floor)}`)) });
    else items.push({ key: `room:${c.col},${c.floor}`, layer: 1, rect, cls: chibi ? 'room chibi' : 'room', ...where, ...pic(chibi ? chibiKey(name, t) : roomKey(name, c.floor < 0, t)) });
  }

  for (const fl of floors) {
    const sp = spanOf(fl);
    if (!sp) continue;
    const [lo, hi] = sp, F = floorLine(f, fl), top = rowTop(f, fl), pl = place(fl);
    if (chibi) { items.push({ key: `corr:${fl}`, layer: 4, cls: `corr flat ${fl < 0 ? 'stone' : 'wood'}`, rect: { x: colX(lo), y: F - 22, w: colX(hi + 1) - colX(lo), h: 22 } }); continue; }
    // 3: pillars over every seam and at the run's ends (none in a gap, with air or earth both sides), each in the higher tier of its two sides
    for (let c = lo; c <= hi + 1; c++) {
      if (at(c - 1, fl) === undefined && at(c, fl) === undefined) continue;
      const t = Math.max(c > lo ? tierAt(c - 1, fl) : 1, c <= hi ? tierAt(c, fl) : 1);
      items.push({ key: `pillar:${c},${fl}`, layer: 3, cls: 'pillar', tier: t, rect: { x: colX(c) - PILLAR.w / 2, y: top + PILLAR.top, w: PILLAR.w, h: RH - CORR_TOP - PILLAR.top }, ...pic(`parts/pillar-${pl}-t${t}`) });
    }
    // 4: one corridor segment per column of the run, cut from its tier's strip start (a gap over air walks on t1, Q13)
    for (let c = lo; c <= hi; c++) {
      const t = tierAt(c, fl);
      items.push({ key: `corr:${c},${fl}`, layer: 4, cls: 'corr', tier: t, strip: 'left top', rect: { x: colX(c), y: F - CORR_TOP, w: RW, h: CORR_H }, ...pic(`parts/corridor-${pl}-t${t}`) });
    }
    // 4: the walkway's two ends, by the floor's kind
    const kind = fl > 0 ? 'upper' : fl === 0 ? 'ground' : 'below', e = EDGE[kind];
    for (const [c, x, flip] of [[lo, colX(lo), false], [hi, colX(hi + 1), true]] as const) {
      const t = tierAt(c, fl);
      items.push({ key: `end:${kind}:${flip ? 'r' : 'l'}:${fl}`, layer: 4, cls: `cap end ${kind}`, mid: true, flip, tier: t, rect: { x, y: F - CORR_TOP + e.dy, w: 0, h: e.h }, ...pic(`parts/edge-${kind}-t${t}`) });
    }
    // 5: the roof over each built room with air above it, a corner pier at each end of a run of them
    if (fl >= 0) {
      const roofed: number[] = [];
      for (let c = lo; c <= hi; c++) if (at(c, fl) && at(c, fl + 1) === undefined) roofed.push(c);
      for (const c of roofed) {
        const t = tierAt(c, fl), r = { x: colX(c) - ROOF.out, y: top + ROOF.top, w: RW + 2 * ROOF.out, h: ROOF.h };
        items.push({ key: `roof:${c},${fl}`, layer: 5, cls: 'roof', tier: t, strip: 'left top', rect: r, ...pic(`parts/roof-t${t}`) });
        if (o.season === 4) items.push({ key: `snow:${c},${fl}`, layer: 5, cls: 'snow', rect: { x: r.x + 4, y: r.y - 6, w: r.w - 8, h: 14 } });
      }
      roofed.forEach((c, i) => {
        const cap = (x: number, flip: boolean): void => { const t = tierAt(c, fl); items.push({ key: `end:roof:${flip ? 'r' : 'l'}:${c},${fl}`, layer: 5, cls: 'cap end roof', mid: true, flip, tier: t, rect: { x, y: top + ROOF.capTop, w: 0, h: ROOF.cap }, ...pic(`parts/edge-roof-t${t}`) }); };
        if (roofed[i - 1] !== c - 1) cap(colX(c) - ROOF.out, false);
        if (roofed[i + 1] !== c + 1) cap(colX(c + 1) + ROOF.out, true);
      });
    }
  }
  if (!chibi) {
    // 4: the dirt walk, from the stage's edges to the ground floor's ends (D-1207), in the season
    const g = spanOf(0) ?? [0, 0], F0 = G - CORR_TOP;
    items.push({ key: 'dirt:l', layer: 4, cls: 'dirt', strip: 'right top repeat-x', rect: { x: 0, y: F0, w: colX(g[0]), h: CORR_H }, src: holdImg(`parts/dirtwalk-s${o.season}`) });
    items.push({ key: 'dirt:r', layer: 4, cls: 'dirt', strip: 'left top repeat-x', rect: { x: colX(g[1] + 1), y: F0, w: f.w - colX(g[1] + 1), h: CORR_H }, src: holdImg(`parts/dirtwalk-s${o.season}`) });

    // the Build and Decorate layers show their own pieces solid (Build its stairs, Decorate its decorations; D-1103 point 1223), the rest by the level
    const [so, dop] = o.layer === 'build' ? [1, FG[o.fg][1]] : o.layer === 'decor' ? [FG[o.fg][0], 1] : FG[o.fg];
    // 6: a stair from each floor up to the next, its tier the lower room's at its x
    for (const [k, x] of Object.entries(s.base.hold.stairs)) {
      const lower = Number(k);
      if (lower < f.bot || lower + 1 > f.top) continue;
      const t = tierAt(Math.max(0, Math.floor(x)), lower), key = `parts/stairs-${place(lower)}-t${t}`;
      items.push({ key: `stair:${lower}`, layer: 6, cls: 'stair fg', floor: lower, tier: t, opacity: so, rect: stairRect(f, o.anchors?.[key] ?? STAIR_DEFAULT, x, lower), ...pic(key) });
    }
    // 8: decorations standing on a walkway's front edge
    s.base.hold.decor.forEach((d, i) => {
      if (d.floor < f.bot || d.floor > f.top) return;
      const h = decorH(d.n);
      items.push({ key: `decor:${i}`, layer: 8, cls: 'decor fg', name: decorName(d.n), floor: d.floor, mid: true, opacity: dop, rect: { x: colX(d.x), y: floorLine(f, d.floor) - DECOR - h, w: 0, h }, ...pic(`decor/decor-${d.n}`) });
    });
  }
  return { frame: f, items: items.sort((a, b) => a.layer - b.layer) };
}

/** Where a dragged decoration lands (the Decorate layer): on the walkway whose base line (F-16) is nearest the point, its x (columns) held on
 *  that walkway (the engine's own clamp; null: no floor has a walkway). */
export function decorSpot(s: GameState, f: Frame, wx: number, wy: number): { floor: number; x: number } | null {
  let best: { floor: number; x: number; d: number } | null = null;
  for (let floor = f.top; floor >= f.bot; floor--) {
    const w = walkSpan(s, floor), d = Math.abs(wy - (floorLine(f, floor) - DECOR));
    if (w && (!best || d < best.d)) best = { floor, x: Math.min(w.max, Math.max(w.min, wx / RW - 1)), d };
  }
  return best && { floor: best.floor, x: best.x };
}
