// The relic call (D-1178): one call per relic revealed. The engine made every pick (Type, qualities); the model picks its subtype from the
// Type's list (flavour, as a merc's combat style), names the relic and writes its flavor line. D-0624: the prompt never says where a relic
// is kept (padding).
// D-1181 (D-1103 points 716-718): a relic the Reliquary's Artisan crafted names its maker, one of the maker's memories and the relic given
// up as its material; its line is the piece's art text, as a RimWorld artwork's: what it shows and how it was made. The engine writes no
// lore of its own, so with the AI off a crafted relic has none. D-1103 point 749: the line opens with what the piece is. D-1182 (points 719, 721): the call is told what carried from the
// material (a quality), so the lore can mention it; a subtype the crafter's lean fixed (point 723) is its one kind. D-1103 point 761:
// every relic's line says what it is for from what it carries (its qualities).

import type { RelicReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, gloss, list, obj, str, strEnum, typeWord } from './common';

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
      ...(r.memory ? [`A memory of ${r.maker}'s: ${r.memory}`] : []),
      '',
      `kind: the kind of piece its powers suit, one of ${list(r.kinds)}.`,
      'name: two to four words: a word for the item itself and its look.',
      // D-1103 point 749: the line says first what the piece is, then the art and the making
      `line: three plain sentences, under forty-five words in total. First: what the piece is, its look, and what it is for, from what it carries. Second: the picture worked into it.${may ? ` For its picture, pick ${may}.` : ''} Third: how ${r.maker} made it. Name only the people named above.`,
    ].join('\n');
    return { name: 'relic', system: SYSTEM, user, schema: obj({ kind: strEnum(r.kinds.length ? r.kinds : ['thing']), name: str, line: str }) };
  }
  const user = [
    `A relic the company found${r.found ? `, first seen as ${r.found}` : ''}: ${typeWord(r.type)}.`,
    carries,
    '',
    ...kinds,
    // D-1103 point 761: the lore reads its qualities (what it carries), the found relic's as the crafted one's
    'line: two plain sentences, under twenty-five words in total: what the piece is and how it looks, then what it is for, from what it carries.',
  ].join('\n');
  // D-1178: the model picks the relic's subtype (flavour) from its Type's list, before it names it
  return { name: 'relic', system: SYSTEM, user, schema: obj({ kind: strEnum(r.kinds.length ? r.kinds : ['thing']), name: str, line: str }) };
}
