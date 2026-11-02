// The building theme call (D-0303, D-0308): the player writes a theme for a building; the model retitles its Job, writes the
// card's flavor, picks 0–2 wanted worker traits and the Style its relic slot wants, from the engine's deals. Skill, slots and
// output never change.

import type { ThemeReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, arr, gloss, list, obj, str, strEnum } from './common';

export function themePrompt(r: ThemeReq): AiPrompt {
  const user = [
    `The player themes a building in their mercenary company's base. Building: ${r.building}${r.text ? `, making ${r.text}` : ''}. Its job: ${r.job}${r.skill ? `, working with ${gloss(r.skill)}` : ''}.`,
    `The player's theme: "${r.theme}".`,
    '',
    `title: what a ${r.job} here is called under this theme, one to three words naming the worker, fitting the theme.`,
    "flavor: the building card's text, one short sentence on how the place looks under this theme.",
    `traits: the worker traits that suit this place best, none, one or two, from: ${list(r.traits)}.`,
    `style: the look a relic here should have, from: ${list(r.styles)}.`,
  ].join('\n');
  return { name: 'theme', system: SYSTEM, user, schema: obj({ title: str, flavor: str, traits: arr(strEnum(r.traits), 2, 0), style: strEnum(r.styles) }) };
}
