// D-0593 (the designer: "for special thresholds like that, including level ups, should be a popup ... so more "rewardin""): the
// one reward popup. A centred card on the dark stage surface over a dimmed page: the title, the big picture with turning rays and a
// burst behind it, the headline, the sub lines, any children (the level-up's cards) and one button. `loud` is a big prize: a gold
// frame, a bigger burst. It closes on its button, the backdrop, Escape or Enter (the kit's overlay core: focus trap, focus return).
// Display only: the caller decides when it opens and what it says. prefers-reduced-motion: no rays turning, no burst.

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { portal, useOverlay } from './kit';
import { sfx, type Sfx } from './sound';
import './reward-popup.css';

export interface RewardPopupProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;            // "Prestige 20 reached", "Level up!"
  art?: ReactNode;             // the big picture or icon, rays and burst behind it
  headline?: ReactNode;        // the reward's own words, large
  lines?: ReactNode[];         // the small lines under it (what it is, where to find it, the next rung)
  children?: ReactNode;        // anything else (the level-up's unit cards)
  button?: string;             // the one button's label (default "Nice!")
  onButton?: () => void;       // the button's own press (a Go to a screen; default: onClose); the backdrop, Escape and Enter still only close
  loud?: boolean;              // a big prize: gold frame, bigger burst
  wide?: boolean;              // room for several cards side by side
  compact?: boolean;           // a notice: a small picture beside the title, no rays, wider lines, so its words fit without scrolling
  sound?: Sfx;                 // an existing cue played as it opens
  testid?: string;
}

/** Whether a scroll box still has words below its fold (a short screen): the popup then shows its "More below" hint. */
function useMoreBelow(open: boolean) {
  const ref = useRef<HTMLDivElement>(null), [more, setMore] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!open || !el) return;
    const check = (): void => setMore(el.scrollTop + el.clientHeight < el.scrollHeight - 4);
    check();
    el.addEventListener('scroll', check, { passive: true });
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(check);
    ro?.observe(el);
    for (const c of Array.from(el.children)) ro?.observe(c);
    window.addEventListener('resize', check);
    return () => { el.removeEventListener('scroll', check); ro?.disconnect(); window.removeEventListener('resize', check); };
  }, [open]);
  return { ref, more };
}

export function RewardPopup({ open, onClose, title, art, headline, lines, children, button = 'Nice!', onButton, loud, wide, compact, sound, testid }: RewardPopupProps) {
  const box = useRef<HTMLDivElement>(null);
  const { ref: scroll, more } = useMoreBelow(open);
  useOverlay(open, onClose, box, true);
  useEffect(() => { if (open && sound) sfx(sound); }, [open, sound]);
  if (!open) return null;
  const name = typeof title === 'string' ? title : 'Reward';
  return portal(
    <div className="k-layer k-modal-layer rwp-layer">
      <div className="k-backdrop rwp-backdrop" onClick={onClose} aria-hidden="true" />
      <div ref={box} className={`rwp on-dark${loud ? ' loud' : ''}${wide ? ' wide' : ''}${compact ? ' compact' : ''}`} role="dialog" aria-modal="true" aria-label={name} tabIndex={-1} data-testid={testid}
        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); onClose(); } }}>
        <div className="rwp-scroll" ref={scroll}>
          {compact ? <h2 className="rwp-title">{art != null && <span className="rwp-icon" aria-hidden="true">{art}</span>}{title}</h2> : <h2 className="rwp-title">{title}</h2>}
          {art != null && !compact && (
            <div className="rwp-art">
              <span className="rwp-raybox" aria-hidden="true"><span className="rwp-rays" /></span>
              <span className="rwp-burst" aria-hidden="true" />
              <span className="rwp-pic">{art}</span>
            </div>
          )}
          {headline != null && <p className="rwp-head">{headline}</p>}
          {lines?.filter(l => l != null && l !== false && l !== '').map((l, i) => <p key={i} className="rwp-line">{l}</p>)}
          {children}
        </div>
        {more && <button type="button" className="rwp-more" data-testid={testid ? `${testid}-more` : undefined} onClick={() => scroll.current?.scrollBy({ top: scroll.current.clientHeight * 0.8, behavior: 'smooth' })}>More below ▾</button>}
        <div className="rwp-foot"><button type="button" className="rwp-btn" data-testid={testid ? `${testid}-ok` : undefined} onClick={onButton ?? onClose}>{button}</button></div>
      </div>
    </div>,
  );
}
