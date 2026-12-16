// The Base report's speech bubbles (D-0320): one call a week. The engine picked the speakers and what each reacts to (D-1180: up to
// P.ai.reportMax, a merc in two sections at most); the model writes one short line each, shown by the speaker's face in its topic section. D-0600: an `about`
// may be the company's news (a find, a rich purse, a rung, a building) that a merc who was there speaks of.

import type { ReportReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { FACES, SYSTEM, TIES, obj, str, strEnum } from './common';

/** D-0627: each speaker's reply is its text, then its face (E-0218 samples/faces.md: either order varied the faces; after had no rejected line) */
export function reportPrompt(r: ReportReq): AiPrompt {
  const ends = r.company ? `The week ends at the base of ${r.company}, a mercenary company.` : "The week ends at a mercenary company's base.";
  const lines = r.speakers.length ? [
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
  ] : [];
  const fields = Object.fromEntries(r.speakers.map((_, i) => [`n${i + 1}`, obj({ text: str, face: strEnum(FACES) })]));
  // D-1103 point 1461 (the designer: "a random base worker and give it a tiny story with tiny effect ... (eg x baked some delicious cookies
  // this week)" / "(it should be ai written and written in the same prompt that have dialogues)"): the week's tiny story, its merc,
  // its Job's building and whether it went well, the engine's
  if (r.story) {
    const st = r.story, first = st.who.split(/[ ,(]/)[0];
    if (!lines.length) lines.push(ends);
    lines.push('', `${st.who} worked at the ${st.at} this week.`,
      `story: a tiny story of one small, everyday thing that happened to ${first} in that work this week, ${st.up ? 'something that went well and cheered them up' : 'something that went a little wrong and put them in a bad mood'}. It makes sense to someone who knows nothing else about the week. One or two short sentences, ten to thirty words, plain past tense, naming ${first}; no numbers.`);
    fields.story = str;
  }
  // D-1103 point 1550 (event-design.md, point 1484): next week's event card re-titled and re-told for its cast. Point 1564: the AI gets the
  // event's news (one of its written news lines, dealt) and tells it as news, what happened and what it means; the picture is not described
  if (r.event) {
    const ev = r.event;
    if (!lines.length) lines.push(ends);
    // D-1103 point 1575 (the designer, on a thrall cast as the merc who "sold the companys stores to town fence": "i think just need to
    // clarify to the ai storyteller / flavor maker"): a thrall or captive in the cast gets one line on what that means
    const held = [/\ba thrall\b/.test(ev.cast) ? 'A thrall is owned by the company: unpaid, working under watch, never trusted with its goods or posts.' : '', /\ba captive\b/.test(ev.cast) ? 'A captive is locked in the pens, waiting to be sold or put to work.' : ''].filter(Boolean);
    lines.push('', `Next week's ${ev.good ? 'good' : 'bad'} news for the company: ${ev.about}`, `In it: ${ev.cast}.`, ...(held.length ? [`${held.join(' ')} Tell what they did as something they could do in that place.`] : []),
      `eventTitle: a new title for that news, not the words above, two to five words, naming nobody. eventLine: that news in your own words, as the company's weekly paper tells it: what happened and what came of it, all from the facts above and nothing added; say why only if the facts do. It makes sense to someone who has not read them. One or two plain sentences, fifteen to thirty-five words, past tense, ${ev.names?.length ? `naming no person but ${ev.names.join(' and ')}` : 'naming nobody'}; no numbers.`);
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
