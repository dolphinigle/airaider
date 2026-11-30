// The relic Type icon the GUI draws (D-0589, D-1179: a unit wants exactly one Type, "so that we can put an IMAGE there (eg furniture image)
// thats clearly indicate what it should be"): the Type's transparent PNG (public/img/relics, E-0214), sized to the text around it like
// SkillIcon; no Type (or an unknown one) draws the plain relic picture. The emoji (TYPE_GLYPH, 🏺) while the file is missing. Tooltips
// and the text UI keep the emoji. Given a `subtype` (a relic itself, E-0417), it draws the subtype's picture first, then the Type's.

import { useState } from 'react';
import { TYPE_GLYPH } from '../engine/index';
import { subtypeImg, typeImg } from './look';

export function TypeIcon({ type, subtype, className }: { type?: string; subtype?: string; className?: string }) {
  const known = !!type && type in TYPE_GLYPH, [bad, setBad] = useState<string[]>([]);
  const src = [subtype ? subtypeImg(subtype, known ? type : undefined) : '', typeImg(known ? type : undefined)].find(p => p && !bad.includes(p));
  if (!src) return <span className={`gi-emo${className ? ` ${className}` : ''}`} aria-hidden="true">{known ? TYPE_GLYPH[type!] : '🏺'}</span>;
  return <img className={`gi${className ? ` ${className}` : ''}`} src={src} alt="" draggable={false} onError={() => setBad(b => [...b, src])} />;
}
