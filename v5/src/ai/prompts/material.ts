// The Material reveal (D-0427; mercs.md: identified with the merc picker, D-0299, D-0304): one call when a Material is
// identified. The engine rolled its stars and one wild found quality (its ticket's leans that applied are given facts too,
// D-0466, with its Type and Skill leans); it deals the other found qualities' values; the model picks from them, names it and writes its flavor line.

import type { MaterialReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, gloss, list, obj, str, strEnum, typeWord, type Schema } from './common';

const ASK: Record<string, string> = { Style: 'its look', Element: 'the power it carries', Attribute: 'what it lends whoever bears it' };
const ATTR: Record<string, string> = { STR: 'strength', DEX: 'deftness', INT: 'wits', CHA: 'charm', CON: 'toughness' };

export function materialPrompt(r: MaterialReq): AiPrompt {
  const props: Record<string, Schema> = {}, picks = r.picks ?? [];
  const lines = [
    r.found ? `A rare material for the company's forge, first seen as ${r.found}.` : `A rare material for the company's forge, a kind of ${r.stuff}.`,
    ...(r.qualities.length ? [`It carries ${list(r.qualities)}.`] : []),
    ...(r.types.length ? [`The forge could make it into ${r.types.map(typeWord).join(', or ')}.`] : []),
    ...(r.leans.length ? [`It suits ${r.leans.map(m => gloss(m)).join(' or ')} work.`] : []),
    '',
  ];
  for (const q of picks) {
    const k = q.group.toLowerCase();
    lines.push(`${k}: ${ASK[q.group] ?? k}, from: ${list(q.deal.map(v => (q.group === 'Attribute' ? gloss(v, ATTR) : v)))}.`);
    props[k] = strEnum(q.deal);
  }
  lines.push(
    `name: what the forge shelf calls it, one to three plain words: the stuff it is${r.found ? '' : ` (${r.stuff})`}, with a word for its look or what it carries.`,
    'line: the flavor text under the name, one short sentence on how it looks or feels, plain and a little wry.',
  );
  props.name = str; props.line = str;
  return { name: 'material', system: SYSTEM, user: lines.join('\n'), schema: obj(props) };
}
