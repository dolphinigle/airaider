// Job board (D-0320; ui-language.md; the designer's "Work Yard: Laborer" redundancy and "it feels like a spreadsheet"): the
// buildings with a Job as dense tiles in four foldable sections by kind (buildingKey.kind: 🍲 Needs, 🪵 Goods, ◆ Prestige,
// ⚙ Services). A tile is the step's art, the name, ONE output Gauge from buildingKey (last week filled, this week's projection as the
// ghost, so a worker assigned moves it at once; one scale per section, so the bars compare buildings) ending in its unit icon, then JobSlots in compact mode (round faces with the skill
// level, '+' slots, × to unassign). A need nobody serves this week (unstaffedNeeds, or buildingKey's short) gives the tile a red
// pulsing edge and a ❗ badge with the reason in the tip. The idle tray is a Dock of the units with no Job: tap a face, then a '+'
// (or a worker, a swap), or drag it there; each drop is the board's own listed choices (jobdrag.ts planDrop, D-0485), a refused one
// shows the engine's reason. A '+' tapped with nothing held opens JobSlots' picker. Standing Jobs; display only.

import { useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import type { BuildingState, GameEvent, GameState } from '../../engine/types';
import { awayIds, buildingKey, jobOf, type BuildingKey, type BuildingKind } from '../../engine/index';
import { unstaffedNeeds } from '../../engine/base';
import { buildingImg, unitById } from '../look';
import { Badge, Dock, Gauge, PortraitCard, ScreenHead, Slot, num, tip, type Tone } from '../kit';
import { Rest, byPos } from './parts';
import { JobSlots, type SlotHold } from './JobSlots';
import { dropKey, legalDrops, planDrop, type DropAt } from './jobdrag';
import type { ScreenProps } from './props';
import './jobs.css';

/** The board's sections, by the building's kind (buildingKey.kind). */
const SECTIONS: { key: string; icon: string; title: string; of: BuildingKind[] }[] = [
  { key: 'need', icon: '🍲', title: 'Needs', of: ['need'] },
  { key: 'goods', icon: '🪵', title: 'Goods', of: ['goods'] },
  { key: 'prestige', icon: '◆', title: 'Prestige', of: ['prestige'] },
  { key: 'service', icon: '⚙', title: 'Services', of: ['service', 'housing', 'none'] },
];
const TONE: Record<BuildingKind, Tone> = { need: 'morale', goods: 'ok', prestige: 'prestige', service: 'gold', housing: 'morale', none: 'plain' };
const FOLD_KEY = 'airaider.v5.jobfold'; // the folded sections (view state only)

function useFolds(): [Set<string>, (k: string) => void] {
  const [fold, setFold] = useState<Set<string>>(() => { try { return new Set(JSON.parse(localStorage.getItem(FOLD_KEY) ?? '[]') as string[]); } catch { return new Set(); } });
  const flip = (k: string) => setFold(f => {
    const n = new Set(f); if (n.has(k)) n.delete(k); else n.add(k);
    try { localStorage.setItem(FOLD_KEY, JSON.stringify([...n])); } catch { /* view state only */ }
    return n;
  });
  return [fold, flip];
}

/** A tile's output pair: this week's projection and last week (a need building's work, else its key number). */
const outOf = (k: BuildingKey): [number, number] => (k.kind === 'need' ? [k.wp, k.lastWp] : [k.value, k.last]);

/** The tile's thumbnail: the step's art, the building's key icon while the file is missing. */
function Thumb({ b, icon }: { b: BuildingState; icon: string }) {
  const src = buildingImg(b.name, b.tier), [bad, setBad] = useState('');
  return <span className="jt-pic" aria-hidden="true">{bad === src ? <span className="jt-noart">{icon}</span> : <img src={src} alt="" draggable={false} onError={() => setBad(src)} />}</span>;
}

/**
 * One building: thumbnail, name, status badges, the output Gauge, its Jobs' slots. `short`: the not-served reason, or null. `scale`:
 * the Gauge's full length, shared by the section's tiles so the bars compare buildings (display only).
 */
function Tile({ s, b, k, cs, send, hold, short, scale }: { s: GameState; b: BuildingState; k: BuildingKey; hold: SlotHold; short: string[] | null; scale: number } & Pick<ScreenProps, 'cs' | 'send'>) {
  const [value, last] = outOf(k);
  const label = <span className="jt-out">{k.kind === 'housing' ? `${k.value}/${k.slots}` : num(value)}<span className="jt-u" aria-hidden="true">{k.icon}</span></span>;
  return (
    <div className={`jt${short ? ' short' : ''}`} data-testid="job-tile" data-building={b.name}>
      <Thumb b={b} icon={k.icon} />
      <span className="jt-head">
        <b className="jt-name">{b.name}</b>
        {short && <Badge kind="short" tip={short} />}
        {k.eff != null && <Badge kind="lowEff" tip={['Efficiency', `${Math.round(k.eff * 100)}%`, 'Prestige short or an entry disabled']} />}
        {k.blocked.length > 0 && <Badge kind="warn" tip={['Out of inputs', ...k.blocked.map(x => `${x.icon} ${x.good} needs ${x.icons.join(' ')}`)]} />}
      </span>
      <span className="jt-gauge">
        {k.kind === 'housing'
          ? <Gauge size="sm" tone="morale" value={k.value} max={Math.max(1, k.slots)} label={label} tip={k.tip} />
          : <Gauge size="sm" tone={TONE[k.kind]} value={last} ghost={value} max={scale} label={label} tip={k.tip} />}
      </span>
      <JobSlots s={s} b={b} cs={cs} send={send} compact hold={hold} />
    </div>
  );
}

/** Every drop target on the board: each Job's free slot and each worker (a swap). */
function dropTargets(s: GameState): DropAt[] {
  const out: DropAt[] = [];
  for (const b of Object.values(s.base.buildings)) b.jobs.forEach((js, k) => {
    out.push({ building: b.name, job: k });
    for (const w of js.workers) out.push({ building: b.name, job: k, unit: w });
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
 * The idle tray's hold: a face tapped (then a slot tapped) or dragged (mouse or touch, a 6 px threshold, a ghost face). The board is
 * the open screen, so a drop is planDrop on the state as it stands, sent as its listed choices in order; Esc puts the face down.
 */
function useHold({ s, act, toast }: Pick<ScreenProps, 's' | 'act' | 'toast'>) {
  const [hold, setHold] = useState<{ unit: string; drag: boolean } | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const live = useRef(s); live.current = s;
  const ghost = useRef<HTMLDivElement | null>(null), pos = useRef({ x: 0, y: 0 });
  const legal = useMemo(() => (hold ? legalDrops(s, hold.unit, dropTargets(s)) : null), [hold?.unit, s]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!hold) return;
    const esc = (e: KeyboardEvent): void => { if (e.key === 'Escape') { setHold(null); setOver(null); } };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [hold]);

  const drop = (unit: string, at: DropAt): void => {
    setHold(null); setOver(null);
    const cur = live.current;
    if (cur.screen.name !== 'jobs') return;
    const plan = planDrop(cur, unit, at);
    if (!plan) return;
    if (!plan.ok) { toast([{ t: 'error', text: plan.why }]); return; }
    const said: GameEvent[] = [];
    for (const c of plan.steps) { const x = act(c.cmd); if (!x) break; if (c.cmd.t === 'assign') said.push(...x.events); }
    toast(said);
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
      const stop = (): void => window.removeEventListener('click', swallow, { capture: true });
      window.addEventListener('click', swallow, { capture: true, once: true }); // the click a drag ends with is not a tap
      window.addEventListener('pointerdown', stop, { capture: true, once: true });
      setTimeout(() => { stop(); window.removeEventListener('pointerdown', stop, { capture: true }); }, 350);
      const at = ev.type === 'pointerup' ? targetAt(ev.clientX, ev.clientY) : null;
      if (at && at !== 'bench') drop(unit, at);
      else { setHold(null); setOver(null); } // dropped nowhere: the face snaps back
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  };

  /** A tray face tapped: pick it up, or put it down when it is the one held. */
  const tap = (unit: string, e: ReactMouseEvent): void => { e.stopPropagation(); setHold(h => (h?.unit === unit ? null : { unit, drag: false })); setOver(null); };
  const slotHold: SlotHold = { unit: hold?.unit ?? null, legal, over, drop: at => { if (hold) drop(hold.unit, at); } };
  const m = hold?.drag ? unitById(s, hold.unit) : undefined;
  const ghostEl: ReactNode = m ? <div className="dragghost jghost" ref={ghost} style={{ transform: `translate(${pos.current.x}px, ${pos.current.y}px)` }} aria-hidden><PortraitCard m={m} size="xs" level={false} /></div> : null;
  return { slotHold, grab, tap, put: () => { setHold(null); setOver(null); }, ghost: ghostEl };
}

/** The idle tray: every merc and thrall with no Job (the quest's squad and those on loan dimmed with 🥾). */
function Tray({ s, h }: { s: GameState; h: ReturnType<typeof useHold> }) {
  const away = new Set(awayIds(s));
  const free = [...s.roster.mercs, ...s.roster.thralls].filter(m => !jobOf(s, m.id));
  const held = h.slotHold.unit ? unitById(s, h.slotHold.unit) : undefined;
  if (!free.length) return null;
  return (
    <Dock className="jtray" testid="idle-tray" tip={['No Job', 'Tap a face, then a + slot, or drag it onto one']}>
      <span className="jtray-ic" aria-hidden="true" onClick={h.put}>💤</span>
      <span className="jtray-faces" onClick={h.put}>
        {free.map(m => {
          const a = away.has(m.id), name = `${m.name}${a ? ': away this week' : ''}`;
          return (
            <Slot key={m.id} state="filled" size="xs" unit={m.id} drop="bench" held={h.slotHold.unit === m.id} label={name} testid="tray-face"
              tip={[name, 'Tap, then a + slot, or drag']} onPointerDown={h.grab(m.id)} onClick={e => h.tap(m.id, e)}>
              <PortraitCard m={m} size="xs" level={false} dim={a} badges={a ? [{ kind: 'away', tip: ['Away this week'] }] : undefined} tip={[name]} />
            </Slot>
          );
        })}
      </span>
      <span className="jtray-note" aria-live="polite">{held ? `→ ${held.name.split(' ')[0]}` : ''}</span>
    </Dock>
  );
}

export function Jobs({ s, cs, send, act, toast }: ScreenProps) {
  const [fold, flip] = useFolds();
  const h = useHold({ s, act, toast });
  const unstaffed = new Map(unstaffedNeeds(s).map(u => [u.building, u.need]));
  const tiles = byPos(s).filter(b => b.jobs.length).map(b => {
    const k = buildingKey(s, b.name), need = unstaffed.get(b.name) ?? k.short;
    const short = need ? [`${need} not served`, unstaffed.has(b.name) ? 'nobody works here this week' : 'short this week'] : null;
    return { b, k, kind: k.kind, short };
  });
  return (
    <section className="screen jboard" data-testid="jobs">
      <ScreenHead title="Jobs" icon="🧰" cs={cs} send={send} />
      {SECTIONS.map(sec => {
        const list = tiles.filter(t => sec.of.includes(t.kind));
        if (!list.length) return null;
        const open = !fold.has(sec.key), shorts = list.filter(t => t.short).length;
        const scale = Math.max(1, ...list.filter(t => t.kind !== 'housing').flatMap(t => outOf(t.k))); // the section's largest fills its bar
        return (
          <div key={sec.key} className="js-sec" data-testid={`job-sec-${sec.key}`}>
            <button type="button" className="js-head" aria-expanded={open} onClick={() => flip(sec.key)} {...tip([sec.title, `${list.length} buildings`, open ? 'Fold' : 'Unfold'])}>
              <span className="js-ic" aria-hidden="true">{sec.icon}</span>{sec.title}
              {shorts > 0 && <Badge kind="short" n={shorts} tip={['Not served', ...list.filter(t => t.short).map(t => t.short![0]!)]} />}
              <span className="js-chev" aria-hidden="true">{open ? '▾' : '▸'}</span>
            </button>
            {open && <div className="jt-grid">{list.map(t => <Tile key={t.b.name} s={s} b={t.b} k={t.k} scale={scale} cs={cs} send={send} hold={h.slotHold} short={t.short} />)}</div>}
          </div>
        );
      })}
      <Rest cs={cs} send={send} handled={['assign', 'unassign']} />
      <Tray s={s} h={h} />
      {h.ghost}
    </section>
  );
}
