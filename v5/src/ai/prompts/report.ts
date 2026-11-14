// The Base report's speech bubbles (D-0320): one call a week. The engine picked two or three speakers and what each reacts to;
// the model writes one short line each, shown as a speech bubble by the speaker's face at the top of the report. D-0600: an `about`
// may be the company's news (a find, a rich purse, a rung, a building) that a merc who was there speaks of.

import type { ReportReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, obj, str } from './common';

export function reportPrompt(r: ReportReq): AiPrompt {
  const user = [
    "The week ends at a mercenary company's base. Each speaker below says one plain remark, three to eight words, about what their line says, in the tone in brackets. They speak in order, so a later one may answer an earlier one.",
    // D-0548: a dealt quirk rides after a semicolon in the tone, on one week in P.ai.quirkEvery; the sentence shows only then
    ...(r.speakers.some(x => /\(.*;.*\)/.test(x.who)) ? ['A habit after a semicolon in the brackets: that speaker uses it in their line.'] : []),
    'Lines from another company, for the level only:',
    'Hale (blunt): "We earned this one." Moss (cheerful): "Pay me first, Hale!"',
    '',
    ...r.speakers.map((x, i) => `n${i + 1}: ${x.who}, who ${x.about}.`),
  ].join('\n');
  return { name: 'report', system: SYSTEM, user, schema: obj(Object.fromEntries(r.speakers.map((_, i) => [`n${i + 1}`, str]))) };
}
