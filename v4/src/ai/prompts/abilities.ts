// A battle skill's abilities call (D-0279; one per battle skill, after the recruit call or when the Lv 3 skill is picked): the engine deals
// 12 of the skill's bases, each a plain line with its mod count and mod offer; the model picks 6 in unlock order, their mods, and names
// them in the merc's voice. Short and simple for a cheap model (D-0278): one line per move, mod names only, no numbers. The engine
// checks and fixes every pick (engine/text/ai.ts fixAbilityPicks).
import type { AiRequest } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, arr, obj, str, strEnum } from './common';

type Req = Extract<AiRequest, { kind: 'abilities' }>;

/** "- Cleave: melee hit on two front foes. Mods: take 1 of Fire, Bleeding, Lucky, Long reach" */
const move = (d: Req['deal'][number]): string => `- ${d.line}${d.take > 0 && d.offer.length ? ` Mods: take ${d.take} of ${d.offer.join(', ')}` : ''}`;

export function abilitiesPrompt(r: Req): AiPrompt {
  const skill = r.skill && r.skill !== r.core ? `${r.skill} (${r.core})` : r.core;
  const known = (r.known ?? []).flatMap(k => r.deal.find(d => d.id === k.id)?.base ?? []); // learned already: their slots stay, the model may name them
  const user = [
    `${r.name}, a mercenary: ${r.who}`,
    `Their ${skill} moves to pick from:`,
    ...r.deal.map(move),
    ...(known.length ? [`${r.name} already knows ${known.join(' and ')}.`] : []),
    '',
    `picks: 6 different moves, in the order ${r.name} learns them${known.length ? ', the known ones first' : ''}.`,
    'mods: the number its line says to take, from its own line; none if its line has no Mods.',
    `name: 1 to 3 words in ${r.name}'s voice, from their weapon, school or old trade, hinting at the move and its mods. Every name different.`,
  ].join('\n');
  const mods = [...new Set(r.deal.flatMap(d => d.offer))];
  const schema = obj({ picks: arr(obj({ move: strEnum(r.deal.map(d => d.base)), mods: mods.length ? arr(strEnum(mods)) : arr(str, 0), name: str }), 6) });
  return { name: 'abilities', system: SYSTEM, user, schema };
}
