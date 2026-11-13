// A merc's fight call (D-0561 item 8; v5's ability call, one a merc): after the reveal lands. A fighter: the engine deals three
// styles (flavour), three moves of its class (plain name and rule) and a mod offer; the model picks the style and names the
// exact weapon or school, picks the move and its mods, and names the move. A merc with no combat skill: only a name for its
// plain hit, from its best skill. D-0335: the name comes from the move, picked by the merc's personality; `who` carries no trade.

import type { AbilitiesReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SKILL, SYSTEM, arr, list, modGloss, num, obj, str, strEnum, type Schema } from './common';

/** what a class's weapon field names, by class */
const WEAPON: Record<string, string> = {
  Melee: 'the exact weapon (or fists, claws), in two to four plain words, as "notched war axe"',
  Ranged: 'the exact missile weapon, in two to four plain words, as "short horn bow"',
  Magic: 'the exact school or focus of their magic, in two to four plain words, as "ember-carved staff"',
  Spirit: 'what they call on or carry, in two to four plain words, as "the river spirits" or "a grey hawk"',
};
const NAMING = 'name: a fantasy-skill name for the move. Think of a few names that tell what it does, then pick the one this merc, with their personality, would choose. For example, humble people give plain, standard names; proud people grand ones; cruel people menacing ones. It is a name, not a saying.'; // D-0335

export function abilitiesPrompt(r: AbilitiesReq): AiPrompt {
  const props: Record<string, Schema> = {};
  if (r.plain) {
    const lines = [
      `${r.name}, a mercenary: ${r.who}`,
      `They have no fighting skill: in a fight they hit with their ${r.skill} skill${SKILL[r.skill] ? ` (${SKILL[r.skill]})` : ''}, one plain hit.`,
      '',
      NAMING.replace('for the move', 'for that hit'),
    ];
    return { name: 'abilities', system: SYSTEM, user: lines.join('\n'), schema: obj({ name: str }) };
  }
  const lines = [
    `${r.name}, a mercenary: ${r.who}`,
    `They fight as ${r.skill}: ${r.rule}.${r.element ? ` Their magic is ${r.element}.` : ''}`,
    '',
    `style: how they fight, from: ${list(r.styles)}.`,
    `weapon: ${WEAPON[r.skill] ?? 'their weapon in two to four plain words'}, fitting the style.`,
    'move: the move that fits them best:',
    ...r.deal.map(d => `- ${d.name}: ${d.text}`),
  ];
  Object.assign(props, { style: strEnum(r.styles), weapon: str, move: strEnum(r.deal.map(d => d.name)) });
  if (r.take) {
    lines.push(`mods: ${r.take === 1 ? 'the touch that shapes' : `${num(r.take)} touches that shape`} the move, from: ${list(r.offer.map(modGloss))}.${r.offer.filter(o => o.startsWith('to ')).length > 1 ? ' At most one "to".' : ''}`);
    props.mods = arr(strEnum(r.offer), r.take);
  }
  lines.push(NAMING);
  props.name = str;
  return { name: 'abilities', system: SYSTEM, user: lines.join('\n'), schema: obj(props) };
}
