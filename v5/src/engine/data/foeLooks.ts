// FT-074 (D-1103 point 1156): a foe's look as its art draws it (foe-looks.json, ported by `node scripts/port-foe-looks.mjs` from the
// Enemy Concepts data; never hand-edit the JSON), so the AI names it and calls it he, she or it as the stage shows it. The key is the
// stage's (web/stage/assets foeArchSheet): the type (its stand-in's while it has no art of its own), the archetype, then the rank, the
// normal sheet when the rank has none of its own.
import LOOKS from './foe-looks.json';
import { STAND_IN } from './foes';

const L = LOOKS as unknown as Record<string, [string, string]>;
const slug = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const TYPES = new Set(Object.keys(L).map(k => k.split('--')[0]!));

/** A drawn foe's look: what it is ("Bandit wheel-shield thug, wolfkin") and its gender ('man', 'woman' or '' for a beast or a thing). */
export function foeLook(type: string, arch: string | undefined, ver: 'normal' | 'elite' | 'boss' = 'normal'): { what: string; gender: '' | 'man' | 'woman' } | undefined {
  if (!arch) return undefined;
  const t = TYPES.has(slug(type)) ? slug(type) : slug(STAND_IN[type] ?? type), base = `${t}--${slug(arch)}`;
  const x = L[ver === 'normal' ? base : `${base}--${ver}`] ?? L[base];
  // an elite's coined company ("Halberd sergeant of Iron Company") is the art's, not a word the model can picture: the plain look
  return x ? { what: x[0].replace(/ of (?:the )?[A-Z][\w'-]*(?: [A-Z][\w'-]*)*(?=,|$)/, ''), gender: x[1] as '' | 'man' | 'woman' } : undefined;
}
