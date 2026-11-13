// A merc's fight call (D-0561 item 8; v5's ability call, one a merc): after the reveal lands. A fighter: the engine deals three
// styles (flavour), a Magic merc's two dealt elements (D-0562), three moves of its class (plain name and rule) and a mod offer;
// the model picks the style (and the element), names the weapon or focus, picks the move and its mods, and names the move. A merc with no combat skill: only a name for its
// plain hit, from its best skill. D-0335: the name comes from the move, picked by the merc's personality; `who` carries no trade.

import type { AbilitiesReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SKILL, SYSTEM, arr, list, modGloss, num, obj, str, strEnum, type Schema } from './common';

/** what a class's weapon field names, by class */
const WEAPON: Record<string, string> = {
  Melee: 'the weapon they fight with (or fists, claws), two to four plain words, in the manner of "notched war axe"',
  Ranged: 'the missile weapon they fight with, two to four plain words, in the manner of "worn yew bow"',
  Magic: 'the focus or weapon they fight with, two to four plain words, in the manner of "rune-cut staff"',
  Spirit: 'what they call on or carry, two to four plain words, in the manner of "old oak charm"',
};
const NAMING = 'name: a fantasy-skill name for the move. Think of a few names that tell what it does, then pick the one this merc, with their personality, would choose. For example, humble people give plain, standard names; proud people grand ones; cruel people menacing ones. It is a name, not a saying.'; // D-0335

export function abilitiesPrompt(r: AbilitiesReq): AiPrompt {
  const props: Record<string, Schema> = {};
  if (r.plain) {
    const lines = [
      `${r.name}, a mercenary: ${r.who}`,
      `They have no fighting skill: in a fight they hit with their ${r.skill} skill${SKILL[r.skill] ? ` (${SKILL[r.skill]})` : ''}, one simple hit.`,
      '',
      NAMING.replace('for the move', 'for that hit'),
    ];
    return { name: 'abilities', system: SYSTEM, user: lines.join('\n'), schema: obj({ name: str }) };
  }
  const lines = [
    `${r.name}, a mercenary: ${r.who}`,
    `They fight as ${r.skill}: ${r.rule}.`,
    '',
    r.elements.length ? `style: the flavour of their magic, from: ${list(r.styles)}.` : `style: how they fight, from: ${list(r.styles)}.`,
    ...(r.elements.length ? [`element: what their magic deals, from: ${list(r.elements)}.`] : []),
    `weapon: ${WEAPON[r.skill] ?? 'the weapon they fight with, two to four plain words'}, fitting the style.`,
    'move: the move that fits them best:',
    ...r.deal.map(d => `- ${d.name}: ${d.text}`),
  ];
  Object.assign(props, { style: strEnum(r.styles), ...(r.elements.length ? { element: strEnum(r.elements) } : {}), weapon: str, move: strEnum(r.deal.map(d => d.name)) });
  if (r.take) {
    lines.push(`mods: ${r.take === 1 ? 'the touch that shapes' : `${num(r.take)} different touches that shape`} the move, from: ${list(r.offer.map(modGloss))}.${r.offer.filter(o => o.startsWith('to ')).length > 1 ? ' At most one "to".' : ''}`);
    props.mods = arr(strEnum(r.offer), r.take);
  }
  lines.push(NAMING);
  props.name = str;
  return { name: 'abilities', system: SYSTEM, user: lines.join('\n'), schema: obj(props) };
}
