// Anchored particles (D-1206, P814): one canvas over each painted room (and the panorama) that particles.json gives sources for, all
// driven by the central particle system (stage/particles.js emitters) in one animation loop. The player's graphics setting (Low /
// Medium / High, stage/quality.ts); nothing under reduced motion. particles.json: { "<path under img/hold, no extension>": ParticleSource[] }, written by the Haiku read.

import { memo, useEffect, useRef } from 'react';
import { Particles, type ParticleSource } from '../stage/particle-system';
import { cleanSources } from '../stage/room';
import { QUALITY, loadGfx } from '../stage/quality';
import type { Rect } from './geom';

/** The particles.json key of a picture's path ("img/hold/rooms/smithy-above-t2.webp" -> "rooms/smithy-above-t2"). */
export const fxKey = (src: string): string => src.replace(/^img\/hold\//, '').replace(/\.webp$/, '');
const reduced = (): boolean => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const CW = 480; // a canvas's backing width (the room's own units)

export const RoomFx = memo(function RoomFx({ boxes, sources }: { boxes: { key: string; rect: Rect; src: string }[]; sources: Record<string, ParticleSource[]> }) {
  const on = boxes.flatMap(b => { const ss = cleanSources({ sources: sources[fxKey(b.src)] }); return ss.length ? [{ ...b, ss }] : []; });
  const refs = useRef<(HTMLCanvasElement | null)[]>([]);
  const sig = on.map(b => `${b.key}=${b.src}`).join('|');
  useEffect(() => {
    if (!on.length || reduced()) return;
    const q = QUALITY[loadGfx()], ems = on.map(b => Particles.emitters(b.ss, { rate: q.particles, max: q.maxParts }));
    let raf = 0, last = 0;
    const loop = (now: number): void => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
      ems.forEach((em, i) => {
        const c = refs.current[i], ctx = c?.getContext('2d');
        if (!c || !ctx) return;
        ctx.clearRect(0, 0, c.width, c.height); em.step(dt); em.draw(ctx, { x: 0, y: 0, w: c.width, h: c.height });
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [sig]); // eslint-disable-line react-hooks/exhaustive-deps
  if (reduced()) return null;
  return <>{on.map((b, i) => (
    <canvas key={b.key} ref={el => { refs.current[i] = el; }} className="hfx" aria-hidden="true" width={CW} height={Math.round((CW * b.rect.h) / b.rect.w)}
      style={{ left: b.rect.x, top: b.rect.y, width: b.rect.w, height: b.rect.h }} />
  ))}</>;
});
