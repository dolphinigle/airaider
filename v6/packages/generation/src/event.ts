// An event of the week (D-1103 points 1484, 1889, 4286). Carried over from v5/src/ai/prompts/event.ts; the rules are those of docs/design/prompts.md, part 1.
import type { AiRequest, EventDealt } from '@misfits/contracts';
import { describe, speaks, voiceOf } from './people.ts';
import { Sounds, Spoken } from './rules.ts';
import type { Recipe } from './recipe.ts';

const System = `You write for the weekly paper of a mercenary company in a fantasy world. You get an event of this week as it is already written, and tell it again for the people it happened to.

Plain, concrete words that a reader gets at once: what happened, why if the facts say so, and what came of it. Every sentence is literal and short. Everything comes from the facts you are given, and it ends the same way. All of it is safe for work. Use no numbers.

title: a new one, two to five words, naming nobody.
text: two or three sentences in the past tense, 25 to 45 words. The last one says plainly what came of it.
comment: what the speaker says about it to the others, one remark of 4 to 15 words.
${Sounds}

${Spoken}`;

export const event: Recipe = {
  kind: 'event',
  forms: [1],
  version: 1,
  mostOut: 1500,
  write(request: AiRequest) {
    const dealt = request.dealt as unknown as EventDealt, you = dealt.people.find(person => person.isYou) ?? (dealt.speaker?.who.isYou ? dealt.speaker.who : undefined);
    const user = [
      `The company: ${dealt.company}.`,
      `The event: "${dealt.title}". ${dealt.text}`,
      ...(dealt.did.length > 0 ? [`What came of it: ${dealt.did.join(' ')}`] : []),
      ...(dealt.people.length > 0 ? ['', 'In it:', ...dealt.people.map(describe)] : []),
      ...(dealt.child ? [`${dealt.child}: a child.`] : []),
      // Title and text speak to the player's own person; what somebody says of them keeps the name.
      ...(you && dealt.people.some(person => person.isYou) ? ['', `${you.name} is the reader. In title and text they are "you": "You and Grak found a cave behind the falls."`] : []),
      ...(dealt.speaker ? ['', dealt.people.some(person => person.name === dealt.speaker!.who.name) ? `The speaker is ${dealt.speaker.who.name}.` : `The speaker: ${describe(dealt.speaker.who)}`, voiceOf(dealt.speaker.who), speaks(dealt.speaker)] : []),
    ].join('\n');
    return { system: System, user };
  },
};
