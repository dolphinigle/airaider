// D-0609 (the designer: "clicking a unit image splash should open a popup that zooms there / the unit card"): the splash zoom.
// One popup over the page: the unit's splash art large at the left (the full body, as tall as the window allows, never past its
// natural size, never cropped), the unit's own inspector card at the right (MercInspect or OtherInspect, as the unit card popup
// shows it; its small splash hidden here). On a phone the art is on top and the card under it, and the popup scrolls inside
// itself. Closes on the backdrop, the × or Escape (the kit's overlay core). Display only: no hire or level buttons.

import { useRef } from 'react';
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
