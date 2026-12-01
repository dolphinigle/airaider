// The hold's life drawn (life.ts has the rules): the mercs at their posts (behind the pillars and corridors, D-1205), the walkers (on
// the walking lines and the stairs, in front of the stairs and behind the decorations), a stair in use solid, the breaks, and the
// week's end beats (goods fly to the stock, Morale pops over the need rooms, level-ups over heads). Sprites are 140 high (MH) with
// their feet on F-50 at a post, F-32 walking; a thin CSS drop-shadow outlines them. Painted mode only; reduced motion: no walks, no
// breaks, no beats (a moved merc simply stands at the new post).

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Choice, GameState, Merc } from '../../engine/types';
import { buildingKey, choices, holdOrder, needScore, slotOf, step } from '../../engine/index';
import { Frames } from '../ui';
import { mercImg, mercPlay, type Act } from '../look';
import { GoodIcon } from '../GoodIcon';
import { portal } from '../kit';
import { MH, POST, RH, RW, colX, floorLine, walkLine, type Frame } from './geom';
import type { Item } from './scene';
import { BREAK, SPEED, along, lifeOf, pathTo, pickBreak, postX, useLoop, walking, type Body, type Flight, type Path } from './life';

type Spot = { floor: number; x: number };
const spotOf = (b: Pick<Body, 'cell' | 'i' | 'n'>): Spot => ({ floor: b.cell.floor, x: colX(b.cell.col) + RW * postX(b.i, b.n) });
/** A visitor on a break stands mid-room. */
const visitSpot = (cell: { col: number; floor: number }): Spot => ({ floor: cell.floor, x: colX(cell.col) + RW * 0.5 });
/** Each stair's flight from the scene's stair items: the foot at .1 of the picture's width on the lower walking line, the head at .9 on the upper. */
export function flightsOf(fr: Frame, items: Item[]): Record<number, Flight> {
  const out: Record<number, Flight> = {};
  for (const it of items) if (it.key.startsWith('stair:')) {
    const lo = Number(it.key.slice(6)), r = it.rect;
    out[lo] = { bot: [r.x + r.w * 0.1, walkLine(fr, lo)], top: [r.x + r.w * 0.9, walkLine(fr, lo + 1)] };
  }
  return out;
}

/** A merc's sprite: its act's frames looping (or its one picture), feet at the box's origin. */
function Sprite({ m, act }: { m: Merc; act: Act }) {
  const play = mercPlay(m, act), one = play ? null : mercImg(m, 'idle');
  return play ? <Frames play={play} alt="" className="hsp" /> : one ? <img className="hsp" src={one} alt="" /> : null;
}
const at = (x: number, feet: number): CSSProperties => ({ transform: `translate(${x}px, ${feet - MH * 0.985}px)` });

type Trip = { id: string; path: Path; t0: number; kind: 'move' | 'out' | 'back' };
type Brk = { id: string; to: string; phase: 'out' | 'stay' | 'back' };
/** Each merc's last spot this session (it outlives the screen: a job changed on the Jobs screen walks when the hold shows again). */
const seen = new Map<string, { week: string; room: string } & Spot>(); // week: `${seed}:${week}` (a new game starts afresh)
const calmNow = (): boolean => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** The life layer: `posts` (draw after the rooms) and `walkers` (after the stairs), each memoized so the world's pans don't redraw them. */
export function useLife({ s, fr, items, on, breaks, root }: { s: GameState; fr: Frame; items: Item[]; on: boolean; breaks: boolean; root: { current: HTMLElement | null } }): { posts: ReactNode; walkers: ReactNode; bodies: Body[] } {
  const bodies = useMemo(() => lifeOf(s), [s]);
  const flights = useMemo(() => flightsOf(fr, items), [fr, items]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [brk, setBrk] = useState<Brk | null>(null);
  const live = useRef({ fr, flights, bodies, brk }); live.current = { fr, flights, bodies, brk };
  const walk = (a: Spot, b: Spot): Path | null => pathTo(f => walkLine(live.current.fr, f), live.current.flights, a, b);
  const mercs = useMemo(() => new Map(s.roster.mercs.map(m => [m.id, m])), [s]);

  // a merc whose room changed this week walks from its last spot to its new one
  useEffect(() => {
    const add: Trip[] = [], calm = calmNow(), week = `${s.seed}:${s.week}`;
    for (const b of bodies) {
      const sp = spotOf(b), was = seen.get(b.id);
      seen.set(b.id, { week, room: b.room, ...sp });
      if (!on || calm || !was || was.week !== week || was.room === b.room) continue;
      const p = walk(was, sp);
      if (p) add.push({ id: b.id, path: p, t0: performance.now(), kind: 'move' });
    }
    if (brk && (add.some(a => a.id === brk.id) || !bodies.some(b => b.id === brk.id && b.pose === 'work'))) setBrk(null); // moved or sent away mid-break: the break ends
    if (add.length) setTrips(t => [...t.filter(x => !add.some(a => a.id === x.id)), ...add]);
  }, [bodies]); // eslint-disable-line react-hooks/exhaustive-deps

  // a break every 20-40 s: one worker out to a Morale or Prestige room, a few seconds there, and back
  const roomSpot = (name: string): Spot | null => { const c = slotOf(s, name)[0]; return c ? visitSpot(c) : null; };
  useEffect(() => {
    if (!on || !breaks || brk || calmNow()) return;
    const t = setTimeout(() => {
      const bs = live.current.bodies, pick = pickBreak(bs, walking, Object.keys(s.base.buildings).filter(n => slotOf(s, n).length), Math.random);
      const b = pick && bs.find(x => x.id === pick.id), to = pick && roomSpot(pick.to), p = b && to ? walk(spotOf(b), to) : null;
      if (!pick || !p) return;
      setBrk({ ...pick, phase: 'out' });
      setTrips(x => [...x, { id: pick.id, path: p, t0: performance.now(), kind: 'out' }]);
    }, 1000 * (BREAK.min + Math.random() * (BREAK.max - BREAK.min)));
    return () => clearTimeout(t);
  }, [on, breaks, brk, s]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (brk?.phase !== 'stay') return;
    const t = setTimeout(() => {
      const b = live.current.bodies.find(x => x.id === brk.id), from = roomSpot(brk.to), p = b && from ? walk(from, spotOf(b)) : null;
      if (!p) { setBrk(null); return; }
      setBrk({ ...brk, phase: 'back' });
      setTrips(x => [...x, { id: brk.id, path: p, t0: performance.now(), kind: 'back' }]);
    }, BREAK.stay * 1000);
    return () => clearTimeout(t);
  }, [brk]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!on) { setTrips([]); setBrk(null); } }, [on]);

  // the one loop: walkers along their paths, a stair in use solid, arrivals
  useEffect(() => { walking.clear(); for (const t of trips) walking.add(t.id); }, [trips]);
  useEffect(() => () => walking.clear(), []);
  const els = useRef(new Map<string, HTMLDivElement>());
  useLoop(now => {
    const using = new Set<number>(), done: Trip[] = [];
    for (const t of trips) {
      const w = along(t.path, ((now - t.t0) / 1000) * SPEED), el = els.current.get(t.id);
      if (w.done) { done.push(t); continue; }
      if (w.stair != null) using.add(w.stair);
      if (el) { el.style.transform = at(w.at[0], w.at[1]).transform!; el.classList.toggle('flip', w.dir < 0); }
    }
    root.current?.querySelectorAll<HTMLElement>('.hstair').forEach(e => e.classList.toggle('inuse', using.has(Number(e.dataset.k?.slice(6)))));
    if (!done.length) return;
    setTrips(x => x.filter(t => !done.includes(t)));
    for (const t of done) if (live.current.brk?.id === t.id) setBrk(b => (b && b.id === t.id ? (t.kind === 'out' ? { ...b, phase: 'stay' } : t.kind === 'back' ? null : b) : b));
  }, on && trips.length > 0);
  useEffect(() => { if (!trips.length) root.current?.querySelectorAll('.hstair.inuse').forEach(e => e.classList.remove('inuse')); }, [trips.length, root]);

  const hidden = new Set([...trips.map(t => t.id), ...(brk ? [brk.id] : [])]);
  const posts = useMemo(() => !on ? null : <>
    {bodies.filter(b => !hidden.has(b.id)).map(b => {
      const m = mercs.get(b.id), sp = spotOf(b);
      return m && <div key={b.id} className={`hmerc post${b.i % 2 ? ' flip' : ''}`} data-unit={b.id} data-pose={b.pose} style={at(sp.x, floorLine(fr, sp.floor) - POST)}>
        <Sprite m={m} act={b.pose} />{b.away && <span className="hbub" aria-label="away on the quest">⚔</span>}</div>;
    })}
    {brk?.phase === 'stay' && (() => {
      const m = mercs.get(brk.id), sp = roomSpot(brk.to);
      if (!m || !sp) return null;
      return <div key="visit" className="hmerc post visit" data-unit={brk.id} style={at(sp.x, floorLine(fr, sp.floor) - POST)}><Sprite m={m} act="idle" /></div>;
    })()}
  </>, [on, bodies, mercs, fr, trips, brk, s]); // eslint-disable-line react-hooks/exhaustive-deps
  const walkers = useMemo(() => !on ? null : <>
    {trips.map(t => {
      const m = mercs.get(t.id), w = along(t.path, 0);
      return m && <div key={`${t.id}:${t.t0}`} className={`hmerc walker${w.dir < 0 ? ' flip' : ''}`} data-unit={t.id} data-testid="walker" ref={el => { if (el) els.current.set(t.id, el); else els.current.delete(t.id); }} style={at(w.at[0], w.at[1])}>
        <Sprite m={m} act="walk" /></div>;
    })}
  </>, [on, trips, mercs]);
  return { posts, walkers, bodies };
}

// ------------------------------------------------------------ the week's end (D-1200:49-53)

export const WEEK_END_MS = 2600;
export interface Beats {
  goods: { key: string; good: string; x0: number; y0: number; x1: number; y1: number; delay: number }[]; // screen points
  morale: { key: string; x: number; y: number; text: string }[];                                         // world points
  levels: { key: string; x: number; y: number; text: string }[];                                         // world points
}

/** The beats drawn: the goods in a fixed layer over the page (they fly out of the hold to the stock panel), the pops in the world. */
export function WeekEnd({ b }: { b: Beats }) {
  return <>
    {b.morale.map(p => <span key={p.key} className="hpop morale" data-testid="beat-morale" style={{ left: p.x, top: p.y }}><span>{p.text}</span></span>)}
    {b.levels.map(p => <span key={p.key} className="hpop level" data-testid="beat-level" style={{ left: p.x, top: p.y }}><span>{p.text}</span></span>)}
    {portal(<div className="hfly" aria-hidden="true">
      {b.goods.map(g => <span key={g.key} className="hfly-it" data-testid="beat-good" style={{ left: g.x0, top: g.y0, animationDelay: `${g.delay}ms`, ['--dx' as string]: `${g.x1 - g.x0}px`, ['--dy' as string]: `${g.y1 - g.y0}px` }}>
        <GoodIcon good={g.good} /></span>)}
    </div>)}
  </>;
}

/** The week's end beats as they will play (End week confirmed, the step not yet made): each goods room's goods this week, each need
 *  room that serves its need with the Morale it gives, and the level-ups the week brings to the mercs at home (read off the pure step,
 *  the quest played out on the copy; the squad's own are the quest's to show). `toScreen` maps a world point to the page. */
export function beatsOf(s: GameState, cs: Choice[], fr: Frame, bodies: Body[], toScreen: (wx: number, wy: number) => [number, number]): Beats {
  const out: Beats = { goods: [], morale: [], levels: [] };
  const rail = document.querySelector('[data-testid="respanel"]')?.getBoundingClientRect();
  const stock = (good: string): [number, number] => {
    const r = document.querySelector(`[data-testid="rgood-${good}"]`)?.getBoundingClientRect();
    return r && r.width ? [r.left + 16, r.top + r.height / 2] : rail ? [rail.left + rail.width / 2, rail.top + 60] : [0, 0];
  };
  for (const name of holdOrder(s)) {
    const c = slotOf(s, name)[0];
    if (!c) continue;
    const k = buildingKey(s, name), cx = colX(c.col) + RW / 2, top = floorLine(fr, c.floor) - RH;
    if (k.kind === 'goods') for (const g of k.goods.filter(x => x.units > 0).slice(0, 3)) {
      const [x0, y0] = toScreen(cx, top + RH / 2), [x1, y1] = stock(g.good);
      out.goods.push({ key: `${name}:${g.good}`, good: g.good, x0, y0, x1, y1, delay: 120 * out.goods.length });
    }
    if (k.kind === 'need' && k.serves && k.need) {
      const n = needScore(s, k.need).projected;
      out.morale.push({ key: name, x: cx, y: top + 96, text: n > 0 ? `🙂 +${n >= 10 ? Math.round(n) : Math.round(n * 10) / 10} Morale` : '🙂 Morale' });
    }
  }
  const end = cs.find(c => c.id === 'end');
  if (end) {
    const r = step(s, end.cmd), ev = [...r.events], all = r.state.phase === 'run' ? choices(r.state).find(c => c.cmd.t === 'goAll') : undefined;
    if (all) ev.push(...step(r.state, all.cmd).events);
    for (const e of ev) {
      const b = e.t === 'levelUp' ? bodies.find(x => x.id === e.unit && !x.away) : undefined;
      if (!b || e.t !== 'levelUp') continue;
      const sp = spotOf(b);
      out.levels.push({ key: e.unit, x: sp.x, y: floorLine(fr, sp.floor) - POST - MH, text: `▲ Lv ${e.level}!` });
    }
  }
  return out;
}
