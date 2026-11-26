// The moment of the week (D-1127, D-1103 point 492): one call a week. The engine picked one interaction between two mercs (good or bad,
// where); the model writes the one line the paper prints, from the two mercs' own data (persona, traits, sample lines, how each stands to
// the other) and the place. No featured trait (point 492: "just give the ai writer the merc data").

import type { MomentReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, obj, str } from './common';

/** a merc as one plain line: name, persona and traits, how they stand to the other, their own sample lines; empty parts left out */
function who(m: MomentReq['pair'][number]): string {
  const about = [m.persona, m.traits.join(', ')].filter(Boolean).join('; '), says = m.examples.map(x => `"${x}"`).join(' ');
  return `${m.name}${about ? `: ${about}` : ''}.${m.tie ? ` To the other: ${m.tie}.` : ''}${says ? ` Says things like: ${says}` : ''}`;
}

export function momentPrompt(r: MomentReq): AiPrompt {
  const user = [
    `Two mercenaries of the same company had a ${r.good ? 'good' : 'bad'} moment together ${r.place} this week.`,
    ...r.pair.map(who),
    '',
    'line: one plain sentence, ten to twenty words, telling what happened between them there, in the past tense, with both first names. It fits who they are.',
    'From another company, for the level only: Bryn burned the stew again, and Tomas ate it anyway.',
  ].join('\n');
  return { name: 'moment', system: SYSTEM, user, schema: obj({ line: str }) };
}
