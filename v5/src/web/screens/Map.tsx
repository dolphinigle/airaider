// D-1125: the world map, plain (docs/design/world-map.artifact.html "In play: visuals only"; the layout goes to playtest). The scenario's
// one painting full width (public/img/map/world.jpg, E-0408's accepted paint-4-high-v6, point 462); everything on it is drawn by code
// over a 30 x 20 cell grid (an SVG in cell units): faction lands tinted around each home in its banner colour, the homes' names, the
// base, this week's quests as pins at their territory's middle with the enemy's portrait, a small mark on a pin won before (the
// chronicle, D-1121), and the hovered territory outlined with its name. `MapWalk`: the dispatch walk, a dotted path base → pin that a
// token walks in a few seconds (a click skips). The engine's mapView is the data; the text UI's `map` screen lists the same places.

import { createContext, useContext, useEffect, useRef, useState, type MouseEvent, type RefObject } from 'react';
import { BIOMES, FACTIONS, FACTION_LAND, MAP_BIO, MAP_H, MAP_W, cellX, cellY, homeAt, mapView, ownerAt, placeOf, questPlace, territoryCells, type MapPin } from '../../engine/index';
import { locationAt } from '../../engine/data';
import type { GameState } from '../../engine/types';
import { foeTypeImg } from '../look';
import { ScreenHead } from './common';
import type { ScreenProps } from './props';
import './map.css';

const IMG = 'img/map/world.jpg';
const BANNER: Record<string, string> = Object.fromEntries(FACTIONS.map(f => [f.id, f.banner[0]]));
const mid = (c: number): [number, number] => [cellX(c) + 0.5, cellY(c) + 0.5];

/** The outline of a set of cells: every cell edge with the set on one side only, as one SVG path in cell units. */
function outline(cells: readonly number[]): string {
  const set = new Set(cells), d: string[] = [];
  for (const c of cells) {
    const x = cellX(c), y = cellY(c);
    if (y === 0 || !set.has(c - MAP_W)) d.push(`M${x} ${y}h1`);
    if (y === MAP_H - 1 || !set.has(c + MAP_W)) d.push(`M${x} ${y + 1}h1`);
    if (x === 0 || !set.has(c - 1)) d.push(`M${x} ${y}v1`);
    if (x === MAP_W - 1 || !set.has(c + 1)) d.push(`M${x + 1} ${y}v1`);
  }
  return d.join('');
}
/** The faction lands' tint, one rect a cell (built once: the lands are fixed in v5). */
const LAND_RECTS = FACTION_LAND.flatMap((f, c) => (f ? [{ c, f }] : []));
/** The name a territory shows on hover. */
const nameOf = (s: GameState, id: string): string => (id === 'base' ? "The company's base" : homeAt(id)?.name ?? locationAt(id)?.name ?? id);

/** D-1142 (D-1137's browser check: about 7 px at 1024 wide): the screen pixels a map cell spans, so a label never drops under
 *  LABEL_MIN_PX however narrow the frame (at wide frames the cell-sized label is bigger and stays); `placed`: the labels drawn so far
 *  this render, in cell units, so a grown label that would sit on an earlier one moves down below it. */
type Box = { l: number; r: number; t: number; b: number };
const MapText = createContext<{ k: number; placed: Box[] | null }>({ k: 30, placed: null });
const LABEL_MIN_PX = 11;
function useCellPx(el: RefObject<SVGSVGElement | null>): number {
  const [k, setK] = useState(30);
  useEffect(() => {
    const node = el.current;
    if (!node || typeof ResizeObserver === 'undefined') return;
    const read = (): void => { const w = node.getBoundingClientRect().width; if (w > 0) setK(w / MAP_W); };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(node);
    return () => ro.disconnect();
  }, [el]);
  return k;
}

/** A text label drawn over the painting, with a dark halo for contrast on any ground; at least LABEL_MIN_PX on screen, clear of the labels before it. */
const Label = ({ x, y: y0, text, size: cells = 0.42, bold = false }: { x: number; y: number; text: string; size?: number; bold?: boolean }) => {
  const { k, placed } = useContext(MapText), size = Math.max(cells, LABEL_MIN_PX / k);
  const half = Math.min(MAP_W / 2, text.length * size * 0.28); // about half its width, so a label near the edge stays on the map
  const cx = Math.max(half + 0.1, Math.min(MAP_W - half - 0.1, x));
  let y = y0;
  if (placed) {
    const box = (yy: number): Box => ({ l: cx - half, r: cx + half, t: yy - size * 0.85, b: yy + size * 0.3 });
    for (let i = 0; i < 4; i++) {
      const a = box(y), hit = placed.find(o => a.l < o.r && o.l < a.r && a.t < o.b && o.t < a.b);
      if (!hit) break;
      y = hit.b + size * 0.85 + 0.02;
    }
    placed.push(box(y));
  }
  return <text x={cx} y={y} className={`wm-label${bold ? ' b' : ''}`} fontSize={size} textAnchor="middle">{text}</text>;
};

/** A quest's pin: the enemy's portrait in a ring at its territory's middle; a won mark beside it. */
function QuestPin({ p }: { p: MapPin }) {
  const [x, y] = mid(p.cell), r = 0.62, id = `wm-clip-${p.cell}`;
  return (
    <g className={`wm-pin d-${p.quest?.difficulty ?? ''}${p.quest?.planned ? ' go' : ''}`} data-testid="map-pin">
      <clipPath id={id}><circle cx={x} cy={y} r={r} /></clipPath>
      <circle cx={x} cy={y} r={r + 0.09} className="wm-ring" />
      {p.quest && <image href={foeTypeImg(p.quest.foeType, 'face')} x={x - r} y={y - r} width={r * 2} height={r * 2} clipPath={`url(#${id})`} preserveAspectRatio="xMidYMid slice" />}
      {p.won > 0 && <WonMark x={x + r * 0.8} y={y - r * 0.8} n={p.won} />}
      <Label x={x} y={y + r + 0.5} text={p.quest?.title ?? p.name} size={0.36} bold />
    </g>
  );
}
/** D-1121's picture: a small banner on a place won before, with the count past one. */
const WonMark = ({ x, y, n }: { x: number; y: number; n: number }) => (
  <g className="wm-won" data-testid="map-won"><circle cx={x} cy={y} r={0.26} /><text x={x} y={y + 0.11} fontSize={0.3} textAnchor="middle">{n > 1 ? n : '✓'}</text></g>
);

export function WorldMap({ s, cs, send }: ScreenProps) {
  const v = mapView(s), [hover, setHover] = useState<string | null>(null), box = useRef<SVGSVGElement>(null);
  const cellPx = useCellPx(box);
  const onMove = (e: MouseEvent<SVGSVGElement>): void => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    const x = Math.floor(((e.clientX - r.left) / r.width) * MAP_W), y = Math.floor(((e.clientY - r.top) / r.height) * MAP_H);
    setHover(x >= 0 && x < MAP_W && y >= 0 && y < MAP_H ? ownerAt(s, y * MAP_W + x) : null);
  };
  const hc = hover && hover !== 'base' ? territoryCells(s, hover) : [], hp = hover ? placeOf(s, hover) : null;
  return (
    <section className="screen wm" data-testid="world-map">
      <ScreenHead title="World map" icon="🗺️" cs={cs} send={send} right={<span className="wm-base" data-testid="map-biome">{v.base.line}</span>} />
      <div className="wm-frame">
        <img src={IMG} alt="The world map" className="wm-img" draggable={false} />
        <MapText.Provider value={{ k: cellPx, placed: [] }}>
        <svg ref={box} className="wm-over" viewBox={`0 0 ${MAP_W} ${MAP_H}`} preserveAspectRatio="none" onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
          {LAND_RECTS.map(({ c, f }) => <rect key={c} x={cellX(c)} y={cellY(c)} width={1} height={1} fill={BANNER[f]} className="wm-tint" />)}
          {hc.length > 0 && <path d={outline(hc)} className="wm-hover" />}
          {v.won.map(p => <WonMark key={p.id} x={mid(p.cell)[0]} y={mid(p.cell)[1]} n={p.won} />)}
          {v.homes.map(h => { const [x, y] = mid(h.cell); return (
            <g key={h.faction} className="wm-home" data-testid="map-home">
              <rect x={x - 0.28} y={y - 0.28} width={0.56} height={0.56} fill={h.banner[0]} stroke={h.banner[1]} strokeWidth={0.08} />
              <Label x={x} y={y - 0.45} text={h.factionName} size={0.46} bold />
            </g>
          ); })}
          {(() => { const [x, y] = mid(v.base.cell); return (
            <g className="wm-basepin" data-testid="map-base"><circle cx={x} cy={y} r={0.42} /><text x={x} y={y + 0.17} fontSize={0.48} textAnchor="middle">★</text>
              <Label x={x} y={y + 0.95} text="Your base" size={0.4} bold /></g>
          ); })()}
          {v.quests.map(p => <QuestPin key={p.quest!.id} p={p} />)}
          {hp && hover && (() => { const [x, y] = mid(hp.cell); return <Label x={x} y={Math.max(0.6, y - 0.8)} text={`${nameOf(s, hover)} · ${hp.biomeName}`} size={0.44} bold />; })()}
        </svg>
        </MapText.Provider>
      </div>
      <p className="note wm-foot">
        {v.base.line}, at the {v.base.region}{v.moved ? `; the base took the only cell of ${v.moved.name}, which moved next door` : ''}.
        {' '}This week: {v.quests.map(q => `${q.quest!.title} (${q.region}, ${q.biomeName})`).join(' · ') || 'no quests'}. Hover a land for its name; distance never matters.
      </p>
    </section>
  );
}

/** D-1125 (the page's "Walking there"): on dispatch the squad walks a dotted path from the base to the quest's pin, the same few seconds
 *  at any distance; a click skips. Then `onDone` (the Send choice goes). */
export function MapWalk({ s, quest, onDone, ms = 2600 }: { s: GameState; quest: string; onDone: () => void; ms?: number }) {
  const q = s.quest.board.find(x => x.id === quest), to = q ? questPlace(s, q) : null, from = s.map?.base ?? null;
  const [k, setK] = useState(0), done = useRef(false);
  const finish = (): void => { if (done.current) return; done.current = true; onDone(); };
  useEffect(() => {
    if (to == null || from == null) { finish(); return; }
    let raf = 0, t0 = 0;
    const tick = (now: number): void => { if (!t0) t0 = now; const x = Math.min(1, (now - t0) / ms); setK(x); if (x < 1) raf = requestAnimationFrame(tick); else setTimeout(finish, 250); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (to == null || from == null || !q) return null;
  const [ax, ay] = mid(from), [bx, by] = mid(to.cell), e = k * k * (3 - 2 * k), tx = ax + (bx - ax) * e, ty = ay + (by - ay) * e;
  const bob = Math.sin(k * 40) * 0.08; // the token's step
  return (
    <div className="wm-walk" data-testid="map-walk" onClick={finish}>
      <div className="wm-frame">
        <img src={IMG} alt="" className="wm-img" draggable={false} />
        <svg className="wm-over" viewBox={`0 0 ${MAP_W} ${MAP_H}`} preserveAspectRatio="none">
          <line x1={ax} y1={ay} x2={bx} y2={by} className="wm-path" />
          <line x1={ax} y1={ay} x2={tx} y2={ty} className="wm-path done" />
          <circle cx={ax} cy={ay} r={0.32} className="wm-from" />
          <QuestPin p={{ ...to, won: 0, quest: { id: q.id, title: q.title, difficulty: q.difficulty, foeType: q.foeType, planned: true } }} />
          <g className="wm-token"><circle cx={tx} cy={ty + bob} r={0.4} /><text x={tx} y={ty + bob + 0.16} fontSize={0.46} textAnchor="middle">⚔</text></g>
        </svg>
        <span className="wm-skip">{to.name} · {BIOMES[MAP_BIO[to.cell]!].name} · click to skip</span>
      </div>
    </div>
  );
}
