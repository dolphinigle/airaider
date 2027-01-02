// A life after the company, and the day somebody comes back from it (docs/design/epilogue.md, "The letter" and "For the builder"; the tone: E-0778 letters.txt, D-1103 point 4187).
import type { AiRequest, EpilogueDealt, ReturnDealt, Speaker } from '@misfits/contracts';
import { describe, speaks, voiceOf } from './people.ts';
import { Plain, Sounds, Spoken } from './rules.ts';
import { letterFor } from './stories.ts';
import type { Recipe } from './recipe.ts';

const Remark = `remark: what the speaker says of it in the paper, 4 to 15 words. ${Sounds}`;

const System = `You write what becomes of a mercenary who retires, for a game about a mercenary company in a fantasy world. They fought for pay beside these people for a long time. Now they live another life and send a letter to the fort, to the leader and to the comrades who still live there. The paper prints it.

${Plain} The letter is written as a person writes who thinks of friends and not of how it sounds. The voice is theirs. The new life makes sense for who they are and what they can do, and the old one still shows in how they live it. Everybody in it is a grown-up.

job: what they do now, one to three everyday words.
job-most-like-it: the one in its list that is most like it.
home: the kind of place they live in, by its key; zone: the key of a country, one of those in brackets after that home.
pose: how their picture shows them there. Choose Work only if the new job is the craft they know best.
title: the paper's headline, 5 to 9 words, with their name.
greeting: hello in their own way, 8 to 22 words.
what-i-do-now: the job, the place and how it goes, with a few plain real things of that work, 30 to 55 words.
memories: one paragraph for each memory given, in its order: what happened, told as "I", then how it was for them, 20 to 35 words each.
farewell: goodbye in their own way, 10 to 25 words.
${Remark}

${Spoken}`;

export const epilogue: Recipe = {
  kind: 'epilogue',
  forms: [1],
  version: 1,
  mostOut: 4500,
  write({ key, dealt }: AiRequest) {
    const { company, who, isMaster, served, memories, homes, speaker } = dealt as unknown as EpilogueDealt;
    const user = [
      'The homes, each with the countries it lies in:',
      ...homes.map(one => `- ${one.key} (${one.zones.join(', ')}): ${one.looks}`),
      '',
      `The company: ${company}.`,
      `${describe(who)} They were with the company for ${served}.`,
      voiceOf(who),
      ...(who.life ? [`Their life before us: ${who.life}`] : []),
      ...(isMaster ? ['They are among the best at what they do, so theirs is a grander life: they lead, own or teach.'] : []),
      ...(memories.length > 0 ? ['', 'The memories:', ...memories.map(one => `- ${one}`)] : []),
      ...remarkBy(speaker),
      '',
      `What somebody else wrote about another life, to show how plain it is: "${letterFor(key, who.archetypes[0])}"`,
    ].join('\n');
    return { system: System, user };
  },
};

const BackSystem = `You write the piece in a mercenary company's paper on a day when somebody who had retired comes back to them, for a game in a fantasy world.

${Plain}
${Spoken}

title: the paper's headline, 5 to 9 words, with their name.
own-words: what the one who comes back says to everybody, 4 to 15 words.
${Remark}`;

export const back: Recipe = {
  kind: 'return',
  forms: [1],
  version: 1,
  mostOut: 1200,
  write({ dealt }: AiRequest) {
    const { company, who, was, away, speaker } = dealt as unknown as ReturnDealt;
    const user = [`The company: ${company}.`, describe(who), voiceOf(who), `They were away for ${away}. What they did until now: ${was}.`, ...remarkBy(speaker)].join('\n');
    return { system: BackSystem, user };
  },
};

const remarkBy = (speaker: Speaker | undefined): string[] => speaker ? ['', `Who speaks in the paper: ${describe(speaker.who)}`, voiceOf(speaker.who), speaks(speaker)] : [];
