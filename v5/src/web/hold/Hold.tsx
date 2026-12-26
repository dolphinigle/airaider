// The hold (D-1193..D-1207): the base screen as a painted side-on cross-section. The world (scene.ts) sits in a stage that fills the
// window (D-1103 point 913: the five rooms span it; the stock panel and the hero list float over it, App.tsx) with free zoom (wheel and
// -/+, k 0.5..4.5: below 1 the player sees past the floating panels), drag to pan, and a click on a room opens it (D-1103 point 949: its own screen, else its card; a right-click its card) and a click
// on an open slot the build menu. The bottom bar holds the view switches, kept in the prefs: the layer (Rooms; Jobs; Toggles; Build and
// Decorate, BuildLayer.tsx), Painted / Chibi, the foreground level, the labels (All / Titles / Off) and the zoom. Labels and panels are drawn at screen
// size over the world (the --inv counter-scale), so they read at every zoom. The doors, the Library guide and the build menu stay.

import { memo, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import type { Choice, GameState } from '../../engine/types';
import { BuildingIcon } from '../BuildingIcon';
import { awayIds, baseBiome, baseBiomeLine, buildingKey, buildingTree, cellKey, parseCell, eventBanner, inventoryLine, inventoryOpen, noQuestThisWeek, squadLack, relicMenuOpen, relicMenuState, seasonAt, sectorOf, slotOf, tileWaste, type Cell } from '../../engine/index';
import { GoodOr } from '../GoodIcon';
import { byId, findChoice, mercFace, trainingAt, unitById } from '../look';
import { Badge, Chip, IconBtn, Popover, PortraitCard, num, tip, type BadgeSpec } from '../kit';
import { LibraryGuide } from '../screens/common';
import { Rest } from '../screens/parts';
import { BuildMenu, SECTOR_TONE } from '../screens/BuildMenu';
import type { ScreenProps } from '../screens/props';
import { artTier, useHoldData } from './art';
import { RH, RW, fitOf, groundLine, viewAt, type Rect } from './geom';
import { sceneOf, type Art, type Fg, type Item, type Layer } from './scene';
import { Weather, skyOf } from './Backdrop';
import { RoomFx } from './RoomFx';
import { RaiseOverlay, useRaiseFxs, type RaiseFx } from './raise';
import { slotFx } from '../raised';
import { BuildMarks, BuildTray, DecorMarks, DecorTray, useBuild, type BuildWorld } from './BuildLayer';
import { WEEK_END_MS, WeekEnd, beatsOf, useLife, type Beats } from './Life';
import { takeWeekEnd, weekEndWaits } from './life';
import { JobCard } from '../jobs/JobCard';
import { ToggleCard } from './ToggleCard';
import { fitsOf } from '../jobs/model';
import { clearPick, openJobsView } from '../jobs/pick';
import { useTrayDrag } from '../tray/drag';
import './hold.css';
import '../screens/inventory.css';

export type Labels = 'all' | 'titles' | 'off';
export interface HoldView { layer: Layer; art: Art; fg: Fg; labels: Labels }
const VIEW: HoldView = { layer: 'rooms', art: 'painted', fg: 'full', labels: 'all' };

/** The doors with no room of their own (ui-language.md: names in the tips). */
const DOORS: [string, string, string][] = [
  ['board', 'Quests', '⚔️'], ['weekplan', 'Week plan', '📋'], ['jobs', 'Jobs', '🧰'], ['roster', 'Roster', '👥'], ['unknowns', 'Unknowns', '❔'], ['inventory', 'Inventory', '🎒'], ['relics', 'Relics', '🏺'], ['needs', 'Morale', '🙂'], ['terror', 'Terror', '⛓'], ['stock', 'Stock', '📦'], ['prestige', 'Prestige', '◆'], ['map', 'World map', '🗺️'], ['paper', 'News: the week\'s paper', '📰'], // D-1103 point 936: the paper reread from the hold
  ['market', 'Market', '🛒'], // D-1103 point 1440 (the designer: "market should have a shortcut ... the one next to the news"): once it stands
];
/** A building that owns a screen opens it (the base screen's listed open choice); its card is the second door. */
const SCREEN_OF: Record<string, string> = {
  Market: 'market', Dormitory: 'dorm', Prison: 'cells', 'Training Ground': 'training', 'Contracts Office': 'contracts', "Broker's Hall": 'broker', 'Training Pit': 'pit',
};
const OPEN_NAME = (floor: number): string => (floor > 0 ? 'Foundation' : floor === 0 ? 'Open lot' : 'Dug room');
const KMIN = 0.5, KMAX = 4.5; // the zoom's limits (k 1 is the fit; point 913: zoom out to see under the floating panels)

/** A display-only switch from the page's address (?tier=1..6 paints every room in one tier; ?season=1..4), for reviewing the art. */
const dev = (k: string, max: number): number | undefined => {
  try { const v = Number(new URLSearchParams(location.search).get(k)); return Number.isInteger(v) && v >= 1 && v <= max ? v : undefined; } catch { return undefined; }
};
const box = (r: Rect): CSSProperties => ({ left: r.x, top: r.y, width: r.w, height: r.h });

/** The output chip (ui-language.md section 6): this week's projection in the building's own unit, buildingKey's tip. */
function OutputChip({ s, name }: { s: GameState; name: string }) {
  const k = buildingKey(s, name);
  if (k.kind === 'none') return null;
  const n = k.kind === 'need' ? (k.serves ? '✓' : '❗') : k.kind === 'housing' ? `${k.value}/${k.cap ?? k.slots}` : num(k.value);
  return <Chip size="sm" icon={<GoodOr good={k.good} icon={k.icon} />} n={n} short={k.kind === 'need' && !k.serves} tone={k.kind === 'prestige' ? 'prestige' : 'plain'} tip={k.tip} />;
}

/** A picture with its fallback (the old square building art), hidden when both are missing. */
function HImg({ src, fb, className, style, k }: { src?: string; fb?: string; className?: string; style?: CSSProperties; k?: string }) {
  const [at, setAt] = useState(0); // 0 its own, 1 the fallback, 2 hidden
  useEffect(() => setAt(0), [src]);
  const url = at === 0 ? src : at === 1 ? fb : undefined;
  if (!url) return null;
  return <img className={className} style={style} data-k={k} src={url} alt="" draggable={false} onError={() => setAt(a => (a === 0 && fb ? 1 : 2))} />;
}

/** A room's animation: its building's, or an open slot's (raised.ts slotFx). */
const fxOf = (fx: Record<string, RaiseFx>, it: Item): RaiseFx | undefined => (it.name ? fx[it.name] : it.name === '' ? fx[slotFx(`${it.col},${it.floor}`)] : undefined);

/** One draw item. Rooms carry data-cell (and data-building) for the click; everything else takes no pointer. */
function Draw({ it, fx, hit }: { it: Item; fx?: RaiseFx; hit?: boolean }) {
  const r = it.rect;
  if (it.name !== undefined) {
    const chibi = it.cls.includes('chibi'), cls = `h${it.cls}${fx ? ` raise-${fx.phase}` : ''}${hit ? ' evt' : ''}`;
    const tone = it.name && chibi ? { ['--c' as string]: SECTOR_TONE[sectorOf(it.name)] } : {};
    if (it.cls.startsWith('decor')) return <HImg k={it.key} className="hdecor fg" src={it.src} fb={it.fb} style={{ left: r.x, top: r.y, height: r.h, opacity: it.opacity }} />;
    return <div className={cls} data-k={it.key} data-cell={`${it.col},${it.floor}`} data-building={it.name || undefined} data-door={it.name ? SCREEN_OF[it.name] : undefined} style={{ ...box(r), ...tone }}>
      {it.src && <HImg className={chibi ? 'ico' : undefined} src={it.src} fb={it.fb} />}</div>;
  }
  if (it.strip) return <div className={`h${it.cls}`} data-k={it.key} style={{ ...box(r), backgroundImage: it.src ? `url(${it.src})` : undefined, backgroundPosition: it.strip.replace(/ repeat-x$/, ''), backgroundRepeat: it.strip.endsWith('repeat-x') ? 'repeat-x' : 'no-repeat' }} />;
  if (!it.src) return <div className={`h${it.cls.split(' ').join(' h')}`} data-k={it.key} style={box(r)} />;
  if (it.mid) return <HImg k={it.key} className={`h${it.cls.split(' ')[0]} mid${it.flip ? ' flip' : ''}`} src={it.src} fb={it.fb} style={{ left: r.x, top: r.y, height: r.h, opacity: it.opacity }} />;
  return <HImg k={it.key} className={`h${it.cls.split(' ').join(' h')}`} src={it.src} fb={it.fb} style={{ ...box(r), opacity: it.opacity }} />;
}

/** The world's picture: the land, the weather, the rooms with their particles, then the parts in front (D-1205's order). Pure display. */
export const World = memo(function World({ items, ground, w, season, painted, fx, hits, sources, posts, walkers }: {
  items: Item[]; ground: number; w: number; season: number; painted: boolean; fx: Record<string, RaiseFx>; hits: Set<string>; sources: ReturnType<typeof useHoldData>['particles'];
  posts: ReactNode; walkers: ReactNode; // the life layer (Life.tsx): workers after the rooms, walkers after the stairs
}) {
  const pano = items.filter(i => i.cls.startsWith('pano')), rest = items.filter(i => !i.cls.startsWith('pano'));
  const rooms = rest.filter(i => i.layer <= 1), mid = rest.filter(i => i.layer > 1 && i.layer <= 6), front = rest.filter(i => i.layer > 6);
  const fxBoxes = painted ? [...pano.filter(i => !i.flip), ...items.filter(i => i.cls === 'room')].flatMap(i => (i.src ? [{ key: i.key, rect: i.rect, src: i.src }] : [])) : [];
  return <>
    {pano.map(i => <Draw key={i.key} it={i} />)}
    {painted && <Weather season={season} w={w} ground={ground} />}
    {rooms.map(i => <Draw key={i.key} it={i} fx={fxOf(fx, i)} hit={!!i.name && hits.has(i.name)} />)}
    <RoomFx boxes={fxBoxes} sources={sources} />
    {posts}
    {mid.map(i => <Draw key={i.key} it={i} />)}
    {walkers}
    {front.map(i => <Draw key={i.key} it={i} />)}
  </>;
});

/** The labels over one room, at screen size: the plate (Titles), the Rooms layer's own labels (All), the build animation. */
function RoomLabel({ s, cs, send, it, chibi, fx }: Pick<ScreenProps, 's' | 'cs' | 'send'> & { it: Item; chibi: boolean; fx?: RaiseFx }) {
  const name = it.name!, b = name ? s.base.buildings[name] : undefined, r = it.rect;
  const style: CSSProperties = { left: r.x, top: r.y, width: `calc(${RW}px * var(--s))`, height: `calc(${RH}px * var(--s))` };
  if (!b) return chibi ? (fx ? <div className="hlab chibi" style={style}><RaiseOverlay fx={fx} /></div> : null)
    : <div className="hlab" style={style}>{fx && <RaiseOverlay fx={fx} />}<span className="hplate open"><span>{OPEN_NAME(it.floor!)}</span><small>open</small></span></div>;
  const key = buildingKey(s, name);
  const up = buildingTree(s, name).ready, rs = up ? findChoice(cs, 'open', x => x.screen === 'research' && x.id === name) : undefined;
  const card = findChoice(cs, 'open', c => c.screen === 'building' && c.id === name), waste = tileWaste(s, name);
  const badges: BadgeSpec[] = [
    ...(key.idle ? [{ kind: 'idle' as const, tip: ['Idle', key.workers.length ? 'every worker is away' : 'nobody works here'] }] : []),
    ...(key.eff != null ? [{ kind: 'lowEff' as const, tip: ['Efficiency', `${Math.round(key.eff * 100)}%: Prestige short`] }] : []),
    ...(key.short ? [{ kind: 'short' as const, tip: ['Not served', key.short] }] : []),
  ];
  const marks = (badges.length > 0 || rs || waste) && <span className="hix hix-br">
    {waste && <button type="button" className="hbadge tile" data-testid="tile-need" onClick={() => card && send(card)} {...tip(['Needs a tile', waste.text, `Open ${name}`])}>+ Tile <small>{waste.unused} WP</small></button>}
    {rs && <button type="button" className="hbadge up" data-testid="tile-up" onClick={() => send(rs)} {...tip(['Upgrades', `▲${up} can be bought now`, 'Open its upgrades'])}>▲{up}</button>}
    {badges.map(x => <Badge key={x.kind} kind={x.kind} tip={x.tip} />)}</span>;
  const tier = it.tier ?? b.tier;
  if (chibi) {
    const away = new Set([...awayIds(s), ...trainingAt(s).keys()]), faces = b.jobs.flatMap(j => j.workers).map(id => unitById(s, id)).filter(m => !!m);
    return <div className="hlab chibi" data-building={name} data-cell={`${it.col},${it.floor}`} style={style}>
      {fx && <RaiseOverlay fx={fx} />}
      <span className="hcb">
        <span className="hplate"><span><BuildingIcon name={name} tier={tier} />{name}</span></span>
        <span className="hix"><OutputChip s={s} name={name} /></span>
        {faces.length > 0 && <span className="hix htok">{faces.map(m => { const f = mercFace(m); return <span key={m.id} className={`tok${away.has(m.id) ? ' away' : ''}${m.thrall ? ' thrall' : ''}`} {...tip([m.name])}>{f ? <img src={f} alt="" /> : m.name.charAt(0)}</span>; })}</span>}
        {marks}
      </span>
    </div>;
  }
  return <div className="hlab" data-building={name} data-cell={`${it.col},${it.floor}`} style={style}>
    {fx && <RaiseOverlay fx={fx} />}
    <span className="hplate"><span><BuildingIcon name={name} tier={tier} />{name}</span></span>
    {marks}
    <span className="hix hix-bl"><OutputChip s={s} name={name} /></span>
  </div>;
}

/** A segmented switch of the bottom bar. */
function Seg<T extends string>({ label, value, items, onPick, testid }: { label: string; value: T; items: [T, ReactNode, string?][]; onPick: (v: T) => void; testid: string }) {
  return <span className="hseg" role="group" aria-label={label} data-testid={testid}>
    <span className="hseg-l">{label}</span>
    {items.map(([v, text, why]) => <button key={v} type="button" data-v={v} aria-pressed={v === value} disabled={!!why} className={v === value ? 'on' : undefined}
      {...(why ? tip([String(label), why]) : {})} onClick={() => onPick(v)}>{text}</button>)}
  </span>;
}

type Cam = { k: number; fx: number; fy: number; anim?: boolean };

export function Hold({ s, cs, send, act, toast, prefs, setPrefs, onLast }: ScreenProps) {
  const v: HoldView = { ...VIEW, ...prefs.hold };
  const set = <K extends keyof HoldView>(k: K, x: HoldView[K]): void => setPrefs(p => ({ ...p, hold: { ...VIEW, ...p.hold, [k]: x } }));
  const season = dev('season', 4) ?? seasonAt(s, s.week).index + 1, tier = dev('tier', 6), biome = baseBiome(s);
  const data = useHoldData(), painted = v.art === 'painted', building = v.layer === 'build', decorating = v.layer === 'decor';
  const world = useRef<BuildWorld>({ fr: { top: 0, bot: 0, w: 0, h: 0, hw: 0 }, items: [], toWorld: () => ({ x: 0, y: 0, inside: false }) });
  const bm = useBuild({ s, act, toast, world, mode: building ? 'build' : decorating ? 'decor' : null });
  const { frame: fr, items } = useMemo(() => sceneOf(bm.view, { art: v.art, fg: v.fg, layer: v.layer, season, biome, tier, anchors: data.anchors }), [bm.view, v.art, v.fg, v.layer, season, biome, tier, data.anchors]);
  const rooms = items.filter(i => i.name !== undefined && i.layer === 1);
  const fx = useRaiseFxs(useMemo(() => [...Object.values(s.base.buildings).map(b => [b.name, b.tier] as [string, number]),
    ...Object.entries(s.base.hold.slots).flatMap(([k, v]) => (v === '' ? [[slotFx(k), 1] as [string, number]] : []))], [s]));
  const hits = useMemo(() => new Set(eventBanner(s).map(b => b.target.building).filter((x): x is string => !!x)), [s]); // D-0406
  // D-1103 point 917 (D-1198): the Jobs layer is the jobs board on the rooms: each room with a Job carries its card (jobs/JobCard.tsx),
  // the right panel turns into the jobs panel, a held unit lights where it fits
  const jobsOn = v.layer === 'jobs', d = useTrayDrag();
  useEffect(() => (jobsOn ? openJobsView() : undefined), [jobsOn]);
  useEffect(() => { if (!jobsOn) return; const k = (e: KeyboardEvent): void => { if (e.key === 'Escape') clearPick(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [jobsOn]);
  // point 921, the designer: "if you drag a merc in base menu it should automatically switch to job layer": a unit picked up on the
  // Rooms, Build or Decorate layer (a drag, or a click's pick) switches the layer to Jobs, where its places light
  const picked = d.mode?.kind === 'job' && !!d.hold;
  useEffect(() => { if (picked && !jobsOn) set('layer', 'jobs'); }, [picked]); // eslint-disable-line react-hooks/exhaustive-deps
  const heldU = jobsOn && d.mode?.kind === 'job' && d.hold ? d.hold.unit : null;
  const fits = useMemo(() => (heldU ? fitsOf(s, d.plans, heldU) : []), [s, d.plans, heldU]);
  const jobFit = new Map(fits.map(f => [f.building, f])), bestB = fits[0] && fits[0].gain > 0 ? fits[0].building : null;

  // the camera: the zoom k over the fit, and the world point at the stage's centre
  const stage = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = stage.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el); setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);
  // point 913: the floating panels (App.tsx's stock panel and hero list) stay within the stage's height, the Build or Decorate tray's included
  useEffect(() => { if (size.h) document.documentElement.style.setProperty('--stage-h', `${size.h}px`); }, [size.h]);
  useEffect(() => () => { document.documentElement.style.removeProperty('--stage-h'); }, []);
  const fit = fitOf(fr, size.w, size.h); // the hold's own width
  const [cam, setCam] = useState<Cam>(() => ({ k: 1, fx: fr.hw / 2, fy: fr.h / 2 })); // opens on the hold's middle (a world lower than the stage: its ground at the bottom)
  const place = (c: Cam): { S: number; tx: number; ty: number } => {
    const S = fit * c.k;
    return { S, ...viewAt(fr, size.w, size.h, S, c.fx, c.fy, false) };
  };
  const held = (c: Cam): Cam => { const p = place(c); return { ...c, fx: (size.w / 2 - p.tx) / (p.S || 1), fy: (size.h / 2 - p.ty) / (p.S || 1) }; };
  const geo = useRef({ place, held, fit }); geo.current = { place, held, fit };
  // D-1103 point 918, the designer: "the view for base should by default show one layer of ground underneath": the opening view's bottom
  // edge is one room's height below the ground line (the first floor underground), once the stage has its size
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current || !size.w || !size.h || !fit) return;
    opened.current = true;
    setCam(c => geo.current.held({ ...c, fy: groundLine(fr) + RH - size.h / 2 / fit }));
  }, [size.w, size.h, fit, fr]);
  const zoomAt = (mx: number, my: number, by: number, anim = false): void => setCam(c => {
    const g = geo.current, p = g.place(c), k = Math.min(Math.max(KMAX, c.k), Math.max(Math.min(KMIN, c.k), c.k * by)), S = g.fit * k;
    if (!S || !p.S) return c;
    const wx = (mx - p.tx) / p.S, wy = (my - p.ty) / p.S;
    return g.held({ k, fx: wx + (size.w / 2 - mx) / S, fy: wy + (size.h / 2 - my) / S, anim });
  });
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const wheel = (e: WheelEvent): void => { e.preventDefault(); const r = el.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * 0.0015)); };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  });
  // drag to pan (past 4 px; the click that ends a drag is swallowed)
  // the life layer (Life.tsx): painted only, on every layer, the Jobs layer's cards in front (point 918); breaks on the Rooms and Jobs layers at the full view
  const worldEl = useRef<HTMLDivElement | null>(null);
  const life = useLife({ s, fr, items, on: painted, breaks: !building && !decorating && cam.k <= 1.001, root: worldEl });
  const drag = useRef<{ x: number; y: number; c: Cam; moved: boolean; mid?: boolean } | null>(null);
  const down = (e: RPointerEvent<HTMLDivElement>): void => {
    // D-1103 point 944, the designer: "need to be able to drag base by mid click hold so i can use it in like the job layer": the middle
    // button pans from anywhere on the stage (over a Job card, a seat, or a room in the Build layer too), and never picks or clicks anything
    if (e.button === 1 && !(e.target as HTMLElement).closest('.hui')) { e.preventDefault(); drag.current = { x: e.clientX, y: e.clientY, c: cam, moved: false, mid: true }; return; }
    if (e.button !== 0 || (e.target as HTMLElement).closest('.hui, button, .jc-seat')) return; // a seat's face is picked up, not panned
    if (bm.down(e)) return; // Build: a room drags instead of the view; Decorate: a decoration or a stair (D-1103 point 1226)
    drag.current = { x: e.clientX, y: e.clientY, c: cam, moved: false };
  };
  const move = (e: RPointerEvent<HTMLDivElement>): void => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    if (!d.moved) { d.moved = true; stage.current?.setPointerCapture?.(e.pointerId); }
    const S = fit * d.c.k || 1;
    setCam(geo.current.held({ k: d.c.k, fx: d.c.fx - dx / S, fy: d.c.fy - dy / S }));
  };
  const up = (): void => { const d = drag.current; drag.current = null; if (d?.moved && !d.mid) skipClick.current = true; }; // a middle press ends with no click
  const skipClick = useRef(false);
  const cellAt = (e: MouseEvent<HTMLDivElement>): { at?: string; it?: Item } => {
    const at = (e.target as HTMLElement).closest('[data-cell]')?.getAttribute('data-cell') ?? undefined;
    return { at, it: at ? rooms.find(i => `${i.col},${i.floor}` === at) : undefined };
  };
  // D-1103 point 918, the designer: "clicking a room should open the room details" and "clicking an open slot should go to build menu";
  // point 931: from every layer (a room, or its Jobs-layer card); point 949, the designer: "just switch most to single click. if player
  // want to zoom they can just zoom manually. click should SELECT it like most games": on the Rooms layer one click opens the room's
  // door (its own screen, else its card) or, on an open slot, the build menu; no fly-in. The Jobs layer's click picks its card (and
  // drops a held merc), so a double click opens the room there; the Build and Decorate layers' clicks are their own (the marks' buttons)
  const openAt = (e: MouseEvent<HTMLDivElement>): void => {
    const t = e.target as HTMLElement;
    if (t.closest('.hui, button, .jc-seat')) return; // a seat's face is picked up, not opened
    const { at, it } = cellAt(e), name = t.closest('[data-building]')?.getAttribute('data-building') ?? it?.name, door = name ? doorOf(cs, name) : undefined;
    if (door) { send(door); return; }
    if (at && !it?.name && s.base.hold.slots[at] === '') setMenu({ at: parseCell(at) });
  };
  const click = (e: MouseEvent<HTMLDivElement>): void => {
    if (skipClick.current) { skipClick.current = false; e.stopPropagation(); return; } // a pan's end: not a click (a held merc stays held, point 932)
    if (v.layer === 'rooms') openAt(e);
  };
  const dbl = (e: MouseEvent<HTMLDivElement>): void => { if (v.layer !== 'rooms') openAt(e); };
  /** a right-click on a room with its own screen (the Market, the Dormitory, ...) opens its building card instead (a
   *  face's right-click, its unit card, stops before it) */
  const menuAt = (e: MouseEvent<HTMLDivElement>): void => {
    const t = e.target as HTMLElement;
    if (t.closest('.hui, button')) return;
    const name = t.closest('[data-building]')?.getAttribute('data-building') ?? cellAt(e).it?.name;
    const card = name ? findChoice(cs, 'open', c => c.screen === 'building' && c.id === name) : undefined;
    if (card) { e.preventDefault(); send(card); }
  };

  const p = place(cam);
  world.current = { fr, items, toWorld: (cx, cy) => {
    const r = stage.current?.getBoundingClientRect(), S = p.S || 1;
    return r ? { x: (cx - r.left - p.tx) / S, y: (cy - r.top - p.ty) / S, inside: cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom } : { x: 0, y: 0, inside: false };
  } };
  // D-1200's beats after the quest (point 919): the first time the hold is in view in a later week (no popup over it: the week's
  // headline, the paper, a lootbox), it plays the week that ended (App.tsx marks it)
  const [beats, setBeats] = useState<Beats | null>(null);
  const beatsNow = useRef<(before: GameState) => Beats>(() => ({ morale: [], levels: [] }));
  beatsNow.current = before => beatsOf(before, s, fr, life.bodies);
  useEffect(() => {
    if (!weekEndWaits(s) || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      if (document.querySelector('[aria-modal="true"]')) return;
      window.clearInterval(id);
      const before = takeWeekEnd(s);
      if (!before) return;
      setBeats(beatsNow.current(before));
      window.setTimeout(() => setBeats(null), WEEK_END_MS); // not cleared on unmount: a cosmetic reset
    }, 250);
    return () => window.clearInterval(id);
  }, [s.week, s.phase]); // eslint-disable-line react-hooks/exhaustive-deps
  const par = Math.max(-fr.hw * 0.05, Math.min(fr.hw * 0.05, ((size.w / 2 - p.tx) / (p.S || 1) - fr.hw / 2) * 0.3));
  const [menu, setMenu] = useState<{ at?: Cell } | null>(null); // the build menu, for an open slot ("+ Build here") or the first that fits
  /** "+ Build here": the listed build (or buy and build), then the move from the slot it landed in to the chosen one (free). */
  const buildHere = (at: Cell) => (c: Choice): void => {
    const r = act(c.cmd);
    if (!r) return;
    toast(r.events, s, r.state); // the gold and goods it cost, as a build from the menu shows them
    // the slot the build (or D-1103 point 930's another room of a Dormitory or Prison) took: the one that was open and is not now
    const from = Object.entries(r.state.base.hold.slots).find(([k, v]) => v && !s.base.hold.slots[k])?.[0];
    if (from && from !== cellKey(at)) { const m = act({ t: 'move', from, to: cellKey(at) }); if (m) toast(m.events.filter(e => e.t === 'error')); }
  };
  const doors = DOORS.flatMap(([id, label, icon]) => { const c = byId(cs, id); return c ? [{ id, label, icon, c }] : []; });
  const names = Object.keys(s.base.buildings);
  const shown = new Set(['end', 'board', ...doors.map(d => d.id), ...names.map(n => SCREEN_OF[n] ?? ''), ...cs.filter(c => c.cmd.t === 'open' && (c.cmd.screen === 'building' || c.cmd.screen === 'research')).map(c => c.id)]);
  const builds = cs.filter(c => c.cmd.t === 'build' || (c.cmd.t === 'buy' && c.group === 'build')).length; // D-1103 point 930: another room counts
  return (
    <section className="screen hold" data-testid="hold" data-art={v.art} data-lab={v.labels} data-layer={v.layer} data-fg={v.fg} data-zoom={cam.k > 1.001 ? 'in' : cam.k < 0.999 ? 'out' : undefined}>
      <div className="hfill">
      <div className="hstage" ref={stage} style={{ background: skyOf(season) }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={click} onDoubleClick={dbl} onContextMenu={menuAt}>
        <div className={`hworld${cam.anim ? ' anim' : ''}`} data-testid="hold-world" ref={worldEl}
          style={{ width: fr.w, height: fr.h, transform: `translate(${p.tx}px, ${p.ty}px) scale(${p.S})`, ['--s' as string]: p.S || 1, ['--inv' as string]: 1 / (p.S || 1), ['--par' as string]: `${par}px` }}>
          <World items={items} ground={groundLine(fr)} w={fr.w} season={season} painted={painted} fx={fx} hits={hits} sources={data.particles} posts={life.posts} walkers={life.walkers} />
          {rooms.map(it => {
            const b = jobsOn && it.name ? s.base.buildings[it.name] : undefined;
            if (b?.jobs.length) return <div key={it.key} className="hjob" data-building={b.name} style={{ left: it.rect.x, top: it.rect.y, width: `calc(${RW}px * var(--s))`, height: `calc(${RH}px * var(--s))` }}>
              <JobCard s={s} b={b} look="hold" fit={jobFit.get(b.name)} best={bestB === b.name} guard={() => skipClick.current} /></div>;
            if (v.layer === 'toggles' && it.name && s.base.buildings[it.name]) return <div key={it.key} className="htog" data-building={it.name} style={{ left: it.rect.x, top: it.rect.y, width: `calc(${RW}px * var(--s))`, height: `calc(${RH}px * var(--s))` }}>
              <ToggleCard s={s} cs={cs} send={send} name={it.name} /></div>; // D-1103 point 952: the Toggles layer
            return <RoomLabel key={it.key} s={s} cs={cs} send={send} it={it} chibi={!painted} fx={fxOf(fx, it)} />;
          })}
          {beats && <WeekEnd b={beats} />}
          {building && <BuildMarks s={s} cs={cs} send={send} run={cmd => { const r = act(cmd); if (r) toast(r.events); }} fr={fr} drag={bm.drag} onHere={at => setMenu({ at })} />}
          {decorating && <DecorMarks items={items} names={v.labels === 'all'} />}
        </div>
        <nav className="hdoors hui" data-testid="doors" aria-label="Doors">
          {doors.map(d => <span key={d.id} className="door" data-door={d.id}><IconBtn icon={d.icon} tip={[d.label]} c={d.c} send={send}
            badge={d.id === 'board' && noQuestThisWeek(s) ? { kind: 'warn', tip: ['Nobody on a quest this week', s.quest.plan.quest ? squadLack(s, s.quest.board.find(x => x.id === s.quest.plan.quest)?.size ?? 0) ?? '' : 'no quest picked', 'Open the board'] } : d.id === 'unknowns' && s.roster.tickets.length ? s.roster.tickets.length : d.id === 'inventory' ? (s.inv?.stacks ?? []).reduce((n, x) => n + x.n, 0) || undefined : d.id === 'relics' ? s.roster.relics.filter(r => !r.holder).length || undefined : undefined} /></span>)}
          {onLast && <span className="door" data-door="last" data-testid="door-last-report"><IconBtn icon="📜" tip={['Last week', `Reread the week ${s.report?.week ?? ''} end-of-week report`]} onClick={onLast} /></span>}{/* D-1103 point 1312 (the designer: "i still dont see it from the menu above, ie the world map, news, etc") */}
          {!relicMenuOpen(s) && <span className="door" data-door="relics-locked" data-testid="relics-locked"><IconBtn icon="🏺" tip={['Relics', relicMenuState(s).state]} why={relicMenuState(s).state} badge={{ kind: 'lock' }} onClick={undefined} /></span>}
          {!inventoryOpen(s) && <span className="door" data-door="inventory-locked" data-testid="inventory-locked"><IconBtn icon="🎒" tip={['Inventory', inventoryLine(s)]} why={inventoryLine(s)} badge={{ kind: 'lock' }} onClick={undefined} /></span>}
        </nav>
        <div className="hguide hui"><LibraryGuide s={s} cs={cs} send={send} /></div>
      </div>
      {building && <BuildTray onDone={() => set('layer', 'rooms')} />}
      {decorating && <DecorTray s={s} chibi={!painted} grab={bm.grab} onDone={() => set('layer', 'rooms')} />}
      <div className="hbar" data-testid="hold-bar">
        <Seg label="Layer" testid="hold-layer" value={v.layer} onPick={x => set('layer', x)} items={[['rooms', '🏠 Rooms'], ['jobs', '👥 Jobs'], ['toggles', '🎛️ Toggles'], ['build', '🔨 Build'], ['decor', '🏆 Decorate']]} />
        <Seg label="Art" testid="hold-art" value={v.art} onPick={x => set('art', x)} items={[['painted', 'Painted'], ['chibi', 'Chibi']]} />
        <Seg label="Front" testid="hold-fg" value={v.fg} onPick={x => set('fg', x)} items={[['full', 'Full'], ['stairs', 'Faded stairs only'], ['faded', 'Faded'], ['hidden', 'Hidden']]} />
        <Seg label="Labels" testid="hold-labels" value={v.labels} onPick={x => set('labels', x)} items={[['all', 'All'], ['titles', 'Titles'], ['off', 'Off']]} />
        <span className="hseg" role="group" aria-label="Zoom">
          <button type="button" data-testid="zoom-out" {...tip(['Zoom out'])} disabled={cam.k <= KMIN + 0.001} onClick={() => zoomAt(size.w / 2, size.h / 2, 0.8, true)}>−</button>
          <button type="button" data-testid="zoom-in" {...tip(['Zoom in'])} disabled={cam.k >= KMAX - 0.001} onClick={() => zoomAt(size.w / 2, size.h / 2, 1.25, true)}>+</button>
        </span>
        <MoreBtn>{/* D-1103 point 1174 (the designer: "make base screen not scrollable down"): what sat under the hold */}
          {!inventoryOpen(s) && (s.inv?.stacks ?? []).some(x => x.n > 0) && <p className="binvlock" data-testid="inventory-lock-line">🎒 {inventoryLine(s)}</p>}
          <p className="note" data-testid="base-biome">🗺️ {baseBiomeLine(s)}</p>
          <Rest cs={cs} send={send} handled={['build', 'buyAndUpgrade', 'endWeek', 'toggle']} skip={[...shown]} open />
        </MoreBtn>
        <button type="button" className="btn go hnew" data-testid="build-open" onClick={() => setMenu({})} {...tip(['New building', builds ? `${builds} affordable now` : 'nothing affordable yet'])}>
          🏗️ New building{builds > 0 && <span className="hcount">{builds}</span>}</button>
      </div>
      </div>
      <BuildMenu s={s} cs={cs} send={send} open={!!menu} at={menu?.at} onClose={() => setMenu(null)} onPick={menu?.at ? buildHere(menu.at) : send} />
    </section>
  );
}

/** D-1103 point 1174: the hold bar's ⋯ More: the base's notes and the actions no widget draws (text parity), in a popover, so the base never scrolls. */
function MoreBtn({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false), at = useRef<HTMLSpanElement>(null);
  return <span ref={at}><button type="button" className="btn small" data-testid="hold-more" onClick={() => setOpen(o => !o)} {...tip(['More', 'notes and other actions'])}>⋯ More</button>
    <Popover anchor={at} open={open} onClose={() => setOpen(false)} title="More" testid="hold-more-pop"><div className="hmore">{children}</div></Popover></span>;
}

/** A room's door: its own screen (the Market, the Dormitory, ...), else its building card. */
const doorOf = (cs: Choice[], name: string): Choice | undefined =>
  (SCREEN_OF[name] ? byId(cs, SCREEN_OF[name]!) : undefined) ?? findChoice(cs, 'open', c => c.screen === 'building' && c.id === name);

