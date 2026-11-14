// The Base report's speech bubbles (D-0320): one call a week. The engine picked two or three speakers and what each reacts to;
// the model writes one short line each, shown as a speech bubble by the speaker's face at the top of the report. D-0600: an `about`
// may be the company's news (a find, a rich purse, a rung, a building) that a merc who was there speaks of.

import type { ReportReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, obj, str } from './common';

export function reportPrompt(r: ReportReq): AiPrompt {
  const user = [
    "The week ends at a mercenary company's base. Each speaker says one plain remark about their week, three to eight words, in the tone in brackets after their name, as a speech bubble by their face.",
    'The bubbles are read in order, so a later speaker may answer, tease or agree with an earlier one.',
    "Some speak of the company's news rather than their own week; it is theirs to share all the same.",
    'A tone that ends with a quirk after a semicolon: that speaker uses it in this line.',
    'Lines from another company, for the level only:',
    'Hale (blunt): "We earned this one." Moss (cheerful): "Pay me first, Hale!" Edda (formal): "A quiet week, thank you."',
    '',
    ...r.speakers.map((x, i) => `n${i + 1}: ${x.who}, who ${x.about}.`),
  ].join('\n');
  return { name: 'report', system: SYSTEM, user, schema: obj(Object.fromEntries(r.speakers.map((_, i) => [`n${i + 1}`, str]))) };
}
