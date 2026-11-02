// The material reveal (D-0304): one call when a material is identified. Its mods are the engine's; the model names it and
// writes its flavor line.

import type { MaterialReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SKILL, SYSTEM, list, obj, str } from './common';

export function materialPrompt(r: MaterialReq): AiPrompt {
  const user = [
    r.found ? `A crafting material for the company's forge, first seen as ${r.found}.` : `A crafting material for the company's forge, a kind of ${r.stuff}.`,
    ...(r.mods.length ? [`Gear forged from it helps with ${list(r.mods.map(m => (SKILL[m] ? `${m} (${SKILL[m]})` : m)))}.`] : []),
    '',
    `name: what the forge shelf calls it, one to three plain words: the stuff it is${r.found ? '' : ` (${r.stuff})`}, with a word that hints at what it helps.`,
    'line: the flavor text under the name, one short sentence on how it looks or feels, plain and a little wry.',
  ].join('\n');
  return { name: 'material', system: SYSTEM, user, schema: obj({ name: str, line: str }) };
}
