// The abilities call (designer 2026-10-25: "name the skills too"; two calls at most a recruit): asked right after the recruit call,
// once the merc's skills are final. The model gives each ability the merc's own name over its plain base name; the base stays the
// card's description, the rank circles and numbers stay the engine's. One name per move, in the order given.
import type { AiRequest } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, arr, obj, str, strEnum } from './common';

type Req = Extract<AiRequest, { kind: 'abilities' }>;

/** each move as the model sees it: "Heavy Strike (Greataxe)"; the skill tells two same-named bases apart */
const label = (m: Req['moves'][number]): string => `${m.base} (${m.skill})`;

export function abilitiesPrompt(r: Req): AiPrompt {
  const user = [
    `${r.name}, a mercenary: ${r.who} These are the moves they fight with, each by a plain name that says what it does, then (in brackets) their weapon or school:`,
    ...r.moves.map(m => `- ${label(m)}`),
    '',
    `moves: for each move, a new name in ${r.name}'s own voice, 1 to 3 words, built from their weapon, their school or their old trade, that still hints at what the move does. Every name is new and different from the others.`,
  ].join('\n');
  const schema = obj({ moves: arr(obj({ move: strEnum(r.moves.map(label)), name: str }), r.moves.length) });
  return { name: 'abilities', system: SYSTEM, user, schema };
}
