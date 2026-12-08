// FT-057 (D-1190): a room just built or raised a tier plays its construction (scaffold, dust, the hammer's knocks) for BUILD_MS, then
// its celebration (sparkles, a "Built!" or "Tier N" tag, the level-up chime) for PARTY_MS. Reduced motion: a plain highlight and the
// chime once. The flag is raised.ts's, taken once as the room shows (a build made on Research plays here). D-1103 point 1280: a slot
// just opened plays its own: dug, the earth is cleared from the left in three pick knocks with clods flying; framed, three posts rise
// and two beams drop under the hammer; then a "Dug!" / "Framed!" tag and a smaller chime.

import { useEffect, useRef, useState } from 'react';
import { takeRaised, type Raised } from '../raised';
import { playOnce } from '../present/sound';

const BUILD_MS = 1000, PARTY_MS = 1300, CALM_MS = 1600, KNOCKS = [0, 320, 640];
export type RaiseFx = { r: Raised; phase: 'build' | 'party' | 'calm' };
const calm = (): boolean => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Each building (or `slot:<cell>`, raised.ts slotFx) of `rooms` ([name, tier]) whose flag is up: its animation's phase (several at once; housing shows it on every slot). */
export function useRaiseFxs(rooms: [string, number][]): Record<string, RaiseFx> {
  const [fx, setFx] = useState<Record<string, RaiseFx>>({});
  const [batch, setBatch] = useState<{ names: string[]; still: boolean; dig: boolean; small: boolean } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const sig = rooms.map(([n, t]) => `${n}:${t}`).join('|');
  useEffect(() => {
    const got: Record<string, RaiseFx> = {}, still = calm();
    for (const [n] of rooms) { const r = takeRaised(n); if (r) got[n] = { r, phase: still ? 'calm' : 'build' }; }
    const names = Object.keys(got);
    const opened = (n: string): boolean => got[n]!.r.kind === 'dug' || got[n]!.r.kind === 'framed';
    if (names.length) { setFx(f => ({ ...f, ...got })); setBatch({ names, still, dig: names.some(n => got[n]!.r.kind === 'dug'), small: names.every(opened) }); }
  }, [sig]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { // the batch's own timers (never cut short by a later batch: each ends its own rooms)
    if (!batch) return;
    const edit = (g: (x: RaiseFx) => RaiseFx | null) => () => setFx(f => { const x = { ...f }; for (const n of batch.names) { const v = x[n] && g(x[n]!); if (v) x[n] = v; else delete x[n]; } return x; });
    const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
    const chime = batch.small ? 'confirm' : 'level-up';
    if (batch.still) { later(0, () => playOnce(chime)); later(CALM_MS, edit(() => null)); return; }
    KNOCKS.forEach(t => later(t, () => playOnce(batch.dig ? 'hit-stone' : 'hit-wood', 0.5)));
    later(BUILD_MS, () => { edit(x => ({ ...x, phase: 'party' }))(); playOnce(chime); });
    later(BUILD_MS + PARTY_MS, edit(() => null));
  }, [batch]);
  return fx;
}

/** The animation's overlay over the room (pointer-events none: the room stays usable while it plays). */
export function RaiseOverlay({ fx }: { fx: RaiseFx }) {
  const k = fx.r.kind, label = k === 'built' ? 'Built!' : k === 'dug' ? 'Dug!' : k === 'framed' ? 'Framed!' : `Tier ${fx.r.tier}`;
  const work = k === 'dug'
    ? <><span className="bdig-earth" /><span className="bdig-at"><span className="bdig-pick">⛏</span><span className="bdig-clods">{[0, 1, 2, 3, 4].map(i => <i key={i} style={{ ['--k' as string]: i }} />)}</span></span></>
    : k === 'framed'
      ? <>{[0, 1, 2].map(i => <span key={i} className="bframe-post" style={{ ['--k' as string]: i }} />)}<span className="bframe-beam" /><span className="bframe-beam mid" /><span className="braise-dust" /><span className="braise-ham">🔨</span></>
      : <><span className="braise-scaf" /><span className="braise-dust" /><span className="braise-ham">🔨</span></>;
  return (
    <span className="braise" aria-hidden="true" data-testid="raise-fx" data-kind={k} data-phase={fx.phase}>
      {fx.phase === 'build' && work}
      {fx.phase === 'party' && <span className="braise-spark">{[0, 1, 2, 3, 4, 5].map(i => <i key={i} style={{ ['--k' as string]: i }}>✦</i>)}</span>}
      {fx.phase !== 'build' && <span className="braise-tag">{label}</span>}
    </span>
  );
}
