// The Base report's speech bubbles (D-0320): one call a week. The engine picked two or three speakers and what each reacts to;
// the model writes one short line each, shown as a speech bubble by the speaker's face at the top of the report. D-0600: an `about`
// may be the company's news (a find, a rich purse, a rung, a building) that a merc who was there speaks of.

import type { ReportReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, obj, str, strEnum } from './common';

/** D-0627: the four faces every unit has (web/look.ts Mood) */
export const FACES = ['neutral', 'happy', 'serious', 'shocked'] as const;

/** D-0627: each speaker's reply is its text, then its face (E-0218 samples/faces.md: either order varied the faces; after had no rejected line) */
export function reportPrompt(r: ReportReq): AiPrompt {
  const user = [
    "The week ends at a mercenary company's base. Each speaker below says one plain remark, three to eight words, about what their line says, in the tone in brackets. They speak in order, so a later one may answer an earlier one.",
    // D-0548: a dealt quirk rides after a semicolon in the tone, on one week in P.ai.quirkEvery; the sentence shows only then
    ...(r.speakers.some(x => /\(.*;.*\)/.test(x.who)) ? ['A habit after a semicolon in the brackets: that speaker uses it in their line.'] : []),
    // D-0629: a big occasion several speak of (the same line after their names); the clause shows only that week
    ...(new Set(r.speakers.map(x => x.about)).size < r.speakers.length ? ['Speakers on the same thing are talking together: a later one may answer or name an earlier one.'] : []),
    // D-0627: the speaker's face; E-0218 F: the examples are bare spoken words, the shape of a reply's text (a cheap model copied "Name (tone):")
    'text: the spoken words only. face: the one that fits the line.',
    'Lines from another company, for the level only: We earned this one. / Pay me first, Hale!',
    '',
    ...r.speakers.map((x, i) => `n${i + 1}: ${x.who}, who ${x.about}.${x.ties ? ` To the others: ${x.ties}.` : ''}`), // D-1123: the speaker's ties to the others, a sentence of its own
  ].join('\n');
  return { name: 'report', system: SYSTEM, user, schema: obj(Object.fromEntries(r.speakers.map((_, i) => [`n${i + 1}`, obj({ text: str, face: strEnum(FACES) })]))) };
}
