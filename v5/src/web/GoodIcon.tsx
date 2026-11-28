// The goods icon the GUI draws (designer, D-0551: "the same icons should be used as the goods icon too ... transparent backgrounds"): the
// good's transparent PNG (look.ts goodImg), sized to the text around it; the emoji (goodGlyph) while the file is missing. Tooltips and
// the text UI keep the emoji.

import { useState, type ReactNode } from 'react';
import { goodGlyph } from '../engine/index';
import { goodBg, goodImg } from './look';

export function GoodIcon({ good, className, ground }: { good: string; className?: string; ground?: boolean }) {
  const src = goodImg(good), [bad, setBad] = useState('');
  if (!good || bad === src) return <span className={`gi-emo${className ? ` ${className}` : ''}`} aria-hidden="true">{goodGlyph(good)}</span>;
  return <img className={`gi${className ? ` ${className}` : ''}`} src={src} alt="" draggable={false} onError={() => setBad(src)} style={ground ? { background: goodBg(good) } : undefined} />;
}

/** D-1103 point 632 (one icon per good): a view's icon slot, the good's picture when it stands for a good, else its own glyph. */
export const GoodOr = ({ good, icon, className }: { good?: string | null; icon: ReactNode; className?: string }) =>
  good ? <GoodIcon good={good} className={className} /> : <>{icon}</>;
