// A thrall's own voice (D-1103 points 1388, 1399). Carried over from v5/src/ai/prompts/thrall.ts.
import type { AiRequest, ThrallWordsDealt } from '@misfits/contracts';
import { describe, voiceOf } from './people.ts';
import { Spoken } from './rules.ts';
import type { Recipe } from './recipe.ts';
import { wanted } from './wanted.ts';

const System = `You write what a thrall says, for a game about a mercenary company in a fantasy world. A thrall is a captive owned by the leader of the company: kept in a cell at the fort, put to work there, sometimes taken along on quests. They know it and speak from that place: they do as they are told, in the mood their nature gives them. At most one line says "master"; the others use no name or title for the leader.

${Spoken} A line is 3 to 9 words. All of it is safe for work.
A habit word such as "sorry" comes at most twice in all their lines; their nature shows in other ways too: in what they ask, how short they are, what they notice.`;

export const thrallWords: Recipe = {
  kind: 'thrall-words',
  forms: [1],
  version: 3,
  mostOut: 1500,
  write({ dealt, fields }: AiRequest) {
    const { who } = dealt as unknown as ThrallWordsDealt;
    return { system: System, user: [describe(who), voiceOf(who), '', ...wanted(fields)].join('\n') };
  },
};
