// What somebody fights with, and what their attack is called (D-0335, D-0561). Carried over from v5/src/ai/prompts/abilities.ts.
import type { AiRequest, AttackWordsDealt } from '@misfits/contracts';
import { describe, natureOf } from './people.ts';
import { Plain } from './rules.ts';
import type { Recipe } from './recipe.ts';
import { wanted } from './wanted.ts';

const System = `You name what somebody fights with, for a game about a mercenary company in a fantasy world. The player reads the names beside their picture.

${Plain} A name fits what the attack really does.`;

export const attackWords: Recipe = {
  kind: 'attack-words',
  forms: [1],
  version: 1,
  mostOut: 1200,
  write({ dealt, fields }: AiRequest) {
    const { who, offered } = dealt as unknown as AttackWordsDealt, picks = fields.some(field => field.name === 'pick');
    const user = [
      describe(who),
      ...natureOf(who),
      '',
      ...(picks ? ['pick: the number of the attack that suits them best.'] : ['Their attack:']),
      ...offered.map((one, at) => `${picks ? `${at + 1}. ` : ''}${one.style}. ${one.does.join(' ')}`),
      '',
      ...wanted(fields),
    ].join('\n');
    return { system: System, user };
  },
};
