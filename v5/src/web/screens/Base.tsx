// Base map (D-0317, D-0320; ui-ai.md "The weekly path"; ui-language.md; the designer's "a grid like in loop hero"): every building
// as a square art cell with overlays only (a name plaque, one output Chip from buildingKey, its workers' faces as drag Slots, status
// Badges), the + plot that opens the Build palette, a slim dock of the doors that have no cell, and the End-week Dock (the squad,
// the idle, the End-week preview's warnings as icon chips, Prestige now → next). The designer's "drag workers in/around the fort"
// (D-0485): a face drags (mouse or touch) or is tapped, then a slot or the bench takes it; every drop is the Job board's own
// listed choices (jobdrag.ts), a refused one shows the engine's reason.

import { useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import type { BuildingState, Choice, Command, GameEvent, GameState, Merc } from '../../engine/types';
import type { HungerLine } from '../../engine/index';
import { BUILDINGS, JOBS } from '../../engine/data';
import { NEED_GLYPH, NEED_OF, RESOURCE_GLYPH, awayIds, basePlots, buildCost, buildable, buildingKey, buildingTree, choices, laneOf, costView, eventBanner, goodGlyph, idleUnits, jobOf, loansOf, relicIn, skillGlyph, slotOpen } from '../../engine/index';
import { buildingImg, byId, findChoice, unitById } from '../look';
import { ChoiceBtn } from '../ui';
import { Badge, Chip, Dock, Drawer, IconBtn, NodeCard, PortraitCard, Slot, num, tip, useNarrow, type BadgeSpec, type NodeState } from '../kit';
import { EventBannerBox, LibraryGuide } from './common';
import { Rest } from './parts';
import { MercInspect } from './Merc';
import { boardOf, dropKey, legalDrops, planDrop, type DropAt } from './jobdrag';
import type { ScreenProps } from './props';
import { focusResearch } from '../researchView';
import './base-grid.css';

/** The doors with no cell of their own (ui-language.md: names in the tips). */
const DOORS: [string, string, string][] = [
  ['weekplan', 'Week plan', '📋'], ['jobs', 'Jobs', '🧰'], ['roster', 'Roster', '👥'], ['unknowns', 'Unknowns', '❔'], ['needs', 'Needs', '🍲'], ['stock', 'Stock', '📦'], ['prestige', 'Prestige', '◆'],
];
/** A building that owns a screen opens it from its cell (the base screen's listed open choice); the ⋯ opens its card. */
const SCREEN_OF: Record<string, string> = {
  Library: 'research', Market: 'market', Smithy: 'forge', Dormitory: 'dorm', 'Captive Quarters': 'cells', "Captives' Yard": 'pens', 'Training Ground': 'training', 'Contracts Office': 'contracts',
};

/** The drag state the cells and the bench read: the face picked up, where it may go (the Job board's choices), the target under it. */
interface Dnd {
  held: string | null;
  legal: Map<string, boolean | null> | null;
  over: string | null;
  grab: (unit: string) => (e: ReactPointerEvent) => void;
  tap: (unit: string | null, at: DropAt, e: ReactMouseEvent) => void;
  /** the inspector: a face hovered (mouse) or tapped (pinned) shows its merc card */
  look: (unit: string | null, pin?: boolean) => void;
}

/** A face that drags and taps (a slot's worker or a bench face), or an empty slot (`free` of them collapsed into one) that takes one;
 *  an empty slot tapped with nothing held opens `open` (the building's card, base.md). */
function DragSlot({ s, at, unit, free = 1, label, away, dnd, open }: { s: GameState; at: DropAt; unit?: string; free?: number; label: string; away?: boolean; dnd: Dnd; open?: () => void }) {
  const key = dropKey(at), mine = !!unit && dnd.held === unit, ok = mine ? null : dnd.legal?.get(key); // null: the drop changes nothing
  const m = unit ? unitById(s, unit) : undefined;
  const slot = (
    <Slot state={m ? 'filled' : 'empty'} size="xs" drop={at} unit={unit} label={label} icon={!m && free > 1 ? `+${free}` : undefined}
      lit={ok === true} dim={ok === false} over={dnd.over === key} held={mine}
      onPointerDown={unit ? dnd.grab(unit) : undefined} onClick={e => { if (unit) dnd.look(unit, true); if (!unit && !dnd.held && open) { e.stopPropagation(); open(); } else dnd.tap(unit ?? null, at, e); }}>
      {m && <PortraitCard m={m} size="xs" level={false} dim={away} badges={away ? [{ kind: 'away', tip: ['Away this week'] }] : undefined} tip={[label]} />}
    </Slot>
  );
  // a mouse over a face shows its card (display: contents keeps the slot's layout)
  return unit ? <span className="dsl-look" onPointerEnter={e => { if (e.pointerType === 'mouse') dnd.look(unit); }} onPointerLeave={e => { if (e.pointerType === 'mouse') dnd.look(null); }}>{slot}</span> : slot;
}

/** A Job's icon on a building with more than one Job (never its name on the cell; the name is in the tip). */
const jobIcon = (building: string, k: number): string => {
  const j = JOBS[building]?.[k];
  return !j ? '⚒️' : j.skill ? skillGlyph(j.skill) : j.kind === 'patient' ? '🛌' : j.kind === 'trainee' ? '🎓' : '⚒️';
};

/** The cell's art: the current step's picture full-bleed, the ground pattern while the file is missing (the plaque names it). */
function CellArt({ name, tier }: { name: string; tier: number }) {
  const src = buildingImg(name, tier), [bad, setBad] = useState('');
  return bad === src ? <span className="bc-noart" aria-hidden="true" /> : <img src={src} alt="" draggable={false} onError={() => setBad(src)} />;
}

/** The output chip (ui-language.md section 6): this week's projection in the building's own unit, buildingKey's tip. */
function OutputChip({ s, b }: { s: GameState; b: BuildingState }) {
  const k = buildingKey(s, b.name);
  if (k.kind === 'none') return null;
  const n = k.kind === 'need' ? (k.serves ? '✓' : '❗') : k.kind === 'housing' ? `${k.value}/${k.slots}` : num(k.value);
  return <Chip size="sm" icon={k.icon} n={n} short={k.kind === 'need' && !k.serves} tone={k.kind === 'prestige' ? 'prestige' : 'plain'} tip={k.tip} />;
}

/** Up to this many faces on a cell, then '+n' (the card and the Job board hold every one). */
const FACES = { wide: 4, narrow: 2 };

function Tile({ s, b, cs, send, hit, dnd, narrow, plots, plot }: { s: GameState; b: BuildingState; hit?: boolean; dnd: Dnd; narrow: boolean; plots: Plots; plot: number } & Pick<ScreenProps, 'cs' | 'send'>) {
  const away = new Set(awayIds(s)), key = buildingKey(s, b.name);
  const card = findChoice(cs, 'open', c => c.screen === 'building' && c.id === b.name);
  const own = SCREEN_OF[b.name] ? byId(cs, SCREEN_OF[b.name]!) : undefined, door = own ?? card;
  const slotRef = { kind: 'building', building: b.name } as const;
  const relicOpen = b.relicAsk.length > 0 && slotOpen(s, slotRef) && !relicIn(s, slotRef);
  const multi = b.jobs.filter(j => Math.max(j.slots, j.workers.length) > 0).length > 1;
  let budget = narrow ? FACES.narrow : FACES.wide, hidden = 0;
  const groups = b.jobs.map((js, k) => {
    const n = Math.max(js.slots, js.workers.length), jn = JOBS[b.name]?.[k]?.name ?? 'Job';
    if (!n) return null;
    const shown = js.workers.slice(0, Math.max(0, budget)), free = n - js.workers.length;
    budget -= shown.length; hidden += js.workers.length - shown.length;
    const where = multi ? `${jn} at ${b.name}` : b.name;
    return (
      <span key={k} className="bc-grp">
        {multi && <span className="bc-job" {...tip([jn])}>{jobIcon(b.name, k)}</span>}
        {shown.map(w => <DragSlot key={w} s={s} at={{ building: b.name, job: k, unit: w }} unit={w} away={away.has(w)} dnd={dnd}
          label={`${unitById(s, w)?.name ?? w}: ${where}${away.has(w) ? ' (away this week)' : ''}. Drag or tap to move`} />)}
        {free > 0 && <DragSlot s={s} at={{ building: b.name, job: k }} free={free} dnd={dnd} open={card ? () => send(card) : undefined} label={`${free} free ${multi ? `${jn} slot${free > 1 ? 's' : ''}` : `slot${free > 1 ? 's' : ''}`} at ${b.name}`} />}
      </span>
    );
  });
  const badges: BadgeSpec[] = [
    ...(key.idle ? [{ kind: 'idle' as const, tip: ['Idle', key.workers.length ? 'every worker is away' : 'nobody works here'] }] : []),
    // a need not served shows as the output chip's ❗ (its tip names it), no second badge
    ...(key.eff != null ? [{ kind: 'lowEff' as const, tip: ['Efficiency', `${Math.round(key.eff * 100)}%: Prestige short`] }] : []),
    ...(relicOpen ? [{ kind: 'relic' as const, tip: ['Open relic slot', `takes ${b.relicAsk.join(' or ')}`] }] : []),
  ];
  // research-screen.md "Ties to the Base grid": ▲N when something in its tree can be bought, straight to Research on it
  const up = buildingTree(s, b.name).ready, rs = up ? byId(cs, 'research') : undefined;
  return (
    <div className={`tile bcell${hit ? ' evt' : ''}${plots.moving === b.name ? ' moving' : ''}${plots.moving && plots.moving !== b.name ? ' can' : ''}${plots.over === plot && plots.moving !== b.name ? ' over' : ''}`}
      onClick={e => { if (plots.moving) { e.stopPropagation(); plots.drop(plot); } else if (door) send(door); }} data-building={b.name} data-plot={plot}>
      <button type="button" className="pic" data-door={own ? own.id : undefined} onPointerDown={plots.grab(b.name)} onContextMenu={e => { e.preventDefault(); plots.pick(b.name); }}
        {...tip([b.name, 'Drag to another plot to move it (or hold, then tap a plot)', 'show only: a plot changes no number'])}><CellArt name={b.name} tier={b.tier} /></button>
      {(badges.length > 0 || rs) && <span className="bc-badges">
        {rs && <button type="button" className="bc-up" data-testid="tile-up" onClick={e => { e.stopPropagation(); focusResearch(laneOf(b.name), b.name); send(rs); }}
          {...tip(['Upgrades', `▲${up} can be bought now`, 'Open Research on it'])}>▲{up}</button>}
        {badges.map(x => <Badge key={x.kind} kind={x.kind} tip={x.tip} />)}</span>}
      <span className="bc-out"><OutputChip s={s} b={b} /></span>
      <span className="bc-foot">
        {groups.some(Boolean) && <span className="bc-slots">{groups}{hidden > 0 && <span className="bc-more" {...tip([`${hidden} more`, 'on the card and the Job board'])}>+{hidden}</span>}</span>}
        <span className="bc-plaque"><b>{b.name}</b>{own && card && <span className="bc-menu" onClick={e => e.stopPropagation()}><IconBtn icon="⋯" size="sm" tip={[`${b.name}: card`]} c={card} send={send} /></span>}</span>
      </span>
    </div>
  );
}

/** The bench: every merc and thrall with no Job (the quest's squad dimmed); a face dragged here gives up its Job. */
function Bench({ s, dnd }: { s: GameState; dnd: Dnd }) {
  const away = new Set(awayIds(s));
  const free = [...s.roster.mercs, ...s.roster.thralls].filter(m => !jobOf(s, m.id));
  const held = dnd.held ? unitById(s, dnd.held) : undefined, can = !!held && dnd.legal?.get('bench') === true;
  return (
    <div className={`bbench${can ? ' can' : ''}${can && dnd.over === 'bench' ? ' over' : ''}`} data-drop="bench" data-testid="bench" onClick={e => dnd.held && dnd.tap(null, 'bench', e)}
      {...tip(['Bench: no Job', 'Drag a face onto a slot, or tap it, then a slot. Drop a worker here to take the Job away.'])}>
      <span className="bb-ic" aria-hidden="true">💤</span>
      {free.map(m => <DragSlot key={m.id} s={s} at="bench" unit={m.id} away={away.has(m.id)} dnd={dnd} label={`${m.name}: no Job${away.has(m.id) ? ' (away this week)' : ''}. Drag or tap to give a Job`} />)}
      <span className="bb-note" aria-live="polite">{held ? `Moving ${held.name.split(' ')[0]}` : ''}</span>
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
function useJobDrag({ s, cs, act, toast }: Pick<ScreenProps, 's' | 'cs' | 'act' | 'toast'>): Dnd & { ghost: ReactNode; inspect: { unit: string | null; pinned: boolean; close: () => void } } {
  const [hold, setHold] = useState<{ unit: string; drag: boolean } | null>(null);
  const [pin, setPin] = useState<string | null>(null), [hov, setHov] = useState<string | null>(null);
  const look = (unit: string | null, pinIt?: boolean): void => { if (pinIt) setPin(unit); else setHov(unit); };
  useEffect(() => {
    if (!pin) return;
    const esc = (e: KeyboardEvent): void => { if (e.key === 'Escape') setPin(null); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [pin]);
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
      const stop = (): void => window.removeEventListener('click', swallow, { capture: true });
      window.addEventListener('click', swallow, { capture: true, once: true }); // the click a drag ends with is not a tap
      window.addEventListener('pointerdown', stop, { capture: true, once: true }); // (no click came, the face moved): the next press is a new tap
      setTimeout(() => { stop(); window.removeEventListener('pointerdown', stop, { capture: true }); }, 350);
      const at = ev.type === 'pointerup' ? targetAt(ev.clientX, ev.clientY) : null;
      if (at) drop(unit, at);
      else { setHold(null); setOver(null); } // dropped nowhere: the face snaps back
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  };

  const tap = (unit: string | null, at: DropAt, e: ReactMouseEvent): void => {
    if (hold) { e.stopPropagation(); if (hold.unit === unit) { setHold(null); setOver(null); } else drop(hold.unit, at); }
    else if (unit) { e.stopPropagation(); setHold({ unit, drag: false }); }
    // an empty slot with nothing picked up: DragSlot opens the building's card itself
  };

  const m = hold?.drag ? unitById(s, hold.unit) : undefined;
  return {
    held: hold?.unit ?? null, legal, over, grab, tap, look,
    inspect: { unit: hold?.drag ? null : hov ?? pin, pinned: !hov && !!pin, close: () => setPin(null) },
    ghost: m ? <div className="dragghost bghost" ref={ghost} style={{ transform: `translate(${pos.current.x}px, ${pos.current.y}px)` }} aria-hidden><PortraitCard m={m} size="xs" level={false} /></div> : null,
  };
}

/** The Build palette's one effect chip: what kind of building it is (the key number's icon buildingKey gives it once built). */
function effectChip(name: string): ReactNode {
  const d = BUILDINGS[name], need = NEED_OF[name];
  const t = [name, d?.base.text];
  if (name === 'Dormitory') return <Chip size="sm" icon={RESOURCE_GLYPH.room} text="rooms" tip={t} />;
  if (name === 'Captive Quarters') return <Chip size="sm" icon={RESOURCE_GLYPH.cell} text="cells" tip={t} />;
  if (need) return <Chip size="sm" icon={NEED_GLYPH[need] ?? RESOURCE_GLYPH.work} text={`serves ${need}`} tip={t} />;
  if (d?.category === 'Prestige') return <Chip size="sm" icon={RESOURCE_GLYPH.prestige} text="Prestige" tone="prestige" tip={t} />;
  const goods = d?.base.goods ?? [];
  if (goods.length) return <Chip size="sm" icon={goods.map(goodGlyph).join('')} text={`makes ${goods.join(', ')}`} tip={t} />;
  const skill = JOBS[name]?.[0]?.skill; // a service building: its Job's skill (what it takes to run it), the role in the tip
  return <Chip size="sm" icon={skill ? skillGlyph(skill) : RESOURCE_GLYPH.work} tip={t} />;
}

/** The Build palette: one NodeCard per building research has unlocked; a listed build choice builds it, a short one is grey. */
function BuildPalette({ s, cs, open, onClose, onPick }: Pick<ScreenProps, 's' | 'cs'> & { open: boolean; onClose: () => void; onPick: (c: Choice) => void }) {
  const names = buildable(s);
  return (
    <Drawer open={open} onClose={onClose} title="Build" icon="🔨" testid="build">
      <div className="bpal">
        {names.map(n => {
          const c = findChoice(cs, 'build', x => x.building === n), items = costView(s, buildCost(n)), short = items.some(i => i.short);
          const state: NodeState = c ? 'ready' : short ? 'short' : 'locked';
          return <NodeCard key={n} art={buildingImg(n, 1)} title={n} effect={effectChip(n)} cost={items} state={state} c={c} testid={`build-${n}`}
            send={x => { onPick(x); onClose(); }} why={short ? 'Short of the cost' : 'Its research is switched off (Prestige in use)'} />;
        })}
      </div>
    </Drawer>
  );
}

/** The + plot at the end of the map: the Build palette, or, with nothing left to build, Research. */
function PlotCell({ s, cs, send, onBuild }: Pick<ScreenProps, 's' | 'cs' | 'send'> & { onBuild: () => void }) {
  const builds = cs.filter(c => c.cmd.t === 'build').length, any = buildable(s).length > 0, research = byId(cs, 'research');
  if (!any) return (
    <button type="button" className="tile add bcell bplot" data-testid="plot" disabled={!research} {...tip(['More in Research'])} onClick={() => research && send(research)}>
      <span className="bp-ic" aria-hidden="true">📚</span>
    </button>
  );
  return (
    <button type="button" className="tile add bcell bplot" data-testid="plot" {...tip(['Build', builds ? `${builds} affordable now` : 'nothing affordable yet'])} onClick={onBuild}>
      <span className="bp-ic" aria-hidden="true">+</span>
      {builds > 0 && <span className="bc-badges right"><Badge kind="count" n={builds} tip={['Affordable now', String(builds)]} /></span>}
    </button>
  );
}

type EndPreview = {
  idle?: number; unserved?: { need: string; building: string }[]; short?: { good: string; have: number; need: number; recipes?: number }[];
  prestige?: { held: number; dims: { label: string; eff: number }[] } | null; hunger?: HungerLine[]; medicine?: string | null; forecast?: string | null;
};

/** One leaving merc in the dock: the face with the streak badge, the whole sentence in the tip. */
function Leaving({ s, h }: { s: GameState; h: HungerLine }) {
  const m = unitById(s, h.unit);
  const line = `${h.name} WILL LEAVE if ${h.need} is short this week (${h.streak} short weeks in a row; ${h.shortNow ? 'this week looks short' : `this week looks ${h.need === 'Food' ? 'fed' : 'watered'}`})`;
  return <span className="bd-leave" data-testid="leaving" {...tip([line])}>{m
    ? <PortraitCard m={m} size="xs" level={false} badges={[{ kind: h.need === 'Food' ? 'hungry' : 'thirsty', n: h.streak, tip: [line] }]} tip={[line]} />
    : <Chip size="sm" icon={h.need === 'Food' ? '🍽' : '🥤'} n={h.streak} short tip={[line]} />}</span>;
}

/** The End-week Dock: the squad and the quest, the idle, the preview's warnings as icon chips, then End week. */
function EndDock({ s, cs, send, wait }: Pick<ScreenProps, 's' | 'cs' | 'send'> & { wait?: boolean }) {
  const end = byId(cs, 'end'), board = byId(cs, 'board'), jobs = byId(cs, 'jobs');
  const plan = s.quest.plan, q = s.quest.board.find(x => x.id === plan.quest);
  const pv = end?.preview as EndPreview | undefined;
  const face = (id: string, lines: string[], b: BadgeSpec, c?: Choice) => {
    const m = unitById(s, id) as Merc | undefined;
    return m ? <PortraitCard key={id} m={m} size="xs" level={false} dim={b.kind === 'away'} badges={[b]} tip={lines} c={c} send={c ? send : undefined} /> : null;
  };
  const hungry = (need: 'Food' | 'Drink') => (pv?.hunger ?? []).filter(h => h.need === need && !h.leaving);
  return (
    <Dock className="endbar bdock" testid="enddock">
      <span className="bd-grp">
        {board && <span className="door" data-door="board"><IconBtn icon="⚔️" kind="on-dark" size="sm" c={board} send={send}
          tip={[q ? q.title : 'Quest board', q ? `the squad departs at End week (${plan.squad.length}/${q.size})` : 'no quest: everyone works at home']} /></span>}
        {q && plan.squad.map(id => face(id, [unitById(s, id)?.name ?? id, `away on ${q.title}; their Job idles`], { kind: 'away' }))}
        {loansOf(s).map(o => face(o.unit!, [unitById(s, o.unit!)?.name ?? '', `on loan to ${o.client} (${o.skill}, ${o.fee} gold at End week); their Job idles`], { kind: 'away', tip: ['On loan'] }))}
      </span>
      {idleUnits(s).length > 0 && <span className="bd-grp">{idleUnits(s).map(id => face(id, [unitById(s, id)?.name ?? id, 'no Job: open the Job board'], { kind: 'idle' }, jobs))}</span>}
      <span className="bd-warn">
        {pv?.hunger?.filter(h => h.leaving).map(h => <Leaving key={h.unit + h.need} s={s} h={h} />)}
        {(['Food', 'Drink'] as const).map(n => hungry(n).length ? <Chip key={n} size="sm" icon={n === 'Food' ? '🍽' : '🥤'} n={hungry(n).length} tone="warn"
          tip={[`${n === 'Food' ? 'Hungry' : 'Thirsty'}: ${hungry(n).map(h => h.name).join(', ')}`]} /> : null)}
        {pv?.medicine && <span data-testid="medicine"><Chip size="sm" icon={NEED_GLYPH.Medicine} n="✖" short tip={[pv.medicine]} /></span>}
        {pv?.forecast && <Chip size="sm" icon="❄️" tip={[pv.forecast]} />}
        {pv?.unserved?.map(u => <Chip key={u.need} size="sm" icon={NEED_GLYPH[u.need] ?? '❗'} n="✖" short tip={[`Not served: ${u.need}`, `${u.building}: nobody home`]} />)}
        {pv?.short?.length ? <Chip size="sm" icon="🧺" n={pv.short.length} short tip={['Short for the needs', ...pv.short.map(x => `${goodGlyph(x.good)} ${x.good} ${num(x.have)} of ${num(x.need)}`), 'unless this week\'s work makes it']} /> : null}
        {pv?.idle ? <Chip size="sm" icon="😟" n={pv.idle} tone="warn" tip={[`${pv.idle} with no Job`]} /> : null}
        {pv?.prestige && <Chip size="sm" icon={RESOURCE_GLYPH.prestige} n={`${num(s.base.prestige.held)} → ${num(pv.prestige.held)}`} tone="prestige"
          tip={['Prestige next week', `now ${num(s.base.prestige.held)}, about ${num(pv.prestige.held)} after this week`, pv.prestige.dims.length ? `dims ${pv.prestige.dims.map(d => `${d.label} ${Math.round(d.eff * 100)}%`).join(', ')}` : null]} />}
      </span>
      {wait // the squad's lines are still being written: End week goes on once they are back (at most 20 s)
        ? <button type="button" className="btn go big" disabled data-testid="end-wait" {...tip(['Writing the squad\'s lines', 'End week goes on by itself'], { named: true })}><span className="bd-spin" aria-hidden="true" /> End week</button>
        : <ChoiceBtn c={end} send={send} kind="go big" title={end?.label}>End week ▸</ChoiceBtn>}
    </Dock>
  );
}

/** The map's plot state (D-0317, show only; the designer 2026-11-09 "when you decide to build something you have to pick a
 *  location"): a building picked in the Build palette waits for a plot; a tile dragged (mouse) or held then tapped moves to a plot,
 *  swapping with the one there. Both send the engine's outside-choice place command; a plot changes no number. */
interface Plots {
  placing: Choice | null; moving: string | null; over: number | null;
  /** a building's name picked up to move (hold or right-click on its picture) */
  pick: (building: string) => void;
  grab: (building: string) => (e: ReactPointerEvent) => void;
  /** the plot pressed while placing or moving */
  drop: (plot: number) => void;
  build: (c: Choice) => void;
  /** build the palette's pick straight onto a plot (the palette opened from an empty plot) */
  buildAt: (c: Choice, plot: number) => void;
  cancel: () => void;
}

const plotAt = (x: number, y: number): number | null => {
  const el = (document.elementFromPoint(x, y) as HTMLElement | null)?.closest<HTMLElement>('[data-plot]');
  return el ? Number(el.dataset.plot) : null;
};

function usePlots({ s, act, toast }: Pick<ScreenProps, 's' | 'act' | 'toast'>): Plots & { ghost: ReactNode } {
  const [placing, setPlacing] = useState<Choice | null>(null);
  const [moving, setMoving] = useState<{ b: string; drag: boolean } | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const ghost = useRef<HTMLDivElement | null>(null), pos = useRef({ x: 0, y: 0 });
  const live = useRef(s); live.current = s;
  const cancel = (): void => { setPlacing(null); setMoving(null); setOver(null); };
  useEffect(() => {
    if (!placing && !moving) return;
    const esc = (e: KeyboardEvent): void => { if (e.key === 'Escape') cancel(); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [placing, moving]);
  const place = (building: string, plot: number): GameEvent[] => {
    const cmd: Command = { t: 'place', building, plot };
    return act(cmd)?.events.filter(e => e.t === 'error') ?? [];
  };
  const move = (building: string, plot: number): void => {
    cancel();
    const b = live.current.base.buildings[building];
    if (!b) return;
    const said = place(building, plot);
    if (said.length) toast(said);
  };
  /** build the palette's pick, then put it on the plot (two steps: the listed build choice, then the outside-choice place) */
  const buildAt = (c: Choice, plot: number): void => {
    cancel();
    const r = act(c.cmd);
    if (!r) return;
    const built = r.events.find(e => e.t === 'built') as { building: string } | undefined;
    const said = built ? place(built.building, plot) : [];
    toast([...r.events, ...said]);
  };
  const drop = (plot: number): void => {
    if (placing) { if (!basePlots(live.current).some(p => p.plot === plot && p.building)) buildAt(placing, plot); return; } // a building stands there: pick another
    if (moving) move(moving.b, plot);
  };
  const grab = (building: string) => (e: ReactPointerEvent): void => {
    if (e.button !== 0 || e.pointerType !== 'mouse' || placing) return; // touch: hold the picture, then tap a plot
    const id = e.pointerId, x0 = e.clientX, y0 = e.clientY;
    let dragging = false;
    const mv = (ev: PointerEvent): void => {
      if (ev.pointerId !== id) return;
      if (!dragging && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return;
      if (!dragging) { dragging = true; setMoving({ b: building, drag: true }); }
      pos.current = { x: ev.clientX, y: ev.clientY };
      if (ghost.current) ghost.current.style.transform = `translate(${ev.clientX}px, ${ev.clientY}px)`;
      setOver(plotAt(ev.clientX, ev.clientY));
    };
    const end = (ev: PointerEvent): void => {
      if (ev.pointerId !== id) return;
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
      if (!dragging) return; // a click: the cell opens its screen
      const swallow = (c: MouseEvent): void => { c.stopPropagation(); c.preventDefault(); };
      window.addEventListener('click', swallow, { capture: true, once: true }); // the click a drag ends with opens nothing
      setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 350);
      const plot = ev.type === 'pointerup' ? plotAt(ev.clientX, ev.clientY) : null;
      if (plot != null) move(building, plot); else cancel();
    };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  };
  const dragged = moving?.drag ? s.base.buildings[moving.b] : undefined;
  return {
    placing, moving: moving?.b ?? null, over, drop, grab, cancel, buildAt,
    pick: b => { setPlacing(null); setMoving(m => (m?.b === b ? null : { b, drag: false })); },
    build: c => { setMoving(null); setPlacing(c); },
    ghost: dragged ? <div className="plotghost" ref={ghost} style={{ transform: `translate(${pos.current.x}px, ${pos.current.y}px)` }} aria-hidden><CellArt name={dragged.name} tier={dragged.tier} /></div> : null,
  };
}

/** An empty plot: lit while a building waits for one (the palette's pick or a tile picked up); pressed alone it opens the palette there. */
function EmptyPlot({ plot, plots, onBuild }: { plot: number; plots: Plots; onBuild: (plot: number) => void }) {
  const lit = !!plots.placing || !!plots.moving;
  return (
    <button type="button" className={`tile bcell bempty${lit ? ' can' : ''}${lit && plots.over === plot ? ' over' : ''}`} data-plot={plot} data-testid="empty-plot"
      {...tip(plots.placing ? [`Build ${(plots.placing.cmd as { building?: string }).building ?? ''} here`] : plots.moving ? [`Move ${plots.moving} here`] : ['Empty plot', 'Build here'])}
      onClick={e => { e.stopPropagation(); if (lit) plots.drop(plot); else onBuild(plot); }}>
      {lit && <span className="bp-ic" aria-hidden="true">⬇</span>}
    </button>
  );
}

/** The merc card beside the map (the designer: "like in yugioh"): a mouse over a face previews it (it never blocks the map); a tap
 *  pins it (× or Esc closes); on a phone only a tap shows it, in a drawer. "Open card" goes through the Roster door, as the rail's
 *  rows go through the Stock's. */
function Inspector({ s, cs, send, act, unit, pinned, onClose, narrow }: Pick<ScreenProps, 's' | 'cs' | 'send' | 'act'> & { unit: string | null; pinned: boolean; onClose: () => void; narrow: boolean }) {
  const m = unit ? unitById(s, unit) as Merc | undefined : undefined;
  if (narrow && (!m || !pinned)) return null;
  if (!m) return <aside className="binspect empty" aria-hidden="true"><span className="mi-hint">🪪 Hover or tap a merc to see its card</span></aside>;
  const door = byId(cs, 'roster');
  const open = door ? () => {
    const r = act(door.cmd), go = r && choices(r.state).find(c => c.cmd.t === 'open' && c.cmd.screen === 'merc' && c.cmd.id === m.id);
    if (go) send(go);
  } : undefined;
  const card = <MercInspect s={s} m={m} open={open} onClose={pinned ? onClose : undefined} />;
  if (narrow) return <Drawer open onClose={onClose} title={m.name} icon="🪪" testid="inspect-drawer">{card}</Drawer>;
  return <aside className={`binspect${pinned ? ' pinned' : ''}`} aria-label={`${m.name}: card`}>{card}</aside>;
}

export function BaseGrid({ s, cs, send, act, toast, aiWait }: ScreenProps) {
  const [building, setBuilding] = useState(false);
  const [at, setAt] = useState<number | null>(null); // the empty plot the palette was opened from
  const narrow = useNarrow();
  const dnd = useJobDrag({ s, cs, act, toast });
  const plots = usePlots({ s, act, toast });
  const map = basePlots(s);
  const hitBuildings = new Set(eventBanner(s).map(b => b.target.building)); // D-0406: the banner's building is outlined
  const list = map.flatMap(p => (p.building ? [s.base.buildings[p.building]!] : []));
  const doors = DOORS.flatMap(([id, label, icon]) => { const c = byId(cs, id); return c ? [{ id, label, icon, c }] : []; });
  // what this screen shows: the doors, the cells' own screens and cards, the + plot's research; the rest of the list goes to Rest
  const shown = new Set(['end', 'board', ...doors.map(d => d.id), ...list.flatMap(b => [SCREEN_OF[b.name] ?? '']), ...cs.filter(c => c.cmd.t === 'open' && c.cmd.screen === 'building').map(c => c.id)]);
  if (!buildable(s).length) shown.add('research');
  return (
    <section className="screen bscreen">
      <div className="bguide"><LibraryGuide s={s} cs={cs} send={send} /></div>
      <EventBannerBox s={s} cs={cs} send={send} />
      <div className="bwrap">
        <nav className="bdoors" data-testid="doors" aria-label="Doors">
          {doors.map(d => <span key={d.id} className="door" data-door={d.id}><IconBtn icon={d.icon} tip={[d.label]} c={d.c} send={send}
            badge={d.id === 'unknowns' && s.roster.tickets.length ? s.roster.tickets.length : undefined} /></span>)}
        </nav>
        <div className="bmain">
          <Bench s={s} dnd={dnd} />
          <div className="bmap" data-testid="map">
            {map.map(p => {
              const b = p.building ? s.base.buildings[p.building] : undefined;
              return b ? <Tile key={b.name} s={s} b={b} cs={cs} send={send} hit={hitBuildings.has(b.name)} dnd={dnd} narrow={narrow} plots={plots} plot={p.plot} />
                : <EmptyPlot key={`p${p.plot}`} plot={p.plot} plots={plots} onBuild={x => { setAt(x); setBuilding(true); }} />;
            })}
            <PlotCell s={s} cs={cs} send={send} onBuild={() => { setAt(null); setBuilding(true); }} />
          </div>
          <Rest cs={cs} send={send} handled={['build', 'endWeek']} skip={[...shown]} />
        </div>
      <Inspector s={s} cs={cs} send={send} act={act} unit={dnd.inspect.unit} pinned={dnd.inspect.pinned} onClose={dnd.inspect.close} narrow={narrow} />
      </div>
      {(plots.placing || plots.moving) && <div className="bplace" data-testid="placing" role="status">
        <span>{plots.placing ? `🔨 ${(plots.placing.cmd as { building?: string }).building ?? ''}: pick a plot` : `✥ ${plots.moving}: pick a plot`}</span>
        <button type="button" className="btn sm" onClick={plots.cancel}>Cancel</button></div>}
      <BuildPalette s={s} cs={cs} open={building} onClose={() => setBuilding(false)} onPick={c => (at != null ? plots.buildAt(c, at) : plots.build(c))} />
      <EndDock s={s} cs={cs} send={send} wait={aiWait} />
      {dnd.ghost}
      {plots.ghost}
    </section>
  );
}
