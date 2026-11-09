// IconBtn, Stepper, Toggle, Tabs (ui-language.md section 3). Choice-aware parts take `c?: Choice` and `send`: with no choice they
// are disabled, with the reason as their tip (as ChoiceBtn). Every press sends a listed choice; a free number goes through the
// screen's own outside-choice command (`onEdit`, e.g. makeUntil).

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Choice } from '../../engine/types';
import { tip, type TipLines } from './tip';
import { Badge, type BadgeKind } from './badges';
import { num, type Size } from './chips';
import './kit.css';

type Send = (c: Choice) => void;
export type BtnKind = 'plain' | 'go' | 'danger' | 'on-dark';

/** A square icon-only button with a tooltip and an optional Badge: doors, ⚙, 📜 log, ⋯ menu, ×. With `send` it is choice-aware
 * (disabled without `c`, `why` then in the tip); else `onClick` runs a screen-local action (open a drawer). */
export function IconBtn({ icon, tip: t, badge, c, send, onClick, why, kind = 'plain', size = 'md' }: {
  icon: ReactNode; tip: TipLines; badge?: number | { kind: BadgeKind; n?: number; tip?: string[] }; c?: Choice; send?: Send; onClick?: () => void;
  why?: string; kind?: BtnKind; size?: Size;
}) {
  const off = send ? !c : !onClick;
  const lines = off && why ? [...t, why] : t;
  const b = typeof badge === 'number' ? (badge ? { kind: 'count' as const, n: badge } : null) : badge ?? null;
  return (
    <button type="button" className={`k-ibtn ${size} k-${kind}`} disabled={off} {...tip(lines)}
      onClick={() => { if (send) { if (c) send(c); } else onClick?.(); }}>
      <span className="k-ic" aria-hidden="true">{icon}</span>
      {b && <span className="k-corner"><Badge kind={b.kind} n={b.n} tip={'tip' in b ? b.tip : undefined} /></span>}
    </button>
  );
}

/** − value +: each side a listed choice. Clicking the value opens a small number input for a free-number command (`onEdit`). */
export function Stepper({ value, minusC, plusC, send, onEdit, unit, tip: t, why }: {
  value: number | string; minusC?: Choice; plusC?: Choice; send: Send; onEdit?: (n: number) => void; unit?: ReactNode; tip?: TipLines; why?: string;
}) {
  const [edit, setEdit] = useState(false);
  const [draft, setDraft] = useState('');
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => { if (edit) box.current?.select(); }, [edit]);
  const shown = typeof value === 'number' ? num(value) : value;
  const commit = () => { const n = Number(draft); setEdit(false); if (draft.trim() !== '' && Number.isFinite(n)) onEdit?.(n); };
  const side = (c: Choice | undefined, glyph: string, name: string) => (
    <button type="button" className="k-step" disabled={!c} aria-label={name} {...tip([c ? c.label : why ?? name], { named: true })} onClick={() => c && send(c)}>{glyph}</button>
  );
  return (
    <span className="k-stepper" {...(t ? tip(t, { named: true }) : {})}>
      {side(minusC, '−', 'Less')}
      {edit
        ? <input ref={box} className="k-stepin" type="number" inputMode="decimal" aria-label="Set a number" value={draft}
          onChange={e => setDraft(e.target.value)} onBlur={commit}
          onKeyDown={e => { if (e.key === 'Enter') commit(); else if (e.key === 'Escape') setEdit(false); }} />
        : onEdit
          ? <button type="button" className="k-stepv edit" aria-label={`${shown}: set a number`} onClick={() => { setDraft(typeof value === 'number' ? String(value) : ''); setEdit(true); }}>{shown}{unit != null && <span className="k-unit">{unit}</span>}</button>
          : <span className="k-stepv">{shown}{unit != null && <span className="k-unit">{unit}</span>}</span>}
      {side(plusC, '+', 'More')}
    </span>
  );
}

/** An icon switch in place of a checkbox (a ticked good, a building toggle, Access): pressed when on; disabled without `c`. */
export function Toggle({ on, icon, tip: t, c, send, why }: { on: boolean; icon: ReactNode; tip: TipLines; c?: Choice; send: Send; why?: string }) {
  return (
    <button type="button" className={`k-toggle${on ? ' on' : ''}`} aria-pressed={on} disabled={!c} {...tip(!c && why ? [...t, why] : t)} onClick={() => c && send(c)}>
      <span className="k-ic" aria-hidden="true">{icon}</span>
      {on && <span className="k-tick-mark" aria-hidden="true">✓</span>}
    </button>
  );
}

export interface TabItem { key: string; icon?: ReactNode; label?: string; count?: number; tip?: string[] }
/** One segmented control (in place of both `.seg` rules). On a phone the labels drop to icons and counts. */
export function Tabs({ items, value, onChange }: { items: readonly TabItem[]; value: string; onChange: (key: string) => void }) {
  return (
    <span className="k-tabs" role="tablist">
      {items.map(it => (
        <button key={it.key} type="button" role="tab" aria-selected={it.key === value} className={`k-tab${it.key === value ? ' on' : ''}${it.icon == null ? ' noicon' : ''}`}
          {...(it.label ? { 'aria-label': it.count ? `${it.label} (${it.count})` : it.label } : {})} {...(it.tip ? tip(it.tip, { named: true }) : {})}
          onClick={() => onChange(it.key)}>
          {it.icon != null && <span className="k-ic" aria-hidden="true">{it.icon}</span>}
          {it.label && <span className="k-tlabel">{it.label}</span>}
          {!!it.count && <Badge kind="count" n={it.count} tip={[it.label ?? it.key, num(it.count)]} />}
        </button>
      ))}
    </span>
  );
}
