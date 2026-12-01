// The trait icon the GUI draws (designer, 2026-11-22: "you can use openai api key to generate images for the icons to make them look a
// lot nicer, as usual 3x3"): the trait's transparent PNG (public/img/traits/<kind>-<name>.png, E-0384), sized to the text around it like
// SkillIcon; the emoji (traitGlyph) for a trait with no picture (an injury) or while the file is missing. Tooltips and the text UI keep
// the emoji.

import { useState } from 'react';
import { BACKGROUNDS, BODY_AXES, FIGHT_STYLES, GENDERS, MARKS, MOODS, PERSONALITY_PAIRS, RACES, SIZE_TRAITS, traitGlyph } from '../engine/data';

/** A trait's picture path: kind and name, lower case, spaces as hyphens. */
export const traitImg = (kind: string, name: string): string => `img/traits/${kind}-${name.toLowerCase().replace(/ /g, '-')}.png`;

const LOOKS = ['Handsome', 'Very Handsome', 'Beautiful', 'Very Beautiful', 'Ugly', 'Very Ugly'];
/** Every trait with a picture, by kind (the lists the game deals from). */
export const TRAIT_ART: Record<string, readonly string[]> = {
  race: RACES, gender: GENDERS, background: Object.keys(BACKGROUNDS), body: [...new Set([...BODY_AXES.flat(), ...SIZE_TRAITS, ...LOOKS])], mark: MARKS,
  personality: PERSONALITY_PAIRS.flat(), mood: MOODS, style: [...new Set(Object.values(FIGHT_STYLES).flat())],
};
const HAS_IMG = new Set(Object.entries(TRAIT_ART).flatMap(([k, ns]) => ns.map(n => traitImg(k, n))));
/** The icon key's trait sets (ICON_SETS labels) to their trait kind. */
export const SET_KIND: Record<string, string> = { Race: 'race', Gender: 'gender', 'Body type': 'build', 'Body traits': 'body', Marks: 'mark', Personality: 'personality', Mood: 'mood' };

export function TraitArt({ kind, name, className }: { kind: string; name: string; className?: string }) {
  const src = traitImg(kind, name), [bad, setBad] = useState('');
  if (!HAS_IMG.has(src) || bad === src) return <span className={`gi-emo${className ? ` ${className}` : ''}`} aria-hidden="true">{traitGlyph(kind, name)}</span>;
  return <img className={`gi${className ? ` ${className}` : ''}`} src={src} alt="" draggable={false} onError={() => setBad(src)} />;
}
