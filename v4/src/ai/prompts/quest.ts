// The quest card call (quests.md Text, D-0123, D-0132): one call per board quest. The engine deals family, place, goal and two keyword
// atoms; the model writes title, hook, scene emoji and a stored image line. The run call later reads the title and hook, so what the
// hook names (the guarded thing, the captive) carries into the run's lines.

import type { AiRequest } from '../../engine/types';
import type { AiPrompt } from '../types';
import { FAMILY, GOAL, SYSTEM, obj, str } from './common';

type Req = Extract<AiRequest, { kind: 'quest' }>;

export function questPrompt(r: Req): AiPrompt {
  // designer 2026-10-25: simpler hooks, one plain line ("Bandits infest a deep cave rumoured full of riches!"); one dealt word, used plainly
  const user = [
    'Voice: a plain notice a town crier shouts, one breath. Lines from other quests, for the voice only:',
    '"Bandits infest a deep cave rumoured full of riches!" "Hunt the wolf that drags off the miller\'s goats!"',
    '',
    `A quest notice on the company's board. Foes: ${FAMILY[r.family] ?? r.family}. Place: ${r.place.toLowerCase()}. The job: ${GOAL[r.goal] ?? r.goal}.`,
    `The hook or the image may mention ${r.atoms[0]}, as a plain thing in the place.`,
    '',
    "title: the card's headline, 2 to 4 plain words naming the foes, the place or the prize.",
    "hook: the card's text, a single plain clause under 14 words ending in \"!\": the foes, the place, and the job: the danger to stop or the prize to take.",
    "emoji: the card's icon, one emoji.",
    'image: a picture prompt for an image model, one plain sentence under 30 words: the place, the light, the foes, one striking detail.',
  ].join('\n');
  return { name: 'quest_card', system: SYSTEM, user, schema: obj({ title: str, hook: str, emoji: str, image: str }) };
}
