// D-1147 (D-1103 point 616: "for things like "moment of the week" thats like chat between two mercs, maybe add a little animation with
// sprites?"): a small scene over a merc moment's line. The two mercs stand facing each other on the ground strip in their idle loop
// (their own sheets, ui.tsx Sprite), a bubble rises over each in turn, a short pause each, and the scene holds on the last; one merc
// alone (a solo moment) gets a thought bubble. The bubbles hold a mark, not words: the moment's line is narration ("Pell helped Jory
// out"), so it stays readable as plain text beside the scene, as the text UI prints it. A click skips to the end (and plays it again
// once ended); the pauses follow the quest player's speed setting; reduced motion shows the end at once. Never blocks the screen.

import { useEffect, useState } from 'react';
import type { GameState, Merc } from '../../engine/types';
import { baseBiome, seasonAt } from '../../engine/index';
import { entranceTier, holdImg, holdRoomSpec } from '../hold/art';
import { Face, Sprite } from '../ui';
import type { Act, Mood } from '../look';
import './moment.css';

/** D-1103 point 1297: a moment's backdrop: the room's art (front layer first), the fort's entrance and the season's view outdoors */
export function momentBackdrop(s: GameState, room: string | null): string[] | undefined {
  if (!room) return undefined;
  if (room === 'outdoors') return [holdImg(`entrance/entrance-t${entranceTier(s)}`), holdImg(`pano/${baseBiome(s)}-s${seasonAt(s, s.week).index + 1}`)];
  const r = holdRoomSpec(s, room);
  return [r.src, ...(r.fallback ? [r.fallback] : [])];
}

/** one bubble's pause at 1× (the quest player's speed, 2× by default, divides it) */
const BEAT_MS = 2200;
const reduced = (): boolean => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

/** The marks a moment's bubbles hold, in turn: a good or bad pair moment, or a solo moment by its id (events/data.ts SOLO). */
export const PAIR_MARKS = { good: ['!', '♪'], bad: ['!?', '💢'] } as const;
const SOLO_MARKS: Record<string, string> = { letter: '✉', badNews: '✉', homesick: '…', comrade: '✉', worried: '?' };
export const soloMark = (id: string): string => SOLO_MARKS[id.replace(/^solo\./, '')] ?? '…';

/**
 * A moment's scene: one or two units (the first stands left facing right, the second right facing left), each with its mark. The steps:
 * 0 nobody speaks yet, then one bubble a step; at the last a pair reacts (a good moment: both cheer for a beat; a bad one: both stand
 * serious) and the scene holds.
 */
// D-1103 point 1466 (the designer: "the "a story from xxx" should have a little animation like moments"): `work`, a solo unit at its Job
// (the week's story): it works until its bubble rises, then reacts as a pair does (a good week cheers for a beat, a bad one stands serious)
export function MomentScene({ units, good, marks, speed = 1, testid, small, backdrop, work }: { units: Merc[]; good: boolean; marks: readonly string[]; speed?: number; testid?: string; small?: boolean; backdrop?: string[]; work?: boolean }) {
  const n = units.length, end = n + 1, [step, setStep] = useState(() => (reduced() ? end : 0));
  const key = units.map(u => u.id).join('|') + marks.join('');
  useEffect(() => { setStep(reduced() ? end : 0); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (step >= end) return;
    const t = window.setTimeout(() => setStep(k => Math.min(end, k + 1)), (step === 0 ? 500 : BEAT_MS) / Math.max(1, speed));
    return () => window.clearTimeout(t);
  }, [step, end, speed]);
  const done = step >= end;
  // the pair's reaction once both have spoken: a good moment cheers for one beat (step n), then both stand at ease; a bad one stays serious
  const pose: Act = (n > 1 || work) && step >= n ? (good ? (step === n ? 'celebrate' : 'idle') : 'serious') : work ? 'work' : 'idle';
  const click = (): void => { if (!done) setStep(end); else if (!reduced()) setStep(0); };
  return (
    <button type="button" className={`msc${small ? ' small' : ''}${n === 1 ? ' solo' : ''}${backdrop?.length ? ' room' : ''}`} data-testid={testid} data-step={done ? 'end' : String(step)}
      style={backdrop?.length ? { backgroundImage: backdrop.map(u => `url(${u})`).join(', ') } : undefined} // D-1103 point 1297: the moment's room or the fort outdoors, front layer first
      aria-label={done ? 'Play the scene again' : 'Skip to the end of the scene'} onClick={click}>
      {units.map((u, i) => (
        <span key={u.id} className={`msc-u${i === 1 ? ' flip' : ''}`} style={{ left: n === 1 ? '50%' : i === 0 ? '30%' : '70%' }}>
          {step > i && <span className={`msc-b${n === 1 ? ' think' : ''}${good ? '' : ' bad'}`} aria-hidden="true">{marks[i] ?? '…'}</span>}
          <span className="msc-fig"><Sprite m={u} pose={pose} name={u.name} /></span>
          <span className="aname">{u.name.split(' ')[0]}</span>
        </span>
      ))}
    </button>
  );
}

/**
 * D-1155 (D-1103 point 642: "things in front page, "yargul: "good new for once"" should show sprite with dialogue bubble instead of
 * those"), D-1159 (point 646: "dialogues, e.g., in front page,s hould use merc face"): a merc's comment on the Paper, drawn as its face
 * portrait at the line's expression with the line in a speech bubble beside it, the tail toward the face. The line stays text (readable,
 * selectable); the bubble pops in once, at once under reduced motion.
 */
export function SaysLine({ unit, name, line, mood, testid }: { unit: Merc; name: string; line: string; mood: Mood; testid?: string }) {
  return (
    <div className="says" data-testid={testid} data-mood={mood}>
      <span className="says-fig" aria-hidden="true"><Face m={unit} name={name} mood={mood} /></span>
      <p className="says-b"><b>{name.split(' ')[0]}</b> {line}</p>
    </div>
  );
}
