// The moment of the week (D-1127, D-1103 point 492): one call a week. The engine picked one interaction between two mercs (good or bad,
// where); the model writes the one line the paper prints, from the two mercs' own data (persona, traits, sample lines, how each stands to
// the other) and the place. No featured trait (point 492: "just give the ai writer the merc data").

import type { MomentReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, obj, str, strEnum } from './common';

/** a merc as one plain line: name, persona and traits, how they stand to the other, their own sample lines; empty parts left out */
function who(m: MomentReq['pair'][number]): string {
  const about = [m.persona, m.traits.join(', ')].filter(Boolean).join('; '), says = m.examples.map(x => `"${x}"`).join(' ');
  return `${m.name}${about ? `: ${about}` : ''}.${m.leader ? ` ${m.name.split(' ')[0]} leads the company; the others call ${m.name.split(' ')[0]} ${m.leader}.` : ''}${m.epithet ? ` The company calls them ${m.name.split(' ')[0]} ${m.epithet}.` : ''}${m.tie ? ` To the other: ${m.tie}.` : ''}${says ? ` Says things like: ${says}` : ''}`;
}

export function momentPrompt(r: MomentReq): AiPrompt {
  const user = [
    `Two mercenaries of the same company had a ${r.good ? 'good' : 'bad'} moment together ${r.place} this week.`,
    ...r.pair.map(who),
    '',
    // the zero-context reader check (D-1127): the first names given (a name like "Xiu Li" is unclear), the example's use said plainly
    ...(r.places ? [`where: where at the fort it happened, one of: ${r.places.join(', ')}.`] : []), // D-1103 point 1297: a building's room or outdoors
    `line: one plain sentence, ten to twenty words, telling what happened between them there, in the past tense, naming them ${r.pair.map(m => m.name.split(' ')[0]).join(' and ')}. It fits who they are.`,
    'An example from another company, to match its length and plainness only: Bryn burned the stew again, and Tomas ate it anyway.',
  ].join('\n');
  return { name: 'moment', system: SYSTEM, user, schema: obj({ ...(r.places ? { where: strEnum(r.places) } : {}), line: str }) };
}
