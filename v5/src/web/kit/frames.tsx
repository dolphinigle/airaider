// Panel, ScreenHead, Drawer, Modal, Popover, Dock (ui-language.md section 3): the container half of the kit. Pure presentation:
// the overlays (Drawer, Modal, Popover) trap focus, close on Esc (the topmost one only) and hand focus back to their opener; the
// Drawer and the Popover become bottom sheets under 700px. Every press inside them is the caller's (a listed choice or a view state).

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import type { Choice } from '../../engine/types';
import { ChoiceBtn } from '../ui';
import { tip, type TipLines } from './tip';
import { uiSoft } from '../sound';
import './kit.css';

type Send = (c: Choice) => void;

// ------------------------------------------------------------ Panel

export type PanelTone = 'plain' | 'dark' | 'warn';
/** The one framed box: `--card` with `--edge`, `--r-lg` and `--sh1`. The optional header is an icon and a Title-case name at
 * `--t-sm` 600, with the right-side slot. `flat`: on `--bg` it is a `--panel` box (a screen's main frame) in place of a card. */
export function Panel({ title, icon, right, tone = 'plain', flat, className, testid, children }: {
  title?: ReactNode; icon?: ReactNode; right?: ReactNode; tone?: PanelTone; flat?: boolean; className?: string; testid?: string; children?: ReactNode;
}) {
  const head = title != null || icon != null || right != null;
  return (
    <section className={`k-panel p-${tone}${flat ? ' flat' : ''}${tone === 'dark' ? ' on-dark' : ''}${className ? ` ${className}` : ''}`} data-testid={testid}>
      {head && (
        <header className="k-phead">
          {icon != null && <span className="k-ic" aria-hidden="true">{icon}</span>}
          {title != null && <h3 className="k-ptitle">{title}</h3>}
          {right != null && <span className="k-pright">{right}</span>}
        </header>
      )}
      {children}
    </section>
  );
}

// ------------------------------------------------------------ ScreenHead

/** ← Back (the screen's listed back choice, its destination in the tip), the screen's game name (Spectral SC, `--t-lg`), then the
 * right-side buttons. No crumb and no week: `crumb` is accepted and shows nothing (ui-language.md section 3) until every screen
 * drops it. `cs`: the screen's choices, where the back choice is found; `back` passes one directly. */
export function ScreenHead({ title, icon, right, cs, back, send }: {
  title: ReactNode; icon?: ReactNode; right?: ReactNode; crumb?: ReactNode; cs?: Choice[]; back?: Choice; send: Send;
}) {
  const b = back ?? cs?.find(c => c.id === 'back');
  return (
    <div className="shead k-shead">
      <div className="k-shl">
        {b && <ChoiceBtn c={b} send={send} kind="small">← Back</ChoiceBtn>}
        {icon != null && <span className="k-ic" aria-hidden="true">{icon}</span>}
        <h2 className="k-stitle">{title}</h2>
      </div>
      {right != null && <div className="k-shr">{right}</div>}
    </div>
  );
}

// ------------------------------------------------------------ the overlay core: the stack, the focus trap, Esc, focus return

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const stack: symbol[] = []; // the open overlays, the topmost last: Esc and Tab belong to it alone
let locks = 0, lockWas = '';

/** The phone layout (at most 700px, ui-language.md section 8), live. */
export function useNarrow(): boolean {
  const q = '(max-width: 700px)';
  const [n, setN] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q), f = () => setN(m.matches);
    f(); m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return n;
}

/**
 * While `open`: this overlay is on the stack; focus moves onto `box` (the dialog) and stays inside it (Tab and
 * Shift+Tab wrap; focus that lands outside comes back); Esc closes it when it is the topmost; `lock` stops the page scrolling under
 * it. On close, focus returns to the element that had it when the overlay opened.
 */
export function useOverlay(open: boolean, onClose: () => void, box: RefObject<HTMLElement | null>, lock: boolean): void {
  const close = useRef(onClose); close.current = onClose;
  useEffect(() => {
    if (!open) return;
    const me = Symbol('overlay'), opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    stack.push(me);
    uiSoft('open'); // D-1118: every overlay opens and closes with a sound (a named sound of the same moment, a popup's chime, stands in)
    const top = () => stack[stack.length - 1] === me;
    const items = (): HTMLElement[] => [...(box.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])].filter(el => el.offsetParent !== null || el === document.activeElement);
    // the dialog itself takes focus (not its first button, whose tip the #tip layer would pop up at once); Tab then walks its items
    const enter = () => box.current?.focus({ preventScroll: true });
    const raf = requestAnimationFrame(enter);
    const key = (e: KeyboardEvent) => {
      if (!top()) return;
      if (e.key === 'Escape' && e.target instanceof Element && e.target.closest('[data-esc="own"]')) return; // a field whose Esc cancels its own edit
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close.current(); return; }
      if (e.key !== 'Tab' || !box.current) return;
      const list = items();
      if (!list.length) { e.preventDefault(); box.current.focus({ preventScroll: true }); return; }
      const first = list[0]!, last = list[list.length - 1]!, at = document.activeElement, out = at === box.current || !box.current.contains(at);
      if (e.shiftKey && (at === first || out)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (at === last || out)) { e.preventDefault(); first.focus(); }
    };
    const into = (e: FocusEvent) => { if (top() && box.current && e.target instanceof Node && !box.current.contains(e.target)) enter(); };
    document.addEventListener('keydown', key, true);
    document.addEventListener('focusin', into);
    if (lock) { if (!locks++) { lockWas = document.body.style.overflow; document.body.style.overflow = 'hidden'; } }
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', key, true);
      document.removeEventListener('focusin', into);
      const i = stack.indexOf(me); if (i >= 0) stack.splice(i, 1);
      uiSoft('close');
      if (lock && !--locks) document.body.style.overflow = lockWas;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [open, box, lock]);
}

export const portal = (node: ReactNode) => (typeof document === 'undefined' ? null : createPortal(node, document.body));

/** The × that closes an overlay (an IconBtn look; the overlay's own view state, never a choice). */
function CloseX({ onClose, name }: { onClose: () => void; name: string }) {
  return <button type="button" className="k-ibtn sm k-plain k-x" aria-label={`Close ${name}`} {...tip(['Close', 'Esc'], { named: true })} onClick={onClose}><span className="k-ic" aria-hidden="true">×</span></button>;
}

// ------------------------------------------------------------ Drawer

/** A side sheet on desktop (420px, right, `--panel`, `--sh2`), a bottom sheet on a phone (up to 85vh, a grab handle). Esc and
 * the backdrop close it. It holds detail: a merc card from the squad picker, Prestige in use, Access toggles, the run log, settings. */
export function Drawer({ open, onClose, title, icon, testid, children }: { open: boolean; onClose: () => void; title: ReactNode; icon?: ReactNode; testid?: string; children?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useOverlay(open, onClose, box, true);
  if (!open) return null;
  const name = typeof title === 'string' ? title : 'drawer';
  return portal(
    <div className="k-layer k-drawer-layer">
      <div className="k-backdrop" onClick={onClose} aria-hidden="true" />
      <div ref={box} className="k-drawer" role="dialog" aria-modal="true" aria-label={name} tabIndex={-1} data-testid={testid}>
        <span className="k-grab" aria-hidden="true" />
        <header className="k-ohead">{icon != null && <span className="k-ic" aria-hidden="true">{icon}</span>}<h2 className="k-otitle">{title}</h2><CloseX onClose={onClose} name={name} /></header>
        <div className="k-obody">{children}</div>
      </div>
    </div>,
  );
}

// ------------------------------------------------------------ Modal

/** The one overlay (the Icon key, the AI log, a unit's card): centred, `--panel` on a dimmed page, its title and ×; `wide` for a
 * table, `narrow` for one card. */
export function Modal({ open, onClose, title, icon, wide, narrow, testid, children }: { open: boolean; onClose: () => void; title: ReactNode; icon?: ReactNode; wide?: boolean; narrow?: boolean; testid?: string; children?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useOverlay(open, onClose, box, true);
  if (!open) return null;
  const name = typeof title === 'string' ? title : 'dialog';
  return portal(
    <div className="k-layer k-modal-layer">
      <div className="k-backdrop" onClick={onClose} aria-hidden="true" />
      <div ref={box} className={`k-modal${wide ? ' wide' : ''}${narrow ? ' narrow' : ''}`} role="dialog" aria-modal="true" aria-label={name} tabIndex={-1} data-testid={testid}>
        <header className="k-ohead">{icon != null && <span className="k-ic" aria-hidden="true">{icon}</span>}<h2 className="k-otitle">{title}</h2><CloseX onClose={onClose} name={name} /></header>
        <div className="k-obody">{children}</div>
      </div>
    </div>,
  );
}

// ------------------------------------------------------------ Popover

type Anchor = HTMLElement | null | RefObject<HTMLElement | null>;
const anchorEl = (a: Anchor): HTMLElement | null => (a && 'current' in a ? a.current : (a as HTMLElement | null));

/** Anchored to the slot or button that opened it (below it, else above; kept inside the window): a picker (assign a worker,
 * place a relic, choose a lesson). A press outside it or Esc closes it. On a phone it becomes a bottom sheet over a backdrop. */
export function Popover({ anchor, open, onClose, title, testid, children }: { anchor: Anchor; open: boolean; onClose: () => void; title?: ReactNode; testid?: string; children?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const narrow = useNarrow();
  const [pos, setPos] = useState<CSSProperties>({ visibility: 'hidden' });
  useOverlay(open, onClose, box, narrow);
  useLayoutEffect(() => {
    if (!open || narrow) return;
    const place = () => {
      const a = anchorEl(anchor), el = box.current;
      if (!a || !el) return;
      const r = a.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight, gap = 6, m = 8;
      const left = Math.max(m, Math.min(window.innerWidth - w - m, r.left));
      const below = r.bottom + gap, above = r.top - gap - h;
      const top = below + h <= window.innerHeight - m || above < m ? Math.min(below, Math.max(m, window.innerHeight - h - m)) : above;
      setPos({ left: Math.round(left), top: Math.round(top) });
    };
    place();
    window.addEventListener('resize', place); window.addEventListener('scroll', place, true);
    return () => { window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true); };
  }, [open, narrow, anchor]);
  useEffect(() => { // a press outside the popover and its anchor closes it (desktop; the phone sheet has its backdrop)
    if (!open || narrow) return;
    const down = (e: PointerEvent) => {
      const t = e.target as Node | null, a = anchorEl(anchor);
      if (t && !box.current?.contains(t) && !a?.contains(t)) onClose();
    };
    document.addEventListener('pointerdown', down, true);
    return () => document.removeEventListener('pointerdown', down, true);
  }, [open, narrow, anchor, onClose]);
  useEffect(() => { if (!open) setPos({ visibility: 'hidden' }); }, [open]);
  if (!open) return null;
  const name = typeof title === 'string' ? title : 'picker';
  const head = title != null || narrow;
  const body = (
    <div ref={box} className={`k-pop${narrow ? ' sheet' : ''}`} role="dialog" aria-label={name} tabIndex={-1} data-testid={testid} style={narrow ? undefined : pos}>
      {narrow && <span className="k-grab" aria-hidden="true" />}
      {head && <header className="k-ohead">{title != null && <h2 className="k-otitle">{title}</h2>}{narrow && <CloseX onClose={onClose} name={name} />}</header>}
      <div className="k-obody">{children}</div>
    </div>
  );
  return portal(narrow
    ? <div className="k-layer k-pop-layer"><div className="k-backdrop" onClick={onClose} aria-hidden="true" />{body}</div>
    : <div className="k-pop-layer flat">{body}</div>);
}

// ------------------------------------------------------------ Dock

/** A sticky bottom bar (`--dark`, `--sh2`, `.on-dark`): the base's End-week bar, the squad bar, the idle tray. It sits in the flow
 * (sticky), so it keeps its own height and content never hides under it; it pads for the phone's safe area, and while it shows it
 * sets `--k-dock-h` on the page so the toasts stand above it. */
export function Dock({ className, testid, tip: t, children }: { className?: string; testid?: string; tip?: TipLines; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current, root = document.documentElement;
    if (!el) return;
    const set = () => root.style.setProperty('--k-dock-h', `${Math.round(el.getBoundingClientRect().height)}px`);
    set();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(set) : null;
    ro?.observe(el);
    return () => { ro?.disconnect(); root.style.removeProperty('--k-dock-h'); };
  }, []);
  return <div ref={ref} className={`k-dock on-dark${className ? ` ${className}` : ''}`} data-testid={testid} {...tip(t)}>{children}</div>;
}
