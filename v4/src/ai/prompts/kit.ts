// The kit call (equipment.md: the engine rolls the mods, the AI only names and flavors the kit): one call at a forge.

import type { AiRequest } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, glossTraits, obj, str } from './common';

type Req = Extract<AiRequest, { kind: 'kit' }>;

export function kitPrompt(r: Req): AiPrompt {
  const user = [
    `A mercenary's new kit (their whole set of arms and armor), just forged, for ${/^[aeiou]/i.test(r.who) ? "an" : "a"} ${r.who} who fights with ${r.weapon}.`,
    `Material: ${r.material}${r.traits.length ? `: ${glossTraits(r.traits)}` : ''}.`,
    ...(r.mods.length ? [`What it does: ${r.mods.join('; ')}.`] : []),
    '',
    "name: the kit's title on the merc's sheet, 2 to 4 words; it can nod to the material, the weapon or the owner.",
    'line: the flavor text under the title, one short sentence on how it looks or feels, plain and a little wry.',
  ].join('\n');
  return { name: 'kit', system: SYSTEM, user, schema: obj({ name: str, line: str }) };
}
