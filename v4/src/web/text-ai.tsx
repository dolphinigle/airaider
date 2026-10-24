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

/** the AI switch, for the start screen and the top bar: on / off when the proxy holds a key, else says why there is none */
export function AiSwitch({ available, enabled, onToggle, busy, compact }: { available: boolean; enabled: boolean; onToggle: () => void; busy?: number; compact?: boolean }) {
  if (compact) {
    if (!available) return null;
    return (
      <button className={`ai-switch compact ${enabled ? 'on' : 'off'} ${busy ? 'busy' : ''}`} onClick={onToggle}
        title={`AI text ${enabled ? 'on' : 'off'} (gpt-6-luna)${busy ? ` · writing ${busy}` : ''} · click to switch ${enabled ? 'off' : 'on'}`}>
        <span className="emo">✍</span>{enabled ? (busy ? <span className="ai-dots" /> : null) : <s>AI</s>}
      </button>
    );
  }
  return (
    <div className="ai-row">
      <button className={`ai-switch ${enabled ? 'on' : 'off'}`} disabled={!available} onClick={onToggle} aria-pressed={enabled}>
        <span className="emo">✍</span> AI text <b>{available ? (enabled ? 'on' : 'off') : 'offline'}</b>
      </button>
      <small>{available ? (enabled ? 'Quests, roads, recruits and gear get AI-written text; the plain text shows until it lands.' : 'Plain engine text only.') : 'No AI proxy (npm run gui starts it): plain engine text only.'}</small>
    </div>
  );
}
