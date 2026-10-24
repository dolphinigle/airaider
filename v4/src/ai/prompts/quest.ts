// The quest card call (quests.md Text, D-0123, D-0132): one call per board quest. The engine deals family, place, goal and two keyword
// atoms; the model writes title, hook, scene emoji and a stored image line. The run call later reads the title and hook, so what the
// hook names (the guarded thing, the captive) carries into the run's lines.

import type { AiRequest } from '../../engine/types';
import type { AiPrompt } from '../types';
import { CALLOUT, FAMILY, GOAL, SYSTEM, obj, str } from './common';

type Req = Extract<AiRequest, { kind: 'quest' }>;

export function questPrompt(r: Req): AiPrompt {
  const user = [
    CALLOUT,
    '',
    `A quest notice on the company's board. Foes: ${FAMILY[r.family] ?? r.family}. Place: ${r.place.toLowerCase()}. The job: ${GOAL[r.goal] ?? r.goal}.`,
    `Weave in ${r.atoms[0]} and ${r.atoms[1]} as images or a twist, bent to fit the place.`,
    '',
    "title: the card's headline, 2 to 4 words.",
    "hook: the card's text, two sentences under 20 words in all: what is wrong in the place, naming who or what the job is about; then a short order ending in \"!\".",
    "emoji: the card's icon, one emoji.",
    'image: a picture prompt for an image model, one plain sentence under 30 words: the place, the light, the foes, one striking detail.',
  ].join('\n');
  return { name: 'quest_card', system: SYSTEM, user, schema: obj({ title: str, hook: str, emoji: str, image: str }) };
}
