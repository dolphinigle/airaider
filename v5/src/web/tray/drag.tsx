// The one drag system (D-0700, design/ui-tray.md section 3): a unit picked up from the tray, a Job slot or a squad slot (a click, or a
// press dragged past 6 px with a ghost face), then dropped on a place (a click, or the release). Pointer events on the window (mouse
// and touch), so a re-render mid-drag (an AI reply) never loses the drop. Targets are found by the DOM (`[data-drop]`); where a unit
// may go comes from tray/drops.ts (each target planned on the open screen's listed choices). A refused place is dimmed and its reason
// is written (the tray head's note while the pointer is over it, a red toast on a drop): never hover-only (D-0637).

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import type { Command, GameEvent, GameState, StepResult } from '../../engine/types';
import { choices } from '../../engine/index';
import { unitById } from '../look';
import { PortraitCard } from '../kit';
import { dropKey, isSquadAt, planDrop, type DropAt, type Plan } from '../screens/jobdrag';
import { dropMode, planAll, planSquad, planSquadClick, walk, type DropMode } from './drops';
import { sfx } from '../sound';

export type HoldFrom = 'tray' | 'job' | 'squad';
export interface Hold { unit: string; from: HoldFrom; drag: boolean }

export interface TrayDrag {
  hold: Hold | null;
  /** what the open screen's drops are (null: nothing takes a drop here, so a tray click opens the unit card) */
  mode: DropMode;
  /** each target's plan for the held unit (dropKey → plan; null: no change) */
  plans: Map<string, Plan> | null;
  /** a target's drag state while a unit is held: lit (legal), dim (refused). The target under the pointer is not here (D-1103 point
   *  1524): the drag marks its element `data-over` straight in the DOM, and its words are useTrayOver's, so a drag over the board
   *  re-renders nothing but the tray's strip */
  state: (at: DropAt) => { lit: boolean; dim: boolean };
  /** the last drop's refusal, for a few seconds */
  refused: string | null;
  pick: (unit: string, from: HoldFrom) => void;
  put: () => void;
  /** drop the held unit on a place */
  drop: (at: DropAt) => void;
  /** put a unit on a place without holding it first (the jobs panel's rows, D-1103 point 917): the same plan and route as a drop */
  place: (unit: string, at: DropAt) => void;
  /** the pointerdown that starts a drag of `unit` (a press without moving is left to the click) */
  grab: (unit: string, from: HoldFrom) => (e: ReactPointerEvent) => void;
  /** the board's one click (the coordinator's amendment): add to the squad's next free slot, or take out of it */
  squadClick: (unit: string) => void;
}

const Ctx = createContext<TrayDrag | null>(null);
/** D-1103 point 1526 (the designer: "dragging a unit from job layer in base is extremely laggy"): the target under the pointer, its key and
 *  its words (the refusal, the note), in their own context: only the tray's strip reads it, so crossing a slot re-renders that alone. */
export interface TrayOver { over: string | null; overWhy: string | null; overNote: string | null }
const OverCtx = createContext<TrayOver>({ over: null, overWhy: null, overNote: null });
export const useTrayOver = (): TrayOver => useContext(OverCtx);
const NONE: TrayDrag = {
  hold: null, mode: null, plans: null, refused: null, state: () => ({ lit: false, dim: false }),
  pick: () => undefined, put: () => undefined, drop: () => undefined, place: () => undefined, grab: () => () => undefined, squadClick: () => undefined,
};
export const useTrayDrag = (): TrayDrag => useContext(Ctx) ?? NONE;

/** The drop target under a point (the ghost lets the pointer through). D-1148: the whole stack under the point is read, so a part
 *  drawn over a slot (a tile's ▲N or corner badges on a narrow cell, a toast) does not swallow the drop; an overlay layer (a modal,
 *  a drawer) still ends the search, so nothing under a popup takes it. */
function dropEl(x: number, y: number): HTMLElement | null {
  let el: HTMLElement | null = null;
  for (const e of document.elementsFromPoint(x, y) as HTMLElement[]) {
    el = e.closest<HTMLElement>('[data-drop]');
    if (el || e.closest('.k-layer')) break;
  }
  return el;
}
const targetAt = (x: number, y: number): DropAt | null => atOf(dropEl(x, y));
function atOf(el: HTMLElement | null): DropAt | null {
  if (!el) return null;
  const d = el.dataset;
  if (d.drop === 'bench') return 'bench';
  if (d.drop === 'squad') return { squad: Number(d.i), unit: d.u || undefined };
  return { building: d.b ?? '', job: Number(d.k), unit: d.u || undefined };
}

/** A drop's sound by what it did (D-1103 points 1968, 1972): joining the squad, taking a Job, or only taking someone off. */
export const dropSound = (steps: readonly { cmd: Command }[]): 'squad' | 'assign' | 'unassign' | 'drop' =>
  steps.some(c => c.cmd.t === 'squad' && c.cmd.op === 'add') ? 'squad' : steps.some(c => c.cmd.t === 'assign') ? 'assign' : steps.length && steps.every(c => c.cmd.t === 'unassign' || (c.cmd.t === 'squad' && c.cmd.op === 'remove')) ? 'unassign' : 'drop';

export function TrayDragProvider({ s, act, toast, children }: {
  s: GameState; act: (cmd: Command) => StepResult | null; toast: (events: GameEvent[]) => void; children?: ReactNode;
}) {
  const [hold, setHold] = useState<Hold | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [refused, setRefused] = useState<{ why: string; n: number } | null>(null);
  useEffect(() => { if (!refused) return; const t = setTimeout(() => setRefused(null), 3500); return () => clearTimeout(t); }, [refused]);
  const live = useRef(s); live.current = s;
  const ghost = useRef<HTMLDivElement | null>(null), pos = useRef({ x: 0, y: 0 });
  const screenKey = `${s.phase}:${s.screen.name}:${s.screen.id ?? ''}:${s.quest.plan.quest ?? ''}`;
  const mode = useMemo(() => dropMode(s), [s]);
  const plans = useMemo(() => (hold && mode ? planAll(s, mode, hold.unit) : null), [hold?.unit, s, mode]); // eslint-disable-line react-hooks/exhaustive-deps
  // point 1526: the element under the pointer carries `data-over` (its CSS lights it), set and cleared here, never by a render
  const overEl = useRef<HTMLElement | null>(null);
  const mark = useCallback((el: HTMLElement | null) => {
    if (overEl.current === el) return;
    overEl.current?.removeAttribute('data-over'); el?.setAttribute('data-over', ''); overEl.current = el;
  }, []);
  const put = useCallback(() => { setHold(null); setOver(null); mark(null); }, [mark]);
  useEffect(put, [screenKey, put]); // a new screen: nothing stays held
  useEffect(() => {
    if (!hold) return;
    const esc = (e: KeyboardEvent): void => { if (e.key === 'Escape') put(); };
    // D-1103 point 932, the designer: "selecting a merc: clicking anywhere outside of slot should "close" it": a click that no slot,
    // card or face takes (they stop it before it reaches the window) puts a picked merc down; a press that moved (a pan) is not a click
    let at = { x: 0, y: 0 };
    const press = (e: PointerEvent): void => { at = { x: e.clientX, y: e.clientY }; };
    const away = (e: MouseEvent): void => { if (Math.hypot(e.clientX - at.x, e.clientY - at.y) < 6 && !(e.target as HTMLElement | null)?.closest?.('[data-drop]')) put(); };
    if (!hold.drag) { window.addEventListener('pointerdown', press, true); window.addEventListener('click', away); }
    window.addEventListener('keydown', esc);
    return () => { window.removeEventListener('keydown', esc); window.removeEventListener('pointerdown', press, true); window.removeEventListener('click', away); };
  }, [hold, put]);

  /** send a drop's plan; a Job drop off the Job board walks its listed door first (planned again on the live board) and back after */
  const run = useCallback((plan: Plan, route: Command[], replan?: (g: GameState) => Plan) => {
    if (!plan) return;
    if (!plan.ok) { toast([{ t: 'error', text: plan.why }]); setRefused({ why: plan.why, n: Date.now() }); return; }
    let r: StepResult | null = null;
    for (const c of route) { r = act(c); if (!r) return; }
    const p = route.length && r && replan ? replan(r.state) : plan, said: GameEvent[] = [];
    if (p?.ok) {
      const assigns = p.steps.some(c => c.cmd.t === 'assign'); // a move says where each one went; the tray, who lost a Job
      for (const c of p.steps) { const x = act(c.cmd); if (!x) break; r = x; if (!assigns || c.cmd.t === 'assign') said.push(...x.events); }
      if (p.note) said.push({ t: 'info', text: p.note }); // D-1103 point 816: the worker a drop sent to the bench, named
    }
    if (route.length && r) { const back = choices(r.state).find(c => c.cmd.t === 'back'); if (back) act(back.cmd); }
    if (p && !p.ok) { toast([{ t: 'error', text: p.why }]); setRefused({ why: p.why, n: Date.now() }); } else { sfx(dropSound(p?.steps ?? [])); toast(said); } // D-1118: a refusal's toast denies
  }, [act, toast]);

  // a drop reads the state as it is then (a drag's release runs in a closure from its start)
  const dropRef = useRef<(at: DropAt, h: Hold) => void>(() => undefined);
  dropRef.current = (at, h) => {
    setHold(null); setOver(null); mark(null);
    const g = live.current, m = dropMode(g);
    if (!m) return;
    if (m.kind === 'squad') { if (at === 'bench' || isSquadAt(at)) run(planSquad(g, h.unit, at), []); return; }
    if (isSquadAt(at)) return;
    run(planDrop(walk(g, m.route), h.unit, at), m.route.map(c => c.cmd), board => planDrop(board, h.unit, at)); // the drop's own place alone (D-1103 point 1565: it planned every place again)
  };
  const drop = useCallback((at: DropAt) => { if (hold) dropRef.current(at, hold); }, [hold]);
  const place = useCallback((unit: string, at: DropAt) => dropRef.current(at, { unit, from: 'job', drag: false }), []);
  const squadClick = useCallback((unit: string) => { put(); run(planSquadClick(live.current, unit), []); }, [put, run]);

  const grab = useCallback((unit: string, from: HoldFrom) => (e: ReactPointerEvent): void => {
    if (e.button !== 0) return;
    if (e.pointerType === 'mouse') e.preventDefault(); // no text selection while dragging
    const id = e.pointerId, x0 = e.clientX, y0 = e.clientY;
    let dragging = false;
    const move = (ev: PointerEvent): void => {
      if (ev.pointerId !== id) return;
      if (!dragging && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      if (!dragging) { dragging = true; setHold({ unit, from, drag: true }); setRefused(null); sfx('pick-up'); }
      pos.current = { x: ev.clientX, y: ev.clientY };
      if (ghost.current) ghost.current.style.transform = `translate(${ev.clientX}px, ${ev.clientY}px)`;
      const el = dropEl(ev.clientX, ev.clientY), at = atOf(el);
      mark(at ? el : null);
      setOver(at ? dropKey(at) : null); // the same key: React skips it
    };
    const end = (ev: PointerEvent): void => {
      if (ev.pointerId !== id) return;
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
      if (!dragging) return; // a click: the press's own onClick picks it up
      const swallow = (c: MouseEvent): void => { c.stopPropagation(); c.preventDefault(); };
      const stop = (): void => window.removeEventListener('click', swallow, { capture: true });
      window.addEventListener('click', swallow, { capture: true, once: true }); // the click a drag ends with is not a click
      window.addEventListener('pointerdown', stop, { capture: true, once: true }); // (no click came): the next press is a new click
      setTimeout(() => { stop(); window.removeEventListener('pointerdown', stop, { capture: true }); }, 350);
      const at = ev.type === 'pointerup' ? targetAt(ev.clientX, ev.clientY) : null;
      if (at) dropRef.current(at, { unit, from, drag: true });
      else { setHold(null); setOver(null); mark(null); } // dropped nowhere: it snaps back
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  }, [mark]);

  const state = useCallback((at: DropAt) => {
    if (!hold || !plans) return { lit: false, dim: false };
    const p = plans.get(dropKey(at));
    return { lit: !!p && p.ok, dim: !!p && !p.ok };
  }, [hold, plans]);
  const op = over && plans ? plans.get(over) : null;
  const overWhy = op && !op.ok ? op.why : null, overNote = op?.ok ? op.note ?? null : null;
  const overV = useMemo<TrayOver>(() => ({ over, overWhy, overNote }), [over, overWhy, overNote]);

  const value = useMemo<TrayDrag>(() => ({
    hold, mode, plans, state, refused: refused?.why ?? null, put, drop, place, grab, squadClick,
    pick: (unit, from) => { setOver(null); setRefused(null); if (hold?.unit !== unit) sfx('pick-up'); setHold(h => (h?.unit === unit ? null : { unit, from, drag: false })); },
  }), [hold, mode, plans, state, refused, put, drop, place, grab, squadClick]);

  const m = hold?.drag ? unitById(s, hold.unit) : undefined;
  return (
    <Ctx.Provider value={value}><OverCtx.Provider value={overV}>
      {children}
      {m && <div className="dragghost tghost" ref={ghost} style={{ transform: `translate(${pos.current.x}px, ${pos.current.y}px)` }} aria-hidden><PortraitCard m={m} size="xs" level={false} /></div>}
    </OverCtx.Provider></Ctx.Provider>
  );
}
