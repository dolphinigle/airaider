// Next week's list event, re-titled and re-told for its cast (D-1103 point 1550; events.md, point 1484), with its headline's comment
// (D-1187). D-1103 point 1889 (the designer: "split that prompt, so the event flavor is a standalone prompt" and "the event flavor should
// also have the prompt ask the merc commenting on the event ... since its related"): its own call, the comment said of the same telling.
// Point 1564: the AI gets the event's news (one of its written news lines, dealt) and tells it as news; the picture is not described.

import type { EventReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { FACES, SYSTEM, TIES, obj, str, strEnum, type Schema } from './common';

export function eventPrompt(r: EventReq): AiPrompt {
  const ev = r.event, c = r.comment, first = c?.who.split(/[ ,(]/)[0] ?? '';
  // D-1103 point 1575 (the designer, on a thrall cast as the merc who "sold the companys stores to town fence": "i think just need to
  // clarify to the ai storyteller / flavor maker"): a thrall or captive in the cast gets one line on what that means
  const held = [/\ba thrall\b/.test(ev.cast) ? 'A thrall is owned by the company: unpaid, working under watch, never trusted with its goods or posts.' : '', /\ba captive\b/.test(ev.cast) ? 'A captive is locked in the pens, waiting to be sold or put to work.' : ''].filter(Boolean);
  const lines = [
    `Next week's ${ev.good ? 'good' : 'bad'} news for ${r.company ? `${r.company}, a mercenary company` : 'a mercenary company'}: ${ev.about}`,
    `In it: ${ev.cast}.`,
    ...(held.length ? [`${held.join(' ')} Tell what they did as something they could do in that place.`] : []),
    '',
    `eventTitle: a new title for that news, not the words above, two to five words, naming nobody.`,
    `eventLine: that news in your own words, as the company's weekly paper tells it: what happened and what came of it, all from the facts above and nothing added; say why only if the facts do. It makes sense to someone who has not read them. One or two plain sentences, fifteen to thirty-five words, past tense, ${ev.names?.length ? `naming no person but ${ev.names.join(' and ')}` : 'naming nobody'}; no numbers.`,
    // D-1187: the headline's one comment, by the speaker post.ts picked (point 1629: often one of the cast), with the report's dealt feeling
    ...(c ? [
      `comment: what ${c.who} says about that news${c.own ? ', which happened to them' : ''}: one plain remark, three to eight words, in the tone in brackets. ${first} ${c.take}.${c.ties ? ` Background: ${c.ties}. ${TIES}` : ''}`,
      'In comment, text: the spoken words only. face: the one that fits the remark.',
    ] : []),
  ];
  const fields: Record<string, Schema> = { eventTitle: str, eventLine: str, ...(c ? { comment: obj({ text: str, face: strEnum(FACES) }) } : {}) };
  return { name: 'event', system: SYSTEM, user: lines.join('\n'), schema: obj(fields) };
}
