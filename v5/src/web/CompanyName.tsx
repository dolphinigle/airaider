// The company's name with its ✏️ (the Prestige screen, the ⚙ Settings), and the field a new game picks it in (🎲 deals an idea).

import { useState, type KeyboardEvent } from 'react';
import { COMPANY_NAME_MAX, cleanCompany, companyIdea, companyName } from '../engine/index';
import type { Choice, GameState } from '../engine/types';
import { IconBtn, tip } from './kit';

export const randomCompany = (): string => companyIdea(Math.floor(Math.random() * 1e6));

export function CompanyField({ value, onChange, onEnter, onEsc, focus }: { value: string; onChange: (v: string) => void; onEnter?: () => void; onEsc?: () => void; focus?: boolean }) {
  const keys = (e: KeyboardEvent): void => { if (e.key === 'Enter') { e.preventDefault(); onEnter?.(); } else if (e.key === 'Escape' && onEsc) { e.stopPropagation(); onEsc(); } };
  return <>
    <input className="txt" type="text" value={value} maxLength={COMPANY_NAME_MAX} autoFocus={focus} aria-label="Company name" data-testid="company-input" data-esc={onEsc ? 'own' : undefined} onKeyDown={keys} onChange={e => onChange(e.target.value)} />
    <IconBtn icon="🎲" size="sm" tip={['Another name']} onClick={() => onChange(randomCompany())} />
  </>;
}

export function CompanyName({ s, send }: { s: GameState; send?: (c: Choice) => void }) {
  const name = companyName(s), [v, setV] = useState<string | null>(null), ok = !!cleanCompany(v ?? '');
  const save = (): void => { if (!ok || !send) return; if (cleanCompany(v!) !== name) send({ id: 'company', label: 'Rename the company', cmd: { t: 'nameCompany', name: v! } }); setV(null); };
  if (v !== null) return (
    <span className="row">
      <CompanyField value={v} onChange={setV} onEnter={save} onEsc={() => setV(null)} focus />
      <IconBtn icon="✓" size="sm" kind="go" tip={['Save']} onClick={ok ? save : undefined} why="Type something first" />
      <IconBtn icon="✕" size="sm" tip={['Cancel']} onClick={() => setV(null)} />
    </span>
  );
  return <span className="row"><b data-testid="company-name" {...tip(['Your company'])}>{name}</b>{send && <IconBtn icon="✏️" size="sm" tip={['Rename the company']} onClick={() => setV(name)} />}</span>;
}
