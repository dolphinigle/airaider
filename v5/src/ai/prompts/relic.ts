// The relic call (D-1178): one call per relic revealed. The engine made every pick (Type, qualities); the model picks its subtype from the
// Type's list (flavour, as a merc's combat style), names the relic and writes its flavor line. A relic sits in a room, a cell or a building
// (D-1022: none is equipped); D-0624: the prompt does not say so (padding).

import type { RelicReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { LINE, SYSTEM, gloss, list, obj, str, strEnum, typeWord } from './common';

export function relicPrompt(r: RelicReq): AiPrompt {
  const user = [
    `A relic the company found${r.found ? `, first seen as ${r.found}` : ''}: ${typeWord(r.type)}.`,
    `It carries ${list(r.qualities.map(q => (q.startsWith('help with ') ? `help with ${gloss(q.slice(10))}` : q)))}.`,
    '',
    `kind: what it is, one of ${list(r.kinds)}.`,
    'name: two to four words naming it as that kind, with its look.',
    LINE,
  ].join('\n');
  // D-1178: the model picks the relic's subtype (flavour) from its Type's list, before it names it
  return { name: 'relic', system: SYSTEM, user, schema: obj({ kind: strEnum(r.kinds.length ? r.kinds : ['thing']), name: str, line: str }) };
}
