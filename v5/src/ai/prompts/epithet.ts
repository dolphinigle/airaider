// A merc's earned epithet (D-1103 point 1284): the deed and the merc in words, the model names it. D-1103 point 1889 (the designer:
// "epithet should be its own, since its RARE and tiny"): its own call, no longer on the report's.

import type { EpithetReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, obj, str } from './common';

export function epithetPrompt(r: EpithetReq): AiPrompt {
  const e = r.naming;
  const user = [`${e.name} ${e.feat}. ${e.detail}`.trim(), 'title: a short nickname the company would give this merc for that deed. Draw on their background.'].join('\n');
  return { name: 'epithet', system: SYSTEM, user, schema: obj({ title: str }) };
}
