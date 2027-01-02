// The talk of a whole quest in one call (D-1103 points 765, 1187, 4218). Carried over from v5/src/ai/prompts/run.ts.
import type { AiRequest, LineAsked, QuestTalkDealt, Room } from '@misfits/contracts';
import { describe, voiceOf } from './people.ts';
import { Sounds, Spoken } from './rules.ts';
import type { Recipe } from './recipe.ts';

const System = `You write what a squad says on a quest, for a game about a mercenary company in a fantasy world. The quest is over and you know how it went. The player watches it and sees each line above the speaker's head. Quests go from Easy to Nightmare, the hardest; people speak of the danger itself.

${Spoken} A line is 3 to 9 words. They say what they think of it, what they want, or tell somebody to do something. A line can answer the one before it, by first name. Each line makes sense alone: what somebody did and how it went stands in it in plain words. A deed is told as that person does it: whoever shoots shot them, whoever fights up close cut or hit them, whoever uses magic burned or froze them. What a line names is there: in this place, in these rooms, on these people, or at home when they are home.

foes-1 and so on: what to call each foe of that fight, front to back, from how it looks: a kind of foe in your own words, one to three words, as "Bone Hound" for a skeletal dog. Foes that look the same have the same name. The boss gets a name only it has, also from its looks.
line-1 and so on: the lines in the order in which they are said, each by its speaker and about its subject.
- before a room: the speaker sees what waits there and knows nothing of how it goes.
- after a room: the speaker has just been through it. Whoever was knocked out talks hurt.
- at home: the speaker is back at the fort and looks back on the quest.
An older line tells only what the speaker thinks; the things in it belong to that other day.
${Sounds}`;

export const questTalk: Recipe = {
  kind: 'quest-talk',
  forms: [1],
  version: 3,
  mostOut: 4000,
  write({ dealt }: AiRequest) {
    const quest = dealt as unknown as QuestTalkDealt;
    const user = [
      `The company: ${quest.company}. ${quest.quest}`,
      `The place: ${quest.place} ${quest.weather}`,
      `Against: ${quest.against}`,
      '',
      'The squad:',
      ...quest.squad.flatMap(({ who, item }) => [`${describe(who)}${item ? ` Carries: ${item}.` : ''}`, voiceOf(who)]),
      ...(quest.between.length > 0 ? [`Between them, which only shapes how they speak of each other: ${quest.between.join('; ')}.`] : []),
      '',
      ...quest.rooms.map(roomInWords),
      `The end: ${quest.end}`,
      '',
      ...quest.lines.map(lineInWords),
    ].join('\n');
    return { system: System, user };
  },
};

const roomInWords = ({ number, waits, foes, came }: Room): string =>
  [`Room ${number}: ${waits}`, foes && foes.length > 0 ? `foes-${number}: ${foes.map((foe, at) => `(${at + 1}) ${foe}`).join('; ')}.` : '', came ? `What came of it: ${came}` : ''].filter(Boolean).join(' ');

const lineInWords = ({ field, by, when, room, about, of, sample }: LineAsked): string =>
  `${field}: ${by}, ${when === 'home' ? 'at home' : `${when} room ${room}`}, about: ${about}${of ? `, which is about ${of}` : ''}. An older line for it: "${sample}"`;
