// Base map (D-0317, D-0320; ui-ai.md "The weekly path"; ui-language.md; the designer's "a grid like in loop hero"): every building
// as a square art cell with overlays only (a name plaque, one output Chip from buildingKey, its workers' faces as drag Slots, status
// Badges), the + plot that opens the Build palette and a slim dock of the doors that have no cell. The designer's "drag workers
// in/around the fort" (D-0485) through the unit tray (D-0700): a face or a tray card drags (mouse or touch) or is clicked, then a
// slot or the tray takes it; every drop is the Job board's own listed choices (tray/drag.tsx), a refused one shows the engine's
// reason. The week's warnings and End week sit in the tray's head.

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import type { BuildingState, Choice, Command, GameEvent, GameState } from '../../engine/types';
import { BUILDINGS, DREADS, JOBS } from '../../engine/data';
import type { SkillName } from '../../engine/data/content';
import { GoodIcon, GoodOr } from '../GoodIcon';
import { NEED_GLYPH, NEED_OF, RESOURCE_GLYPH, baseBiomeLine, needName, nodeRecipes, inventoryLine, inventoryOpen, starCap, awayIds, basePlots, buildCost, buildable, buildingKey, buildingTree, laneOf, costView, eventBanner, relicMenuOpen, relicMenuState, skillGlyph } from '../../engine/index';
import { buildingImg, byId, findChoice, unitById } from '../look';
import { Badge, Chip, Drawer, IconBtn, NodeCard, PortraitCard, Slot, num, tip, useNarrow, type BadgeSpec, type NodeState } from '../kit';
import { LibraryGuide, RecipeNote } from './common';
import { Rest, TopUpBtn } from './parts';
import type { DropAt } from './jobdrag';
import { useTrayDrag } from '../tray/drag';
import type { ScreenProps } from './props';
import { focusResearch } from '../researchView';
import './base-grid.css';
import './inventory.css';
import { SkillIcon } from '../SkillIcon';
import { tileWaste } from '../../engine/index'; // D-1154
import { takeRaised, type Raised } from '../raised';
import { playOnce } from '../present/sound';

/** The doors with no cell of their own (ui-language.md: names in the tips). D-0596: Quests (the quest board) and Research are doors;
 *  the Library's cell opens its own card. */
const DOORS: [string, string, string][] = [
  ['board', 'Quests', '⚔️'], ['research', 'Research', '🌳'], ['weekplan', 'Week plan', '📋'], ['jobs', 'Jobs', '🧰'], ['roster', 'Roster', '👥'], ['unknowns', 'Unknowns', '❔'], ['inventory', 'Inventory', '🎒'], ['relics', 'Relics', '🏺'], ['needs', 'Needs', '🍲'], ['stock', 'Stock', '📦'], ['prestige', 'Prestige', '◆'], ['map', 'World map', '🗺️'],
];
/** A building that owns a screen opens it from its cell (the base screen's listed open choice); the ⋯ opens its card. */
const SCREEN_OF: Record<string, string> = {
  Market: 'market', Dormitory: 'dorm', Prison: 'cells', 'Training Ground': 'training', 'Contracts Office': 'contracts', "Broker's Hall": 'contracts', 'Training Pit': 'pens',
};

/** A worker's face (it drags and clicks) or an empty slot (`free` of them collapsed into one) that takes one; an empty slot clicked
 *  with nothing held opens `open` (the building's card, base.md). The drag state is the tray's (tray/drag.tsx). */
function DragSlot({ s, at, unit, free = 1, label, away, open }: { s: GameState; at: DropAt; unit?: string; free?: number; label: string; away?: boolean; open?: () => void }) {
  const d = useTrayDrag(), mine = !!unit && d.hold?.unit === unit, st = mine ? null : d.state(at);
  const m = unit ? unitById(s, unit) : undefined;
  // the Job's skill at its star's cap: the 🔝 badge (the designer's note; JobSlots.tsx's Worker shows the same)
  const job = at !== 'bench' && 'building' in at ? JOBS[at.building]?.[at.job] : undefined, sk = job?.kind === 'worker' ? job.skill : undefined;
  const skl = sk && m ? m.skills[sk as SkillName] : undefined, capped = !!skl && skl.level >= starCap(skl.star);
  return (
    <Slot state={m ? 'filled' : 'empty'} size="xs" drop={at} unit={unit} label={label} icon={!m && free > 1 ? `+${free}` : undefined}
      lit={st?.lit} dim={st?.dim} over={st?.over} held={mine} onPointerDown={unit ? d.grab(unit, 'job') : undefined}
      onClick={e => {
        if (d.hold) { e.stopPropagation(); if (mine) d.put(); else d.drop(at); }
        else if (unit) { e.stopPropagation(); d.pick(unit, 'job'); }
        else if (open) { e.stopPropagation(); open(); }
      }}>
      {m && <PortraitCard m={m} size="xs" level={false} dim={away} badges={away ? [{ kind: 'away', tip: ['Away this week'] }] : capped && sk && skl ? [{ kind: 'capped', tip: [`${sk} is at its limit`, `Lv ${skl.level}: a ${skl.star}★ skill grows very slowly past Lv ${starCap(skl.star)}`] }] : undefined} tip={[label]} work={sk as SkillName | undefined} />}
    </Slot>
  );
}

/** A Job's icon on a building with more than one Job (never its name on the cell; the name is in the tip). */
const jobIcon = (building: string, k: number): ReactNode => {
  const j = JOBS[building]?.[k];
  return !j ? '⚒️' : j.skill ? <SkillIcon skill={j.skill} /> : j.kind === 'patient' ? '🛌' : j.kind === 'trainee' ? '🎓' : '⚒️';
};

/** The cell's art: the current step's picture full-bleed, the ground pattern while the file is missing (the plaque names it). */
function CellArt({ name, tier }: { name: string; tier: number }) {
  const src = buildingImg(name, tier), [bad, setBad] = useState('');
  return bad === src ? <span className="bc-noart" aria-hidden="true" /> : <img src={src} alt="" draggable={false} onError={() => setBad(src)} />;
}

/** FT-057 (D-1190): a tile just built or raised a tier plays its construction (scaffold, dust, the hammer's knocks) for BUILD_MS, then
 *  its celebration (the new art pops, sparkles, a "Built!" or "Tier N" badge, the level-up chime) for PARTY_MS. Reduced motion: a
 *  plain highlight and the chime once. The flag is raised.ts's, taken once as the tile shows (a build made on Research plays here). */
const BUILD_MS = 1000, PARTY_MS = 1300, CALM_MS = 1600, KNOCKS = [0, 320, 640];
type RaiseFx = { r: Raised; phase: 'build' | 'party' | 'calm' };
const calm = (): boolean => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function useRaiseFx(name: string, tier: number): RaiseFx | null {
  const [fx, setFx] = useState<RaiseFx | null>(null);
  useEffect(() => { const r = takeRaised(name); if (r) setFx({ r, phase: calm() ? 'calm' : 'build' }); }, [name, tier]);
  const started = fx?.r;
  useEffect(() => {
    if (!started) return;
    const ts = calm()
      ? [setTimeout(() => playOnce('level-up'), 0), setTimeout(() => setFx(null), CALM_MS)]
      : [...KNOCKS.map(t => setTimeout(() => playOnce('hit-wood', 0.5), t)),
        setTimeout(() => { setFx(f => (f ? { ...f, phase: 'party' } : f)); playOnce('level-up'); }, BUILD_MS),
        setTimeout(() => setFx(null), BUILD_MS + PARTY_MS)];
    return () => ts.forEach(clearTimeout);
  }, [started]);
  return fx;
}
/** The animation's overlay over the tile's art (pointer-events none: the tile stays usable while it plays). */
function RaiseOverlay({ fx }: { fx: RaiseFx }) {
  const label = fx.r.kind === 'built' ? 'Built!' : `Tier ${fx.r.tier}`;
  return (
    <span className="braise" aria-hidden="true" data-testid="raise-fx" data-phase={fx.phase}>
      {fx.phase === 'build' && <><span className="braise-scaf" /><span className="braise-dust" /><span className="braise-ham">🔨</span></>}
      {fx.phase === 'party' && <span className="braise-spark">{[0, 1, 2, 3, 4, 5].map(i => <i key={i} style={{ ['--k' as string]: i }}>✦</i>)}</span>}
      {fx.phase !== 'build' && <span className="braise-tag">{label}</span>}
    </span>
  );
}

/** The output chip (ui-language.md section 6): this week's projection in the building's own unit, buildingKey's tip. */
function OutputChip({ s, b }: { s: GameState; b: BuildingState }) {
  const k = buildingKey(s, b.name);
  if (k.kind === 'none') return null;
  const n = k.kind === 'need' ? (k.serves ? '✓' : '❗') : k.kind === 'housing' ? `${k.value}/${k.slots}` : num(k.value);
  return <Chip size="sm" icon={<GoodOr good={k.good} icon={k.icon} />} n={n} short={k.kind === 'need' && !k.serves} tone={k.kind === 'prestige' ? 'prestige' : 'plain'} tip={k.tip} />;
}

/** D-0637: a cell's faces stay on one row over its art: the most faces whose row fits the cell (a 64 px face, the next ones overlapping
 *  it by 28, a Job icon, the 40 px free slot, the '+n' chip), the rest as '+n' (the card and the Job board hold every one). Pixel
 *  widths from base-grid.css (--cell 192 less the padding; a phone cell is about a third of 390). */
const ROW = { wide: 182, narrow: 100 }, FACE_W = 64, OVERLAP = 28, JOB_W = 26, FREE_W = 44, MORE_W = 32, GROUP_GAP = 4;
function faceBudget(jobs: readonly { n: number; workers: number }[], multi: boolean, row: number): number {
  const total = jobs.reduce((a, j) => a + j.workers, 0);
  const width = (budget: number): number => {
    let left = budget, w = 0;
    for (const j of jobs) {
      if (!j.n) continue;
      const k = Math.min(j.workers, left); left -= k;
      w += (multi ? JOB_W : 0) + (k ? FACE_W + (k - 1) * (FACE_W - OVERLAP) : 0) + (j.n > j.workers ? FREE_W : 0) + GROUP_GAP;
    }
    return w + (budget < total ? MORE_W : 0);
  };
  let b = total;
  while (b > 0 && width(b) > row) b--;
  return b;
}

function Tile({ s, b, cs, send, hit, narrow, plots, plot }: { s: GameState; b: BuildingState; hit?: boolean; narrow: boolean; plots: Plots; plot: number } & Pick<ScreenProps, 'cs' | 'send'>) {
  const away = new Set(awayIds(s)), key = buildingKey(s, b.name);
  const card = findChoice(cs, 'open', c => c.screen === 'building' && c.id === b.name);
  const own = SCREEN_OF[b.name] ? byId(cs, SCREEN_OF[b.name]!) : undefined, door = own ?? card;
  const multi = b.jobs.filter(j => Math.max(j.slots, j.workers.length) > 0).length > 1;
  let budget = faceBudget(b.jobs.map(js => ({ n: Math.max(js.slots, js.workers.length), workers: js.workers.length })), multi, narrow ? ROW.narrow : ROW.wide), hidden = 0;
  const groups = b.jobs.map((js, k) => {
    const n = Math.max(js.slots, js.workers.length), jn = JOBS[b.name]?.[k]?.name ?? 'Job';
    if (!n) return null;
    const shown = js.workers.slice(0, Math.max(0, budget)), free = n - js.workers.length;
    budget -= shown.length; hidden += js.workers.length - shown.length;
    const where = multi ? `${jn} at ${b.name}` : b.name;
    return (
      <span key={k} className="bc-grp">
        {multi && <span className="bc-job" {...tip([jn])}>{jobIcon(b.name, k)}</span>}
        {shown.map(w => <DragSlot key={w} s={s} at={{ building: b.name, job: k, unit: w }} unit={w} away={away.has(w)}
          label={`${unitById(s, w)?.name ?? w}: ${where}${away.has(w) ? ' (away this week)' : ''}. Drag or tap to move`} />)}
        {free > 0 && <DragSlot s={s} at={{ building: b.name, job: k }} free={free} open={card ? () => send(card) : undefined} label={`${free} free ${multi ? `${jn} slot${free > 1 ? 's' : ''}` : `slot${free > 1 ? 's' : ''}`} at ${b.name}`} />}
      </span>
    );
  });
  const badges: BadgeSpec[] = [
    ...(key.idle ? [{ kind: 'idle' as const, tip: ['Idle', key.workers.length ? 'every worker is away' : 'nobody works here'] }] : []),
    // a need not served shows as the output chip's ❗ (its tip names it), no second badge
    ...(key.eff != null ? [{ kind: 'lowEff' as const, tip: ['Efficiency', `${Math.round(key.eff * 100)}%: Prestige short`] }] : []),
  ];
  // research-screen.md "Ties to the Base grid": ▲N when something in its tree can be bought, straight to Research on it
  const up = buildingTree(s, b.name).ready, rs = up ? byId(cs, 'research') : undefined;
  const waste = tileWaste(s, b.name); // D-1154: work past its tiles, a badge that opens the building
  const fx = useRaiseFx(b.name, b.tier); // FT-057
  return (
    <div className={`tile bcell${fx ? ` raise-${fx.phase}` : ''}${hit ? ' evt' : ''}${plots.moving === b.name ? ' moving' : ''}${plots.moving && plots.moving !== b.name ? ' can' : ''}${plots.over === plot && plots.moving !== b.name ? ' over' : ''}`}
      onClick={e => { if (plots.moving) { e.stopPropagation(); plots.drop(plot); } else if (door) send(door); }} data-building={b.name} data-plot={plot}>
      <button type="button" className="pic" data-door={own ? own.id : undefined} onPointerDown={plots.grab(b.name)} onContextMenu={e => { e.preventDefault(); plots.pick(b.name); }}
        {...tip([b.name, 'Drag to another plot to move it (or hold, then tap a plot)', 'show only: a plot changes no number'])}><CellArt name={b.name} tier={b.tier} /></button>
      {fx && <RaiseOverlay fx={fx} />}
      {(badges.length > 0 || rs || waste) && <span className="bc-badges">
        {waste && <button type="button" className="bc-tile" data-testid="tile-need" onClick={e => { e.stopPropagation(); if (card) send(card); }}
          {...tip(['Needs a tile', waste.text, `Open ${b.name}`])}>+ Tile <small>{waste.unused} WP</small></button>}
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

/** The Build palette's one effect chip: what kind of building it is (the key number's icon buildingKey gives it once built). */
function effectChip(name: string): ReactNode {
  const d = BUILDINGS[name], need = NEED_OF[name];
  const t = [name, d?.base.text];
  if (name === 'Dormitory') return <Chip size="sm" icon={RESOURCE_GLYPH.room} text="rooms" tip={t} />;
  if (name === 'Prison') return <Chip size="sm" icon={RESOURCE_GLYPH.cell} text="cells" tip={t} />;
  if (need) return <Chip size="sm" icon={NEED_GLYPH[need] ?? RESOURCE_GLYPH.work} text={`serves ${needName(need)}${(DREADS as readonly string[]).includes(need) ? ' (thralls)' : ''}`} tip={t} />;
  if (d?.category === 'Prestige') return <Chip size="sm" icon={RESOURCE_GLYPH.prestige} text="Prestige" tone="prestige" tip={t} />;
  const goods = d?.base.goods ?? [];
  // D-1103 point 318: a made good says its materials on the card ("from wood"), the text UI's Build line too
  if (goods.length) return <><Chip size="sm" icon={<>{goods.map(g => <GoodIcon key={g} good={g} />)}</>} text={`makes ${goods.join(', ')}`} tip={t} /><RecipeNote rs={nodeRecipes(name, 'build')} /></>;
  const skill = JOBS[name]?.[0]?.skill; // a service building: its Job's skill (what it takes to run it), the role in the tip
  return <Chip size="sm" icon={skill ? <SkillIcon skill={skill} /> : RESOURCE_GLYPH.work} tip={t} />;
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
          const tu = c ? undefined : findChoice(cs, 'buyAndUpgrade', x => x.building === n && x.node == null); // D-1157: short only of stall goods
          const card = <NodeCard key={n} art={buildingImg(n, 1)} title={n} effect={effectChip(n)} cost={items} state={state} c={c} testid={`build-${n}`}
            send={x => { onPick(x); onClose(); }} why={short ? 'Short of the cost' : 'Its research is switched off (Prestige in use)'} />;
          return tu ? <div key={n} className="bpal-topup">{card}<TopUpBtn c={tu} send={x => { onPick(x); onClose(); }} verb="build" /></div> : card;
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

export function BaseGrid({ s, cs, send, act, toast }: ScreenProps) {
  const [building, setBuilding] = useState(false);
  const [at, setAt] = useState<number | null>(null); // the empty plot the palette was opened from
  const narrow = useNarrow();
  const plots = usePlots({ s, act, toast });
  const map = basePlots(s);
  const hitBuildings = new Set(eventBanner(s).map(b => b.target.building)); // D-0406: the banner's building is outlined
  const list = map.flatMap(p => (p.building ? [s.base.buildings[p.building]!] : []));
  const doors = DOORS.flatMap(([id, label, icon]) => { const c = byId(cs, id); return c ? [{ id, label, icon, c }] : []; });
  // what this screen shows: the doors, the cells' own screens and cards, the + plot's research; the rest of the list goes to Rest
  const shown = new Set(['end', 'board', ...doors.map(d => d.id), ...list.flatMap(b => [SCREEN_OF[b.name] ?? '']), ...cs.filter(c => c.cmd.t === 'open' && c.cmd.screen === 'building').map(c => c.id)]);
  return (
    <section className="screen bscreen">
      <div className="bguide"><LibraryGuide s={s} cs={cs} send={send} /></div>
      <p className="note" data-testid="base-biome">🗺️ {baseBiomeLine(s)}</p>
      <div className="bwrap">
        <nav className="bdoors" data-testid="doors" aria-label="Doors">
          {doors.map(d => <span key={d.id} className="door" data-door={d.id}><IconBtn icon={d.icon} tip={[d.label]} c={d.c} send={send}
            badge={d.id === 'unknowns' && s.roster.tickets.length ? s.roster.tickets.length : d.id === 'inventory' ? (s.inv?.stacks ?? []).reduce((n, x) => n + x.n, 0) || undefined : d.id === 'relics' ? s.roster.relics.filter(r => !r.holder).length || undefined : undefined} /></span>)}
          {!relicMenuOpen(s) && <span className="door" data-door="relics-locked" data-testid="relics-locked"><IconBtn icon="🏺" tip={['Relics', relicMenuState(s).state]} why={relicMenuState(s).state} badge={{ kind: 'lock' }} onClick={undefined} /></span>}
          {!inventoryOpen(s) && <span className="door" data-door="inventory-locked" data-testid="inventory-locked"><IconBtn icon="🎒" tip={['Inventory', inventoryLine(s)]} why={inventoryLine(s)} badge={{ kind: 'lock' }} onClick={undefined} /></span>}
        </nav>
        <div className="bmain">
          {!inventoryOpen(s) && (s.inv?.stacks ?? []).some(x => x.n > 0) && <p className="binvlock" data-testid="inventory-lock-line">🎒 {inventoryLine(s)}</p>}
          <div className="bmap" data-testid="map">
            {map.map(p => {
              const b = p.building ? s.base.buildings[p.building] : undefined;
              return b ? <Tile key={b.name} s={s} b={b} cs={cs} send={send} hit={hitBuildings.has(b.name)} narrow={narrow} plots={plots} plot={p.plot} />
                : <EmptyPlot key={`p${p.plot}`} plot={p.plot} plots={plots} onBuild={x => { setAt(x); setBuilding(true); }} />;
            })}
            <PlotCell s={s} cs={cs} send={send} onBuild={() => { setAt(null); setBuilding(true); }} />
          </div>
          <Rest cs={cs} send={send} handled={['build', 'buyAndUpgrade', 'endWeek']} skip={[...shown]} />
        </div>
      </div>
      {(plots.placing || plots.moving) && <div className="bplace" data-testid="placing" role="status">
        <span>{plots.placing ? `🔨 ${(plots.placing.cmd as { building?: string }).building ?? ''}: pick a plot` : `✥ ${plots.moving}: pick a plot`}</span>
        <button type="button" className="btn sm" onClick={plots.cancel}>Cancel</button></div>}
      <BuildPalette s={s} cs={cs} open={building} onClose={() => setBuilding(false)} onPick={c => (at != null ? plots.buildAt(c, at) : plots.build(c))} />
      {plots.ghost}
    </section>
  );
}
