// Base grid (D-0317, D-0320; ui-ai.md "The weekly path"): every building as a tile (its tier image, name, its Job slots with the
// workers' faces, away mercs dimmed, idle flags), the + Build tile, the doors to the base screens, and End week with its projection
// (the engine's preview). The designer's "drag workers in/around the fort" (D-0485): a face drags (mouse or touch) or is tapped, then a slot
// or the bench takes it; every drop is the Job board's own listed choices (jobdrag.ts), a refused one shows the engine's reason.

import { useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import type { BuildingState, GameEvent, GameState } from '../../engine/types';
import type { HungerLine } from '../../engine/index';
import { JOBS } from '../../engine/data';
import { buildCost, buildable, choices, costText, eventBanner, idleUnits, shortOf, awayIds, jobOf, loansOf, relicIn, slotOpen } from '../../engine/index';
import { byId, findChoice, goodIcon, r1, unitById } from '../look';
import { ChoiceBtn, Face } from '../ui';
import { EventBannerBox, LibraryGuide, ScreenHead } from './common';
import { BuildingArt } from './parts';
import { boardOf, dropKey, legalDrops, planDrop, type DropAt } from './jobdrag';
import type { ScreenProps } from './props';

const DOORS: [string, string, string][] = [
  ['weekplan', 'Week plan', '📋'], ['jobs', 'Job board', '🧰'], ['training', 'Training Ground', '🎓'], ['contracts', 'Contracts Office', '📜'], ['forge', 'Forge', '⚒️'], ['roster', 'Roster', '👥'], ['unknowns', 'Unknowns', '❔'], ['needs', 'Needs', '🍲'],
  ['stock', 'Stock', '📦'], ['market', 'Market', '⚖️'], ['research', 'Research', '📚'], ['prestige', 'Prestige', '◆'], ['dorm', 'Dormitory', '🛏️'], ['cells', 'Captive Quarters', '⛓️'], ['pens', 'Pens', '🔒'],
];

/** The drag state the tiles and the bench read: the face picked up, where it may go (the Job board's choices), the target under it. */
interface Dnd {
  held: string | null;
  legal: Map<string, boolean | null> | null;
  over: string | null;
  grab: (unit: string) => (e: ReactPointerEvent) => void;
  tap: (unit: string | null, at: DropAt, e: ReactMouseEvent) => void;
}

/** A face that drags and taps (a slot's worker or a bench face), or an empty slot that takes one. */
function DragSlot({ s, at, unit, label, away, dnd, children }: { s: GameState; at: DropAt; unit?: string; label: string; away?: boolean; dnd: Dnd; children?: ReactNode }) {
  const key = dropKey(at), mine = !!unit && dnd.held === unit, ok = mine ? null : dnd.legal?.get(key); // null: the drop changes nothing
  const cls = `dslot${unit ? ' full' : ' open'}${mine ? ' held' : ''}${ok === true ? ' can' : ok === false ? ' cant' : ''}${ok != null && dnd.over === key ? ' over' : ''}`;
  return (
    <button type="button" className={cls} data-drop={at === 'bench' ? 'bench' : 'slot'} data-b={at === 'bench' ? undefined : at.building} data-k={at === 'bench' ? undefined : at.job} data-u={unit ?? ''}
      aria-label={label} aria-pressed={unit ? mine : undefined} title={label} onPointerDown={unit ? dnd.grab(unit) : undefined} onClick={e => dnd.tap(unit ?? null, at, e)} onDragStart={e => e.preventDefault()}>
      {unit ? <Face m={unitById(s, unit)} away={away} title={label} /> : <span className="empty" />}
      {children}
    </button>
  );
}

function Tile({ s, b, cs, send, hit, dnd }: { s: GameState; b: BuildingState; hit?: boolean; dnd: Dnd } & Pick<ScreenProps, 'cs' | 'send'>) {
  const away = new Set(awayIds(s));
  const door = b.name === 'Dormitory' ? byId(cs, 'dorm') : b.name === 'Captive Quarters' ? byId(cs, 'cells') : findChoice(cs, 'open', c => c.screen === 'building' && c.id === b.name);
  const workers = b.jobs.flatMap(j => j.workers);
  const hasSlots = b.jobs.some(j => j.slots > 0);
  const idle = hasSlots && !workers.some(w => !away.has(w));
  const rooms = b.rooms.length ? `${b.rooms.filter(r => r.occupant).length}/${b.rooms.length} ${b.name === 'Dormitory' ? 'rooms' : 'cells'}` : '';
  const jobNames = (JOBS[b.name] ?? []).map(j => j.name).join(', ');
  return (
    <div className={`tile${idle ? ' idle' : ''}${hit ? ' evt' : ''}${door ? '' : ' shut'}`} onClick={() => door && send(door)} data-building={b.name}>
      <button type="button" className="pic" disabled={!door} title={door?.label} aria-label={door?.label ?? b.name}><BuildingArt name={b.name} tier={b.tier} />
        <span className="tier">T{b.tier}</span>{b.eff < 1 && <span className="eff" title="Efficiency: Prestige short">{Math.round(b.eff * 100)}%</span>}</button>
      <div className="cap">
        <b>{b.name}</b>
        <div className="row faces">
          {b.jobs.map((js, k) => {
            const n = Math.max(js.slots, js.workers.length), jn = JOBS[b.name]?.[k]?.name ?? 'Job';
            return n ? (
              <span key={k} className="jgrp">
                {b.jobs.length > 1 && <small>{jn}</small>}
                {Array.from({ length: n }, (_, i) => {
                  const w = js.workers[i], m = w ? unitById(s, w) : undefined;
                  return <DragSlot key={i} s={s} at={{ building: b.name, job: k, unit: w }} unit={w} away={!!w && away.has(w)} dnd={dnd}
                    label={w ? `${m?.name ?? w}: ${jn} at ${b.name}${away.has(w) ? ' (away this week)' : ''}. Drag or tap to move` : `Empty ${jn} slot at ${b.name}`} />;
                })}
              </span>
            ) : null;
          })}
          {!b.jobs.length && <span className="note small">{rooms || (b.name === 'War Room' ? 'the quest board' : 'no Job')}</span>}
        </div>
        {jobNames && <span className="note small">{jobNames}{!hasSlots ? ' · slot locked' : ''}</span>}
        {b.relicAsk.length > 0 && <RelicTag s={s} b={b} />}
        {idle && <span className="flag">idle: {workers.length ? 'worker away' : 'no worker'}</span>}
      </div>
    </div>
  );
}

/** The bench: every merc and thrall with no Job (the quest's squad dimmed); a face dragged here gives up its Job. */
function Bench({ s, dnd }: { s: GameState; dnd: Dnd }) {
  const away = new Set(awayIds(s));
  const free = [...s.roster.mercs, ...s.roster.thralls].filter(m => !jobOf(s, m.id));
  const held = dnd.held ? unitById(s, dnd.held) : undefined, can = !!held && dnd.legal?.get('bench') === true;
  return (
    <div className={`box bench${can ? ' can' : ''}${can && dnd.over === 'bench' ? ' over' : ''}`} data-drop="bench" data-testid="bench" onClick={e => dnd.held && dnd.tap(null, 'bench', e)}>
      <div className="row spread">
        <h3>Bench: no Job</h3>
        <span className="note" aria-live="polite">{held
          ? `Moving ${held.name}: a lit slot takes them${can ? ', the bench takes their Job away' : ''}. Esc or tap them again to cancel.`
          : 'Drag a face onto a Job slot, or tap a face, then a slot. Drop a worker here to take their Job away.'}</span>
      </div>
      <div className="row">
        {free.map(m => <DragSlot key={m.id} s={s} at="bench" unit={m.id} away={away.has(m.id)} dnd={dnd} label={`${m.name}: no Job${away.has(m.id) ? ' (away this week)' : ''}. Drag or tap to give a Job`}><span className="bname">{m.name.split(' ')[0]}</span></DragSlot>)}
        {!free.length && <span className="note">Everyone has a Job.</span>}
      </div>
    </div>
  );
}

/** Every drop target on the grid (each Job slot with its worker) and the bench. */
function dropTargets(s: GameState): DropAt[] {
  const out: DropAt[] = ['bench'];
  for (const b of Object.values(s.base.buildings)) b.jobs.forEach((js, k) => {
    for (let i = 0; i < Math.max(js.slots, js.workers.length); i++) out.push({ building: b.name, job: k, unit: js.workers[i] });
  });
  return out;
}

/** The drop target under a point (the ghost lets the pointer through). */
function targetAt(x: number, y: number): DropAt | null {
  const el = (document.elementFromPoint(x, y) as HTMLElement | null)?.closest<HTMLElement>('[data-drop]');
  if (!el) return null;
  if (el.dataset.drop === 'bench') return 'bench';
  return { building: el.dataset.b ?? '', job: Number(el.dataset.k), unit: el.dataset.u || undefined };
}

/**
 * The drag-and-drop over the Job board's choices: pointer events on the window (mouse and touch), so a re-render mid-drag (an AI
 * reply) never loses the drop; a tap picks a face up instead. A drop opens the Job board, sends the planned choices, and goes back.
 */
function useJobDrag({ s, cs, act, toast }: Pick<ScreenProps, 's' | 'cs' | 'act' | 'toast'>): Dnd & { ghost: ReactNode } {
  const [hold, setHold] = useState<{ unit: string; drag: boolean } | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const live = useRef({ s, cs }); live.current = { s, cs };
  const ghost = useRef<HTMLDivElement | null>(null), pos = useRef({ x: 0, y: 0 });
  const legal = useMemo(() => {
    const door = byId(cs, 'jobs');
    return hold && door ? legalDrops(boardOf(s, door), hold.unit, dropTargets(s)) : null;
  }, [hold?.unit, s]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!hold) return;
    const esc = (e: KeyboardEvent): void => { if (e.key === 'Escape') { setHold(null); setOver(null); } };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [hold]);

  const drop = (unit: string, at: DropAt): void => {
    setHold(null); setOver(null);
    const door = byId(live.current.cs, 'jobs');
    if (live.current.s.screen.name !== 'base' || !door) return;
    let r = act(door.cmd);
    if (!r || r.state.screen.name !== 'jobs') return;
    const plan = planDrop(r.state, unit, at), said: GameEvent[] = [];
    const assigns = plan?.ok === true && plan.steps.some(c => c.cmd.t === 'assign'); // a move says where each one went; the bench, who lost a Job
    if (plan?.ok) for (const c of plan.steps) { const x = act(c.cmd); if (!x) break; r = x; if (!assigns || c.cmd.t === 'assign') said.push(...x.events); }
    const back = choices(r.state).find(c => c.cmd.t === 'back');
    if (back) act(back.cmd);
    if (plan && !plan.ok) toast([{ t: 'error', text: plan.why }]);
    else toast(said);
  };

  const grab = (unit: string) => (e: ReactPointerEvent): void => {
    if (e.button !== 0) return;
    if (e.pointerType === 'mouse') e.preventDefault(); // no text selection while dragging
    const id = e.pointerId, x0 = e.clientX, y0 = e.clientY;
    let dragging = false;
    const move = (ev: PointerEvent): void => {
      if (ev.pointerId !== id) return;
      if (!dragging && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      if (!dragging) { dragging = true; setHold({ unit, drag: true }); }
      pos.current = { x: ev.clientX, y: ev.clientY };
      if (ghost.current) ghost.current.style.transform = `translate(${ev.clientX}px, ${ev.clientY}px)`;
      const at = targetAt(ev.clientX, ev.clientY);
      setOver(at ? dropKey(at) : null);
    };
    const end = (ev: PointerEvent): void => {
      if (ev.pointerId !== id) return;
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
      if (!dragging) return; // a tap: the click picks the face up
      const swallow = (c: MouseEvent): void => { c.stopPropagation(); c.preventDefault(); };
      window.addEventListener('click', swallow, { capture: true, once: true }); // the click a drag ends with is not a tap
      setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 350);
      const at = ev.type === 'pointerup' ? targetAt(ev.clientX, ev.clientY) : null;
      if (at) drop(unit, at);
      else { setHold(null); setOver(null); } // dropped nowhere: the face snaps back
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  };

  const tap = (unit: string | null, at: DropAt, e: ReactMouseEvent): void => {
    if (hold) { e.stopPropagation(); if (hold.unit === unit) { setHold(null); setOver(null); } else drop(hold.unit, at); }
    else if (unit) { e.stopPropagation(); setHold({ unit, drag: false }); }
    // an empty slot with nothing picked up: the tile's click opens the building, as before
  };

  const m = hold?.drag ? unitById(s, hold.unit) : undefined;
  return {
    held: hold?.unit ?? null, legal, over, grab, tap,
    ghost: m ? <div className="dragghost" ref={ghost} style={{ transform: `translate(${pos.current.x}px, ${pos.current.y}px)` }} aria-hidden><Face m={m} /></div> : null,
  };
}

/** D-0427: a building's relic slot on its tile: the relic in it, else the Type it takes (closed until the Relic slots research). */
function RelicTag({ s, b }: { s: GameState; b: BuildingState }) {
  const slot = { kind: 'building', building: b.name } as const, r = relicIn(s, slot);
  return <span className="note small" title={slotOpen(s, slot) ? 'Relic slot' : 'Relic slot closed: research Relic slots'}>🏺 {r ? r.name : `takes ${b.relicAsk.join(' or ')}`}{slotOpen(s, slot) ? '' : ' (closed)'}</span>;
}

function BuildPanel({ s, cs, send, close }: Pick<ScreenProps, 's' | 'cs' | 'send'> & { close: () => void }) {
  const names = buildable(s);
  return (
    <div className="box">
      <div className="row spread"><h3>+ Build: what research has unlocked</h3><button type="button" className="btn small" onClick={close}>Close</button></div>
      {names.length ? names.map(n => {
        const c = findChoice(cs, 'build', x => x.building === n), cost = buildCost(n), short = shortOf(s, cost);
        return (
          <div key={n} className="slotrow">
            <span><b>{n}</b> <span className="note">{costText(cost, s)}{short.length ? ` · short of ${short.join(', ')}` : ''}</span></span>
            <ChoiceBtn c={c} send={send} kind="small" why="Can't afford yet">Build</ChoiceBtn>
          </div>
        );
      }) : <p className="note">Nothing new to build: research unlocks buildings (Library).</p>}
    </div>
  );
}

export function BaseGrid({ s, cs, send, act, toast }: ScreenProps) {
  const [building, setBuilding] = useState(false);
  const dnd = useJobDrag({ s, cs, act, toast });
  const end = byId(cs, 'end'), board = byId(cs, 'board');
  const plan = s.quest.plan, q = s.quest.board.find(x => x.id === plan.quest);
  const idle = idleUnits(s);
  const pv = end?.preview as { idle?: number; unserved?: { need: string; building: string }[]; short?: { good: string; have: number; need: number }[]; prestige?: { held: number; dims: { label: string; eff: number }[] } | null; hunger?: HungerLine[]; medicine?: string | null; forecast?: string | null } | undefined;
  const builds = cs.filter(c => c.cmd.t === 'build').length;
  const stock = Object.entries(s.stock).filter(([, n]) => n > 0.05);
  const hitBuildings = new Set(eventBanner(s).map(b => b.target.building)); // D-0406: the banner's building is outlined
  return (
    <section className="screen">
      <ScreenHead title="Base" crumb={`Week ${s.week} · home`} cs={cs} send={send} right={board && <ChoiceBtn c={board} send={send} kind="small">Quest board</ChoiceBtn>} />
      <LibraryGuide s={s} cs={cs} send={send} />
      <EventBannerBox s={s} />
      <div className="doors">
        {DOORS.map(([id, label, icon]) => { const c = byId(cs, id); return c ? <button key={id} type="button" className="door" onClick={() => send(c)}>{icon} {label}{id === 'unknowns' && s.roster.tickets.length ? <span className="badge">{s.roster.tickets.length}</span> : null}</button> : null; })}
      </div>
      <Bench s={s} dnd={dnd} />
      <div className="grid">
        {Object.values(s.base.buildings).sort((a, b) => a.pos - b.pos).map(b => <Tile key={b.name} s={s} b={b} cs={cs} send={send} hit={hitBuildings.has(b.name)} dnd={dnd} />)}
        <button type="button" className="tile add" onClick={() => setBuilding(x => !x)}>
          <div className="pic"><span className="plus">+ Build</span></div>
          <div className="cap"><span className="note small">{builds ? `${builds} affordable now` : 'what research has unlocked'}</span></div>
        </button>
      </div>
      {building && <BuildPanel s={s} cs={cs} send={send} close={() => setBuilding(false)} />}
      <div className="two">
        <div className="box">
          <h3>This week</h3>
          {q ? <div className="row">{plan.squad.map(id => <Face key={id} m={unitById(s, id)} away />)}<span><b>{q.title}</b> <span className="note">· {plan.squad.map(id => unitById(s, id)?.name).join(', ')} away; their Jobs idle</span></span></div>
            : <p className="note">No quest: everyone works at home.</p>}
          {loansOf(s).map(o => <div key={o.id} className="row"><Face m={unitById(s, o.unit!)} away /><span><b>{unitById(s, o.unit!)?.name}</b> <span className="note">· on loan to {o.client} ({o.skill}, {o.fee} gold at End week); their Job idles</span></span></div>)}
          {idle.length > 0 && <div className="row"><span className="flag">No Job</span>{idle.map(id => <Face key={id} m={unitById(s, id)} />)}<span className="note">{idle.map(id => unitById(s, id)?.name).join(', ')}</span></div>}
        </div>
        <div className="box">
          <h3>Stock</h3>
          <div className="row">{stock.length ? stock.map(([g, n]) => <span key={g} className="chip" title={g}>{goodIcon(g)} {g} {r1(n)}</span>) : <span className="note">empty</span>}</div>
        </div>
      </div>
      <div className="endbar">
        <div className="note">
          {pv?.hunger?.filter(h => h.leaving).map(h => <span key={h.unit + h.need} className="warnline" data-testid="leaving">{h.name} WILL LEAVE if {h.need} is short this week ({h.streak} short weeks in a row; {h.shortNow ? 'this week looks short' : `this week looks ${h.need === 'Food' ? 'fed' : 'watered'}`}). </span>)}
          {(['Food', 'Drink'] as const).map(n => pv?.hunger?.some(h => h.need === n && !h.leaving) ? <span key={n} className="warnline">{n === 'Food' ? 'Hungry' : 'Thirsty'}: {pv.hunger.filter(h => h.need === n && !h.leaving).map(h => h.name).join(', ')}. </span> : null)}
          {pv?.medicine ? <span className="warnline" data-testid="medicine">{pv.medicine}. </span> : null}
          {pv?.forecast ? <span className="warnline">{pv.forecast}. </span> : null}
          {pv?.idle ? <span className="warnline">{pv.idle} with no Job. </span> : null}
          {pv?.unserved?.length ? <span className="warnline">Not served: {pv.unserved.map(u => `${u.need} (${u.building}: nobody home)`).join(', ')}. </span> : null}
          {pv?.short?.length ? <span className="warnline">Short for the needs: {pv.short.map(x => `${x.good} ${x.have} of ${x.need}`).join(', ')} (unless this week's work makes it). </span> : null}
          {pv?.prestige ? <span>Prestige next week about <b>{pv.prestige.held}</b>{pv.prestige.dims.length ? <> · dims {pv.prestige.dims.map(d => `${d.label} ${Math.round(d.eff * 100)}%`).join(', ')}</> : null}</span> : null}
          {q ? <span> · the squad departs for {q.title}</span> : null}
        </div>
        <ChoiceBtn c={end} send={send} kind="go big" title={end?.label}>End week ▸</ChoiceBtn>
      </div>
      {dnd.ghost}
    </section>
  );
}
