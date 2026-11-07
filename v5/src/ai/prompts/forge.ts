// The forge call (D-0427): one call per forged relic. The engine made every pick (Type, qualities, traits); the model names the
// finished relic and writes its flavor line.

import type { ForgeReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, an, gloss, list, obj, str } from './common';

export function forgePrompt(r: ForgeReq): AiPrompt {
  const user = [
    `A relic just forged from ${r.material}: ${an(r.type)}, a fine thing that sits in a room or a building and helps the people near it.`,
    `It carries ${list(r.qualities.map(q => (q.startsWith('help with ') ? `help with ${gloss(q.slice(10))}` : q)))}.`,
    ...(r.traits.length ? [`It came out ${list(r.traits)}.`] : []),
    '',
    `name: what the stock list calls it, two to four plain words naming it as ${an(r.type)}, with its look.`,
    'line: the flavor text under the name, one short sentence on how it looks or feels, plain and a little wry.',
  ].join('\n');
  return { name: 'forge', system: SYSTEM, user, schema: obj({ name: str, line: str }) };
}
