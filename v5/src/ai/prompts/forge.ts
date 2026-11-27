// The forge call (D-0427): one call per forged relic. The engine made every pick (Type, qualities, traits); the model picks its
// subtype from the Type's list (relics.md section 10, D-1136), names the finished relic and writes its flavor line. A relic sits in a room, a cell or a building (D-1022: none is equipped); D-0624: the prompt does not say so (padding).

import type { ForgeReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { LINE, SYSTEM, gloss, list, obj, str, strEnum, typeWord } from './common';

export function forgePrompt(r: ForgeReq): AiPrompt {
  const user = [
    `A relic just forged from ${r.material}: ${typeWord(r.type)}.`,
    `It carries ${list(r.qualities.map(q => (q.startsWith('help with ') ? `help with ${gloss(q.slice(10))}` : q)))}.`,
    ...(r.traits.length ? [`It came out ${list(r.traits)}.`] : []),
    '',
    `kind: what it is, one of ${list(r.kinds)}.`,
    'name: two to four words naming it as that kind, with its look.',
    LINE,
  ].join('\n');
  // relics.md section 10 (D-1136): the model picks the relic's subtype (flavour) from its Type's list, before it names it
  return { name: 'forge', system: SYSTEM, user, schema: obj({ kind: strEnum(r.kinds.length ? r.kinds : ['thing']), name: str, line: str }) };
}
