// FT-060: the save slots, in the ⚙ Settings drawer (save, load, delete) and on the title screen's Load game (load, delete). Each slot
// shows its name, week, gold, mercs and when it was saved; overwriting, deleting and loading over a game in play ask first, in the row.

import { useEffect, useRef, useState } from 'react';
import type { GameState } from '../engine/types';
import { Chip, pushToast } from './kit';
import { saveKV } from './store';
import { SLOTS, autosNewest, deleteSlot, listSlots, readAuto, readSlot, savedAtText, writeSlot, type KV, type SlotMeta } from './saves';
import './saves.css';

const store = (): KV | null => { try { return typeof localStorage === 'undefined' && typeof indexedDB === 'undefined' ? null : saveKV; } catch { return null; } }; // D-1103 point 1515: IndexedDB

type Ask = { n: number; what: 'save' | 'load' | 'del' | 'auto' }; // auto: load autosave n

/** game: the game in play (its slots can be saved to; loading replaces it, so it asks first); none on the title screen. */
export function SaveSlots({ game, onLoad }: { game?: GameState; onLoad: (g: GameState) => void }) {
  const kv = store();
  const [slots, setSlots] = useState<(SlotMeta | null)[]>(() => (kv ? listSlots(kv) : Array<SlotMeta | null>(SLOTS).fill(null)));
  const [name, setName] = useState('');
  const [ask, setAsk] = useState<Ask | null>(null);
  const [msg, setMsg] = useState('');
  const msgRef = useRef<HTMLParagraphElement | null>(null);
  useEffect(() => { if (msg) msgRef.current?.scrollIntoView?.({ block: 'nearest' }); }, [msg]);
  const refresh = (): void => { if (kv) setSlots(listSlots(kv)); };
  if (!kv) return <p className="note bad">This browser keeps no storage: save slots are off (Export save still works).</p>;

  const save = (n: number): void => {
    if (!game) return;
    const err = writeSlot(kv, n, game, name);
    setAsk(null); refresh();
    if (err) { setMsg(err); return; }
    setMsg(''); setName('');
    pushToast({ icon: '💾', text: `Saved to slot ${n}`, tone: 'ok' });
  };
  const load = (n: number): void => {
    setAsk(null);
    const g = readSlot(kv, n);
    if (!g) { setMsg(`Slot ${n} holds no game this version can load.`); refresh(); return; }
    setMsg(''); onLoad(g);
  };
  const del = (n: number): void => { deleteSlot(kv, n); setAsk(null); setMsg(''); refresh(); };
  const loadAuto = (n: number): void => {
    setAsk(null);
    const g = readAuto(kv, n);
    if (!g) { setMsg('That autosave holds no game this version can load.'); return; }
    setMsg(''); onLoad(g);
  };
  const go = (a: Ask): void => (a.what === 'save' ? save(a.n) : a.what === 'load' ? load(a.n) : a.what === 'auto' ? loadAuto(a.n) : del(a.n));
  const autos = autosNewest(kv);

  const question = (a: Ask, m: SlotMeta | null): string =>
    a.what === 'save' ? `Overwrite ${m?.name ?? `slot ${a.n}`}?` : a.what === 'del' ? `Delete ${m?.name ?? `slot ${a.n}`}?` : 'Load it? It replaces the game in play (save that to a slot first to keep it).';
  const askingAuto = (n: number): Ask | null => (ask?.what === 'auto' && ask.n === n ? ask : null);

  return (
    <div className="saveslots" data-testid="save-slots">
      {game && (
        <label className="ss-name">Name
          <input type="text" value={name} maxLength={40} placeholder={`Week ${game.week}`} aria-label="Save name" data-testid="slot-name" onChange={e => setName(e.target.value)} />
        </label>
      )}
      {msg && <p ref={msgRef} className="note bad ss-msg" role="alert" data-testid="slot-msg">⚠ {msg}</p>}
      <ol className="ss-list">
        {slots.map((m, i) => {
          const n = i + 1, asking = ask?.n === n ? ask : null;
          return (
            <li key={n} className={`ss-row${m ? '' : ' ss-empty'}`} data-testid={`slot-${n}`}>
              <span className="ss-head">
                <b className="ss-title"><span className="ss-n">{n}</span>{m ? m.name : `Slot ${n}`}</b>
                {m ? <span className="ss-when">{savedAtText(m.savedAt)}</span> : <span className="ss-when">Empty</span>}
              </span>
              {m && <span className="ss-chips">
                <Chip size="sm" icon="📅" n={m.week} text="week" tip={['Week']} />
                <Chip size="sm" icon="🪙" n={m.gold} tone="gold" tip={['Gold']} />
                <Chip size="sm" icon="👥" n={m.mercs} text="mercs" tip={['Mercs']} />
              </span>}
              {asking
                ? <span className="ss-ask"><span>{question(asking, m)}</span>
                    <button type="button" className="btn small" onClick={() => setAsk(null)}>No</button>
                    <button type="button" className={`btn small ${asking.what === 'del' ? 'danger' : 'go'}`} data-testid={`slot-yes-${n}`} onClick={() => go(asking)}>Yes</button></span>
                : <span className="ss-btns">
                    {game && <button type="button" className="btn small" data-testid={`slot-save-${n}`} onClick={() => (m ? setAsk({ n, what: 'save' }) : save(n))}>💾 Save</button>}
                    {m && <button type="button" className="btn small go" data-testid={`slot-load-${n}`} onClick={() => (game ? setAsk({ n, what: 'load' }) : load(n))}>📂 Load</button>}
                    {m && <button type="button" className="btn small" data-testid={`slot-del-${n}`} onClick={() => setAsk({ n, what: 'del' })}>🗑 Delete</button>}
                  </span>}
            </li>
          );
        })}
      </ol>
      {autos.length > 0 && <>
        <h4 className="ss-autohead">Autosaves · the start of each of the last 3 weeks</h4>
        <ol className="ss-list" data-testid="autosaves">
          {autos.map(m => {
            const asking = askingAuto(m.n);
            return (
              <li key={`a${m.n}`} className="ss-row" data-testid={`auto-${m.week}`}>
                <span className="ss-head"><b className="ss-title"><span className="ss-n">⟳</span>Week {m.week}</b><span className="ss-when">{savedAtText(m.savedAt)}</span></span>
                <span className="ss-chips">
                  <Chip size="sm" icon="🪙" n={m.gold} tone="gold" tip={['Gold']} />
                  <Chip size="sm" icon="👥" n={m.mercs} text="mercs" tip={['Mercs']} />
                </span>
                {asking
                  ? <span className="ss-ask"><span>{question(asking, m)}</span>
                      <button type="button" className="btn small" onClick={() => setAsk(null)}>No</button>
                      <button type="button" className="btn small go" data-testid={`auto-yes-${m.week}`} onClick={() => go(asking)}>Yes</button></span>
                  : <span className="ss-btns"><button type="button" className="btn small go" data-testid={`auto-load-${m.week}`} onClick={() => (game ? setAsk({ n: m.n, what: 'auto' }) : loadAuto(m.n))}>📂 Load</button></span>}
              </li>
            );
          })}
        </ol>
      </>}
    </div>
  );
}
