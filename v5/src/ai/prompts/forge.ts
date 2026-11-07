// The forge call (D-0427): one call per forged relic. The engine made every pick (Type, qualities, traits); the model names the
// finished relic and writes its flavor line. A relic may be equipped, sit in a room or in a building (D-0431), so the line names all three.

import type { ForgeReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, gloss, list, obj, str, typeWord } from './common';

export function forgePrompt(r: ForgeReq): AiPrompt {
  const user = [
    `A relic just forged from ${r.material}: ${typeWord(r.type)}, a fine thing a mercenary carries, keeps in a room, or the company sets in a workshop.`,
    `It carries ${list(r.qualities.map(q => (q.startsWith('help with ') ? `help with ${gloss(q.slice(10))}` : q)))}.`,
    ...(r.traits.length ? [`It came out ${list(r.traits)}.`] : []),
    '',
    `name: what the stock list calls it, two to four plain words naming what it is, with its look.`,
    'line: the flavor text under the name, one short sentence on how it looks or feels, plain and a little wry.',
  ].join('\n');
  return { name: 'forge', system: SYSTEM, user, schema: obj({ name: str, line: str }) };
}
