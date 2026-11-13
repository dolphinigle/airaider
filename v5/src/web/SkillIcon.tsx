// The skill icon the GUI draws (designer, 2026-11-13: "also use gpt 2.5 to generate good looking icons for the skills"): the skill's
// transparent PNG (public/img/skills, E-0211), sized to the text around it like AttrIcon and GoodIcon; the emoji (skillGlyph) for a name
// with no picture (a relic's Combat or Magic umbrella) or while the file is missing. Tooltips and the text UI keep the emoji.

import { useState } from 'react';
import { skillGlyph } from '../engine/index';
import { ALL_SKILLS } from '../engine/data';
import { skillImg } from './look';

const HAS_IMG = new Set<string>(ALL_SKILLS);

export function SkillIcon({ skill, className }: { skill: string; className?: string }) {
  const src = skillImg(skill), [bad, setBad] = useState('');
  if (!HAS_IMG.has(skill) || bad === src) return <span className={`gi-emo${className ? ` ${className}` : ''}`} aria-hidden="true">{skillGlyph(skill)}</span>;
  return <img className={`gi${className ? ` ${className}` : ''}`} src={src} alt="" draggable={false} onError={() => setBad(src)} />;
}
