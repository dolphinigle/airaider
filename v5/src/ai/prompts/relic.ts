// The relic reveal (D-0299, D-0304): one call when a relic is identified. The engine rolled the Type, the stars and one wild
// quality; it deals the subtype and the other qualities' values; the model picks and names the relic.

import type { RelicReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { ELEMENTS, STYLES } from '../../engine/data/content';
import { SKILL, SYSTEM, gloss, list, obj, str, strEnum, type Schema } from './common';

const ASK: Record<string, string> = { Style: 'its look', Skill: 'the craft it helps', Element: 'the element it carries' };
/** the wild quality (not picked) as a plain fact, its group read from the value (E-0040: a bare "Thunder" read as nothing) */
const fact = (v: string): string => ((STYLES as readonly string[]).includes(v) ? `Its look: ${v}.` : (ELEMENTS as readonly string[]).includes(v) ? `It carries ${v.toLowerCase()}.` : `It helps with ${gloss(v)}.`);

export function relicPrompt(r: RelicReq): AiPrompt {
  const props: Record<string, Schema> = {}, type = r.type.toLowerCase();
  const lines = [
    `A relic: a fine old thing that sits in a room or a building and helps the people near it. Kind: ${type}.`,
    ...(r.found ? [`First seen as: ${r.found}.`] : []),
    ...r.fixed.map(fact),
  ];
  if (r.subtypes.length) { lines.push(`subtype: what kind of ${type} it is, from: ${list(r.subtypes.map(v => (v === 'none' ? `none (just ${type})` : v)))}.`); props.subtype = strEnum(r.subtypes); }
  for (const q of r.qualities) {
    const k = q.group.toLowerCase();
    lines.push(`${k}: ${ASK[q.group] ?? k}, from: ${list(q.deal.map(v => (q.group === 'Skill' && SKILL[v] ? `${v} (${SKILL[v]})` : v)))}.`);
    props[k] = strEnum(q.deal);
  }
  // E-0040: "the thing" read as the first-seen object (a chalice named as Bindings), so the name says what it is
  lines.push(`name: what the stock list calls it, two to four plain words naming it as ${r.subtypes.length ? 'the kind you picked' : `${/^[aeiou]/.test(type) ? 'an' : 'a'} ${type}`}, with its look.`);
  props.name = str;
  return { name: 'relic', system: SYSTEM, user: lines.join('\n'), schema: obj(props) };
}
