// The hold's Build and Decorate layers (D-1200, D-1195; D-1103 point 1223, the designer: "decoration and build should be separate
// layers", so Decorate is its own layer again). Build: the slots that can be opened show "⛏ dig · N g" (below ground) or "🪵 frame ·
// N g" (above) and open on a click (the listed choice); an open slot shows "+ Build here", which opens the build menu for that slot. A
// room drags to another slot (a ghost, the target green or red with the engine's reason) and moves or swaps there, free; each housing
// slot moves on its own. A stair drags along its floor, held where both its floors are. Decorate: the chest tray along the bottom holds
// the decorations not placed: one drags onto a walkway (its base on the walkway's front edge) or onto the dirt walk, and back to the
// chest to put it away; with Labels on All the decorations show their names. One drag system (useBuild) serves both, each layer
// taking only its own drags; the layer's own pieces show solid (scene.ts). Every change is an engine command (move, stair, decor;
// open is a listed choice).

import { useMemo, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from 'react';
import type { Choice, Command, GameEvent, GameState, StepResult } from '../../engine/types';
import { cellKey, demolishWhy, frontier, moveWhy, openPrice, parseCell, stairClamp, type Cell } from '../../engine/index';
import { decorName } from '../../engine/data';
import { isHousing } from '../../engine/base/tree';
import { tip } from '../kit';
import { holdImg } from './art';
import { RH, RW, cellAt, cellRect, type Frame, type Rect } from './geom';
import { decorSpot, type Item } from './scene';

/** What the drags read of the stage at the moment: the world's frame and draw items, and a screen point in world units. */
export interface BuildWorld { fr: Frame; items: Item[]; toWorld: (cx: number, cy: number) => { x: number; y: number; inside: boolean } }

type Spot = { floor: number; x: number };
export type BuildDrag =
  | { kind: 'room'; from: string; src?: string; dx: number; dy: number; x: number; y: number }   // x, y: the pointer in world units
  | { kind: 'stair'; floor: number; x0: number; wx0: number; x: number }                         // x in columns, held by stairClamp
  | { kind: 'decor'; n: number; fresh: boolean; spot: Spot | null; stow: boolean };              // fresh: out of the chest; stow: over the chest

const DRAG_PX = 6; // a press turns into a drag past this many screen pixels
const overChest = (cx: number, cy: number): boolean => !!document.elementFromPoint(cx, cy)?.closest('[data-testid="chest"]');

/** The Build and Decorate layers' drags. `view` is the state the scene draws: the dragged stair or decoration where it would land.
 *  `down` starts a drag from a press on the stage, the layer's own kinds only (Build: a room; Decorate: a decoration or a stair, point 1226;
 *  true: it took the press, so the stage does not pan); `grab` starts one from a chest item. */
export function useBuild({ s, act, toast, world, mode }: { s: GameState; act: (cmd: Command) => StepResult | null; toast: (ev: GameEvent[]) => void; world: { current: BuildWorld }; mode: 'build' | 'decor' | null }) {
  const [drag, setDrag] = useState<BuildDrag | null>(null);
  const live = useRef({ s, drag }); live.current.s = s;

  const update = (d: BuildDrag, cx: number, cy: number): BuildDrag => {
    const w = world.current, p = w.toWorld(cx, cy), st = live.current.s;
    if (d.kind === 'room') return { ...d, x: p.x, y: p.y };
    if (d.kind === 'stair') return { ...d, x: stairClamp(st, d.floor, d.x0 + (p.x - d.wx0) / RW) ?? d.x0 };
    const stow = overChest(cx, cy);
    return { ...d, stow, spot: !stow && p.inside ? decorSpot(st, w.fr, p.x, p.y) : null };
  };
  const finish = (d: BuildDrag): void => {
    const run = (cmd: Command): void => { const r = act(cmd); if (r) toast(r.events); };
    if (d.kind === 'room') { const c = cellAt(world.current.fr, d.x, d.y); if (c && cellKey(c) !== d.from) run({ t: 'move', from: d.from, to: cellKey(c) }); }
    else if (d.kind === 'stair') { if (d.x !== d.x0) run({ t: 'stair', floor: d.floor, x: d.x }); }
    else if (d.stow) { if (!d.fresh) run({ t: 'decor', n: d.n, at: null }); }
    else if (d.spot) run({ t: 'decor', n: d.n, at: d.spot });
  };
  const start = (e: RPointerEvent<HTMLElement>, d0: BuildDrag): void => {
    const x0 = e.clientX, y0 = e.clientY;
    let on = false;
    const set = (d: BuildDrag | null): void => { live.current.drag = d; setDrag(d); };
    const move = (ev: PointerEvent): void => {
      if (!on && Math.hypot(ev.clientX - x0, ev.clientY - y0) < DRAG_PX) return;
      on = true;
      set(update(live.current.drag ?? d0, ev.clientX, ev.clientY));
    };
    const end = (keep: boolean): void => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cancel); window.removeEventListener('keydown', key);
      const d = live.current.drag;
      set(null);
      if (keep && on && d) finish(d);
    };
    const up = (): void => end(true), cancel = (): void => end(false);
    const key = (ev: KeyboardEvent): void => { if (ev.key === 'Escape') end(false); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', cancel); window.addEventListener('keydown', key);
    live.current.drag = null;
    e.preventDefault();
  };

  const down = (e: RPointerEvent<HTMLElement>): boolean => {
    if (!mode) return false;
    const t = e.target as HTMLElement, w = world.current, p = w.toWorld(e.clientX, e.clientY), h = s.base.hold;
    // a room is taken by its picture or by its labels' chips (the label box carries the same cell)
    // D-1103 point 1226: the stairs slide on Decorate, not Build
    const build = mode === 'build', st = build ? null : t.closest<HTMLElement>('.hstair'), dc = build ? null : t.closest<HTMLElement>('.hdecor'), rm = build ? t.closest<HTMLElement>('[data-building][data-cell]') : null;
    let d: BuildDrag | null = null;
    if (st) { const floor = Number(st.dataset.k?.split(':')[1]), x0 = h.stairs[String(floor)]; if (x0 != null) d = { kind: 'stair', floor, x0, wx0: p.x, x: x0 }; }
    else if (dc) { const x = h.decor[Number(dc.dataset.k?.split(':')[1])]; if (x) d = { kind: 'decor', n: x.n, fresh: false, spot: { floor: x.floor, x: x.x }, stow: false }; }
    else if (rm?.dataset.cell) {
      const from = rm.dataset.cell, r = w.items.find(i => i.name && `${i.col},${i.floor}` === from)?.rect;
      const img = rm.closest('.hworld')?.querySelector<HTMLImageElement>(`.hroom[data-cell="${from}"] > img`);
      if (r) d = { kind: 'room', from, src: img?.currentSrc || undefined, dx: p.x - r.x, dy: p.y - r.y, x: p.x, y: p.y };
    }
    if (!d) return false;
    start(e, d);
    return true;
  };
  const grab = (e: RPointerEvent<HTMLElement>, n: number): void => { if (e.button === 0) start(e, { kind: 'decor', n, fresh: true, spot: null, stow: true }); };

  // the scene draws the dragged stair or decoration where it would land (an existing one keeps its place in the list, so its key)
  const view = useMemo((): GameState => {
    const h = s.base.hold;
    if (drag?.kind === 'stair') return { ...s, base: { ...s.base, hold: { ...h, stairs: { ...h.stairs, [drag.floor]: drag.x } } } };
    if (drag?.kind !== 'decor') return s;
    const at = drag.spot ? { n: drag.n, ...drag.spot } : null, i = h.decor.findIndex(x => x.n === drag.n);
    const decor = i < 0 ? [...h.decor, ...(at ? [at] : [])] : h.decor.flatMap((x, k) => (k !== i ? [x] : at ? [at] : []));
    return { ...s, base: { ...s.base, hold: { ...h, decor } } };
  }, [s, drag]);
  return { view, drag, down, grab };
}

/** A box in world units whose own contents are drawn at screen size (the labels' counter-scale, hold.css .hlab). */
const screenBox = (r: Rect): CSSProperties => ({ left: r.x, top: r.y, width: `calc(${r.w}px * var(--s))`, height: `calc(${r.h}px * var(--s))` });

/** D-1103 point 2841: a Dormitory's or a Prison's Demolish pill, asked twice; while its beds are needed it says so in words. */
function Demolish({ s, at, name, run }: { s: GameState; at: string; name: string; run: (cmd: Command) => void }) {
  const [sure, setSure] = useState(false), why = demolishWhy(s, at);
  if (why) return <span className="hpill bad" data-demolish={at} data-why="1">🔒 {why}</span>;
  if (!sure) return <button type="button" className="hpill" data-demolish={at} onClick={() => setSure(true)}>🔨 Demolish</button>;
  const last = Object.values(s.base.hold.slots).filter(v => v === name).length <= 1;
  return <span className="hsure">
    <button type="button" className="hpill bad yes" data-demolish-yes={at} onClick={() => { setSure(false); run({ t: 'demolish', at }); }}>{last ? 'Yes, its upgrades go too' : 'Yes, demolish'}</button>
    <button type="button" className="hpill" onClick={() => setSure(false)}>Keep</button></span>;
}

/** The Build layer's marks in the world: the slots to open with their price, "+ Build here" on each open slot, the dragged room's ghost
 *  and its target. */
export function BuildMarks({ s, cs, send, run, fr, drag, onHere }: {
  s: GameState; cs: Choice[]; send: (c: Choice) => void; run: (cmd: Command) => void; fr: Frame; drag: BuildDrag | null; onHere: (c: Cell) => void;
}) {
  const room = drag?.kind === 'room' ? drag : null, to = room ? cellAt(fr, room.x, room.y) : null, toKey = to ? cellKey(to) : '';
  const why = room && to && toKey !== room.from ? moveWhy(s, room.from, toKey) : '';
  return <>
    {frontier(s).map(c => {
      const ch = cs.find(x => x.cmd.t === 'openSlot' && x.cmd.col === c.col && x.cmd.floor === c.floor), g = openPrice(c), dig = c.floor < 0;
      return <div key={`go:${c.col},${c.floor}`} className="hlab hgo" style={screenBox(cellRect(fr, c.col, c.floor))}>
        <button type="button" className="hpill go" data-open={`${c.col},${c.floor}`} disabled={!ch} onClick={() => ch && send(ch)}
          {...tip([dig ? 'Dig a room' : 'Frame a room', ch ? `${g} g: an empty room to build in` : `Needs ${g} g`])}>{dig ? '⛏ dig' : '🪵 frame'} · {g} g</button>
      </div>;
    })}
    {Object.entries(s.base.hold.slots).filter(([, v]) => v === '').map(([k]) => { const c = parseCell(k);
      return <div key={`here:${k}`} className="hlab hhere" style={screenBox(cellRect(fr, c.col, c.floor))}>
        <button type="button" className="hpill" data-empty={k} onClick={() => onHere(c)} {...tip(['Build here', 'Pick the building for this room'])}>+ Build here</button>
      </div>; })}
    {!room && Object.entries(s.base.hold.slots).filter(([, v]) => v && isHousing(v)).map(([k, v]) => { const c = parseCell(k);
      return <div key={`dem:${k}`} className="hlab hdem" style={screenBox(cellRect(fr, c.col, c.floor))}><Demolish s={s} at={k} name={v} run={run} /></div>; })}
    {room && to && toKey !== room.from && (
      <div className={`hlab hdrop ${why ? 'bad' : 'ok'}`} data-testid="move-target" data-to={toKey} style={screenBox(cellRect(fr, to.col, to.floor))}>
        {why && <span className="hpill bad" data-testid="move-why">{why}</span>}
      </div>)}
    {room && <div className="hghost" style={{ left: room.x - room.dx, top: room.y - room.dy, width: RW, height: RH }}>{room.src && <img src={room.src} alt="" draggable={false} />}</div>}
  </>;
}

/** The Decorate layer's marks in the world (Labels All): the decorations' names. */
export function DecorMarks({ items, names }: { items: Item[]; names: boolean }) {
  return names ? <>{items.filter(i => i.cls.startsWith('decor')).map(i => (
    <div key={`dn:${i.key}`} className="hlab hdname" style={{ left: i.rect.x, top: i.rect.y }}><span>{i.name}</span></div>))}</> : null;
}

/** A decoration's picture in the chest (hidden while its art is missing: the name shows anyway). */
function DecorPic({ n }: { n: number }) {
  const [bad, setBad] = useState(false);
  return bad ? null : <img src={holdImg(`decor/decor-${n}`)} alt="" draggable={false} onError={() => setBad(true)} />;
}

/** The Build layer's tray along the bottom: its one-line help and Done (back to the Rooms layer). */
export function BuildTray({ onDone }: { onDone: () => void }) {
  return (
    <div className="hchest" data-testid="build-tray">
      <p className="hchest-help wide">🔨 ⛏ dig or 🪵 frame opens a room · + Build here picks its building · drag a room to move or swap it (free) · Demolish takes down a Dormitory or Prison nobody needs</p>
      <button type="button" className="btn go" data-testid="build-done" onClick={onDone}>Done ✓</button>
    </div>
  );
}

/** The Decorate layer's chest along the bottom: the decorations not placed, the layer's one-line help, and Done (back to the Rooms layer). */
export function DecorTray({ s, chibi, grab, onDone }: { s: GameState; chibi: boolean; grab: (e: RPointerEvent<HTMLElement>, n: number) => void; onDone: () => void }) {
  const chest = s.base.hold.chest;
  return (
    <div className="hchest" data-testid="chest">
      <p className="hchest-help">🏆 drag a decoration onto a walkway or the dirt walk · drag one back here to put it away · drag a stair along its floor</p>
      <div className="hchest-items">
        {chest.length ? chest.map(n => (
          <button key={n} type="button" className="hchest-it" data-n={n} data-testid="chest-item" disabled={chibi} onPointerDown={e => grab(e, n)}
            {...tip([decorName(n), chibi ? 'Decorations show in Painted art' : 'Drag it onto a walkway'])}><DecorPic n={n} /><span>{decorName(n)}</span></button>))
          : <span className="hchest-none">The chest is empty: Prestige prizes bring decorations.</span>}
      </div>
      <button type="button" className="btn go" data-testid="decor-done" onClick={onDone}>Done ✓</button>
    </div>
  );
}
