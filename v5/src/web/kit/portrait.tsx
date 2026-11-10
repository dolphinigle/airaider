// PortraitCard and Slot (ui-language.md section 3): the unit token and the portrait-sized socket. Display only: the face is look.ts's
// mercImg (as Face), the frame colour the unit's best star tier (the engine's unitStar, icons.css's five tier colours), and every
// bar is an engine value passed in (hp and its max, xpBar, a levelGate), never computed here.

import { useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import type { Choice, Merc } from '../../engine/types';
import { unitStar, type LevelGate } from '../../engine/index';
import { initials, mercImg } from '../look';
import { StarRow, tierOf } from '../icons';
import { tip, type TipLines } from './tip';
import { Badge, type BadgeKind } from './badges';
import { Gauge } from './meters';
import { num } from './chips';
import './kit.css';

type Send = (c: Choice) => void;
export type PortraitSize = 'xs' | 'sm' | 'md' | 'lg';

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
 * `send` a press sends the unit's listed open choice; `onClick` makes it a screen's toggle instead.
 */
export function PortraitCard({ m, size = 'sm', level, stars, badges, bars, keyNumber, name, selected, dim, c, send, onClick, tip: t, testid }: {
  m: Merc; size?: PortraitSize; level?: number | false; stars?: boolean; badges?: readonly BadgeSpec[]; bars?: PortraitBars; keyNumber?: ReactNode;
  name?: string | false; selected?: boolean; dim?: boolean; c?: Choice; send?: Send; onClick?: () => void; tip?: TipLines; testid?: string;
}) {
  const star = unitStar(m), tier = tierOf(star);
  const lv = level === false ? null : (level ?? (m.captive ? null : m.level));
  const showName = name !== false && size !== 'xs';
  const shown = typeof name === 'string' ? name : m.name;
  const cap = size === 'xs' ? 1 : 2, bs = badges ?? [], more = bs.length - cap;
  const cls = `k-pc ${size} tier${tier}${selected ? ' sel' : ''}${dim ? ' dim' : ''}`;
  const lines = t ?? [m.name, lv != null && `Level ${lv}`, dim && 'Away'];
  const body = <>
    <span className="k-pc-face">
      <FaceImg m={m} />
      {lv != null && size !== 'xs' && <span className="k-pc-lv" aria-hidden="true">{lv}</span>}
      {bs.length > 0 && <span className="k-corner">{bs.slice(0, cap).map((b, i) => <Badge key={i} kind={b.kind} n={b.n} tip={b.tip} />)}
        {more > 0 && <span className="k-badge b-plain k-more-b" {...tip(bs.slice(cap).map(b => b.tip?.[0] ?? b.kind))}><span className="k-bn">+{more}</span></span>}</span>}
    </span>
    {bars && <Bars b={bars} />}
    {showName && <span className="k-pc-name">{shown}</span>}
    {stars && <StarRow n={star} size="xs" tip={false} />}
    {keyNumber != null && <span className="k-pc-key">{keyNumber}</span>}
  </>;
  const press = c && send ? () => send(c) : onClick;
  return press
    ? <button type="button" className={`${cls} press`} aria-pressed={onClick && !c ? !!selected : undefined} {...tip(lines)} onClick={press} data-testid={testid}>{body}</button>
    : <span className={cls} role="group" {...tip(lines)} data-testid={testid}>{body}</span>;
}

// ------------------------------------------------------------ Slot

export type SlotState = 'empty' | 'filled' | 'locked' | 'ghost';
/** Where a drop lands: a Job slot (its building, the Job's index, the worker in it) or the bench. The same shape as jobdrag.ts's
 * DropAt, written on the slot as Base.tsx's DragSlot did (`data-drop`, `data-b`, `data-k`, `data-u`) for its `targetAt`. */
export type SlotDrop = { building: string; job: number; unit?: string } | 'bench';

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
      {inner}{state !== 'filled' && children}
    </button>
  );
}
