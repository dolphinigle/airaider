// A battle skill's ability call (D-0293, D-0294; v4's abilities call cut to v5's one locked ability): after the reveal lands.
// The engine deals three abilities (effects in words) and a mod offer; the model picks one, its mods, and names it.
// D-0331: a weak ability takes the same call with no mods: the move is the merc's base skill turned to a fight, named from it.

import type { AbilitiesReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SKILL, SYSTEM, arr, list, modGloss, num, obj, str, strEnum, type Schema } from './common';

export function abilitiesPrompt(r: AbilitiesReq): AiPrompt {
  const props: Record<string, Schema> = { ability: strEnum(r.deal.map(d => d.name)) };
  const lines = [
    `${r.name}, a mercenary: ${r.who}`,
    r.weak
      ? `In a fight they turn their ${r.skill} skill${SKILL[r.skill] ? ` (${SKILL[r.skill]})` : ''} into a weapon. The moves to pick from:`
      : `Their fighting style: ${r.skill}${SKILL[r.skill] ? ` (${SKILL[r.skill]})` : ''}${r.skin && r.skin !== r.skill ? `, with their ${r.skin}` : ''}. The moves to pick from:`,
    ...r.deal.map(d => `- ${d.name}: ${d.text}`),
    '',
    'ability: the move that fits them best.',
  ];
  if (r.take) {
    lines.push(`mods: ${r.take === 1 ? 'the touch that shapes' : `${num(r.take)} touches that shape`} the move, from: ${list(r.offer.map(modGloss))}.${r.offer.filter(o => o.startsWith('to ')).length > 1 ? ' At most one "to".' : ''}`);
    props.mods = arr(strEnum(r.offer), r.take);
  }
  const from = r.weak ? `${r.skill} skill` : `${r.skin && r.skin !== r.skill ? r.skin : 'weapon'} or old trade`;
  lines.push(`name: the move's name on their card, one to three words in ${r.name}'s voice, from their ${from}, hinting at the move${r.take ? ` and its ${r.take === 1 ? 'touch' : 'touches'}` : ''}.`);
  props.name = str;
  return { name: 'abilities', system: SYSTEM, user: lines.join('\n'), schema: obj(props) };
}
