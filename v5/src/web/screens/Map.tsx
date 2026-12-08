// D-1125, D-1146: the world map. One painting for the scenario (public/img/map/world.jpg, E-0408's accepted paint-4-high-v6, point 462);
// everything on it is drawn in one SVG in the painting's 30 x 20 tile units, whose view box frames any part of the map:
// faction lands tinted around each home in its banner colour, the homes, the base, the quests as pins at their territory's middle with
// the enemy's face (a number on the board's pins, matching the cards), a small mark on a place won before (the chronicle, D-1121),
// and the labels laid out last, on top, at least LABEL_MIN_PX on screen and clear of each other (D-1143).
// Three users, one drawing (MapLayer): the World map screen (the whole map), the quest board's background (MapBand: the base and this
// week's pins framed in the window the cards leave open, the map on behind them, D-1150; the squad walking out on Send) and the reward's strip (the squad walking home). D-1146 removed the old dispatch
// walk (a full-screen overlay played after the send-off, in sequence): the walk now plays on the map behind the screen, nothing waits on it.

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from 'react';
import { FACTIONS, FACTION_LAND, MAP_H, MAP_SUBDIVISION, MAP_W, PAINT_H, PAINT_W, cellX, cellY, homeAt, mapView, ownerAt, placeOf, territoryCells, type MapView } from '../../engine/index';
import { locationAt } from '../../engine/data';
import type { GameState, Merc } from '../../engine/types';
import { foeTypeImg, mercFace, mercPlay } from '../look';
import { ScreenHead } from './common';
import type { ScreenProps } from './props';
import './map.css';

const IMG = 'img/map/world.jpg';
// D-1103 point 1261: the lands' tint is the faction scheme's main colour (was the flag's first, the Woods' white)
const BANNER: Record<string, string> = Object.fromEntries(FACTIONS.map(f => [f.id, f.colors.main]));
const CELL_SIZE = 1 / MAP_SUBDIVISION;
export const mid = (c: number): [number, number] => [(cellX(c) + 0.5) * CELL_SIZE, (cellY(c) + 0.5) * CELL_SIZE];

/** The part of the map a drawing shows, in cell units (may reach past the painting's edge: the sea colour fills it). */
export interface View { x: number; y: number; w: number; h: number }
const FULL: View = { x: 0, y: 0, w: PAINT_W, h: PAINT_H };

/** The outline of a set of cells, projected into painted tile units. */
function outline(cells: readonly number[]): string {
  const set = new Set(cells), d: string[] = [];
  for (const c of cells) {
    const cx = cellX(c), cy = cellY(c), x = cx * CELL_SIZE, y = cy * CELL_SIZE;
    if (cy === 0 || !set.has(c - MAP_W)) d.push(`M${x} ${y}h${CELL_SIZE}`);
    if (cy === MAP_H - 1 || !set.has(c + MAP_W)) d.push(`M${x} ${y + CELL_SIZE}h${CELL_SIZE}`);
    if (cx === 0 || !set.has(c - 1)) d.push(`M${x} ${y}v${CELL_SIZE}`);
    if (cx === MAP_W - 1 || !set.has(c + 1)) d.push(`M${x + CELL_SIZE} ${y}v${CELL_SIZE}`);
  }
  return d.join('');
}
/** The faction lands' tint, one rect per painted tile (built once: the lands are fixed in v5). */
const LAND_RECTS = FACTION_LAND.flatMap((f, tile) => (f ? [{ tile, f }] : []));
/** The name a territory shows on hover. */
const nameOf = (id: string): string => (id === 'base' ? "The company's base" : homeAt(id)?.name ?? locationAt(id)?.name ?? id);

/** The screen pixels a box of `view.w` cells spans across an element (ResizeObserver; 0 until measured). */
export function useWidth(el: RefObject<Element | null>): number {
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const node = el.current;
    if (!node) return;
    const read = (): void => { const x = node.getBoundingClientRect().width; if (x > 0) setW(x); };
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(read);
    ro.observe(node);
    return () => ro.disconnect();
  }, [el]);
  return w;
}

// ------------------------------------------------------------ labels

/** D-1143 (D-1137's browser check: about 7 px at 1024 wide): a label never drops under LABEL_MIN_PX on screen however narrow the frame. */
const LABEL_MIN_PX = 11;
type LabelSpec = { key: string; x: number; y: number; text: string; size: number; bold?: boolean; cls?: string };
type Box = { l: number; r: number; t: number; b: number };
/** Lays the labels out in priority order (the first keeps its spot): each at least LABEL_MIN_PX, kept inside the view, and moved down
 *  below an earlier label it would sit on. `k`: screen pixels a cell. */
function layoutLabels(ls: LabelSpec[], k: number, v: View): (LabelSpec & { cx: number; cy: number; fs: number })[] {
  const placed: Box[] = [];
  return ls.map(l => {
    const fs = Math.max(l.size, LABEL_MIN_PX / Math.max(1, k));
    const half = Math.min(v.w / 2, l.text.length * fs * 0.28); // about half its width, so a label near the edge stays on the map
    const cx = Math.max(v.x + half + 0.1, Math.min(v.x + v.w - half - 0.1, l.x));
    let y = Math.max(v.y + fs, Math.min(v.y + v.h - fs * 0.3, l.y));
    const box = (yy: number): Box => ({ l: cx - half, r: cx + half, t: yy - fs * 0.85, b: yy + fs * 0.3 });
    for (let i = 0; i < 4; i++) {
      const a = box(y), hit = placed.find(o => a.l < o.r && o.l < a.r && a.t < o.b && o.t < a.b);
      if (!hit) break;
      y = hit.b + fs * 0.85 + 0.02;
    }
    placed.push(box(y));
    return { ...l, cx, cy: y, fs };
  });
}

// ------------------------------------------------------------ the drawing

/** A quest's pin: the enemy's face in a ring at its territory's middle, its card's number on the board, a won mark beside it. */
export interface PinSpec {
  key: string; cell: number; label: string; won: number;
  quest?: { foeType: string; difficulty: string };
  n?: number;                       // the card's number (the board): the pins and the cards match by it
  tone?: 'lit' | 'quiet';           // the board: the picked or hovered card's pin is lit, the others quiet
  planned?: boolean;
  onClick?: () => void;
}
function Pin({ p }: { p: PinSpec }) {
  const [x, y] = mid(p.cell), r = p.tone === 'lit' ? 0.74 : 0.62, id = `wm-clip-${p.key}`;
  return (
    <g className={`wm-pin d-${p.quest?.difficulty ?? ''}${p.planned ? ' go' : ''}${p.tone ? ` ${p.tone}` : ''}${p.onClick ? ' click' : ''}`} data-testid="map-pin" data-n={p.n}
      onClick={p.onClick}>
      <clipPath id={id}><circle cx={x} cy={y} r={r} /></clipPath>
      <circle cx={x} cy={y} r={r + 0.09} className="wm-ring" />
      {p.quest && <image href={foeTypeImg(p.quest.foeType, 'face')} x={x - r} y={y - r} width={r * 2} height={r * 2} clipPath={`url(#${id})`} preserveAspectRatio="xMidYMid slice" />}
      {p.n != null && <g className="wm-no"><circle cx={x - r * 0.85} cy={y - r * 0.85} r={0.3} /><text x={x - r * 0.85} y={y - r * 0.85 + 0.11} fontSize={0.34} textAnchor="middle">{p.n}</text></g>}
      {p.won > 0 && <WonMark x={x + r * 0.8} y={y - r * 0.8} n={p.won} />}
    </g>
  );
}
/** D-1121's picture: a small banner on a place won before, with the count past one. */
const WonMark = ({ x, y, n }: { x: number; y: number; n: number }) => (
  <g className="wm-won" data-testid="map-won"><circle cx={x} cy={y} r={0.26} /><text x={x} y={y + 0.11} fontSize={0.3} textAnchor="middle">{n > 1 ? n : '✓'}</text></g>
);

/** A route from the base to a pin: a dotted line, lit for the picked or walking squad. */
export interface RouteSpec { key: string; from: number; to: number; lit?: boolean }

/**
 * The map drawn over `view`: the painting, the lands' tint, the hovered territory, the won marks, the homes, the base, the routes, the
 * pins, then every label on top. `k`: the screen pixels a cell spans (the labels' floor). `fit`: the SVG's preserveAspectRatio.
 */
export function MapLayer({ v, view = FULL, k, pins, routes = [], hover, homeLabels = true, wonMarks = true, svgRef, onMove, onLeave, className = 'wm-over' }: {
  v: MapView; view?: View; k: number; pins: PinSpec[]; routes?: RouteSpec[]; hover?: { cells: number[]; label: string; cell: number } | null;
  homeLabels?: boolean; wonMarks?: boolean; svgRef?: RefObject<SVGSVGElement>; onMove?: (e: MouseEvent<SVGSVGElement>) => void; onLeave?: () => void; className?: string;
}) {
  const [bx, by] = mid(v.base.cell);
  const labels = layoutLabels([
    ...(hover ? [{ key: 'hover', x: mid(hover.cell)[0], y: Math.max(0.6, mid(hover.cell)[1] - 0.8), text: hover.label, size: 0.44, bold: true }] : []),
    ...pins.map(p => ({ key: `p${p.key}`, x: mid(p.cell)[0], y: mid(p.cell)[1] + (p.tone === 'lit' ? 1.25 : 1.12), text: p.label, size: 0.36, bold: true, cls: p.tone })),
    { key: 'base', x: bx, y: by + 0.95, text: 'Your base', size: 0.4, bold: true },
    ...(homeLabels ? v.homes.map(h => ({ key: `h${h.faction}`, x: mid(h.cell)[0], y: mid(h.cell)[1] - 0.45, text: h.factionName, size: 0.46, bold: true })) : []),
  ], k, view);
  return (
    <svg ref={svgRef} className={className} viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} preserveAspectRatio="none" onMouseMove={onMove} onMouseLeave={onLeave}>
      <rect x={view.x} y={view.y} width={view.w} height={view.h} className="wm-sea" />
      <image href={IMG} x={0} y={0} width={PAINT_W} height={PAINT_H} preserveAspectRatio="none" />
      {LAND_RECTS.map(({ tile, f }) => <rect key={tile} x={tile % PAINT_W} y={Math.floor(tile / PAINT_W)} width={1} height={1} fill={BANNER[f]} className="wm-tint" />)}
      {hover && hover.cells.length > 0 && <path d={outline(hover.cells)} className="wm-hover" />}
      {wonMarks && v.won.map(p => <WonMark key={p.id} x={mid(p.cell)[0]} y={mid(p.cell)[1]} n={p.won} />)}
      {v.homes.map(h => { const [x, y] = mid(h.cell); return (
        <rect key={h.faction} x={x - 0.28} y={y - 0.28} width={0.56} height={0.56} fill={h.banner[0]} stroke={h.banner[1]} strokeWidth={0.08} className="wm-home" data-testid="map-home" />
      ); })}
      {routes.map(r => { const [ax, ay] = mid(r.from), [px, py] = mid(r.to); return <line key={r.key} x1={ax} y1={ay} x2={px} y2={py} className={`wm-path${r.lit ? ' lit' : ''}`} data-testid="map-route" />; })}
      <g className="wm-basepin" data-testid="map-base"><circle cx={bx} cy={by} r={0.42} /><text x={bx} y={by + 0.17} fontSize={0.48} textAnchor="middle">★</text></g>
      {pins.filter(p => p.tone !== 'lit').map(p => <Pin key={p.key} p={p} />)}
      {pins.filter(p => p.tone === 'lit').map(p => <Pin key={p.key} p={p} />)}{/* the lit pin drawn last, over the others */}
      {labels.map(l => <text key={l.key} x={l.cx} y={l.cy} className={`wm-label${l.bold ? ' b' : ''}${l.cls ? ` ${l.cls}` : ''}`} fontSize={l.fs} textAnchor="middle">{l.text}</text>)}
    </svg>
  );
}

// ------------------------------------------------------------ the World map screen

export function WorldMap({ s, cs, send }: ScreenProps) {
  const v = mapView(s), [hover, setHover] = useState<string | null>(null), box = useRef<SVGSVGElement>(null);
  const k = (useWidth(box) || 30 * PAINT_W) / PAINT_W;
  const onMove = (e: MouseEvent<SVGSVGElement>): void => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    const x = Math.floor(((e.clientX - r.left) / r.width) * MAP_W), y = Math.floor(((e.clientY - r.top) / r.height) * MAP_H);
    setHover(x >= 0 && x < MAP_W && y >= 0 && y < MAP_H ? ownerAt(s, y * MAP_W + x) : null);
  };
  const hp = hover ? placeOf(s, hover) : null;
  // D-1103 point 1254 (the designer: "world map checklist: remove the one in green when i click the world map button"): no green won marks here
  const pins: PinSpec[] = v.quests.map(p => ({ key: p.quest!.id, cell: p.cell, label: p.quest!.title, won: 0, quest: p.quest, planned: p.quest!.planned }));
  return (
    <section className="screen wm" data-testid="world-map">
      <ScreenHead title="World map" icon="🗺️" cs={cs} send={send} right={<span className="wm-base" data-testid="map-biome">{v.base.line}</span>} />
      <div className="wm-frame">
        <MapLayer v={v} k={k} pins={pins} wonMarks={false} svgRef={box} onMove={onMove} onLeave={() => setHover(null)}
          hover={hp && hover ? { cells: hover !== 'base' ? territoryCells(s, hover) : [], label: `${nameOf(hover)} · ${hp.biomeName}`, cell: hp.cell } : null} />
      </div>
      <p className="note wm-foot">
        {v.base.line}, at the {v.base.region}{v.moved ? `; the base took the only cell of ${v.moved.name}, which moved next door` : ''}.
        {' '}This week: {v.quests.map(q => `${q.quest!.title} (${q.region}, ${q.biomeName})`).join(' · ') || 'no quests'}. Hover a land for its name; distance never matters.
      </p>
    </section>
  );
}

// ------------------------------------------------------------ the band: a framed part of the map behind a screen

/** The view that shows `cells` (padded) in a box of W x H pixels at the box's own aspect, kept on the painting where it fits. A frame is
 *  never closer than MIN_CELLS across, so the base's region reads as a region. */
const MIN_CELLS = 12;
const PAD = 1.5;
/** The padded box around `cells`, in cell units (the labels hang below a pin, so more room under). */
function bbox(cells: number[], pad = PAD): { x0: number; x1: number; y0: number; y1: number } {
  const xs = cells.map(c => mid(c)[0]), ys = cells.map(c => mid(c)[1]);
  return { x0: Math.min(...xs) - pad, x1: Math.max(...xs) + pad, y0: Math.min(...ys) - pad, y1: Math.max(...ys) + pad * 1.4 };
}
export function frameFor(cells: number[], W: number, H: number): View {
  const { x0, x1, y0, y1 } = bbox(cells);
  const A = W / Math.max(1, H);
  let w = Math.max(x1 - x0, MIN_CELLS), h = y1 - y0;
  if (w / h < A) w = h * A; else h = w / A;
  const fit = (lo: number, size: number, span: number, max: number): number => (size >= max ? (max - size) / 2 : Math.max(0, Math.min(max - size, lo + span / 2 - size / 2)));
  return { x: fit(x0, w, x1 - x0, PAINT_W), y: fit(y0, h, y1 - y0, PAINT_H), w, h };
}
/** A cell's middle in the band's pixels. */
export const toPx = (f: View, k: number, c: number): [number, number] => { const [x, y] = mid(c); return [(x - f.x) * k, (y - f.y) * k]; };

/** A squad on the road (D-1150): the units' own sprites (their walk frames, idle once there; the face only for a unit with no
 *  sheet), small, facing the way they walk, from `from` to `to` over `ms`, the front merc first and the rest in a line behind; they stay at the end. */
export interface WalkSpec { key: string; from: number; to: number; mercs: Merc[]; ms: number; label: string }
/** A walker's height on the map, in px: the frame canvas (640 x 512, feet at 98% down, the figure about 87% of it). */
const WALKER_H = 52;
function Walkers({ w, f, k }: { w: WalkSpec; f: View; k: number }) {
  const els = useRef<(HTMLElement | null)[]>([]), imgs = useRef<(HTMLImageElement | null)[]>([]), [a, b] = [toPx(f, k, w.from), toPx(f, k, w.to)];
  const t0 = useRef(0), skip = useRef(false);
  const plays = useMemo(() => w.mercs.map(m => ({ walk: mercPlay(m, 'walk'), idle: mercPlay(m, 'idle') })), [w.key]); // eslint-disable-line react-hooks/exhaustive-deps
  const left = b[0] < a[0];                               // the sheets face right: a squad walking west is mirrored
  useEffect(() => { t0.current = 0; skip.current = false; }, [w.key]);
  useEffect(() => {
    let raf = 0;
    const tick = (now: number): void => {
      if (!t0.current) t0.current = now;
      const el0 = now - t0.current, t = skip.current ? 1 : Math.min(1, el0 / w.ms);
      w.mercs.forEach((_, i) => {
        const el = els.current[i]; if (!el) return;
        const u = Math.max(0, Math.min(1, (t * (1 + i * 0.1)) - i * 0.1)), e = u * u * (3 - 2 * u); // each one a step behind the one before
        el.style.transform = `translate(${a[0] + (b[0] - a[0]) * e}px, ${a[1] + (b[1] - a[1]) * e}px) translate(-50%, -97%)`;
        const p = plays[i], im = imgs.current[i], pl = u > 0 && u < 1 ? p?.walk : p?.idle;
        if (im && pl?.src.length) { const src = pl.src[Math.floor(el0 / pl.ms) % pl.src.length]!; if (!im.src.endsWith(src)) im.src = src; }
      });
      raf = requestAnimationFrame(tick);                    // keeps stepping: the walk frames, then idle at the pin
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [w.key, a[0], a[1], b[0], b[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <span className="wm-walkers" data-testid="map-walk" data-walk={w.key} aria-label={w.label} title={w.label}>
      {w.mercs.map((m, i) => { const p = plays[i], src = p?.walk?.src[0] ?? p?.idle?.src[0], face = src ? null : mercFace(m); return (
        <span key={m.id} className={`wm-walker${src ? ' sprite' : ''}${left ? ' left' : ''}`} data-testid="map-walker" ref={el => { els.current[i] = el; }}
          style={{ zIndex: 10 - i, height: src ? WALKER_H : undefined, transform: `translate(${a[0]}px, ${a[1]}px) translate(-50%, -97%)` }}>
          {src ? <img ref={el => { imgs.current[i] = el; }} src={src} alt={m.name} draggable={false} onError={e => { const id = p?.idle?.src[0]; if (id && !e.currentTarget.src.endsWith(id)) e.currentTarget.src = id; }} />
            : face ? <img src={face} alt={m.name} draggable={false} /> : <b>{m.name.slice(0, 1)}</b>}
        </span>
      ); })}
    </span>
  );
}

/** The band's height for its width: tall enough that the places fill the width (never past the painting's own width), within [lo, hi]. */
export function bandHeight(cells: number[], W: number, lo: number, hi: number, under = 0): number {
  if (!cells.length) return lo;
  const b = bbox(cells), w = Math.min(PAINT_W, Math.max(MIN_CELLS, b.x1 - b.x0));
  return Math.round(Math.max(lo, Math.min(hi, (W * (b.y1 - b.y0)) / w + under)));
}

/** The screen pixels an element spans, both ways (ResizeObserver; 0 until measured). */
export function useSize(el: RefObject<Element | null>): [number, number] {
  const [wh, setWh] = useState<[number, number]>([0, 0]);
  useLayoutEffect(() => {
    const node = el.current;
    if (!node) return;
    const read = (): void => { const r = node.getBoundingClientRect(); if (r.width > 0) setWh(p => (p[0] === r.width && p[1] === r.height ? p : [r.width, r.height])); };
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(read);
    ro.observe(node);
    return () => ro.disconnect();
  }, [el]);
  return wh;
}
/** A window inside the band, in its pixels: where the places are framed (the part of the board no card covers, D-1150). */
export interface Clear { x: number; y: number; w: number; h: number }
/** The least height a window frames the places in (a shorter one lets the frame run on under the cards). */
const CLEAR_MIN = 120;

/**
 * The map as a band behind a screen. The reward: `cells` framed in the band, its height following its width and the places (bandHeight,
 * within `lo`-`hi` from `range(W)`). The quest board (D-1150): the band fills its container (the CSS sizes it) and `clear` is the window
 * the cards leave open; the places are framed in it and the map runs on at the same scale behind the cards. Draws the pins, the routes
 * and a squad walking; `onFrame` hands the view and scale out (the board's leader lines). Never wider than its container.
 */
export function MapBand({ s, cells, pins, routes, walk, range, clear, homeLabels = true, onFrame, onClick, testid, className = '', children }: {
  s: GameState; cells: number[]; pins: PinSpec[]; routes?: RouteSpec[]; walk?: WalkSpec | null; range?: (W: number) => [number, number]; clear?: Clear | null;
  homeLabels?: boolean; onFrame?: (f: View, k: number, H: number) => void; onClick?: () => void; testid?: string; className?: string; children?: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null), [W, Hb] = useSize(box), v = useMemo(() => mapView(s), [s]);
  const key = cells.join(','), cl = clear ? `${Math.round(clear.x)},${Math.round(clear.y)},${Math.round(clear.w)},${Math.round(clear.h)}` : '';
  const H = clear ? Hb : W && range ? bandHeight(cells, W, ...range(W)) : 0;
  const f = useMemo(() => {
    if (!W || !H || !cells.length) return null;
    if (!clear || clear.w < 40) return frameFor(cells, W, H);
    const ch = Math.max(CLEAR_MIN, clear.h), cy = clear.h < CLEAR_MIN ? Math.max(0, clear.y + clear.h - ch) : clear.y;
    const win = frameFor(cells, clear.w, ch), k = clear.w / win.w;
    return { x: win.x - clear.x / k, y: win.y - cy / k, w: W / k, h: H / k }; // the same scale on behind the cards
  }, [W, H, key, cl]); // eslint-disable-line react-hooks/exhaustive-deps
  const k = f && W ? W / f.w : 0;
  useEffect(() => { if (f && onFrame) onFrame(f, k, H); }, [f?.x, f?.y, f?.w, f?.h, k, H]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={box} className={`wm-band ${className}`} data-testid={testid} style={clear ? undefined : { height: H || undefined }} onClick={onClick}>
      {f && <MapLayer v={v} view={f} k={k} pins={pins} routes={routes} homeLabels={homeLabels} />}
      {children}
      {f && walk && <Walkers w={walk} f={f} k={k} />}
    </div>
  );
}
