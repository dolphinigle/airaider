// The relic call (D-1178): one call per relic revealed. The engine made every pick (Type, mods); the model picks its subtype from the
// Type's list (flavour, as a merc's combat style), names the relic and writes its flavor line. D-0624: the prompt never says where a relic
// is kept (padding). D-1237: its mods, in plain words. D-1103 point 1628: the line is its past.

import type { RelicReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, gloss, list, obj, str, strEnum, typeWord } from './common';

export function relicPrompt(r: RelicReq): AiPrompt {
  const user = [
    `A relic the company found${r.found ? `, first seen as ${r.found}` : ''}: ${typeWord(r.type)}.`,
    `It carries ${list(r.mods.map(q => q.replace(/help with (.+)$/, (_, k: string) => `help with ${gloss(k)}`)))}.`,
    '',
    `kind: what it is, one of ${list(r.kinds)}.`,
    'name: two to four words naming it as that kind, with its look.',
    // D-1103 point 1628: the thing's past in place of its bonus, which the card shows (34 of 55 lines said "faint"); point 761 stands: the story suits what it carries
    `line: one or two plain sentences, twelve to thirty words: who owned the thing or what happened with it, around this loose theme, in your own words: ${r.theme}. The past it tells suits what it carries, but never says it helps with anything; nobody is named.`,
  ].join('\n');
  // D-1178: the model picks the relic's subtype (flavour) from its Type's list, before it names it
  return { name: 'relic', system: SYSTEM, user, schema: obj({ kind: strEnum(r.kinds.length ? r.kinds : ['thing']), name: str, line: str }) };
}
