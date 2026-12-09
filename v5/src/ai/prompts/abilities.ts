// A merc's fight call (D-0561 item 8; v5's ability call, one a merc): after the reveal lands. A fighter: the engine deals three
// styles (flavour), a Magic merc's two dealt elements (D-0562), three abilities of its class (R102: the generic name and its rule in
// plain words) and a mod offer;
// the model picks the style (and the element), names the weapon or focus, picks the move and its mods, and names the move. D-0631: a
// merc with no combat skill gets the same call for its improvised attack, told the skill it uses, with no style or weapon.
// D-0335: the name comes from the move, picked by the merc's personality; `who` carries no trade.

import type { AbilitiesReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { isPassive } from '../../engine/data';
import { SYSTEM, arr, gloss, list, modGloss, num, obj, str, strEnum, type Schema } from './common';

/** what a class's weapon field names, by class */
const WEAPON: Record<string, string> = {
  Melee: 'the weapon they fight with (or fists, claws), two to four words, as "notched war axe"',
  Ranged: 'the missile weapon they fight with, two to four words, as "worn yew bow"',
  Magic: 'the focus or weapon they fight with, two to four words, as "rune-cut staff"',
  Spirit: 'what they call on or carry, two to four words, as "old oak charm"',
};
const NAMING = 'name: a fantasy-skill name for the move, two or three words saying what it does, as this merc would name it: a humble merc plainly, a proud one grandly, a cruel one menacingly.'; // D-0335; D-0624: the short wording

export function abilitiesPrompt(r: AbilitiesReq): AiPrompt {
  const props: Record<string, Schema> = {};
  const styled = r.styles.length > 0; // D-0631: an improvised attack has no style or weapon
  const lines = [
    `${r.name}, a mercenary: ${r.who}`,
    `They fight as ${r.skill}: ${r.rule}.${r.uses ? ` Untrained in fighting, they use their ${gloss(r.uses)} skill.` : ''}`,
    '',
    ...(!styled ? [] : [r.elements.length ? `style: the flavour of their magic, from: ${list(r.styles)}.` : `style: how they fight, from: ${list(r.styles)}.`]),
    ...(r.elements.length ? [`element: what their magic deals, from: ${list(r.elements)}.`] : []),
    // D-1103 point 939: an Animal companion's "weapon" is the animal (the art drew "wolf spirit fangs" as a blade in each hand)
    ...(!styled ? [] : [`weapon: ${WEAPON[r.skill] ?? 'the weapon they fight with, two to four words'}, fitting the style.${r.styles.includes('Animal companion') ? ' With Animal companion, the animal itself, as "grey hunting wolf".' : ''}`]),
    'move: the move that fits them best:',
    ...r.deal.map(d => `- ${d.name}: ${d.text}`),
  ];
  Object.assign(props, { ...(styled ? { style: strEnum(r.styles) } : {}), ...(r.elements.length ? { element: strEnum(r.elements) } : {}), ...(styled ? { weapon: str } : {}), move: strEnum(r.deal.map(d => d.name)) });
  if (r.take) {
    const once = [r.offer.filter(o => o.startsWith('to ')).length > 1 ? '"to"' : '', r.take > 1 && r.offer.filter(isPassive).length > 1 ? `of ${r.offer.filter(isPassive).join(', ')}` : ''].filter(Boolean);
    lines.push(`mods: ${r.take === 1 ? 'the touch that shapes' : `${num(r.take)} different touches that shape`} the move, from: ${list(r.offer.map(modGloss))}.${once.map(x => ` At most one ${x}.`).join('')}`);
    props.mods = arr(strEnum(r.offer), r.take);
  }
  lines.push(NAMING + (r.nameLike ? ` For example, ${r.nameLike.move} might be "${r.nameLike.name}".` : ''));
  props.name = str;
  return { name: 'abilities', system: SYSTEM, user: lines.join('\n'), schema: obj(props) };
}
