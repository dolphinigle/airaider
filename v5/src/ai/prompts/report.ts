// The Base report's speech bubbles (D-0320): one call a week. The engine picked two or three speakers and what each reacts to;
// the model writes one short line each, shown as a speech bubble by the speaker's face at the top of the report.

import type { ReportReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, obj, str } from './common';

export function reportPrompt(r: ReportReq): AiPrompt {
  const user = [
    "The week ends at a mercenary company's base. Each speaker says one short line about their week, in their own voice, as a speech bubble by their face.",
    'Voice: tired soldiers at the end of a shift, a little wry. Lines from another company, for the voice only:',
    '"Another week, another blister." "That chapel still smells of smoke." "Bread was burnt again. Ate it anyway."',
    '',
    ...r.speakers.map((x, i) => `n${i + 1}: ${x.who}, who ${x.about}. One short sentence they say about it.`),
  ].join('\n');
  return { name: 'report', system: SYSTEM, user, schema: obj(Object.fromEntries(r.speakers.map((_, i) => [`n${i + 1}`, str]))) };
}
