// What people say in one week's paper and report (D-1103 points 651, 1889). Carried over from v5/src/ai/prompts/report.ts.
import type { AiRequest, CommentsDealt } from '@misfits/contracts';
import { describe, speaks, voiceOf } from './people.ts';
import { Sounds, Spoken } from './rules.ts';
import type { Recipe } from './recipe.ts';

const System = `You write what people say about the news of their week, for a game about a mercenary company in a fantasy world. Each remark is printed beside its own piece of news, with the speaker's face.

${Spoken} A remark is 3 to 12 words, about its own news and nothing else. What somebody is to another only shapes how they speak of them. Speakers on the same news talk together: a later one may answer an earlier one by first name.
${Sounds}`;

export const comments: Recipe = {
  kind: 'comments',
  forms: [1],
  version: 1,
  mostOut: 3000,
  write({ dealt }: AiRequest) {
    const { company, all } = dealt as unknown as CommentsDealt, people = new Map(all.map(one => [one.speaker.who.name, one.speaker.who]));
    const user = [
      `The company: ${company}.`,
      '',
      'Who speaks:',
      ...[...people.values()].flatMap(who => [describe(who), voiceOf(who)]),
      '',
      ...all.map(({ field, speaker, about }) => `${field}: ${speaker.who.name} on this: ${about} ${speaks(speaker)}`),
    ].join('\n');
    return { system: System, user };
  },
};
