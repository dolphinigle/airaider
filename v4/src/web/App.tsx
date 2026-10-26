// GUI shell: start screen ⇄ campaign screens ⇄ fight screen; the game state lives here and is saved to localStorage after every step.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { aiRequests, FAMILIES, FIGHT_KINDS, roman, start, step, TITLES } from '../engine/index';
import type { Command, FightKind, GameEvent, GameState, NewGameOpts } from '../engine/types';
import { Fight, type Batch, type Speed } from './Fight';
import { Campaign, FightAfter, endedFight, type CampBatch } from './Campaign';
import { TownBackdrop } from './Town';
import { createGuiAi, type GuiAi } from '../ai/browser';
import { AiSwitch, AiWaiting } from './text-ai';
import { AiLog } from './ai-log';
import { TipLayer } from './tips';

const SAVE = 'airaider.v4.save';          // skirmish
const CSAVE = 'airaider.v4.campaign';     // campaign
const PREFS = 'airaider.v4.prefs';

const load = <T,>(k: string): T | null => { try { const s = localStorage.getItem(k); return s ? (JSON.parse(s) as T) : null; } catch { return null; } };
const store = (k: string, v: unknown): void => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage off: play on */ } };

interface Prefs { speed: Speed; logOpen: boolean; campSeed: number; skirmishOpen: boolean; opts: Required<Omit<NewGameOpts, 'mode' | 'family'>> & { family: string } }
const DEFAULT_PREFS: Prefs = { speed: 1, logOpen: false, campSeed: 42, skirmishOpen: false, opts: { seed: 1, level: 1, size: 4, family: '', kind: 'hallway' } };

export function App() {
  const [prefs, setPrefs] = useState<Prefs>(() => ({ ...DEFAULT_PREFS, ...(load<Prefs>(PREFS) ?? {}) }));
  const [game, setGame] = useState<GameState | null>(null);
  const [batch, setBatch] = useState<CampBatch | null>(null);
  const [ghost, setGhost] = useState<GameState | null>(null); // a campaign fight that just ended: the fight screen plays it out until dismissed
  const [run, setRun] = useState(0); // remounts the fight screen for a new fight
  const batchId = useRef(1);
  const fightMeta = useRef(''); // the live fight's top-bar line, kept while its ending plays (the run has moved on by then)
  useEffect(() => store(PREFS, prefs), [prefs]);
  useEffect(() => { if (game) store(game.mode === 'campaign' ? CSAVE : SAVE, game); }, [game]);
  // step 4: AI text (src/ai/browser.ts): each waiting request goes to the local proxy; the answer is applied to the state as it is then
  const [, setAiTick] = useState(0);
  const ai = useMemo(() => createGuiAi(cmd => setGame(g => (g ? step(g, cmd).state : g)), { onChange: () => setAiTick(x => x + 1) }), []);
  useEffect(() => { if (game?.mode === 'campaign') ai.feed(game); }, [game, ai]);
  const waiting = useMemo(() => new Set(ai.enabled && game?.mode === 'campaign' ? aiRequests(game).map(r => r.id) : []), [game, ai.enabled]);
  const [aiLogOpen, setAiLogOpen] = useState(false); // designer 2026-10-26: AI query/response log, as v3's AI ledger
  const openAiLog = (): void => setAiLogOpen(true), closeAiLog = useCallback(() => setAiLogOpen(false), []);
  const aiSwitch = <AiSwitch compact mode={ai.mode} available={ai.available} busy={waiting.size} onPick={m => ai.setMode(m)} onLog={openAiLog} />;

  const begin = (opts: NewGameOpts): void => {
    const r = start(opts);
    setGame(r.state); setGhost(null);
    setBatch({ id: batchId.current++, events: r.events, before: null, cmds: [] });
    setRun(x => x + 1);
  };
  const resume = (g: GameState): void => { setGame(g); setGhost(null); setBatch(null); setRun(x => x + 1); };
  /** one or more commands in a row (a drag in the formation can be several moves); stops at the first refused one */
  const commands = (cmds: Command[]): void => {
    if (!game || !cmds.length) return;
    let g = game;
    const events: GameEvent[] = [];
    for (const cmd of cmds) {
      const r = step(g, cmd);
      events.push(...r.events);
      if (r.state === g) break;
      g = r.state;
    }
    if (g.mode === 'campaign') {
      if (game.fight && !g.fight && events.some(e => e.t === 'fightEnd')) setGhost(endedFight(game, g, events));
      if (!game.fight && g.fight) setRun(x => x + 1);
    }
    setBatch({ id: batchId.current++, events, before: game, cmds });
    setGame(g);
  };
  const command = (cmd: Command): void => commands([cmd]);
  const toMenu = (): void => { setGame(null); setGhost(null); };
  const fightProps = {
    batch: batch as Batch | null, speed: prefs.speed, setSpeed: (s: Speed) => setPrefs(p => ({ ...p, speed: s })),
    logOpen: prefs.logOpen, setLogOpen: (b: boolean) => setPrefs(p => ({ ...p, logOpen: b })), onCommand: command, onMenu: toMenu,
  };

  return <AiWaiting.Provider value={waiting}>{screen()}<TipLayer />{aiLogOpen && <AiLog ai={ai} onClose={closeAiLog} />}</AiWaiting.Provider>;

  function screen() {
  if (!game) return <Start prefs={prefs} setPrefs={setPrefs} onBegin={begin} onResume={resume} ai={ai} onAiLog={openAiLog} />;
  if (game.mode === 'campaign') {
    const shown = ghost ?? (game.fight ? game : null);
    if (shown) {
      const camp = (ghost ? game : shown).campaign!;
      const q = camp.run?.quest ?? camp.last?.quest;
      if (!ghost || !fightMeta.current) fightMeta.current = q ? `${q.text.title} · node ${(camp.run?.at ?? 0) + 1}/${q.nodes.length} · week ${camp.week}` : `Week ${camp.week}`;
      return (
        <Fight key={run} game={shown} {...fightProps}
          meta={fightMeta.current}
          renderAfter={ghost ? () => <FightAfter ghost={ghost} game={game} onDone={() => setGhost(null)} /> : undefined} />
      );
    }
    return <Campaign game={game} batch={batch} speed={prefs.speed} setSpeed={fightProps.setSpeed} onCommand={command} onCommands={commands} onMenu={toMenu} aiSwitch={aiSwitch} />;
  }
  if (!game.fight) return <Start prefs={prefs} setPrefs={setPrefs} onBegin={begin} onResume={resume} ai={ai} onAiLog={openAiLog} />;
  return <Fight key={run} game={game} {...fightProps} />;
  }
}

function Start({ prefs, setPrefs, onBegin, onResume, ai, onAiLog }: { prefs: Prefs; setPrefs: (f: (p: Prefs) => Prefs) => void; onBegin: (o: NewGameOpts) => void; onResume: (g: GameState) => void; ai: GuiAi; onAiLog: () => void }) {
  const o = prefs.opts;
  const set = (patch: Partial<Prefs['opts']>): void => setPrefs(p => ({ ...p, opts: { ...p.opts, ...patch } }));
  const saved = load<GameState>(SAVE);
  const csaved = load<GameState>(CSAVE);
  const [msg, setMsg] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const exportSave = (g: GameState): void => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(g)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = `airaider-${g.mode}-${g.seed}.json`; a.click();
    URL.revokeObjectURL(url);
  };
  const importSave = (file: File): void => {
    void file.text().then(t => {
      try {
        const g = JSON.parse(t) as GameState;
        if (g?.v !== 1 || !(g.fight || g.campaign)) throw new Error('not a save');
        store(g.mode === 'campaign' ? CSAVE : SAVE, g); onResume(g);
      } catch { setMsg('That file is not an airaider v4 save.'); }
    });
  };
  const cc = csaved?.campaign;

  return (
    <div className="start">
      <TownBackdrop />
      <div className="start-box wide">
        <h1 className="title">airaider</h1>
        <div className="subtitle">prototype v4</div>

        <section className="start-camp">
          <h2>The Campaign</h2>
          <p className="start-blurb">Lead a band of sellswords week by week: take quests from the board, bring them home, raise the company.</p>
          {cc && (
            <button className="btn-main huge" onClick={() => onResume(csaved!)}>
              Continue
              <small>Week {cc.week} · Prestige {roman(cc.tier)} {TITLES[cc.tier]} · {cc.roster.filter(u => !u.dead).length} mercs · {cc.gold} gold</small>
            </button>
          )}
          <div className="seed-row center">
            <span className="seed-label">Seed</span>
            <input type="number" value={prefs.campSeed} onChange={e => setPrefs(p => ({ ...p, campSeed: Math.max(0, Math.floor(Number(e.target.value) || 0)) }))} />
            <button className="btn-small" title="Random seed" onClick={() => setPrefs(p => ({ ...p, campSeed: Math.floor(Math.random() * 1e6) }))}>🎲</button>
            <button className={cc ? 'btn-alt' : 'btn-main'} onClick={() => onBegin({ seed: prefs.campSeed, mode: 'campaign' })}>New campaign</button>
          </div>
          <AiSwitch mode={ai.mode} available={ai.available} onPick={m => ai.setMode(m)} onLog={onAiLog} />
        </section>

        <section className={`start-skirm ${prefs.skirmishOpen ? 'open' : ''}`}>
          <button className="skirm-toggle" onClick={() => setPrefs(p => ({ ...p, skirmishOpen: !p.skirmishOpen }))}>
            {prefs.skirmishOpen ? '▾' : '▸'} Skirmish <span>· one squad, fight after fight</span>
          </button>
          {prefs.skirmishOpen && (
            <>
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
              <div className="save-row">
                <button className="btn-main" onClick={() => onBegin({ seed: o.seed, level: o.level, size: o.size, kind: o.kind, family: o.family || undefined })}>Descend</button>
                {saved?.fight && <button className="btn-alt" onClick={() => onResume(saved)}>Continue skirmish (Lv {saved.level}, {saved.skirmish?.kind} #{saved.skirmish?.fights})</button>}
              </div>
            </>
          )}
        </section>

        <div className="save-row">
          {csaved && <button className="btn-small" onClick={() => exportSave(csaved)}>Export campaign</button>}
          {saved && <button className="btn-small" onClick={() => exportSave(saved)}>Export skirmish</button>}
          <button className="btn-small" onClick={() => fileRef.current?.click()}>Import save</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={e => { const fl = e.target.files?.[0]; if (fl) importSave(fl); }} />
        </div>
        {msg && <div className="start-msg">{msg}</div>}
      </div>
    </div>
  );
}
