// The relic call (D-1178): one call per relic revealed. The engine made every pick (Type, qualities); the model picks its subtype from the
// Type's list (flavour, as a merc's combat style), names the relic and writes its flavor line. D-0624: the prompt never says where a relic
// is kept (padding).
// D-1181 (D-1103 points 716-718): a relic the Reliquary's Artisan crafted names its maker, one of the maker's memories and the relic given
// up as its material; its line is the piece's art text, as a RimWorld artwork's: what it shows and how it was made. The engine writes no
// lore of its own, so with the AI off a crafted relic has none. D-1182 (points 719, 721): the call is told what carried from the
// material (a quality, its Type), so the lore can mention it; a fixed subtype (point 720: a Mining Artisan's Baubles, Material) is its
// one kind.

import type { RelicReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { LINE, SYSTEM, gloss, list, obj, str, strEnum, typeWord } from './common';

export function relicPrompt(r: RelicReq): AiPrompt {
  const carries = `It carries ${list(r.qualities.map(q => (q.startsWith('help with ') ? `help with ${gloss(q.slice(10))}` : q)))}.`;
  const kinds = [`kind: what it is, one of ${list(r.kinds)}.`, 'name: two to four words naming it as that kind, with its look.'];
  if (r.maker) {
    const may = [r.memory ? 'the memory' : '', r.material ? `the relic it was made from (${r.material.name})` : ''].filter(Boolean).join(' or ');
    const user = [
      `A relic ${r.maker} made: ${typeWord(r.type)}.`,
      carries,
      ...(r.material ? [`It was made from another relic given up for it: ${r.material.name}, ${typeWord(r.material.type)}.`] : []),
      // D-1182: what carried over from the material, so the lore may say so
      ...(r.material?.carried?.length ? [`From the ${r.material.name} it kept ${r.material.carried.join(' and ')}.`] : []),
      ...(r.material?.keptType ? [`Like the ${r.material.name}, it is ${typeWord(r.type)}.`] : []),
      ...(r.memory ? [`A memory of ${r.maker}'s: ${r.memory}`] : []),
      '',
      `kind: the kind of piece its powers suit, one of ${list(r.kinds)}.`,
      'name: two to four words: a word for the item itself and its look.',
      `line: two plain sentences, under thirty words in total, describing the piece as a work of art: the picture worked into it, and how ${r.maker} made it.${may ? ` For its picture, pick ${may}.` : ''} Call any person shown by name.`,
    ].join('\n');
    return { name: 'relic', system: SYSTEM, user, schema: obj({ kind: strEnum(r.kinds.length ? r.kinds : ['thing']), name: str, line: str }) };
  }
  const user = [
    `A relic the company found${r.found ? `, first seen as ${r.found}` : ''}: ${typeWord(r.type)}.`,
    carries,
    '',
    ...kinds,
    LINE,
  ].join('\n');
  // D-1178: the model picks the relic's subtype (flavour) from its Type's list, before it names it
  return { name: 'relic', system: SYSTEM, user, schema: obj({ kind: strEnum(r.kinds.length ? r.kinds : ['thing']), name: str, line: str }) };
}
