// The hold's life (D-1200, D-1205; the E-0426 round 10 mock): all flavour, no clock. Workers stand at their posts in the work pose;
// idle mercs lounge in a Morale room picked for the week (the Dormitory: the rest pose, elsewhere the leisure pose); the quest squad
// stands in the War Room under a ⚔. A merc moved to another room walks there along the walking lines (F-32) and the stairs; every
// 20-40 s one worker walks out for a break (a Morale room) or to admire a Prestige room, and back. The pure parts are here (who stands
// where, the path, the picks) with the one RAF loop and the End week registry; Life.tsx draws them. D-1103 point 1085: thralls too, as
// mercs: at their post when working, else resting in a cell (the Prison) or a Terror room picked for the week, their breaks there too.

import { useEffect, useRef } from 'react';
import type { GameState } from '../../engine/types';
import { CONTROL_ROOMS, GATE, activeLessons, awayIds, builtControl, loanedOut, slotOf, type Cell } from '../../engine/index';
import { jobsOf } from '../../engine/base';
import { BUILDINGS, DREADS, NEED_BUILDING } from '../../engine/data';

export type Pt = [number, number];
export type Pose = 'work' | 'rest' | 'leisure' | 'idle' | 'spar' | 'pit'; // pit: D-1103 point 1449, a Training Pit trainee switching poses
/** One merc drawn in a room: the room's first cell, its pose, and its place among the room's bodies (i of n). */
export interface Body { id: string; room: string; cell: Cell; pose: Pose; i: number; n: number; away: boolean; thrall?: boolean; flip?: boolean; behind?: string } // behind: D-1103 point 1448, the thrall a Torture Chamber worker stands behind

export const SPEED = 80;                           // walkers, world units a second
export const BREAK = { min: 20, max: 40, stay: 4 }; // seconds between breaks, and away on one

const isMorale = (name: string): boolean => BUILDINGS[name]?.category === 'Morale';
const isPrestige = (name: string): boolean => BUILDINGS[name]?.category === 'Prestige';
const WAR_ROOM = 'War Room', DORM = 'Dormitory', PRISON = 'Prison', PIT_ROOM = 'Training Pit';
/** D-1103 point 1448 (the designer: "a torture chamber can have like 10 workers right? thats probably too crowded in the base sprites"): the
 *  Torture Chamber's workers drawn at their posts; the rest stand behind a thrall each, at work there. */
export const TORTURE_POSTS = 3;
/** D-1103 point 1085: a thrall's rooms: its cell (the Prison) and the rooms serving its dreads (the Terror rooms). */
const isTerror = (name: string): boolean => name === PRISON || (DREADS as readonly string[]).some(d => NEED_BUILDING[d as keyof typeof NEED_BUILDING] === name);

/** A post's x in its room (0..1): one in the middle, more spread over .22-.78. */
export const postX = (i: number, n: number): number => (n <= 1 ? 0.5 : 0.22 + (0.56 * i) / (n - 1));

/** A small stable hash (FNV-1a) of a string. */
const hash = (t: string): number => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h >>> 0; };
/** The Morale room an idle merc lounges in this week (stable within the week; undefined: none built). */
export const loungeOf = (rooms: string[], week: number, id: string): string | undefined => (rooms.length ? rooms[hash(`${week}:${id}`) % rooms.length] : undefined);

/** Mercs a Dormitory drop sent to rest, for the rest of the week (the session's; the Jobs layer's drop writes it, plan Q5). */
const resting = new Map<string, number>();
export const restInDorm = (id: string, week: number): void => { resting.set(id, week); };

/**
 * D-1103 point 1826 (the designer: "mercs coming is as if they are walking from far into the gate and into the fort"): where an arriving merc
 * is on the road, `t` 0 (far off) to 1 (through the arch, on the walking line): its feet as a fraction of the room's height from the top and
 * its size. The Gate's pictures (E-0600) share one horizon; at a steady pace down a straight road a thing's size is 1 over its distance.
 */
export const ROAD = { horizon: 0.54, near: 1 - 32 / 270, far: 5, secs: 4 }; // near: the walking line (geom WALK / RH); far: how many times the distance it starts at
export const roadAt = (t: number): { y: number; size: number } => { const size = 1 / (1 + (ROAD.far - 1) * (1 - Math.min(1, Math.max(0, t)))); return { y: ROAD.horizon + (ROAD.near - ROAD.horizon) * size, size }; };
/** Where every merc stands now: workers in their building, the squad (and loans) in the War Room, the idle in their week's lounge. */
export function lifeOf(s: GameState): Body[] {
  const built = (n: string): boolean => !!s.base.buildings[n] && slotOf(s, n).length > 0;
  const away = new Set(awayIds(s)), loans = new Set(loanedOut(s).filter(u => !s.quest.plan.squad.includes(u))), job = new Map<string, string>(), patient = new Set<string>();
  for (const b of Object.values(s.base.buildings)) b.jobs.forEach((j, k) => { for (const id of j.workers) if (!job.has(id)) { job.set(id, b.name); if (jobsOf(b.name)[k]?.kind === 'patient') patient.add(id); } });
  /** D-1103 point 1160 (the designer: "merc in infirmary being cured should use their resting animation not working"): a patient rests in its bed */
  const jobPose = (id: string): Pose => (patient.has(id) ? 'rest' : 'work');
  const lounges = Object.keys(s.base.buildings).filter(n => isMorale(n) && built(n)).sort();
  const at: { id: string; room: string; pose: Pose; away: boolean; rank: number; thrall?: boolean; flip?: boolean; behind?: string }[] = [];
  // D-1103 point 1104 (the designer: "training pit student should be animated in that building too", "same with training yard", "should
  // use their attacking poses for both trainer and trainee"): a running lesson's Trainer and trainee spar in its building, the trainee
  // after its Trainers and turned to face them
  const spar = new Map<string, { room: string; trainee: boolean }>();
  for (const { lesson: l } of activeLessons(s)) if (built(l.building)) { spar.set(l.trainer, { room: l.building, trainee: false }); spar.set(l.student, { room: l.building, trainee: true }); }
  const sparAt = (id: string, thrall?: boolean): boolean => {
    const x = spar.get(id);
    if (!x) return false;
    // D-1103 point 1449 (the designer: "training ground uses the attacking, good. training pit should use the merc work animation while the
    // thrall is randomly switching between poses: damaged, rest, work, etc"): at the Pit the Trainer works and the trainee shifts poses
    const pit = x.room === PIT_ROOM, pose: Pose = pit ? (x.trainee ? 'pit' : 'work') : 'spar';
    at.push({ id, room: x.room, pose, away: false, rank: x.trainee ? 0.5 : 0, ...(thrall ? { thrall: true } : {}), ...(x.trainee ? { flip: true } : {}) });
    return true;
  };
  const terrorRooms = Object.keys(s.base.buildings).filter(n => isTerror(n) && built(n)).sort();
  for (const m of s.roster.mercs) {
    const w = job.get(m.id);
    if (loans.has(m.id)) { if (built(GATE)) at.push({ id: m.id, room: GATE, pose: 'idle', away: true, rank: 2 }); continue; } // D-1103 point 1177 (the designer: "mercs going on side quests loans should instead go outside to the gate"): a loaned merc waits at the Gate
    if (away.has(m.id)) { if (built(WAR_ROOM)) at.push({ id: m.id, room: WAR_ROOM, pose: 'idle', away: true, rank: 2 }); continue; }
    if (sparAt(m.id)) continue;
    if (w && built(w)) { at.push({ id: m.id, room: w, pose: jobPose(m.id), away: false, rank: 0 }); continue; }
    const room = resting.get(m.id) === s.week && built(DORM) ? DORM : loungeOf(lounges, s.week, m.id);
    if (room) at.push({ id: m.id, room, pose: room === DORM ? 'rest' : 'leisure', away: false, rank: 1 });
  }
  for (const t of s.roster.thralls) { // point 1085: the same for a thrall; its rest is a cell or a Terror room
    const w = job.get(t.id);
    if (away.has(t.id)) { if (built(WAR_ROOM)) at.push({ id: t.id, room: WAR_ROOM, pose: 'idle', away: true, rank: 2, thrall: true }); continue; }
    if (sparAt(t.id, true)) continue;
    if (w && built(w)) { at.push({ id: t.id, room: w, pose: jobPose(t.id), away: false, rank: 0, thrall: true }); continue; }
    const room = loungeOf(terrorRooms, s.week, t.id);
    if (room) at.push({ id: t.id, room, pose: room === PRISON ? 'rest' : 'idle', away: false, rank: 1, thrall: true });
  }
  for (const c of s.roster.pens ?? []) sparAt(c.id, true); // a captive trainee at the Pit (otherwise unseen in the pens)
  // D-1103 point 1448: the Torture Chamber's workers past its first TORTURE_POSTS (in their Job's order) each stand behind a thrall at home,
  // at work there (their work pose: a Thrall master's whip), one to a thrall, picked by hash for the week; with no thrall left, they lounge
  // (point 1786: each Control building holds its own TORTURE_POSTS)
  const extra = builtControl(s).flatMap(n => { const order = s.base.buildings[n]!.jobs.flatMap(j => j.workers);
    return at.filter(x => x.room === n && x.pose === 'work').sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)).slice(TORTURE_POSTS); });
  if (extra.length) {
    const free = at.filter(x => x.thrall && !x.away && x.room !== GATE && !CONTROL_ROOMS.includes(x.room) && x.pose !== 'pit' && x.pose !== 'spar').map(x => x.id).sort((a, b) => hash(`${s.week}:${a}:whip`) - hash(`${s.week}:${b}:whip`));
    for (const w of extra) {
      const tid = free.shift(), tx = tid ? at.find(x => x.id === tid) : undefined;
      if (tx) Object.assign(w, { room: tx.room, behind: tx.id, flip: true, rank: tx.rank });
      else { const room = loungeOf(lounges, s.week, w.id); if (room) Object.assign(w, { room, pose: room === DORM ? 'rest' : 'leisure', rank: 1 }); else at.splice(at.indexOf(w), 1); }
    }
  }
  const out: Body[] = [];
  for (const room of new Set(at.map(x => x.room))) {
    const sorted = at.filter(x => x.room === room && !x.behind).sort((a, b) => a.rank - b.rank); // workers first, then the idle, then the squad
    const here = sorted.flatMap(x => [x, ...at.filter(y => y.behind === x.id)]); // point 1448: a Torture Chamber worker right behind its thrall
    here.forEach((x, i) => out.push({ id: x.id, room, cell: slotOf(s, room)[0]!, pose: x.pose, i, n: here.length, away: x.away, ...(x.thrall ? { thrall: true } : {}), ...(x.flip ? { flip: true } : {}), ...(x.behind ? { behind: x.behind } : {}) }));
  }
  return out;
}

/** A stair flight's foot and head: its bottom step on the lower walking line, its top tread on the upper (left foot, right head). */
export interface Flight { bot: Pt; top: Pt }
/** A walk: its points, the floor each stands on, and for each leg the flight it climbs (its lower floor; null on a walkway). */
export interface Path { pts: Pt[]; floors: number[]; stair: (number | null)[]; len: number }

/** The way from one floor's spot to another's along the walking lines and the flights (null: a floor change with no flight). */
export function pathTo(walk: (floor: number) => number, flights: Record<number, Flight>, a: { floor: number; x: number }, b: { floor: number; x: number }): Path | null {
  const pts: Pt[] = [[a.x, walk(a.floor)]], floors = [a.floor], stair: (number | null)[] = [];
  for (let f = a.floor; f !== b.floor;) {
    const up = b.floor > f, lower = up ? f : f - 1, fl = flights[lower];
    if (!fl) return null;
    const [from, to] = up ? [fl.bot, fl.top] : [fl.top, fl.bot];
    pts.push(from); floors.push(f); stair.push(null);
    f += up ? 1 : -1;
    pts.push(to); floors.push(f); stair.push(lower);
  }
  pts.push([b.x, walk(b.floor)]); floors.push(b.floor); stair.push(null);
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]);
  return { pts, floors, stair, len };
}

/** Where a walk is after `d` units: the point, the facing, the flight underfoot (null: a walkway), the floor, done at the end. */
export function along(p: Path, d: number): { at: Pt; dir: 1 | -1; stair: number | null; floor: number; done: boolean } {
  for (let i = 1; i < p.pts.length; i++) {
    const [x0, y0] = p.pts[i - 1]!, [x1, y1] = p.pts[i]!, l = Math.hypot(x1 - x0, y1 - y0);
    if (d <= l) { const f = l ? d / l : 1; return { at: [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f], dir: x1 >= x0 ? 1 : -1, stair: p.stair[i - 1]!, floor: p.stair[i - 1] != null ? p.floors[i]! : p.floors[i - 1]!, done: false }; }
    d -= l;
  }
  return { at: p.pts.at(-1)!, dir: 1, stair: null, floor: p.floors.at(-1)!, done: true };
}

/** A break's pick: a random worker at its post (not away, not already walking) and a Morale or Prestige room other than its own. */
export function pickBreak(bodies: Body[], busy: ReadonlySet<string>, rooms: string[], rnd: () => number): { id: string; to: string } | null {
  const pool = bodies.filter(b => b.pose === 'work' && !b.away && !busy.has(b.id));
  if (!pool.length) return null;
  const m = pool[Math.floor(rnd() * pool.length)]!, to = rooms.filter(r => r !== m.room && (m.thrall ? isTerror(r) : isMorale(r) || isPrestige(r))); // point 1085: a thrall's break is a cell or a Terror room
  return to.length ? { id: m.id, to: to[Math.floor(rnd() * to.length)]! } : null;
}

/** The mercs walking now (WP4's "on the way" refusal reads it). Life.tsx keeps it. */
export const walking = new Set<string>();

/** The one RAF loop: `tick(now)` every frame while `on`. */
export function useLoop(tick: (now: number) => void, on: boolean): void {
  const cb = useRef(tick); cb.current = tick;
  useEffect(() => {
    if (!on) return;
    let id = 0;
    const f = (now: number): void => { cb.current(now); id = requestAnimationFrame(f); };
    id = requestAnimationFrame(f);
    return () => cancelAnimationFrame(id);
  }, [on]);
}

// D-1200's beats, moved after the quest (D-1103 point 919, the designer: "the end of week "level up" or "wood -> x" thing should happen
// after quest not before quest"): End week marks the state it ended from and the week turns at once; the first time the hold is in
// view in a later week of the same game (no popup over it), it plays the beats read off the two states (reduced motion: none).
// Cosmetic only, as raised.ts.
let ended: GameState | null = null;
export const markWeekEnd = (before: GameState): void => { ended = before; };
/** Whether the last End week's beats wait for `now`, a later planning week of the same game. */
export const weekEndWaits = (now: GameState): boolean => !!ended && now.seed === ended.seed && now.week > ended.week && now.phase === 'plan';
/** The state the last End week left from, once (see weekEndWaits). */
export function takeWeekEnd(now: GameState): GameState | null {
  if (!weekEndWaits(now)) return null;
  const b = ended; ended = null; return b;
}
