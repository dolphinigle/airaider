// D-1103 point 1446 (the designer: "add a basic chat with merc/thrall feature -- pls note this is the basic version of the planned full
// version of v6. the basic version should just be like dialogues, with sometimes things happen (eg *scratches ear*, etc). you can add
// custom context to it as free text. it should have a memory size" / "it should have face cards though, i.e., ai should pick which
// expression to use. for the character, use the AVATAR as the one talking. (so youc annto chat with the avatar since its you)"): the talk
// with a merc or a thrall, over any screen. The avatar speaks; each reply shows the unit's face the AI picked, an action between asterisks
// set apart. The context (free text) and the memory size (tokens of the talk sent with each line) sit in the talk's settings. The engine
// keeps the talk on the unit (roster's chat commands); the AI hook answers it like every other request (text/ai.ts chatRequest).

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { P, aiRequests } from '../engine/index';
import { isAvatar } from '../engine/roster';
import type { ChatLine, Command, GameState, Merc, StepResult } from '../engine/types';
import { mercImg } from './look';
import { Modal } from './kit';
import './chat.css';

export interface ChatApi { openChat: (unit: string) => void }
const ChatContext = createContext<ChatApi | null>(null);
/** `openChat(id)` opens the talk with that unit (a no-op outside the game). */
export const useChat = (): ChatApi | null => useContext(ChatContext);

/** A unit's face for a talk line: the face the AI picked, else its plain face; the silhouette when it has no art. */
function Face({ m, face, size }: { m: Merc; face?: string; size: 'big' | 'small' }) {
  const [bad, setBad] = useState(false), src = mercImg(m, (face ? `face-${face}` : 'face') as never), plain = mercImg(m, 'face');
  useEffect(() => setBad(false), [src]);
  return <span className={`ch-face ${size}`}>{src && !bad ? <img src={src} alt="" draggable={false} onError={e => { if (plain && e.currentTarget.src !== new URL(plain, location.href).href) e.currentTarget.src = plain; else setBad(true); }} /> : <b>{m.name[0]}</b>}</span>;
}

/** A line's words, an action between asterisks in italics (*scratches an ear*). */
const Said = ({ text }: { text: string }) => <>{text.split(/(\*[^*]+\*)/g).map((p, i) => (/^\*[^*]+\*$/.test(p) ? <em key={i} className="ch-act">{p.slice(1, -1)}</em> : <span key={i}>{p}</span>))}</>;

/** D-1103 point 1546: the talk's Grok switch (on: this browser's talks ask Grok; off: the AI chosen in Settings) and what the proxy can
 *  serve; point 1554: Grok through the xAI API (paid per line) or the grok CLI on the subscription. */
export interface ChatGrok { pick: 'off' | 'api' | 'sub'; api: boolean; sub: boolean; set: (p: 'off' | 'api' | 'sub') => void }
const GROK_LABEL = { off: '⚡ Grok: off', api: '⚡ Grok: API', sub: '⚡ Grok: subscription' } as const;
const GROK_SAYS = { off: 'Replies come from the AI chosen in Settings.', api: 'Replies come from Grok through the xAI API (paid per line, chat only).', sub: 'Replies come from Grok on your Grok subscription, through the grok CLI (chat only; about 15 s a line).' } as const;
/** the next pick on a click: off, API, subscription, off, skipping what the proxy cannot serve */
function nextGrok(g: ChatGrok): ChatGrok['pick'] {
  const order = (['off', 'api', 'sub'] as const).filter(p => p === 'off' || g[p]);
  return order[(order.indexOf(g.pick) + 1) % order.length] ?? 'off';
}

function Talk({ s, m, av, act, aiOn, grok }: { s: GameState; m: Merc; av: Merc; act: (cmd: Command) => StepResult | null; aiOn: boolean; grok?: ChatGrok }) {
  const c = m.chat, lines: ChatLine[] = c?.lines ?? [];
  const waiting = aiRequests(s).some(r => r.kind === 'chat' && r.ref === m.id);
  const [text, setText] = useState(''), [opts, setOpts] = useState(false), [doing, setDoing] = useState(false); // doing: D-1103 point 1456, Do instead of Say
  const [ctx, setCtx] = useState(c?.context ?? ''), [mem, setMem] = useState(c?.memory ?? P.ai.chatMemory);
  // D-1103 point 1545 (the designer: "in the chat, allow to edit/delete previous chats"): ✎ rewrites a line in place, 🗑 takes it out
  const [editing, setEditing] = useState<number | null>(null), [draft, setDraft] = useState('');
  const saveEdit = (): void => { if (editing == null) return; const x = draft.trim(); act(x ? { t: 'chatEdit', unit: m.id, at: editing, text: x } : { t: 'chatDelete', unit: m.id, at: editing }); setEditing(null); };
  const end = useRef<HTMLDivElement>(null), box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [lines.length, waiting]);
  useEffect(() => { box.current?.focus(); }, []);
  const last = [...lines].reverse().find(l => l.by === 'unit');
  // the designer: "the chat context should be saved": the context and the memory size save by themselves (on the unit, in the save),
  // half a second after the last change and before a line is said, so nothing typed there is lost
  const saved = useRef({ ctx: c?.context ?? '', mem: c?.memory ?? P.ai.chatMemory });
  const keep = useCallback((): void => {
    if (saved.current.ctx.trim() === ctx.trim() && saved.current.mem === mem) return;
    saved.current = { ctx, mem };
    act({ t: 'chatSet', unit: m.id, context: ctx, memory: mem });
  }, [act, ctx, mem, m.id]);
  useEffect(() => { const h = window.setTimeout(keep, 500); return () => window.clearTimeout(h); }, [keep]);
  const keepNow = useRef(keep); keepNow.current = keep;
  useEffect(() => () => keepNow.current(), []); // on close
  const say = (): void => { if (!aiOn || waiting) return; keep(); act({ t: 'chat', unit: m.id, text: text.trim(), ...(doing && text.trim() ? { act: true } : {}) }); setText(''); }; // D-1103 point 1453: an empty line lets the unit go on
  const [lo, hi] = P.ai.chatMemoryRange;
  return (
    <div className="ch" data-testid="chat" data-unit={m.id}>
      <div className="ch-stage">
        <Face m={m} face={waiting ? undefined : last?.face} size="big" />
        <div className="ch-who"><b>{m.name}</b><span>{m.thrall ? 'thrall' : 'merc'} · talking with {av.name.split(' ')[0]}</span></div>
        {grok && <button type="button" className={`btn small${grok.pick !== 'off' ? ' on' : ''}`} data-testid="chat-grok" data-pick={grok.pick} aria-pressed={grok.pick !== 'off'} disabled={!grok.api && !grok.sub}
          title={grok.api || grok.sub ? `${GROK_SAYS[grok.pick]} Click for: ${GROK_LABEL[nextGrok(grok)].slice(2)}.` : 'Grok needs XAI_API_KEY in the .env file, or the grok CLI installed and logged in'}
          onClick={() => grok.set(nextGrok(grok))}>{GROK_LABEL[grok.pick]}</button>}
        <button type="button" className={`btn small${opts ? ' on' : ''}`} data-testid="chat-opts" aria-pressed={opts} onClick={() => setOpts(o => !o)}>⚙ Context & memory</button>
      </div>
      {opts && (
        <div className="ch-opts" data-testid="chat-settings">
          <label className="ch-ctx">Context for this talk (free text: where you are, what it is about, how {m.name.split(' ')[0]} feels)
            <textarea rows={3} value={ctx} maxLength={600} data-testid="chat-context" onChange={e => setCtx(e.target.value)} placeholder="e.g. Late at night by the fire, after a hard quest." /></label>
          <label className="ch-mem">Memory: the last <b>{mem.toLocaleString()}</b> tokens of the talk go with each line (more remembers more; each line costs more)
            <input type="range" min={lo} max={hi} step={100} value={mem} data-testid="chat-memory" onChange={e => setMem(Number(e.target.value))} /></label>
          <span className="row">
            <span className="note small" data-testid="chat-saved">{saved.current.ctx.trim() === ctx.trim() && saved.current.mem === mem ? '✓ saved with the game' : 'saving…'}</span>
            <button type="button" className="btn small" data-testid="chat-clear" disabled={!lines.length} onClick={() => { if (confirm(`Forget the whole talk with ${m.name}?`)) act({ t: 'chatClear', unit: m.id }); }}>🗑 Clear the talk</button>
          </span>
        </div>
      )}
      <div className="ch-log" data-testid="chat-log">
        {!lines.length && <p className="ch-empty">Say something to {m.name.split(' ')[0]}.</p>}
        {lines.map((l, i) => (
          <div key={i} className={`ch-line ${l.by}${editing === i ? ' editing' : ''}`} data-by={l.by} data-testid="chat-line">
            <Face m={l.by === 'you' ? av : m} face={l.face} size="small" />
            {editing === i ? (
              <span className="ch-edit">
                <textarea rows={3} value={draft} autoFocus data-testid="chat-edit-text" maxLength={l.by === 'you' ? P.ai.chatChars : P.ai.chatReplyChars} onChange={e => setDraft(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); saveEdit(); } if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setEditing(null); } }} />
                <span className="row"><button type="button" className="btn small go" data-testid="chat-edit-save" onClick={saveEdit}>Save</button><button type="button" className="btn small" onClick={() => setEditing(null)}>Cancel</button></span>
              </span>
            ) : <p className="ch-bubble"><Said text={l.text} /></p>}
            {editing !== i && <span className="ch-tools">
              <button type="button" className="ch-tool" data-testid="chat-edit" title="Edit this line" aria-label="Edit this line" onClick={() => { setEditing(i); setDraft(l.text); }}>✎</button>
              <button type="button" className="ch-tool" data-testid="chat-delete" title="Delete this line" aria-label="Delete this line" onClick={() => { if (editing != null && editing > i) setEditing(editing - 1); act({ t: 'chatDelete', unit: m.id, at: i }); }}>🗑</button>
            </span>}
          </div>
        ))}
        {waiting && <div className="ch-line unit"><Face m={m} size="small" /><p className="ch-bubble ch-typing" data-testid="chat-typing"><span className="ai-dots" /></p></div>}
        <div ref={end} />
      </div>
      <div className="ch-say">
        <span className="ch-mode" role="group" aria-label="Say or do" data-testid="chat-mode">
          <button type="button" className={`btn small${doing ? '' : ' on'}`} aria-pressed={!doing} onClick={() => setDoing(false)} title="Say it: spoken words">💬 Say</button>
          <button type="button" className={`btn small${doing ? ' on' : ''}`} aria-pressed={doing} data-testid="chat-do" onClick={() => setDoing(true)} title="Do it: an action, shown in italics">✋ Do</button>
        </span>
        <textarea ref={box} rows={2} value={text} maxLength={P.ai.chatChars} data-testid="chat-input" disabled={!aiOn}
          placeholder={aiOn ? (doing ? `What you do… (e.g. touch ${m.name.split(' ')[0]}'s cheek)` : `Talk to ${m.name.split(' ')[0]}… (Enter sends; empty: ${m.name.split(' ')[0]} goes on)`) : 'The AI is off: switch it on in ⚙ Settings to talk.'}
          onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); say(); } }} />
        <button type="button" className="btn go" data-testid="chat-send" disabled={!aiOn || waiting} onClick={say} title={text.trim() ? 'Say it' : 'Say nothing: let them go on'}>{text.trim() ? (doing ? 'Do ▸' : 'Say ▸') : 'Go on ▸'}</button>
      </div>
    </div>
  );
}

/** The talk's host, around the game's screens (App.tsx), as GoodCardHost: which unit's talk is open. */
export function ChatHost({ s, act, aiOn, grok, children }: { s: GameState; act: (cmd: Command) => StepResult | null; aiOn: boolean; grok?: ChatGrok; children?: ReactNode }) {
  const [id, setId] = useState<string | null>(null);
  const api = useMemo<ChatApi>(() => ({ openChat: (u: string) => setId(u) }), []);
  const close = useCallback(() => setId(null), []);
  const m = id ? [...s.roster.mercs, ...s.roster.thralls].find(x => x.id === id) : undefined, av = s.roster.mercs.find(isAvatar);
  useEffect(() => { if (id && !m) setId(null); }, [id, m]); // the unit has left: the talk closes
  return (
    <ChatContext.Provider value={api}>
      {children}
      <Modal open={!!m && !!av} onClose={close} title={m ? `Talk with ${m.name}` : ''} icon="💬" testid="chat-popup">
        {m && av && <Talk key={m.id} s={s} m={m} av={av} act={act} aiOn={aiOn || (!!grok && grok.pick !== 'off')} grok={grok} />}
      </Modal>
    </ChatContext.Provider>
  );
}

/** 💬 Talk on a unit's card: every merc and thrall but the avatar (the avatar is the one talking). */
export function TalkButton({ m }: { m: Merc }) {
  const chat = useChat();
  if (!chat || isAvatar(m) || m.captive) return null;
  return <button type="button" className="btn small" data-testid="talk" onClick={() => chat.openChat(m.id)}>💬 Talk</button>;
}
