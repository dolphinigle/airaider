// The abilities call (designer 2026-10-25: "name the skills too"; two calls at most a recruit): asked right after the recruit call,
// once the merc's skills are final. The model gives each ability the merc's own name over its plain base name; the base stays the
// card's description, the rank circles and numbers stay the engine's. One name per move, in the order given. Each move's mod names ride
// along (designer 2026-10-26), so the name fits the card as modded: a Fiery move deals fire, whatever its base says.
import type { AiRequest } from '../../engine/types';
import type { AiPrompt } from '../types';
import { SYSTEM, arr, obj, str, strEnum } from './common';

type Req = Extract<AiRequest, { kind: 'abilities' }>;

/** each move as the model sees it: "Heavy Strike (Greataxe)"; the skill tells two same-named bases apart */
const label = (m: Req['moves'][number]): string => `${m.base} (${m.skill})`;

export function abilitiesPrompt(r: Req): AiPrompt {
  const user = [
    `${r.name}, a mercenary: ${r.who} The moves they fight with, each by its plain game name, then their weapon or school in parentheses, then its mods, if any:`,
    ...r.moves.map(m => `- ${label(m)}${m.mods?.length ? ` - modded with: ${m.mods.join(', ')}` : ''}`),
    '',
    `moves: for each move, the name the player sees on its button in a fight, 1 to 3 words, as ${r.name} would call it: built from their weapon, their school or their old trade, hinting at what the move does and its mods. Every name is new and different from the others.`,
  ].join('\n');
  const schema = obj({ moves: arr(obj({ move: strEnum(r.moves.map(label)), name: str }), r.moves.length) });
  return { name: 'abilities', system: SYSTEM, user, schema };
}
