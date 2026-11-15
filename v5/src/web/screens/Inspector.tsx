// The merc inspector shared by the Base and the quest board (the designer 2026-11-10: "in the base screen, when clicking a merc it should
// show the details somewhere, maybe like in yugioh", then "the merc card on base should also be used on quest board"): useInspect
// holds what is hovered (a mouse over a face) and what is pinned (a tap, or the board's ⋯); Inspector draws MercInspect for the one shown:
// a column beside the screen on wide screens (an empty hint when nothing is), a floating card below that, a drawer on a phone.

import { useEffect, useState, type ReactNode } from 'react';
import type { GameState } from '../../engine/types';
import './inspector.css';

export interface Inspect { unit: string | null; pinned: boolean; look: (unit: string | null, pin?: boolean) => void; close: () => void }
export function useInspect(): Inspect {
  const [pin, setPin] = useState<string | null>(null), [hov, setHov] = useState<string | null>(null);
  useEffect(() => {
    if (!pin) return;
    const esc = (e: KeyboardEvent): void => { if (e.key === 'Escape') setPin(null); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [pin]);
  return { unit: hov ?? pin, pinned: !hov && !!pin, look: (unit, pinIt) => (pinIt ? setPin(unit) : setHov(unit)), close: () => setPin(null) };
}

/** Pointer handlers for a face: a mouse over it previews its card (touch has no hover; a tap or the ⋯ pins). */
/** The designer, 2026-11-15: the hover card column is gone everywhere ("keep the right click thing thats good enough": the unit card
 *  popup, unitcard.tsx). No hover preview any more; the callers keep spreading this, so it stays as an empty set of handlers. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const hoverProps = (_ins: Pick<Inspect, 'look'>, _unit: string): Record<string, never> => ({});

export function Inspector({ s, unit, pinned, onClose, open, actions, hideEmpty }: { s: GameState; unit: string | null; pinned: boolean; onClose: () => void; open?: () => void; actions?: ReactNode; hideEmpty?: boolean }) {
  // the designer, 2026-11-15: no card column beside the base or the quest board; a right-click (a long press) on a face opens the unit card popup
  void s; void unit; void pinned; void onClose; void open; void actions; void hideEmpty;
  return null;
}
