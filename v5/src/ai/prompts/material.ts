// The Material reveal (D-0427): one call when a Material is identified. Its qualities, Types and leanings are the engine's; the
// model names it and writes its flavor line.

import type { MaterialReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, an, gloss, list, obj, str } from './common';

export function materialPrompt(r: MaterialReq): AiPrompt {
  const user = [
    r.found ? `A rare material for the company's forge, first seen as ${r.found}.` : `A rare material for the company's forge, a kind of ${r.stuff}.`,
    `It carries ${list(r.qualities)}.`,
    `A smith could make it into ${r.types.map(t => an(t)).join(' or ')}; it suits ${r.leans.map(m => gloss(m)).join(' or ')} work.`,
    '',
    `name: what the forge shelf calls it, one to three plain words: the stuff it is${r.found ? '' : ` (${r.stuff})`}, with a word for its look or what it carries.`,
    'line: the flavor text under the name, one short sentence on how it looks or feels, plain and a little wry.',
  ].join('\n');
  return { name: 'material', system: SYSTEM, user, schema: obj({ name: str, line: str }) };
}
