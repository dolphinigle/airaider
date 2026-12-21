// The Base report's speech bubbles (D-0320): one call a week. The engine picked the speakers and what each reacts to (D-1180: up to
// P.ai.reportMax, a merc in two sections at most); the model writes one short line each, shown by the speaker's face in its topic section. D-0600: an `about`
// may be the company's news (a find, a rich purse, a rung, a building) that a merc who was there speaks of. D-1103 point 1889: the bubbles
// alone; next week's list event (event.ts) and the week's epithet (epithet.ts) are their own calls, the week's tiny story the stock line.

import type { ReportReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { FACES, SYSTEM, TIES, obj, str, strEnum } from './common';

/** D-0627: each speaker's reply is its text, then its face (E-0218 samples/faces.md: either order varied the faces; after had no rejected line) */
export function reportPrompt(r: ReportReq): AiPrompt {
  const ends = r.company ? `The week ends at the base of ${r.company}, a mercenary company.` : "The week ends at a mercenary company's base.";
  const lines = [
    `${ends} Each speaker below says one plain remark, three to eight words, about the entry after their name, in the tone in brackets and with the feeling after it.`, // D-1180: each remark shows in its own topic section (the context-free verifier: "their own entry", not "what their line says")
    // D-0548: a dealt quirk rides after a semicolon in the tone, on one week in P.ai.quirkEvery; the sentence shows only then
    ...(r.speakers.some(x => /\(.*;.*\)/.test(x.who)) ? ['A habit after a semicolon in the brackets: that speaker uses it in their remark.'] : []),
    // D-0629: a big occasion several speak of (the same line after their names); the clause shows only that week
    // D-1180: the remarks stand alone, but for a big occasion several speak of (the same line after their names), who talk together
    new Set(r.speakers.map(x => x.about)).size < r.speakers.length ? 'Speakers on the same subject are talking together: a later one may answer or name an earlier one. All remaining remarks stand alone.' : 'Each remark stands alone: nobody answers another.',
    ...(r.speakers.some(x => x.ties) ? [TIES] : []), // D-1159 (point 651): a tie is background, never the remark's news
    // D-0627: the speaker's face; E-0218 F: the examples are bare spoken words, the shape of a reply's text (a cheap model copied "Name (tone):")
    'text: the spoken words only. face: the one that fits the remark.',
    'Sample lines from another company, to show the style only: We earned this one. / Pay me first, Hale!', // D-1180: the verifier read "for the level only" as the level-up
    '',
    ...r.speakers.map((x, i) => `n${i + 1}: ${x.who}, who ${x.about}. ${x.who.split(/[ ,(]/)[0]} ${x.take}.${x.ties ? ` Background: ${x.ties}.` : ''}`), // D-1123, D-1159: a tie to a speaker the subject names, as background
  ];
  const fields = Object.fromEntries(r.speakers.map((_, i) => [`n${i + 1}`, obj({ text: str, face: strEnum(FACES) })]));
  return { name: 'report', system: SYSTEM, user: lines.join('\n'), schema: obj(fields) };
}
