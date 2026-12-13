// The Base report's speech bubbles (D-0320): one call a week. The engine picked the speakers and what each reacts to (D-1180: up to
// P.ai.reportMax, a merc in two sections at most); the model writes one short line each, shown by the speaker's face in its topic section. D-0600: an `about`
// may be the company's news (a find, a rich purse, a rung, a building) that a merc who was there speaks of.

import type { ReportReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { FACES, SYSTEM, TIES, obj, str, strEnum } from './common';

/** D-0627: each speaker's reply is its text, then its face (E-0218 samples/faces.md: either order varied the faces; after had no rejected line) */
export function reportPrompt(r: ReportReq): AiPrompt {
  const lines = r.speakers.length ? [
    "The week ends at a mercenary company's base. Each speaker below says one plain remark, three to eight words, about the entry after their name, in the tone in brackets.", // D-1180: each remark shows in its own topic section (the context-free verifier: "their own entry", not "what their line says")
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
    ...r.speakers.map((x, i) => `n${i + 1}: ${x.who}, who ${x.about}.${x.ties ? ` Background: ${x.ties}.` : ''}`), // D-1123, D-1159: a tie to a speaker the subject names, as background
  ] : [];
  const fields = Object.fromEntries(r.speakers.map((_, i) => [`n${i + 1}`, obj({ text: str, face: strEnum(FACES) })]));
  // D-1103 point 1461 (the designer: "a random base worker and give it a tiny story with tiny effect ... (eg x baked some delicious cookies
  // this week)" / "(it should be ai written and written in the same prompt that have dialogues)"): the week's tiny story, its merc,
  // its Job's building and whether it went well, the engine's
  if (r.story) {
    const st = r.story, first = st.who.split(/[ ,(]/)[0];
    if (!lines.length) lines.push("The week ends at a mercenary company's base.");
    lines.push('', `${st.who} worked at the ${st.at} this week.`,
      `story: a tiny story of one small, everyday thing that happened to ${first} in that work this week, ${st.up ? 'something that went well and cheered them up' : 'something that went a little wrong and put them in a bad mood'}. One or two short sentences, ten to thirty words, plain past tense, naming ${first}; no numbers.`);
    fields.story = str;
  }
  // D-1103 point 1550 (event-design.md, point 1484): next week's event card re-titled and re-flavored for its cast: its moment in words
  // (the list's line with the cast named), the cast, and the card's three other takes as samples (style only)
  if (r.event) {
    const ev = r.event;
    if (!lines.length) lines.push("The week ends at a mercenary company's base.");
    lines.push('', `Next week's ${ev.good ? 'good' : 'bad'} news card for the company: ${ev.about}`, `In it: ${ev.cast}.`, `The card's picture shows this scene: ${ev.line}`,
      `eventTitle: a new title for that card (not its old one), two to five words, naming nobody. eventLine: that scene as it happens, in your own words, one or two plain sentences, twenty to forty words, past tense, ${ev.names?.length ? `naming only ${ev.names.join(' and ')}` : 'naming nobody'}; no numbers.`, // the context-free read: "the people in it" was read two ways
      `Cards about other moments, for the style only: ${ev.samples.join(' / ')}`);
    fields.eventTitle = str;
    fields.eventLine = str;
  }
  if (r.epithet) {
    const e = r.epithet;
    lines.push(`${e.name} ${e.feat}. ${e.detail}`.trim(), 'title: a short nickname the company would give this merc for that deed. Draw on their background.');
    fields.title = str;
  }
  return { name: 'report', system: SYSTEM, user: lines.join('\n'), schema: obj(fields) };
}
