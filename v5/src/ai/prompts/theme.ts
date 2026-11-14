// The building theme call (D-0303, D-0308): the player writes a theme for a building; the model retitles its Job, writes the
// card's flavor, picks 0–2 wanted worker traits and the Style its relic slot wants, from the engine's deals. Skill, slots and
// output never change. E-0218: "Its job" stays for a building with no worker Job (its job falls back to the building's name).

import type { ThemeReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, arr, gloss, list, obj, str, strEnum } from './common';

export function themePrompt(r: ThemeReq): AiPrompt {
  const user = [
    `A building in a mercenary company's base: ${r.building}${r.text ? `, making ${r.text}` : ''}. Its ${r.job === r.building ? 'job' : 'worker'}: ${r.job}${r.skill ? `, working with ${gloss(r.skill)}` : ''}.`,
    `The player's theme for it: "${r.theme}".`,
    '',
    `title: what a ${r.job} here is called under this theme, one to three words.`,
    'flavor: one short sentence on how the place looks under this theme.',
    `traits: none, one or two worker traits that suit this place, from: ${list(r.traits)}.`,
    `style: the look a relic here should have, from: ${list(r.styles)}.`,
  ].join('\n');
  return { name: 'theme', system: SYSTEM, user, schema: obj({ title: str, flavor: str, traits: arr(strEnum(r.traits), 2, 0), style: strEnum(r.styles) }) };
}
