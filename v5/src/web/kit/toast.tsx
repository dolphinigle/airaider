// Toast (ui-language.md section 3): `pushToast({ icon, text, n?, tone })` and the ToastLayer that shows them, bottom-right on
// desktop and bottom-centre on a phone, above the dock, 4s each. Same-kind toasts within 1s merge into one (`+36 🪙 ×3`). The
// shell (the topbar stage) mounts the layer and makes toasts from the events' typed fields, never by parsing their text.

import type { ReactNode } from 'react';
import { useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { num, type Tone } from './chips';
import { toastSound } from '../sound';
import type { SoundEvent } from '../audio/table';
import './kit.css';

export interface ToastInput {
  icon: ReactNode;   // the thing's icon (🪙, a good's GoodIcon, ⤒)
  text?: string;     // a short line ("Level up!", "Bread")
  n?: number;        // a signed number, summed when toasts merge
  tone?: Tone;       // the number's and the edge's tone (ok for a gain, bad for a loss)
  kind?: string;     // what merges: same kind within 1s is one toast (default: the icon, tone and text)
  sound?: SoundEvent | null; // its sound as it shows (D-1118; default notify, null none); a merge plays none
}
export interface ToastItem extends ToastInput { id: number; key: string; count: number; at: number; until: number }

export const TOAST_MS = 4000, TOAST_MERGE_MS = 1000, TOAST_MAX = 4;

let items: readonly ToastItem[] = [];
let seq = 0, timer = 0;
const subs = new Set<() => void>();
const emit = () => { for (const f of subs) f(); };

function sweep(): void {
  clearTimeout(timer);
  const now = Date.now(), live = items.filter(t => t.until > now);
  if (live.length !== items.length) { items = live; emit(); }
  if (items.length) timer = window.setTimeout(sweep, Math.max(16, Math.min(...items.map(t => t.until)) - now));
}

/** Show a toast for 4s; a toast of the same kind pushed within 1s of the last one merges into it (numbers summed, `×n`). */
export function pushToast(t: ToastInput): void {
  const now = Date.now(), key = t.kind ?? `${typeof t.icon === 'string' ? t.icon : ''}|${t.tone ?? 'plain'}|${t.text ?? ''}`;
  const hit = items.find(x => x.key === key && now - x.at < TOAST_MERGE_MS);
  if (hit) {
    const merged: ToastItem = { ...hit, n: hit.n != null || t.n != null ? (hit.n ?? 0) + (t.n ?? 0) : undefined, text: t.text ?? hit.text, count: hit.count + 1, at: now, until: now + TOAST_MS };
    items = items.map(x => (x === hit ? merged : x));
  } else {
    items = [...items, { ...t, id: ++seq, key, count: 1, at: now, until: now + TOAST_MS }].slice(-TOAST_MAX);
    if (t.sound !== null) toastSound(t.sound ?? 'notify');
  }
  emit(); sweep();
}
/** Clear every toast (a new game, a test). */
export function clearToasts(): void { items = []; emit(); sweep(); }

const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const snap = () => items;
/** The toasts showing now, newest last. */
export const useToasts = (): readonly ToastItem[] => useSyncExternalStore(subscribe, snap, snap);

/** A signed toast number: `+12`, `−1`. */
const signedN = (n: number): string => (n > 0 ? `+${num(n)}` : num(n));

/** One toast: the signed number, the icon, the short line, `×n` when merged. */
export function Toast({ t }: { t: Pick<ToastItem, 'icon' | 'text' | 'n' | 'tone' | 'count'> }) {
  const tone = t.tone ?? (t.n == null ? 'plain' : t.n < 0 ? 'bad' : 'ok');
  return (
    <div className={`k-toast t-${tone}`} role="status">
      {t.n != null && <b className="k-tn">{signedN(t.n)}</b>}
      <span className="k-ic" aria-hidden="true">{t.icon}</span>
      {t.text && <span className="k-tt">{t.text}</span>}
      {t.count > 1 && <span className="k-tx3">×{t.count}</span>}
    </div>
  );
}

/** Where the toasts show: fixed bottom-right (bottom-centre on a phone), above the dock (`--k-dock-h`), a polite live region. */
export function ToastLayer() {
  const list = useToasts();
  if (typeof document === 'undefined') return null;
  return createPortal(
    <div className="k-toasts on-dark" aria-live="polite" data-testid="toasts">
      {list.map(t => <Toast key={t.id} t={t} />)}
    </div>,
    document.body,
  );
}
