// The material call (equipment.md, D-0143, D-0144): one call at a material pull. The engine rolled the trait count and dealt count + 2
// traits and a base stuff word; the model picks that many traits to fit where it was found and names the material.

import type { AiRequest } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, arr, glossTraits, obj, str, strEnum } from './common';

type Req = Extract<AiRequest, { kind: 'material' }>;

export function materialPrompt(r: Req): AiPrompt {
  const n = r.count === 1 ? 'the trait' : r.count === 2 ? 'the 2 traits' : 'the 3 traits';
  const user = [
    `A crafting material for the company's forge, a kind of ${r.stuff}.`,
    ...(r.found ? [`Found: ${r.found}`] : []),
    '',
    `traits: ${n} that fit it best, from: ${glossTraits(r.deal)}.`,
    `name: what the forge shelf calls it, 1 to 3 plain words: a kind of ${r.stuff} that shows ${r.count === 1 ? 'that trait' : 'those traits'} in its own words. The game shows the trait words beside it.`,
  ].join('\n');
  return { name: 'material', system: SYSTEM, user, schema: obj({ traits: arr(strEnum(r.deal), r.count), name: str }) };
}
