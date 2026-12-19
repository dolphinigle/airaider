// The hold's life drawn (life.ts has the rules): the mercs at their posts (behind the pillars and corridors, D-1205), the walkers (on
// the walking lines and the stairs, in front of the stairs and behind the decorations), a stair in use solid, the breaks, and the
// week's end beats (goods fly to the stock, Morale pops over the need rooms, level-ups over heads). Sprites are 140 high (MH) with
// their feet on F-50 at a post, F-32 walking; a thin CSS drop-shadow outlines them. Painted mode only; reduced motion: no walks, no
// breaks, no beats (a moved merc simply stands at the new post).

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Choice, GameState, Merc } from '../../engine/types';
import { GATE, buildingKey, holdOrder, needScore, slotOf } from '../../engine/index';
import { Frames } from '../ui';
import { mercImg, mercPlay, type Act } from '../look';
import { SpriteFx } from '../stage/SpriteFx';
import { MH, POST, RH, RW, colX, floorLine, walkLine, type Frame } from './geom';
import type { Item } from './scene';
import { BREAK, ROAD, SPEED, roadAt, along, lifeOf, pathTo, pickBreak, postX, useLoop, walking, type Body, type Flight, type Path } from './life';

type Spot = { floor: number; x: number };
// D-1103 points 1177, 1826: a loaned merc waits at the Gate, beside the arch (its way kept clear), left and right in turn
const spotOf = (b: Pick<Body, 'cell' | 'i' | 'n'> & { room?: string }): Spot => (b.room === GATE ? { floor: b.cell.floor, x: colX(b.cell.col) + RW * (b.i % 2 ? 0.88 - 0.05 * (b.i >> 1) : 0.12 + 0.05 * (b.i >> 1)) } : { floor: b.cell.floor, x: colX(b.cell.col) + RW * postX(b.i, b.n) });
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
  return play ? <Frames play={play} alt="" className="hsp" fx={m} /> : one ? <><img className="hsp" src={one} alt="" /><SpriteFx m={m} /></> : null; // fx: its sprite effects (D-1103 point 1205)
}
/** D-1103 point 1449 (the designer: "the thrall is randomly switching between poses: damaged, rest, work, etc"): a Training Pit trainee's
 *  pose, a new one every 1.5-3.5 s, never the same twice running. */
const PIT_ACTS: Act[] = ['hurt', 'rest', 'work', 'serious', 'idle'];
function PitSprite({ m }: { m: Merc }) {
  const [act, setAct] = useState<Act>(() => PIT_ACTS[Math.floor(Math.random() * PIT_ACTS.length)]!);
  useEffect(() => {
    const h = window.setTimeout(() => setAct(a => { const xs = PIT_ACTS.filter(x => x !== a); return xs[Math.floor(Math.random() * xs.length)]!; }), 1500 + Math.random() * 2000);
    return () => window.clearTimeout(h);
  }, [act]);
  return <span data-act={act}><Sprite m={m} act={act} /></span>;
}
const at = (x: number, feet: number): CSSProperties => ({ transform: `translate(${x}px, ${feet - MH * 0.985}px)` });

type Trip = { id: string; path: Path; t0: number; kind: 'move' | 'out' | 'back'; road?: Spot }; // road: it comes down the road into the Gate first (the arch's spot)
type Brk = { id: string; to: string; phase: 'out' | 'stay' | 'back' };
/** Each merc's last spot this session (it outlives the screen: a job changed on the Jobs screen walks when the hold shows again). */
const seen = new Map<string, { week: string; room: string } & Spot>(); // week: `${seed}:${week}` (a new game starts afresh)
/** Point 1309: the units back home this week: last week's report has them on the quest or on a loan. */
const cameBack = (s: GameState): Set<string> => {
  const r = s.report;
  return new Set(r && r.week === s.week - 1 ? Object.entries(r.xp ?? {}).filter(([, x]) => x.did === 'quest' || x.did === 'loan').map(([id]) => id) : []);
};
const calmNow = (): boolean => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** The life layer: `posts` (draw after the rooms) and `walkers` (after the stairs), each memoized so the world's pans don't redraw them. */
export function useLife({ s, fr, items, on, breaks, root }: { s: GameState; fr: Frame; items: Item[]; on: boolean; breaks: boolean; root: { current: HTMLElement | null } }): { posts: ReactNode; walkers: ReactNode; bodies: Body[] } {
  const bodies = useMemo(() => lifeOf(s), [s]);
  const flights = useMemo(() => flightsOf(fr, items), [fr, items]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [brk, setBrk] = useState<Brk | null>(null);
  // the arrivals not yet walked in: the hold shows for a moment before the week's paper opens over it, so one cut short starts again when the hold is back (point 1826)
  const coming = useRef(new Set<string>());
  useEffect(() => { const c = coming.current; return () => { for (const id of c) seen.delete(id); c.clear(); }; }, []);
  const live = useRef({ fr, flights, bodies, brk }); live.current = { fr, flights, bodies, brk };
  const walk = (a: Spot, b: Spot): Path | null => pathTo(f => walkLine(live.current.fr, f), live.current.flights, a, b);
  const mercs = useMemo(() => new Map([...s.roster.mercs, ...s.roster.thralls, ...(s.roster.pens ?? [])].map(m => [m.id, m])), [s]); // point 1085: thralls drawn too; point 1104: a captive trainee at the Pit

  // a merc whose room changed this week walks from its last spot to its new one
  useEffect(() => {
    const known = [...seen.values()].some(x => x.week.startsWith(`${s.seed}:`)), arch = roomSpot(GATE), joined = new Set(s.roster.mercs.map(m => m.id)); // known: the hold has been in view this game, so a merc never seen is new
    const add: Trip[] = [], calm = calmNow(), week = `${s.seed}:${s.week}`, back = cameBack(s), t0 = performance.now();
    let k = 0;
    for (const b of bodies) {
      const sp = spotOf(b), was = seen.get(b.id);
      seen.set(b.id, { week, room: b.room, ...sp });
      // D-1103 point 1309 (the designer: "mercs who just finished behing loaned or from quests, should start their day from the gate and walk
      // into the fort (flavor only)"): the week's first sight of a unit back from last week's quest or loan walks it in from the gate, one by one;
      // point 1826: down the road and through the Gate's arch, and a merc who joined since too
      if (on && !calm && arch && b.room !== GATE && (back.has(b.id) ? !was || was.week !== week : known && !was && joined.has(b.id))) {
        const p = walk(arch, sp);
        if (p) { add.push({ id: b.id, path: p, t0: t0 + 900 * k++, kind: 'move', road: arch }); coming.current.add(b.id); continue; }
      }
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
      const el = els.current.get(t.id), e = (now - t.t0) / 1000 - (t.road ? ROAD.secs : 0);
      if (t.road && el) { // down the road: small and far at first; unseen until its turn
        el.style.opacity = now < t.t0 ? '0' : '1';
        if (e < 0) { const r = roadAt(1 + e / ROAD.secs); el.style.transform = `translate(${t.road.x}px, ${floorLine(live.current.fr, t.road.floor) - RH * (1 - r.y) - MH * 0.985 * r.size}px) scale(${r.size})`; continue; }
      }
      const w = along(t.path, e * SPEED);
      if (w.done) { done.push(t); coming.current.delete(t.id); continue; }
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
      return m && <div key={b.id} className={`hmerc post${b.room === GATE ? '' : (b.pose === 'spar' || b.pose === 'pit' || b.behind ? b.flip : b.i % 2) ? ' flip' : ''}`} data-unit={b.id} data-pose={b.pose} {...(b.behind ? { 'data-behind': b.behind } : {})} style={at(sp.x, floorLine(fr, sp.floor) - POST)}>
        {b.pose === 'pit' ? <PitSprite m={m} /> : <Sprite m={m} act={b.pose} />}{b.away && (b.room === GATE ? <span className="hbub" aria-label="away on a loan">🤝</span> : <span className="hbub" aria-label="away on the quest">⚔</span>)}</div>;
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
      return m && <div key={`${t.id}:${t.t0}`} className={`hmerc walker${w.dir < 0 ? ' flip' : ''}`} data-unit={t.id} data-testid="walker" ref={el => { if (el) els.current.set(t.id, el); else els.current.delete(t.id); }} style={{ ...at(w.at[0], w.at[1]), ...(t.road ? { opacity: 0 } : {}) }}>
        <Sprite m={m} act="walk" /></div>;
    })}
  </>, [on, trips, mercs]);
  return { posts, walkers, bodies };
}

// ------------------------------------------------------------ the week's end (D-1200:49-53)

export const WEEK_END_MS = 2600;
export interface Beats {
  morale: { key: string; x: number; y: number; text: string }[];                                         // world points
  levels: { key: string; x: number; y: number; text: string }[];                                         // world points
}

/** The beats drawn: the pops in the world (D-1103 point 918: the goods flying to the stock panel are gone, the designer: "the rss flying into the bar at end week bad, remove it"). */
export function WeekEnd({ b }: { b: Beats }) {
  return <>
    {b.morale.map(p => <span key={p.key} className="hpop morale" data-testid="beat-morale" style={{ left: p.x, top: p.y }}><span>{p.text}</span></span>)}
    {b.levels.map(p => <span key={p.key} className="hpop level" data-testid="beat-level" style={{ left: p.x, top: p.y }}><span>{p.text}</span></span>)}
  </>;
}

/** The week's end beats, played on the hold after the quest (point 919): each need room that served its need in the week that ended,
 *  with the Morale it gave (read off `before`, the state End week left from), and each merc at home whose level rose since. */
export function beatsOf(before: GameState, now: GameState, fr: Frame, bodies: Body[]): Beats {
  const out: Beats = { morale: [], levels: [] };
  for (const name of holdOrder(before)) {
    const c = slotOf(now, name)[0];
    if (!c) continue;
    const k = buildingKey(before, name), cx = colX(c.col) + RW / 2, top = floorLine(fr, c.floor) - RH;
    if (k.kind === 'need' && k.serves && k.need) {
      const n = needScore(before, k.need).projected;
      out.morale.push({ key: name, x: cx, y: top + 96, text: n > 0 ? `🙂 +${n >= 10 ? Math.round(n) : Math.round(n * 10) / 10} Morale` : '🙂 Morale' });
    }
  }
  const was = new Map(before.roster.mercs.map(m => [m.id, m.level]));
  for (const m of now.roster.mercs) {
    const b = bodies.find(x => x.id === m.id && !x.away), old = was.get(m.id);
    if (!b || old == null || m.level <= old) continue;
    const sp = spotOf(b);
    out.levels.push({ key: m.id, x: sp.x, y: floorLine(fr, sp.floor) - POST - MH, text: `▲ Lv ${m.level}!` });
  }
  return out;
}
