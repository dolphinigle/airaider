// The goods icon the GUI draws (designer, D-0551: "the same icons should be used as the goods icon too ... transparent backgrounds"): the
// good's transparent PNG (look.ts goodImg), sized to the text around it; the emoji (goodGlyph) while the file is missing. Tooltips and
// the text UI keep the emoji.

import { createContext, useContext, useState, type MouseEvent, type ReactNode } from 'react';
import { goodGlyph } from '../engine/index';
import { goodBg, goodImg } from './look';

/** D-1103 point 1419: the good card's door (goodcard.tsx GoodCardHost holds it; null outside the game). */
export interface GoodCardApi { openGood: (good: string, toStock?: ((good: string) => void) | null) => void }
export const GoodCardContext = createContext<GoodCardApi | null>(null);
export const useGoodCard = (): GoodCardApi | null => useContext(GoodCardContext);
/** A press around the icon owns its click (a button, a link, a tab, a drag handle). */
const pressAbove = (el: Element): boolean => !!el.parentElement?.closest('button, a[href], [role="button"], [role="tab"], label, [draggable="true"]');

export function GoodIcon({ good, className, ground }: { good: string; className?: string; ground?: boolean }) {
  const src = goodImg(good), [bad, setBad] = useState(''), card = useGoodCard();
  // D-1103 point 1419: a click opens the good's card where nothing around the icon has its own press; a right-click always does
  const open = card && good ? {
    onClick: (e: MouseEvent<HTMLElement>) => { if (pressAbove(e.currentTarget)) return; e.stopPropagation(); card.openGood(good); },
    onContextMenu: (e: MouseEvent<HTMLElement>) => { e.preventDefault(); e.stopPropagation(); card.openGood(good); },
  } : {};
  const cls = `${className ? ` ${className}` : ''}${card ? ' gc-click' : ''}`;
  if (!good || bad === src) return <span className={`gi-emo${cls}`} aria-hidden="true" {...open}>{goodGlyph(good)}</span>;
  return <img className={`gi${cls}`} src={src} alt="" draggable={false} onError={() => setBad(src)} style={ground ? { background: goodBg(good) } : undefined} {...open} />;
}

/** D-1103 point 1420 (the designer: "should be able to click goods from the upgrade menu too, eg say woodenware, what does it do?"): a
 *  good as a link that opens its card (where it is made, what uses it); plain text outside the game. */
export function GoodLink({ good, children, className }: { good: string; children?: ReactNode; className?: string }) {
  const card = useGoodCard();
  const body = children ?? <><GoodIcon good={good} /> {good}</>;
  if (!card) return <span className={className}>{body}</span>;
  return <button type="button" className={`gc-link${className ? ` ${className}` : ''}`} data-testid="good-link" data-good={good} aria-label={`${good}: where it is made and what uses it`}
    onClick={e => { e.stopPropagation(); card.openGood(good); }}>{body}</button>;
}

/** D-1103 point 632 (one icon per good): a view's icon slot, the good's picture when it stands for a good, else its own glyph. */
export const GoodOr = ({ good, icon, className }: { good?: string | null; icon: ReactNode; className?: string }) =>
  good ? <GoodIcon good={good} className={className} /> : <>{icon}</>;
