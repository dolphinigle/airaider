// Somebody new (D-1103 points 1628, 3972). Carried over from v5/src/ai/prompts/recruit.ts; the life story by prompts.md 4d.
import type { AiRequest, CardDealt } from '@misfits/contracts';
import { describe, isHeld, voiceOf, voiceOfKind } from './people.ts';
import { Plain, Spoken } from './rules.ts';
import { storiesFor } from './stories.ts';
import type { Recipe } from './recipe.ts';
import { wanted, wantsLines } from './wanted.ts';

const System = `You write who somebody is for a game about a mercenary company in a fantasy world. The player reads it when they meet this person for the first time.

${Plain} It all fits together: the life leads to what they are good at, and it is a life that somebody of this nature would have had. What is usual in such a world is right: an ordinary job, an ordinary end to it. Their nature shows in what they did and is never named.

${Spoken} A line is 3 to 9 words unless it says otherwise.
Their nature is heard in their lines: whoever reads three of them can tell who they are, as with the lines quoted beside that nature. Most lines name one thing one can picture: something they own, did or want. Each line is about what is asked for it; their old work and what they love most come up in two or three of all their lines. A pet word such as "my friend" comes at most twice in all their lines.`;

const Stories = 2;

export const card: Recipe = {
  kind: 'card',
  forms: [1],
  version: 4,
  mostOut: 2500,
  write({ key, dealt: all, fields }: AiRequest) {
    const { company, who, from, isOurChild, backgrounds } = all as unknown as CardDealt;
    const picksKind = fields.find(field => field.name === 'archetypes'), picksLife = backgrounds.length > 1;
    const user = [
      `${describe(picksLife ? { ...who, background: '' } : who)} ${isOurChild ? 'They grew up at our fort and are of age now.' : `How they come to ${company}: ${from}`}`,
      ...(who.life ? [`Their life, already written and true: ${who.life}`] : []),
      '',
      ...(picksLife ? ['background: whichever of these makes the best sense with their skills and nature. Beside each, jobs of that kind:', ...backgrounds.map(one => `- ${one.key}: ${one.jobs.join(', ')}`)]
        : backgrounds[0] && backgrounds[0].jobs.length > 0 ? [`Jobs such a person may have had: ${backgrounds[0].jobs.join(', ')}.`] : []),
      ...(picksKind ? ['archetypes: one of these natures, or two that make one believable person; the first is the stronger and sets how they talk.', ...(picksKind.of ?? []).map(voiceOfKind)] : [voiceOf(who)]),
      '',
      ...wanted(fields, isHeld(who)),
      ...(fields.some(field => field.name === 'biography') ? ['', `Lives of other people, to show how plain it is:`, ...storiesFor(key, isHeld(who), Stories, backgrounds.flatMap(one => one.jobs)).map(story => `- ${story}`)] : []),
      ...(wantsLines(fields) ? ['', `They say "you" to the leader of ${company}.`] : []),
    ].join('\n');
    return { system: System, user };
  },
};
