// FT-057 (D-1190): a room just built or raised a tier plays its construction (scaffold, dust, the hammer's knocks) for BUILD_MS, then
// its celebration (sparkles, a "Built!" or "Tier N" tag, the level-up chime) for PARTY_MS. Reduced motion: a plain highlight and the
// chime once. The flag is raised.ts's, taken once as the room shows (a build made on Research plays here).

import { useEffect, useRef, useState } from 'react';
import { takeRaised, type Raised } from '../raised';
import { playOnce } from '../present/sound';

const BUILD_MS = 1000, PARTY_MS = 1300, CALM_MS = 1600, KNOCKS = [0, 320, 640];
export type RaiseFx = { r: Raised; phase: 'build' | 'party' | 'calm' };
const calm = (): boolean => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Each building of `rooms` ([name, tier]) whose flag is up: its animation's phase (several at once; housing shows it on every slot). */
export function useRaiseFxs(rooms: [string, number][]): Record<string, RaiseFx> {
  const [fx, setFx] = useState<Record<string, RaiseFx>>({});
  const [batch, setBatch] = useState<{ names: string[]; still: boolean } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const sig = rooms.map(([n, t]) => `${n}:${t}`).join('|');
  useEffect(() => {
    const got: Record<string, RaiseFx> = {}, still = calm();
    for (const [n] of rooms) { const r = takeRaised(n); if (r) got[n] = { r, phase: still ? 'calm' : 'build' }; }
    const names = Object.keys(got);
    if (names.length) { setFx(f => ({ ...f, ...got })); setBatch({ names, still }); }
  }, [sig]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { // the batch's own timers (never cut short by a later batch: each ends its own rooms)
    if (!batch) return;
    const edit = (g: (x: RaiseFx) => RaiseFx | null) => () => setFx(f => { const x = { ...f }; for (const n of batch.names) { const v = x[n] && g(x[n]!); if (v) x[n] = v; else delete x[n]; } return x; });
    const later = (ms: number, fn: () => void) => timers.current.push(setTimeout(fn, ms));
    if (batch.still) { later(0, () => playOnce('level-up')); later(CALM_MS, edit(() => null)); return; }
    KNOCKS.forEach(t => later(t, () => playOnce('hit-wood', 0.5)));
    later(BUILD_MS, () => { edit(x => ({ ...x, phase: 'party' }))(); playOnce('level-up'); });
    later(BUILD_MS + PARTY_MS, edit(() => null));
  }, [batch]);
  return fx;
}

/** The animation's overlay over the room (pointer-events none: the room stays usable while it plays). */
export function RaiseOverlay({ fx }: { fx: RaiseFx }) {
  const label = fx.r.kind === 'built' ? 'Built!' : `Tier ${fx.r.tier}`;
  return (
    <span className="braise" aria-hidden="true" data-testid="raise-fx" data-phase={fx.phase}>
      {fx.phase === 'build' && <><span className="braise-scaf" /><span className="braise-dust" /><span className="braise-ham">🔨</span></>}
      {fx.phase === 'party' && <span className="braise-spark">{[0, 1, 2, 3, 4, 5].map(i => <i key={i} style={{ ['--k' as string]: i }}>✦</i>)}</span>}
      {fx.phase !== 'build' && <span className="braise-tag">{label}</span>}
    </span>
  );
}
