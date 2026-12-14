// D-0609 (the designer: "clicking a unit image splash should open a popup that zooms there / the unit card"): the splash zoom.
// One popup over the page: the unit's splash art large at the left (the full body, as tall as the window allows, never past its
// natural size, never cropped), the unit's own inspector card at the right (MercInspect or OtherInspect, as the unit card popup
// shows it; its small splash hidden here). On a phone the art is on top and the card under it, and the popup scrolls inside
// itself. Closes on the backdrop, the × or Escape (the kit's overlay core). Display only: no hire or level buttons.

import { useRef, useState, type PointerEvent as RPointerEvent, type WheelEvent as RWheelEvent } from 'react';
import type { GameState, Merc } from '../engine/types';
import { portal, tip, useOverlay } from './kit';
import { mercImg } from './look';
import { MercInspect, OtherInspect } from './screens/Merc';
import './zoom.css';

export function SplashZoom({ s, m, roster, onClose }: { s: GameState; m: Merc | null; roster: boolean; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const src = m ? mercImg(m, 'splash') : null;
  useOverlay(!!(m && src), onClose, box, true);
  if (!m || !src) return null;
  return portal(
    <div className="k-layer k-modal-layer sz-layer">
      <div className="k-backdrop sz-backdrop" onClick={onClose} aria-hidden="true" />
      <div ref={box} className="sz" role="dialog" aria-modal="true" aria-label={`${m.name}, splash art and card`} tabIndex={-1} data-testid="splash-zoom">
        <button type="button" className="k-ibtn sm k-plain k-x sz-x" aria-label="Close" {...tip(['Close', 'Esc'], { named: true })} onClick={onClose}><span className="k-ic" aria-hidden="true">×</span></button>
        <div className="sz-art"><img src={src} alt={`${m.name}, splash art`} /></div>
        <div className="sz-card">{roster ? <MercInspect s={s} m={m} /> : <OtherInspect s={s} m={m} />}</div>
      </div>
    </div>,
  );
}

/** D-1103 point 967 (the designer: "the splash image in enemy details should be zoomable"): a picture alone, large (the full figure, as
 *  tall as the window allows, never past its natural size, never cropped), over whatever opened it; the backdrop, × or Escape close it. */
export function ImageZoom({ src, alt, onClose }: { src: string | null; alt: string; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useOverlay(!!src, onClose, box, true);
  if (!src) return null;
  return portal(
    <div className="k-layer k-modal-layer sz-layer">
      <div className="k-backdrop sz-backdrop" onClick={onClose} aria-hidden="true" />
      <div ref={box} className="sz sz-only" role="dialog" aria-modal="true" aria-label={alt} tabIndex={-1} data-testid="image-zoom" onClick={onClose}>
        <button type="button" className="k-ibtn sm k-plain k-x sz-x" aria-label="Close" {...tip(['Close', 'Esc'], { named: true })} onClick={onClose}><span className="k-ic" aria-hidden="true">×</span></button>
        <div className="sz-art"><img src={src} alt={alt} /></div>
      </div>
    </div>,
  );
}

/**
 * D-1103 point 1558 (the designer: "should allow event image to be clicked and zoomed around too"): a picture over the whole window,
 * fit to it, then zoomed and moved about: the wheel zooms at the pointer (1x to 4x), a drag moves it, a click (no drag) zooms 2x there or
 * back to 1x, the − / + / 1:1 buttons do the same from the keyboard; the backdrop, × or Escape close it.
 */
export function PanZoom({ src, alt, onClose }: { src: string | null; alt: string; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null);
  const [v, setV] = useState({ k: 1, x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; vx: number; vy: number; moved: boolean } | null>(null);
  useOverlay(!!src, onClose, box, true);
  if (!src) return null;
  const clamp = (k: number): number => Math.max(1, Math.min(4, k));
  // zoom to k about a point (px, py) of the stage, measured from its centre: that point stays under the pointer
  const zoomAt = (k: number, px = 0, py = 0): void => setV(o => { const n = clamp(k), r = n / o.k; return n === 1 ? { k: 1, x: 0, y: 0 } : { k: n, x: px - (px - o.x) * r, y: py - (py - o.y) * r }; });
  const centred = (e: { clientX: number; clientY: number }): [number, number] => { const r = stage.current!.getBoundingClientRect(); return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]; };
  const onWheel = (e: RWheelEvent): void => { const [px, py] = centred(e); zoomAt(v.k * (e.deltaY < 0 ? 1.25 : 0.8), px, py); };
  const down = (e: RPointerEvent): void => { (e.target as Element).setPointerCapture?.(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, vx: v.x, vy: v.y, moved: false }; };
  const move = (e: RPointerEvent): void => { const d = drag.current; if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true; if (d.moved && v.k > 1) setV(o => ({ ...o, x: d.vx + dx, y: d.vy + dy })); };
  const up = (e: RPointerEvent): void => { const d = drag.current; drag.current = null; if (d && !d.moved) { const [px, py] = centred(e); zoomAt(v.k > 1 ? 1 : 2, px, py); } };
  return portal(
    <div className="k-layer k-modal-layer sz-layer pz-layer">
      <div className="k-backdrop sz-backdrop" onClick={onClose} aria-hidden="true" />
      <div ref={box} className="pz" role="dialog" aria-modal="true" aria-label={alt} tabIndex={-1} data-testid="pan-zoom">
        <div ref={stage} className={`pz-stage${v.k > 1 ? ' in' : ''}`} onWheel={onWheel} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { drag.current = null; }}>
          <img src={src} alt={alt} draggable={false} style={{ transform: `translate(${v.x}px, ${v.y}px) scale(${v.k})` }} />
        </div>
        <div className="pz-bar">
          <button type="button" className="btn small" aria-label="Zoom out" onClick={() => zoomAt(v.k * 0.8)} disabled={v.k <= 1}>−</button>
          <span className="pz-k" data-testid="pan-zoom-k">{Math.round(v.k * 100)}%</span>
          <button type="button" className="btn small" aria-label="Zoom in" onClick={() => zoomAt(v.k * 1.25)} disabled={v.k >= 4}>+</button>
          <button type="button" className="btn small" onClick={() => zoomAt(1)} disabled={v.k === 1}>Fit</button>
          <button type="button" className="btn small" aria-label="Close" {...tip(['Close', 'Esc'], { named: true })} onClick={onClose}>✕ Close</button>
        </div>
      </div>
    </div>,
  );
}
