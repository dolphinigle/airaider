// A thrall's own voice (D-1103 point 1388, amending D-0613 for thralls; Claude's prompt; point 1399: the only call that writes it): its tone words, its greeting and two lines each for being put to
// work, picked for a quest and shown a kindness (a relic given, a Patient bed: one line serves both), the merc barks' shape (D-0625,
// D-0626). The engine gives the disposition, its plain gloss, the designer's manner for Brainwashed and Broken will, and two lines a moment dealt by hash from the disposition's written pool (E-0496): the samples SOP (samples.md section 4), the
// examples set the shape, the words are new. The designer's rulings, in the prompt's own words: thralls know they are thralls ("the
// dialgoues should be such that the thralls knows theyre thralls"), "master" is fine, plain lines, never clever ("clever bad").

import type { ThrallReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, arr, obj, str } from './common';

const quoted = (xs: readonly string[]): string => xs.map(x => `"${x}"`).join(' ');

export function thrallPrompt(r: ThrallReq): AiPrompt {
  const user = [
    'A thrall is a captive owned by the leader of a mercenary company: kept in a cell at the fort, put to work there, sometimes taken along on quests.',
    `This thrall's disposition: ${r.disposition}${r.gloss ? `, ${r.gloss}` : ''}.`,
    ...(r.manner ? [r.manner] : []),
    'They know they are a thrall and speak from that place: they do as they are told, in the mood their disposition gives them. Most lines use no name or title for the leader; one now and then says "master".',
    'speech: how they talk, two or three plain tone words that fit the disposition, as "curt, flat" or "bright, chatty".', // point 1399: the only call that writes a thrall's voice
    'Write what they say to the leader, in plain, straight words:',
    'greeting: one line for when the leader comes to see them, up to twelve words.',
    'lines.job: two lines for being put to work, that suit every kind of work, up to eight words each.',
    'lines.quest: two lines for being picked to go on a quest with the squad, up to eight words each.',
    'lines.gift: two lines for a kindness from the leader, up to eight words each; the same lines serve a sickbed while hurt and a gift to keep, so they name neither.',
    'Other thralls of this disposition said these. Take their manner only, in new words:',
    `- greeting: ${quoted(r.like.greeting)}`,
    `- job: ${quoted(r.like.job)}`,
    `- quest: ${quoted(r.like.quest)}`,
    `- gift: ${quoted(r.like.gift)}`,
  ].join('\n');
  return { name: 'thrall', system: SYSTEM, user, schema: obj({ speech: str, greeting: str, lines: obj({ job: arr(str, 2), quest: arr(str, 2), gift: arr(str, 2) }) }) };
}
