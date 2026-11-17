// PortraitCard and Slot (ui-language.md section 3): the unit token and the portrait-sized socket. Display only: the face is look.ts's
// mercImg (as Face), the frame colour the unit's best star tier (the engine's unitStar, icons.css's five tier colours), and every
// bar is an engine value passed in (hp and its max, xpBar, a levelGate), never computed here.

import { createContext, useContext, useRef, useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import type { Choice, Merc } from '../../engine/types';
import { skillGlyph, starCap, starColor, starTier, supported, unitStar, type LevelGate } from '../../engine/index';
import type { SkillName } from '../../engine/data/content';
import { initials, mercImg } from '../look';
import { StarRow, tierOf } from '../icons';
import { tip, type TipLines } from './tip';
import { Badge, type BadgeKind } from './badges';
import { Gauge } from './meters';
import { num } from './chips';
import './kit.css';

type Send = (c: Choice) => void;
export type PortraitSize = 'xs' | 'sm' | 'md' | 'lg';

// ------------------------------------------------------------ the unit card popup's door (D-0545)

/** The unit card popup (the app shell's UnitCardHost holds it; null outside the game: the start screen, the kit gallery). */
export interface UnitCardApi { openUnit: (id: string) => void; zoomUnit?: (id: string) => void; openId?: string | null } // D-0609: zoomUnit opens the splash zoom; openId: the unit whose card is open (the run pauses under it)
export const UnitCardContext = createContext<UnitCardApi | null>(null);
/** `openUnit(id)` shows that unit's card over the current screen (a no-op outside the game). */
export function useUnitCard(): UnitCardApi { return useContext(UnitCardContext) ?? NO_CARD; }
const NO_CARD: UnitCardApi = { openUnit: () => undefined };
/** True inside a Slot that has its own press (assign, pick up, switch): a face there opens its card on right-click or hold only. */
const InAction = createContext(false);
/** The tip line a face with its own press adds (D-0545). */
export const CARD_HINT = 'right-click or hold: card';
const LONG_MS = 500, SLOP = 8;
/** An interactive element around `el` (not `el` itself): its press owns the click. */
const actionAbove = (el: HTMLElement): boolean => !!el.parentElement?.closest('button, a[href], [role="button"]');

/** A press-and-hold on touch (and a right-click) opens the card; the click a hold ends with is swallowed, so the face's own press
 * (or its slot's) does not also run. Movement past SLOP (a drag) cancels it. */
function useCardPress(open: (() => void) | null, holdToo: boolean) {
  const t = useRef(0);
  if (!open) return {};
  const swallow = (): void => {
    const eat = (c: MouseEvent): void => { c.stopPropagation(); c.preventDefault(); };
    window.addEventListener('click', eat, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', eat, { capture: true }), 600);
  };
  return {
    onContextMenu: (e: ReactMouseEvent) => { e.preventDefault(); e.stopPropagation(); clearTimeout(t.current); open(); },
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
        if (e.pointerType !== 'touch' || (!holdToo && !actionAbove(e.currentTarget))) return; // a plain face opens on its tap
        const x0 = e.clientX, y0 = e.clientY, id = e.pointerId;
        const stop = (): void => { clearTimeout(t.current); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', stop); window.removeEventListener('pointercancel', stop); };
        const move = (ev: PointerEvent): void => { if (ev.pointerId === id && Math.hypot(ev.clientX - x0, ev.clientY - y0) > SLOP) stop(); };
        clearTimeout(t.current);
        t.current = window.setTimeout(() => { stop(); swallow(); open(); }, LONG_MS);
        window.addEventListener('pointermove', move); window.addEventListener('pointerup', stop); window.addEventListener('pointercancel', stop);
    },
  };
}

/** A corner badge on a card or a slot. */
export interface BadgeSpec { kind: BadgeKind; n?: number; tip?: string[] }
/** The thin bars under a face: engine values as they come (maxHp's max, xpBar, levelGate). */
export interface PortraitBars {
  hp?: { hp: number; max: number };
  xp?: { xp: number; need: number | null };
  morale?: Pick<LevelGate, 'morale' | 'need' | 'projected'>;  // a merc's Morale: the next level's need as the tick, this week's projection as the ghost
  terror?: Pick<LevelGate, 'morale' | 'need' | 'projected'>;  // a thrall's Terror, the same gate
}

/** The Morale (Terror) bar's display scale: the tick stands inside the bar, at 80% when the need is the largest number. Display only. */
const gateMax = (g: Pick<LevelGate, 'morale' | 'need' | 'projected'>): number => Math.max(1, g.need ?? 0, g.morale, g.projected) * 1.25;

function Bars({ b }: { b: PortraitBars }) {
  const gate = (g: NonNullable<PortraitBars['morale']>, stat: 'Morale' | 'Terror') => (
    <Gauge size="sm" tone={stat === 'Morale' ? 'morale' : 'terror'} value={g.morale} max={gateMax(g)} ghost={g.projected} target={g.need ?? undefined}
      tip={[stat, `now ${num(g.morale)}, after this week ${num(g.projected)}`, g.need != null ? `the next level needs ${num(g.need)}` : 'top level']} />
  );
  return (
    <span className="k-pc-bars">
      {b.hp && <Gauge size="sm" tone="hp" value={b.hp.hp} max={b.hp.max} tip={['HP', `${num(b.hp.hp)} of ${num(b.hp.max)}`]} />}
      {b.xp && <Gauge size="sm" tone="xp" value={b.xp.need == null ? 1 : b.xp.xp} max={b.xp.need ?? 1} tip={['XP', b.xp.need == null ? 'top level' : `${num(b.xp.xp)} of ${num(b.xp.need)}`]} />}
      {b.morale && gate(b.morale, 'Morale')}
      {b.terror && gate(b.terror, 'Terror')}
    </span>
  );
}

/** The face crop (look.ts mercImg, as Face), initials while it has none or the file is missing. */
function FaceImg({ m }: { m: Pick<Merc, 'name' | 'skills' | 'traits'> }) {
  const src = mercImg(m, 'face'), [bad, setBad] = useState('');
  return src && bad !== src ? <img className="k-pc-img" src={src} alt="" draggable={false} onError={() => setBad(src)} /> : <span className="k-pc-ini" aria-hidden="true">{initials(m.name)}</span>;
}

/**
 * The unit token: the face in a frame of its best star tier's colour, a round level badge bottom-left, up to two Badges top-right
 * (then `+`), thin bars under the face, then the name (sm and up) and the key number. `dim`: away (the face dims). With `c` and
 * `send` a press sends that listed choice; `onClick` makes it a screen's toggle instead. D-0545: a face with no press of its own (or
 * whose press only opened the unit's full card) opens the unit card popup on a click; a face with a press of its own, or inside a
 * Slot or button that has one, keeps it and opens the popup on right-click or a press-and-hold, with CARD_HINT in its tip.
 */
export function PortraitCard({ m, size = 'sm', level, stars, badges, bars, keyNumber, name, selected, dim, c, send, onClick, tip: t, testid, work }: {
  m: Merc; size?: PortraitSize; level?: number | false; stars?: boolean; badges?: readonly BadgeSpec[]; bars?: PortraitBars; keyNumber?: ReactNode;
  name?: string | false; selected?: boolean; dim?: boolean; c?: Choice; send?: Send; onClick?: () => void; tip?: TipLines; testid?: string;
  /** A worker's face in its Job place: the Job's skill. The face then carries, inside the photo, the unit's level / the level its
   *  Morale supports (top left) and the skill's level / its star's cap (bottom), amber at the cap (the designer: "the unit icon
   *  assigned to workplace ... should show their skill and their skill cap and their level too", "and their level cap too"). */
  work?: SkillName;
}) {
  const star = unitStar(m), tier = tierOf(star);
  const wsk = work ? m.skills[work] : undefined, wcap = wsk ? starCap(wsk.star) : 0;
  const lv = level === false ? null : (level ?? (m.captive ? null : m.level));
  const showName = name !== false && size !== 'xs';
  const shown = typeof name === 'string' ? name : m.name;
  const cap = size === 'xs' ? 1 : 2, bs = badges ?? [], more = bs.length - cap;
  // a half star's frame is half its own star's colour and half the next star's (the designer: "dont use the same for four star and
  // four and a half... for the half just make their border half purple half gold")
  // D-0996 (the designer: "use the rarity coloring system ... throughout the game, eg for coloring a merc border"): the frame takes the
  // rarity colour of its star, a half star the "+" tier's own colour (it replaces the striped half-star frame)
  const cls = `k-pc ${size} tier${tier} rc-${starColor(star)}${starTier(star) >= 8 ? ' glow' : ''}${selected ? ' sel' : ''}${dim ? ' dim' : ''}`;
  const card = useContext(UnitCardContext), inAction = useContext(InAction);
  const cardOpen = !!c && c.cmd.t === 'open' && c.cmd.screen === 'merc' && c.cmd.id === m.id; // the popup stands in for the full card's door
  const own = cardOpen && card ? undefined : c && send ? () => send(c) : onClick;
  const openCard = card ? () => card.openUnit(m.id) : null;
  const held = useCardPress(openCard, !!own || inAction);
  const base = t ?? [m.name, lv != null && `Level ${lv}`, dim && 'Away'];
  const lines = openCard && (own || inAction) && base.some(x => typeof x === 'string' && x) ? [...base, CARD_HINT] : base;
  const body = <>
    <span className="k-pc-face">
      <FaceImg m={m} />
      {lv != null && size !== 'xs' && <span className="k-pc-lv" aria-hidden="true">{lv}</span>}
      {work && <span className={`k-pc-wl${m.level >= supported(m) ? ' at' : ''}`} data-testid="work-level" aria-hidden="true">{m.level}/{supported(m)}</span>}
      {work && <span className={`k-pc-ws${wsk && wsk.level >= wcap ? ' at' : ''}`} data-testid="work-skill" aria-hidden="true">{skillGlyph(work)} {wsk ? `${wsk.level}/${wcap}` : '–'}</span>}
      {bs.length > 0 && <span className="k-corner">{bs.slice(0, cap).map((b, i) => <Badge key={i} kind={b.kind} n={b.n} tip={b.tip} />)}
        {more > 0 && <span className="k-badge b-plain k-more-b" {...tip(bs.slice(cap).map(b => b.tip?.[0] ?? b.kind))}><span className="k-bn">+{more}</span></span>}</span>}
    </span>
    {bars && <Bars b={bars} />}
    {showName && <span className="k-pc-name">{shown}</span>}
    {stars && <StarRow n={star} size="xs" tip={false} />}
    {keyNumber != null && <span className="k-pc-key">{keyNumber}</span>}
  </>;
  if (own) return <button type="button" className={`${cls} press`} aria-pressed={onClick && !c ? !!selected : undefined} {...tip(lines)} {...held} onClick={own} data-testid={testid}>{body}</button>;
  if (openCard && !inAction) { // a plain face: a click opens the card, unless a press around it owns the click (then right-click does)
    const go = (e: ReactMouseEvent<HTMLElement>): void => { if (!actionAbove(e.currentTarget)) { e.stopPropagation(); openCard(); } };
    return <span className={`${cls} press`} role="button" tabIndex={0} {...tip(lines)} {...held} data-testid={testid} data-card={m.id} onClick={go}
      onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && !actionAbove(e.currentTarget)) { e.preventDefault(); e.stopPropagation(); openCard(); } }}>{body}</span>;
  }
  return <span className={cls} role="group" {...tip(lines)} {...held} data-testid={testid}>{body}</span>;
}

// ------------------------------------------------------------ Slot

export type SlotState = 'empty' | 'filled' | 'locked' | 'ghost';
/** Where a drop lands: a Job slot (its building, the Job's index, the worker in it), a squad slot (its index, the merc in it) or the
 * bench (the unit tray). The same shape as jobdrag.ts's DropAt, written on the slot (`data-drop`, `data-b`, `data-k`, `data-i`,
 * `data-u`) for tray/drag.tsx's `targetAt`. */
export type SlotDrop = { building: string; job: number; unit?: string } | { squad: number; unit?: string } | 'bench';

/**
 * A portrait-sized socket for job, squad, relic, room, seat and trainer slots. Empty: a dashed outline with `+`; filled: its
 * children (a PortraitCard, a relic); locked: 🔒 with the reason in the tip; ghost: the asked thing, faint. The drag states from
 * jobdrag.ts (D-0485): `lit` (a legal drop), `dim` (refused), `over` (the target under the pointer), `held` (the face picked up).
 */
export function Slot({ state, size = 'sm', icon, lit, dim, over, held, drop, unit, label, tip: t, onClick, onPointerDown, testid, children }: {
  state: SlotState; size?: PortraitSize; icon?: ReactNode; lit?: boolean; dim?: boolean; over?: boolean; held?: boolean;
  drop?: SlotDrop; unit?: string; label?: string; tip?: TipLines; testid?: string;
  onClick?: (e: ReactMouseEvent<HTMLElement>) => void; onPointerDown?: (e: ReactPointerEvent<HTMLElement>) => void; children?: ReactNode;
}) {
  const cls = `k-slot ${size} s-${state}${lit ? ' lit' : ''}${dim ? ' dim' : ''}${lit && over ? ' over' : ''}${held ? ' held' : ''}`;
  const data = drop == null ? {} : drop === 'bench'
    ? { 'data-drop': 'bench', 'data-u': unit ?? '' }
    : 'squad' in drop ? { 'data-drop': 'squad', 'data-i': drop.squad, 'data-u': unit ?? drop.unit ?? '' }
      : { 'data-drop': 'slot', 'data-b': drop.building, 'data-k': drop.job, 'data-u': unit ?? drop.unit ?? '' };
  const lines = t ?? (label ? [label] : undefined);
  const inner = state === 'filled' ? children
    : state === 'locked' ? <span className="k-slot-ic" aria-hidden="true">🔒</span>
      : state === 'ghost' ? <span className="k-slot-ic ghost" aria-hidden="true">{icon}</span>
        : <span className="k-slot-ic plus" aria-hidden="true">{icon ?? '+'}</span>;
  const interactive = !!(onClick || onPointerDown || drop);
  if (!interactive) return <span className={cls} role="img" aria-label={label} {...tip(lines)} data-testid={testid} {...data}>{inner}{state !== 'filled' && children}</span>;
  return (
    <button type="button" className={cls} aria-label={label} aria-pressed={state === 'filled' && unit ? !!held : undefined} aria-disabled={state === 'locked' || dim || undefined}
      {...tip(lines, { named: !!label })} data-testid={testid} {...data}
      onClick={onClick} onPointerDown={onPointerDown} onDragStart={e => e.preventDefault()}>
      <InAction.Provider value>{inner}{state !== 'filled' && children}</InAction.Provider>
    </button>
  );
}
