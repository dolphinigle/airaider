// GUI shell: start screen ⇄ fight screen; the game state lives here and is saved to localStorage after every step.
import { useEffect, useRef, useState } from 'react';
import { FAMILIES, FIGHT_KINDS, start, step } from '../engine/index';
import type { Command, FightKind, GameState, NewGameOpts } from '../engine/types';
import { Fight, type Batch, type Speed } from './Fight';

const SAVE = 'airaider.v4.save';
const PREFS = 'airaider.v4.prefs';

const load = <T,>(k: string): T | null => { try { const s = localStorage.getItem(k); return s ? (JSON.parse(s) as T) : null; } catch { return null; } };
const store = (k: string, v: unknown): void => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage off: play on */ } };

interface Prefs { speed: Speed; logOpen: boolean; opts: Required<Omit<NewGameOpts, 'mode' | 'family'>> & { family: string } }
const DEFAULT_PREFS: Prefs = { speed: 1, logOpen: false, opts: { seed: 1, level: 1, size: 4, family: '', kind: 'hallway' } };

export function App() {
  const [prefs, setPrefs] = useState<Prefs>(() => ({ ...DEFAULT_PREFS, ...(load<Prefs>(PREFS) ?? {}) }));
  const [game, setGame] = useState<GameState | null>(null);
  const [batch, setBatch] = useState<Batch | null>(null);
  const [run, setRun] = useState(0); // remounts the fight screen for a new game
  const batchId = useRef(1);
  useEffect(() => store(PREFS, prefs), [prefs]);
  useEffect(() => { if (game) store(SAVE, game); }, [game]);

  const begin = (opts: NewGameOpts): void => {
    const r = start(opts);
    setGame(r.state);
    setBatch({ id: batchId.current++, events: r.events, before: null });
    setRun(x => x + 1);
  };
  const resume = (g: GameState): void => { setGame(g); setBatch(null); setRun(x => x + 1); };
  const command = (cmd: Command): void => {
    if (!game) return;
    const r = step(game, cmd);
    setBatch({ id: batchId.current++, events: r.events, before: game });
    setGame(r.state);
  };

  if (!game?.fight) {
    return <Start prefs={prefs} setPrefs={setPrefs} onBegin={begin} onResume={resume} />;
  }
  return (
    <Fight key={run} game={game} batch={batch} speed={prefs.speed} setSpeed={s => setPrefs(p => ({ ...p, speed: s }))}
      logOpen={prefs.logOpen} setLogOpen={b => setPrefs(p => ({ ...p, logOpen: b }))}
      onCommand={command} onMenu={() => setGame(null)} />
  );
}

function Start({ prefs, setPrefs, onBegin, onResume }: { prefs: Prefs; setPrefs: (f: (p: Prefs) => Prefs) => void; onBegin: (o: NewGameOpts) => void; onResume: (g: GameState) => void }) {
  const o = prefs.opts;
  const set = (patch: Partial<Prefs['opts']>): void => setPrefs(p => ({ ...p, opts: { ...p.opts, ...patch } }));
  const saved = load<GameState>(SAVE);
  const [msg, setMsg] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const exportSave = (): void => {
    if (!saved) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(saved)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = `airaider-save-${saved.seed}.json`; a.click();
    URL.revokeObjectURL(url);
  };
  const importSave = (file: File): void => {
    void file.text().then(t => {
      try {
        const g = JSON.parse(t) as GameState;
        if (g?.v !== 1 || !g.fight) throw new Error('not a save');
        store(SAVE, g); onResume(g);
      } catch { setMsg('That file is not an airaider v4 save.'); }
    });
  };

  return (
    <div className="start">
      <div className="backdrop" aria-hidden>
        <div className="wall" /><div className="arch" /><div className="floor" />
        <div className="torch t1"><div className="sconce" /><div className="flame" /><div className="glow" /></div>
        <div className="torch t3"><div className="sconce" /><div className="flame" /><div className="glow" /></div>
        <div className="fog" /><div className="vignette" />
      </div>
      <div className="start-box">
        <h1 className="title">airaider</h1>
        <div className="subtitle">Skirmish · prototype v4</div>
        <div className="form">
          <label className="field">
            <span>Level <b>{o.level}</b></span>
            <input type="range" min={1} max={10} value={o.level} onChange={e => set({ level: Number(e.target.value) })} />
          </label>
          <div className="field">
            <span>Squad size</span>
            <div className="seg big">
              {([3, 4] as const).map(n => <button key={n} className={o.size === n ? 'on' : ''} onClick={() => set({ size: n })}>{n} mercs</button>)}
            </div>
          </div>
          <div className="field">
            <span>Fight</span>
            <div className="seg big">
              {FIGHT_KINDS.map((k: FightKind) => <button key={k} className={o.kind === k ? 'on' : ''} onClick={() => set({ kind: k })}>{k === 'boss' ? '☠ Boss' : k === 'room' ? '🚪 Room' : '🕯 Hallway'}</button>)}
            </div>
          </div>
          <label className="field">
            <span>Foe family</span>
            <select value={o.family} onChange={e => set({ family: e.target.value })}>
              <option value="">Random each fight</option>
              {FAMILIES.map(fm => <option key={fm} value={fm}>{fm}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Seed</span>
            <div className="seed-row">
              <input type="number" value={o.seed} onChange={e => set({ seed: Math.max(0, Math.floor(Number(e.target.value) || 0)) })} />
              <button className="btn-small" title="Random seed" onClick={() => set({ seed: Math.floor(Math.random() * 1e6) })}>🎲</button>
            </div>
          </label>
        </div>
        <button className="btn-main huge" onClick={() => onBegin({ seed: o.seed, level: o.level, size: o.size, kind: o.kind, family: o.family || undefined })}>Descend</button>
        <div className="save-row">
          {saved?.fight && <button className="btn-alt" onClick={() => onResume(saved)}>Continue saved game (Lv {saved.level}, {saved.skirmish?.kind} #{saved.skirmish?.fights})</button>}
          {saved && <button className="btn-small" onClick={exportSave}>Export save</button>}
          <button className="btn-small" onClick={() => fileRef.current?.click()}>Import save</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={e => { const fl = e.target.files?.[0]; if (fl) importSave(fl); }} />
        </div>
        {msg && <div className="start-msg">{msg}</div>}
      </div>
    </div>
  );
}
