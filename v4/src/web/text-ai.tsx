// Step 4: AI text in the GUI. The engine writes fallback text at once and swaps in the AI's when the answer lands (engine/text/ai.ts);
// the GUI only marks what is still waiting. App provides the ids of the requests in flight (empty with AI off); <AiText id> dims and
// pulses its text while its request waits, and glows once when the AI's text replaces the fallback.
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

/** request ids still waiting for AI text (quest:<id>, run:<quest id>, recruit:<merc id>, material:<id>, kit:<kit id>); empty when AI is off */
export const AiWaiting = createContext<ReadonlySet<string>>(new Set());

export const useAiWait = (id: string | null | undefined): boolean => {
  const w = useContext(AiWaiting);
  return !!id && w.has(id);
};

export const aiId = {
  quest: (id: number) => `quest:${id}`,
  run: (questId: number) => `run:${questId}`,
  recruit: (mercId: string) => `recruit:${mercId}`,
  material: (id: number) => `material:${id}`,
  kit: (id: string) => `kit:${id}`,
};

/** text that may still be the fallback: dim pulse while its request waits, one soft glow when the AI's text lands */
export function AiText({ id, children, className, quill, title }: { id: string | null | undefined; children: ReactNode; className?: string; quill?: boolean; title?: string }) {
  const wait = useAiWait(id);
  const was = useRef(wait);
  const [landed, setLanded] = useState(false);
  useEffect(() => {
    const prev = was.current;
    was.current = wait;
    if (!prev || wait) return;
    setLanded(true);
    const t = setTimeout(() => setLanded(false), 1400);
    return () => clearTimeout(t);
  }, [wait]);
  const cls = [className, wait ? 'ai-wait' : '', landed ? 'ai-in' : '', wait && quill ? 'ai-quill' : ''].filter(Boolean).join(' ');
  return <span className={cls || undefined} title={title}>{children}</span>;
}

/** the AI choice, for the start screen (four buttons and a note) and the top bar (a compact ✍ menu): off / Luna / Sonnet (D-0211) / Haiku (D-0275);
 *  a provider the proxy cannot serve is greyed out with the reason; onLog adds the AI log button beside it (designer 2026-10-26: AI query/response log,
 *  as v3's AI ledger; src/web/ai-log.tsx) */
export type AiPick = 'off' | 'luna' | 'sonnet' | 'haiku';
const PICKS: { m: AiPick; label: string; model: string; missing: string }[] = [
  { m: 'off', label: 'Off', model: '', missing: '' },
  { m: 'luna', label: 'Luna', model: 'gpt-6-luna', missing: 'the AI proxy holds no OPENAI_API_KEY' },
  { m: 'sonnet', label: 'Sonnet', model: 'Sonnet on your Claude subscription', missing: 'the AI proxy found no claude CLI' },
  { m: 'haiku', label: 'Haiku', model: 'Haiku on your Claude subscription', missing: 'the AI proxy found no claude CLI' },
];
const NOTE: Record<AiPick, string> = {
  off: 'Plain engine text only.',
  luna: 'gpt-6-luna writes quests, roads, recruits and gear; the plain text shows until it lands.',
  sonnet: 'Sonnet writes quests, roads, recruits and gear, through the claude CLI on your Claude subscription. Slower: about 6 s a call, 2 at a time.',
  haiku: 'Haiku writes quests, roads, recruits and gear, through the claude CLI on your Claude subscription. Cheaper than Sonnet (about a tenth of its list price), 3 at a time.',
};

export function AiSwitch({ mode, available, onPick, busy, compact, onLog }: { mode: AiPick; available: Record<Exclude<AiPick, 'off'>, boolean>; onPick: (m: AiPick) => void; busy?: number; compact?: boolean; onLog?: () => void }) {
  const any = available.luna || available.sonnet || available.haiku;
  const can = (m: AiPick): boolean => m === 'off' || available[m];
  const log = onLog ? <button className={`btn-small ai-log-btn ${compact ? 'compact' : ''}`} title="AI log" aria-label="AI log" onClick={onLog}><span className="emo">🧾</span>{compact ? '' : ' AI log'}</button> : null;
  if (compact) {
    if (!any) return log;
    const cur = PICKS.find(p => p.m === mode)!;
    return (<>
      <label className={`ai-switch compact ${mode !== 'off' ? 'on' : 'off'} ${busy ? 'busy' : ''}`}
        title={`AI text: ${mode === 'off' ? 'off' : cur.model}${busy ? ` · writing ${busy}` : ''}`}>
        <span className="emo">✍</span>
        <select value={mode} onChange={e => onPick(e.target.value as AiPick)} aria-label="AI text">
          {PICKS.map(p => <option key={p.m} value={p.m} disabled={!can(p.m)}>{p.label}</option>)}
        </select>
        {mode !== 'off' && busy ? <span className="ai-dots" /> : null}
      </label>
      {log}
    </>);
  }
  return (
    <div className="ai-row">
      <span className="ai-label"><span className="emo">✍</span> AI text</span>
      <span className="ai-pick" role="radiogroup" aria-label="AI text">
        {PICKS.map(p => (
          <button key={p.m} role="radio" aria-checked={mode === p.m} className={`ai-switch ${mode === p.m ? 'on' : 'off'}`} disabled={!can(p.m)}
            title={can(p.m) ? (p.model || 'plain engine text') : `Unavailable: ${p.missing}`} onClick={() => onPick(p.m)}>{p.label}</button>
        ))}
      </span>
      {log}
      <small>{any ? NOTE[mode] : 'No AI proxy (npm run gui starts it): plain engine text only.'}</small>
    </div>
  );
}
