// D-1103 point 1548 (docs/design/event-design.md "Presentation": "Unit and life events add the cast in a corner"; the designer: "the PICTURE
// should be like the snowball fight ones, full picture. but just have the sprites also doing on bottom left or something", "the box is really
// ugly. can you try removing the box?", "maybe just give the characters outline", "and animate their bubbles or something"): an event's cast
// standing straight on its picture's bottom left, no box: each sprite lightly outlined with a soft shadow at its feet and its first name in
// white outlined text. A bubble rises over each in turn (it types "…", pops, bobs, fades before the next one's); once all have spoken the
// cast reacts (a good event cheers for a beat, a bad one stands serious) and holds. At most P_MAX shown; the rest named "+N". A click
// replays; reduced motion shows the end at once. The scene is flavor: the event's words and chips carry its facts.

import { useEffect, useState } from 'react';
import type { Merc } from '../../engine/types';
import { Sprite } from '../ui';
import type { Act } from '../look';
import { PAIR_MARKS } from './MomentScene';

const P_MAX = 3;
const BEAT_MS = 1900;
const reduced = (): boolean => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

/** One bubble: it types "…" for a moment, then shows its mark (reduced motion: the mark at once). */
function Bubble({ mark, bad }: { mark: string; bad: boolean }) {
  const [typed, setTyped] = useState(reduced);
  useEffect(() => { if (typed) return; const t = window.setTimeout(() => setTyped(true), 600); return () => window.clearTimeout(t); }, [typed]);
  return <span className={`evc-b${bad ? ' bad' : ''}${typed ? ' said' : ''}`} aria-hidden="true">{typed ? mark : '…'}</span>;
}

export function EventCast({ units, good }: { units: Merc[]; good: boolean }) {
  const shown = units.slice(0, P_MAX), n = shown.length, end = n + 1, [step, setStep] = useState(() => (reduced() ? end : 0));
  const key = shown.map(u => u.id).join('|');
  useEffect(() => { setStep(reduced() ? end : 0); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (step >= end) return;
    const t = window.setTimeout(() => setStep(k => Math.min(end, k + 1)), step === 0 ? 600 : BEAT_MS);
    return () => window.clearTimeout(t);
  }, [step, end]);
  if (!n) return null;
  const marks = good ? PAIR_MARKS.good : PAIR_MARKS.bad;
  const pose: Act = step >= n ? (good ? (step === n ? 'celebrate' : 'idle') : 'serious') : 'idle';
  return (
    <span className="evc" data-testid="event-cast" data-step={step >= end ? 'end' : String(step)} role="button" tabIndex={0}
      aria-label={`${shown.map(u => u.name).join(', ')}: play the scene again`} onClick={e => { e.stopPropagation(); setStep(reduced() ? end : 0); }}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setStep(reduced() ? end : 0); } }}>
      {shown.map((u, i) => (
        <span key={u.id} className={`evc-u${i % 2 ? ' flip' : ''}`}>
          {step === i + 1 && step <= n && <Bubble mark={marks[i % marks.length]!} bad={!good} />}
          <span className="evc-fig"><Sprite m={u} pose={pose} name={u.name} /></span>
          <span className="evc-name">{u.name.split(' ')[0]}</span>
        </span>
      ))}
      {units.length > n && <span className="evc-more">+{units.length - n}</span>}
    </span>
  );
}
