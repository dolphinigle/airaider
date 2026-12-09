// The attribute icon the GUI draws (designer, D-0560: "you can use the same image generator to generate icons for the attributes too (str
// etc)"): the attribute's transparent PNG (public/img/attrs, E-0205), sized to the text around it; the emoji (ATTR_GLYPH) while the file is
// missing. Tooltips and the text UI keep the emoji.

import { useState, type ReactNode } from 'react';
import { ANY_SKILL, ATTR_GLYPH, TYPE_GLYPH } from '../engine/index';
import { SkillIcon } from './SkillIcon';
import { TypeIcon } from './TypeIcon';

export const attrImg = (attr: string): string => `img/attrs/${attr.toLowerCase()}.png`;

export function AttrIcon({ attr }: { attr: string }) {
  const src = attrImg(attr), [bad, setBad] = useState('');
  if (bad === src) return <span className="gi-emo" aria-hidden="true">{ATTR_GLYPH[attr] ?? '❔'}</span>;
  return <img className="gi ai" src={src} alt="" draggable={false} onError={() => setBad(src)} />;
}

/** A quality's or lean's icon by its group: an attribute's, a skill's or a relic Type lean's (a Trait-group lean named for a Type) image, else the given glyph. */
export const qualityIcon = (group: string, value: string, glyph: string): ReactNode =>
  group === 'Attribute' && ATTR_GLYPH[value] ? <AttrIcon attr={value} /> : group === 'Skill' && value !== ANY_SKILL ? <SkillIcon skill={value} />
    : (group === 'Trait' || group === 'Relic Type') && value in TYPE_GLYPH ? <TypeIcon type={value} /> : glyph;
