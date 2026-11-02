// Shared GUI pieces: faces (image or initials), stars, skill chips, the silhouette sprite, HP bars and choice buttons.
// Pure rendering: every button sends a listed choice (D-0201).

import type { ReactNode } from 'react';
import type { Choice, Merc } from '../engine/types';
import { starText } from '../engine/index';
import { SKILL_ICON, initials, mercImg, type Pose } from './look';

export type Send = (c: Choice) => void;

export function Stars({ n }: { n: number }) {
  return n ? <span className="stars" title={`${n}★`}>{starText(n)}</span> : null;
}

/** A square face: the splash crop once the character has art (D-0320), initials until then; captives in the warn tone. */
export function Face({ m, name, away, big, title }: { m?: Merc; name?: string; away?: boolean; big?: boolean; title?: string }) {
  const n = m?.name ?? name ?? '?', src = mercImg(m, 'face');
  const cls = `face${m?.captive ? ' cap' : ''}${away ? ' away' : ''}${big ? ' big' : ''}`;
  const t = title ?? `${n}${away ? ' (away on the quest)' : ''}`;
  return src ? <img className={cls} src={src} alt={n} title={t} /> : <span className={cls} title={t}>{initials(n)}</span>;
}

export function SkillChip({ skill, level, star }: { skill: string; level?: number; star?: number }) {
  return <span className="skc" title={skill}>{SKILL_ICON[skill] ?? '•'} {skill}{star ? <> <Stars n={star} /></> : null}{level != null ? <b> {Math.floor(level)}</b> : null}</span>;
}

/** The mock's silhouette style for a character or foe with no sheet: a figure with initials on its chest. */
export function Silhouette({ name, tone, pose }: { name: string; tone: 'merc' | 'foe' | 'boss' | 'cap'; pose?: Pose }) {
  return (
    <svg className={`sil ${tone} pose-${pose ?? 'idle'}`} viewBox="0 0 60 90" role="img" aria-label={name}>
      <circle cx="30" cy="16" r="12" />
      <path d="M8 88 C8 52 14 34 30 32 C46 34 52 52 52 88 Z" />
      <text x="30" y="66" textAnchor="middle">{initials(name)}</text>
    </svg>
  );
}

/** A character's sprite in a pose: its sheet when it has one, else the silhouette. */
export function Sprite({ m, pose, name }: { m?: Merc; pose: Pose; name?: string }) {
  const src = mercImg(m, pose);
  return src ? <img src={src} alt={m?.name ?? name ?? ''} /> : <Silhouette name={m?.name ?? name ?? '?'} tone={m?.captive ? 'cap' : 'merc'} pose={pose} />;
}

export function HpBar({ hp, max, foe }: { hp: number; max: number; foe?: boolean }) {
  const w = max > 0 ? Math.max(0, Math.min(100, (100 * hp) / max)) : 0;
  return <div className={`hpb${foe ? ' foe' : ''}`} title={`${Math.round(hp)} / ${max} HP`}><i style={{ width: `${w}%` }} /></div>;
}

/** A button for one listed choice; disabled (with a reason) when the engine did not list it. */
export function ChoiceBtn({ c, send, kind, children, why, title }: { c: Choice | undefined; send: Send; kind?: string; children?: ReactNode; why?: string; title?: string }) {
  return (
    <button type="button" className={`btn${kind ? ' ' + kind : ''}`} disabled={!c} title={c ? (title ?? c.label) : why} onClick={() => c && send(c)}>
      {children ?? c?.label ?? why}
    </button>
  );
}

/** Every choice of the open screen as buttons, grouped (the stub screens' body, and a full-parity fallback). */
export function ChoiceList({ cs, send, skip = [] }: { cs: Choice[]; send: Send; skip?: string[] }) {
  const groups = new Map<string, Choice[]>();
  for (const c of cs) if (!skip.includes(c.id)) { const g = c.group ?? 'actions'; groups.set(g, [...(groups.get(g) ?? []), c]); }
  if (!groups.size) return <p className="note">Nothing to do here right now.</p>;
  return (
    <div className="clist">
      {[...groups].map(([g, list]) => (
        <div key={g} className="cgroup">
          <span className="uh">{g}</span>
          <div className="row">{list.map(c => <button key={c.id} type="button" className="btn small" onClick={() => send(c)} title={`[${c.id}]`}>{c.label}</button>)}</div>
        </div>
      ))}
    </div>
  );
}
