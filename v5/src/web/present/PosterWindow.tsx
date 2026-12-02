// A poster's window onto its place (D-1117; presentation.md "The board"): the cached still of the quest's opening room at its hour and
// weather, the prize behind, the foe line with the boss glowing. Until the still is drawn (or without the art) the fallback shows.
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import type { GameState, Quest } from '../../engine/types';
import { atHome, placeText, weatherWord } from '../../engine/index';
import { questScene } from './scene';
import { sceneStill } from './still';
import './present.css';

export function PosterWindow({ q, s, fallback }: { q: Quest; s?: GameState; fallback: ReactNode }) {
  const sc = useMemo(() => questScene(q, s), [q.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => { let on = true; void sceneStill(sc).then(u => { if (on) setSrc(u); }); return () => { on = false; }; }, [sc]);
  return <>
    {src ? <img className="qb-window" data-testid="poster-window" src={src} alt={placeText(q)} draggable={false} /> : fallback}
    <span className="qb-placen" data-testid="poster-place">{placeWords(q)}</span>
  </>;
}

/** The place in a few words on the window (the text UI's place line): the LOCATION, its weather, the hour; a raid at home (D-1103
 *  point 887), the hold. */
export const placeWords = (q: Quest): string => `${atHome(q) ? 'The hold (at home)' : q.place.location || q.place.locationType} · ${weatherWord(q.place.weather)} · ${String(q.place.hour).padStart(2, '0')}:00`;
