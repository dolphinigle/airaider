// The forge call (D-0304; v4's kit call): one call per forge. The engine rolled the outcome and the mods; the model names the
// finished outfit and writes its flavor line.

import type { ForgeReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SKILL, SYSTEM, an, gloss, list, obj, str } from './common';

export function forgePrompt(r: ForgeReq): AiPrompt {
  // the outcome line names the skill it touched, so the helps line lists the others (E-0040: the new knack read twice)
  const hit = r.mods.find(m => r.outcome.endsWith(m)), rest = r.mods.filter(m => m !== hit);
  const user = [
    `A mercenary's new outfit (their whole set of clothes and gear), just forged from ${r.material}, for ${an(r.who)}, who fights with ${SKILL[r.weapon] ?? r.weapon.toLowerCase()}.`,
    ...(rest.length ? [`It helps with ${list(rest.map(m => gloss(m)))}.`] : []),
    `${hit ? `${r.outcome.slice(0, -hit.length)}${gloss(hit)}` : r.outcome}.`,
    '',
    "name: the outfit's title on the merc's card, two to four words, as \"Patched Scout Kit\"; it can nod to the material, the weapon or the owner.",
    'line: the flavor text under the title, one short sentence on how it looks or feels, plain and a little wry.',
  ].join('\n');
  return { name: 'forge', system: SYSTEM, user, schema: obj({ name: str, line: str }) };
}
