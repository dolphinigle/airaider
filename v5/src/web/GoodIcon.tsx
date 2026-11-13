// The goods icon the GUI draws (designer, D-0551: "the same icons should be used as the goods icon too ... transparent backgrounds"): the
// good's transparent PNG (look.ts goodImg), sized to the text around it; the emoji (goodGlyph) while the file is missing. Tooltips and
// the text UI keep the emoji.

import { useState } from 'react';
import { goodGlyph } from '../engine/index';
import { goodBg, goodImg } from './look';

export function GoodIcon({ good, className, ground }: { good: string; className?: string; ground?: boolean }) {
  const src = goodImg(good), [bad, setBad] = useState('');
  if (!good || bad === src) return <span className={`gi-emo${className ? ` ${className}` : ''}`} aria-hidden="true">{goodGlyph(good)}</span>;
  return <img className={`gi${className ? ` ${className}` : ''}`} src={src} alt="" draggable={false} onError={() => setBad(src)} style={ground ? { background: goodBg(good) } : undefined} />;
}
