// The merc inspector shared by the Base and the quest board (the designer 2026-11-10: "in the base screen, when clicking a merc it should
// show the details somewhere, maybe like in yugioh", then "the merc card on base should also be used on quest board"): useInspect
// holds what is hovered (a mouse over a face) and what is pinned (a tap, or the board's ⋯); Inspector draws MercInspect for the one shown:
// a column beside the screen on wide screens (an empty hint when nothing is), a floating card below that, a drawer on a phone.

import { useEffect, useState, type ReactNode } from 'react';
import type { GameState, Merc } from '../../engine/types';
import { unitById } from '../look';
import { Drawer, useNarrow } from '../kit';
import { MercInspect } from './Merc';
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
export const hoverProps = (ins: Pick<Inspect, 'look'>, unit: string) => ({
  onPointerEnter: (e: React.PointerEvent) => { if (e.pointerType === 'mouse') ins.look(unit); },
  onPointerLeave: (e: React.PointerEvent) => { if (e.pointerType === 'mouse') ins.look(null); },
});

export function Inspector({ s, unit, pinned, onClose, open, actions, hideEmpty }: { s: GameState; unit: string | null; pinned: boolean; onClose: () => void; open?: () => void; actions?: ReactNode; hideEmpty?: boolean }) {
  const narrow = useNarrow();
  const m = unit ? unitById(s, unit) as Merc | undefined : undefined;
  if (narrow && (!m || !pinned)) return null;
  if (!m) return hideEmpty ? null : <aside className="binspect empty" aria-hidden="true"><span className="mi-hint">🪪 Hover or tap a merc to see its card</span></aside>;
  const card = <MercInspect s={s} m={m} open={open} onClose={pinned ? onClose : undefined} actions={actions} />;
  if (narrow) return <Drawer open onClose={onClose} title={m.name} icon="🪪" testid="inspect-drawer">{card}</Drawer>;
  return <aside className={`binspect${pinned ? ' pinned' : ''}`} aria-label={`${m.name}: card`}>{card}</aside>;
}
