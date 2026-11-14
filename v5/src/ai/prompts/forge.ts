// The forge call (D-0427): one call per forged relic. The engine made every pick (Type, qualities, traits); the model names the
// finished relic and writes its flavor line. A relic may be equipped, sit in a room or in a building (D-0431); D-0624: the prompt no longer says so (padding).

import type { ForgeReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { LINE, SYSTEM, gloss, list, obj, str, typeWord } from './common';

export function forgePrompt(r: ForgeReq): AiPrompt {
  const user = [
    `A relic just forged from ${r.material}: ${typeWord(r.type)}.`,
    `It carries ${list(r.qualities.map(q => (q.startsWith('help with ') ? `help with ${gloss(q.slice(10))}` : q)))}.`,
    ...(r.traits.length ? [`It came out ${list(r.traits)}.`] : []),
    '',
    'name: two to four words naming what it is, with its look.',
    LINE,
  ].join('\n');
  return { name: 'forge', system: SYSTEM, user, schema: obj({ name: str, line: str }) };
}
