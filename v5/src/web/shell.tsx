// The app frame: the top bar on every screen (D-0320: Week, Gold, Prestige, Morale, Terror, Level cap; the AI mode menu, D-0322),
// the save menu (export, import, back to the title), the start screen (new game with a seed, continue, import) and the toasts.

import { useRef, useState, type Dispatch, type SetStateAction } from 'react';
import type { GameState } from '../engine/types';
import { libraryOpen, prestigeInUse } from '../engine/index';
import type { GuiAi, AiMode } from '../ai/browser';
import { SAVE, load, type Prefs } from './App';
import { SoundControl } from './sound';
import { r1 } from './look';

const avg = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

// ------------------------------------------------------------ the AI mode menu (v4's, D-0211, D-0275, D-0322)

const PICKS: { m: AiMode; label: string; missing: string }[] = [
  { m: 'off', label: 'Off', missing: '' },
  { m: 'luna', label: 'Luna', missing: 'the AI proxy holds no OPENAI_API_KEY' },
  { m: 'sonnet', label: 'Sonnet', missing: 'the AI proxy found no claude CLI' },
  { m: 'haiku', label: 'Haiku', missing: 'the AI proxy found no claude CLI' },
];
export function AiMenu({ ai, busy, wide }: { ai: GuiAi; busy?: number; wide?: boolean }) {
  const can = (m: AiMode): boolean => m === 'off' || ai.available[m as Exclude<AiMode, 'off'>];
  if (wide) return (
    <div className="ai-row">
      <span className="uh">✍ AI text</span>
      <span className="seg" role="radiogroup" aria-label="AI text">
        {PICKS.map(p => <button key={p.m} type="button" role="radio" aria-checked={ai.mode === p.m} aria-pressed={ai.mode === p.m} disabled={!can(p.m)}
          title={can(p.m) ? p.label : `Unavailable: ${p.missing}`} onClick={() => ai.setMode(p.m)}>{p.label}</button>)}
      </span>
      <small className="note">{ai.any ? (ai.mode === 'off' ? 'Plain engine text only.' : 'The AI writes quests, runs and recruits; the plain text shows until it lands.') : 'No AI proxy (npm run gui starts it): plain engine text only.'}</small>
    </div>
  );
  return (
    <label className={`ai-menu ${ai.mode !== 'off' ? 'on' : ''}`} title={`AI text: ${ai.mode}${busy ? ` · writing ${busy}` : ''}`}>
      <span aria-hidden>✍</span>
      <select value={ai.mode} onChange={e => ai.setMode(e.target.value as AiMode)} aria-label="AI text">
        {PICKS.map(p => <option key={p.m} value={p.m} disabled={!can(p.m)}>{p.label}</option>)}
      </select>
      {busy ? <span className="ai-dots" /> : null}
    </label>
  );
}

// ------------------------------------------------------------ saves (localStorage, export / import)

export function exportSave(g: GameState): void {
  const url = URL.createObjectURL(new Blob([JSON.stringify(g)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url; a.download = `airaider-v5-seed${g.seed}-week${g.week}.json`; a.click();
  URL.revokeObjectURL(url);
}
function readSave(file: File, ok: (g: GameState) => void, bad: (m: string) => void): void {
  void file.text().then(t => {
    try {
      const g = JSON.parse(t) as GameState;
      if (g?.v !== 5 || !g.roster || !g.quest) throw new Error('not a save');
      ok(g);
    } catch { bad('That file is not an airaider v5 save.'); }
  });
}

// ------------------------------------------------------------ the top bar

export function TopBar({ s, ai, aiBusy, onTitle, onLoad }: { s: GameState; ai: GuiAi; aiBusy: number; onTitle: () => void; onLoad: (g: GameState) => void }) {
  const p = s.base.prestige, inUse = prestigeInUse(s), ms = s.roster.mercs, cs = s.roster.captives;
  const levelCap = ms.length ? Math.min(...ms.map(m => m.moraleLevel)) : 0;
  const [menu, setMenu] = useState(false);
  const file = useRef<HTMLInputElement | null>(null);
  const stat = (k: string, v: string, title?: string, icon?: string) => <div className="stat" title={title}><span>{icon} {k}</span><b>{v}</b></div>;
  return (
    <header className="gamebar">
      {stat('Week', String(s.week), `Week ${s.week} · ${s.phase}`, '📅')}
      {stat('Gold', String(s.gold), s.gold < 0 ? 'In debt: wages were paid into debt' : undefined, '🪙')}
      {libraryOpen(s)
        ? stat('Prestige', `${p.held} · ${inUse} used`, `Held ${p.held}, in use ${inUse}, free ${p.held - inUse}`, '◆')
        : stat('Prestige', 'closed', 'Build the Library to open research and Prestige', '◆')}
      {stat('Morale', r1(avg(ms.map(m => m.morale))), 'Average Morale of the mercs', '🙂')}
      {cs.length ? stat('Terror', r1(avg(cs.map(m => m.morale))), 'Average Terror of the captives', '⛓️') : null}
      {stat('Level cap', `Lv ${levelCap}`, 'The lowest level Morale supports', '⤒')}
      <div className="bar-end">
        <AiMenu ai={ai} busy={aiBusy} />
        <SoundControl />
        <div className="menuwrap">
          <button type="button" className="btn small" aria-expanded={menu} onClick={() => setMenu(m => !m)}>☰ Game</button>
          {menu && (
            <div className="menu" onClick={() => setMenu(false)}>
              <span className="note">Seed {s.seed} · saved after every step</span>
              <button type="button" className="btn small" onClick={() => exportSave(s)}>Export save</button>
              <button type="button" className="btn small" onClick={() => file.current?.click()}>Import save</button>
              <button type="button" className="btn small" onClick={onTitle}>New game / title</button>
            </div>
          )}
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={e => { const f = e.target.files?.[0]; if (f) readSave(f, onLoad, m => alert(m)); e.target.value = ''; }} />
        </div>
      </div>
    </header>
  );
}

// ------------------------------------------------------------ the start screen

export function StartScreen({ prefs, setPrefs, onBegin, onResume, ai }: { prefs: Prefs; setPrefs: Dispatch<SetStateAction<Prefs>>; onBegin: (seed: number) => void; onResume: (g: GameState) => void; ai: GuiAi }) {
  const saved = load<GameState>(SAVE);
  const [msg, setMsg] = useState('');
  const file = useRef<HTMLInputElement | null>(null);
  return (
    <div className="start">
      <div className="start-box">
        <h1 className="title">airaider</h1>
        <div className="subtitle">prototype v5 · a mercenary company, week by week</div>
        {saved?.v === 5 && (
          <button type="button" className="btn go huge" onClick={() => onResume(saved)}>
            Continue
            <small>Week {saved.week} · {saved.roster.mercs.length} mercs · {saved.gold} gold · seed {saved.seed}</small>
          </button>
        )}
        <div className="row center">
          <span className="uh">Seed</span>
          <input type="number" className="seed" value={prefs.seed} aria-label="Seed" onChange={e => setPrefs(p => ({ ...p, seed: Math.max(0, Math.floor(Number(e.target.value) || 0)) }))} />
          <button type="button" className="btn small" title="Random seed" onClick={() => setPrefs(p => ({ ...p, seed: Math.floor(Math.random() * 1e6) }))}>🎲</button>
          <button type="button" className={`btn ${saved ? '' : 'go'}`} onClick={() => onBegin(prefs.seed)}>New game</button>
        </div>
        <AiMenu ai={ai} wide />
        <div className="row center">
          {saved?.v === 5 && <button type="button" className="btn small" onClick={() => exportSave(saved)}>Export save</button>}
          <button type="button" className="btn small" onClick={() => file.current?.click()}>Import save</button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={e => { const f = e.target.files?.[0]; if (f) readSave(f, onResume, setMsg); }} />
        </div>
        {msg && <p className="note bad">{msg}</p>}
      </div>
    </div>
  );
}

// ------------------------------------------------------------ toasts: the last step's events (the text UI prints them)

export interface Toast { id: number; text: string; bad: boolean }
export function Toasts({ list }: { list: Toast[] }) {
  return <div className="toasts" aria-live="polite">{list.map(t => <div key={t.id} className={`toast${t.bad ? ' bad' : ''}`}>{t.text}</div>)}</div>;
}
