// The texts and lines somebody has of their own (content: units/own-texts, units/moments), as the writer is asked for them.
import type { FieldForm } from '@misfits/contracts';
import { told } from './recipe.ts';

const Texts: Record<string, string> = {
  'about': 'who they are in a few words, as somebody would tell a friend, three to eight words',
  'shown-as': 'their exact former job, one to three everyday words: what they answer when asked what they did',
  'biography': 'their life before us, as a plain record: one or two sentences, 15 to 25 words, on what that work was and how this person was at it, as it usually went; then one more sentence of 5 to 12 words on how it ended',
  'speech': 'a description of how they talk, two to five plain words, as "blunt, few words"',
  'weapon': 'what they hold or use for that attack, two to four words, as its style says',
  'attack': 'a name for the attack, two or three words that say what it does, as this person would name it: a humble one plainly, a proud one grandly, a cruel one with a threat',
};

/** Theirs ends another way than a mercenary's (prompts.md 4d, 8). */
const OfCaptives: Record<string, string> = {
  'biography': 'their life, as a plain record: one or two sentences, 15 to 25 words, on what that work was and how this person was at it, as it usually went; then one more sentence of 5 to 12 words on how they were caught, which was by somebody else, before they were sold',
};

const Lines: Record<string, string> = {
  'orders/hired': 'what they say as the leader takes them into the company',
  'orders/put-to-bed': 'what they say as they are sent to the sickroom to get well',
  'skill/everyday-remark': 'what they say now and then in the fort, about the food, the weather, a chore or somebody of the company',
  'skill/given-a-relic': 'what they say as the leader gives them something of their own to wear or use: how it fits, or what they think of the gift',
  'skill/greeting': 'their first words to the leader, a stranger: what they want here, something they have with them, or a remark about what they see; their work is heard in passing; 8 to 18 words',
  'skill/own-page': 'what they say as the leader looks in on them: what they were just doing, or what they want of the leader',
  'skill/put-to-work': 'what they say as they are given a job. The same line is said for every job, from cooking to digging, so it fits them all: how they feel about being sent, or what they ask',
  'skill/sent-on-a-quest': 'what they say as they are picked for a quest, whatever quest it is: about the road, what to pack, who comes along, or getting home',
};

/** What is asked for, a line each. What nobody told us of is asked for by its name alone. */
export function wanted(fields: readonly FieldForm[], isHeld = false): string[] {
  return fields.flatMap(({ name, sort, most }) => {
    if (sort === 'text') return [`${told(name)}: ${(isHeld ? OfCaptives[name] : undefined) ?? Texts[name] ?? 'what its name says'}.`];
    if (sort === 'texts') return [`${told(name)}: ${Lines[name] ?? 'what they say then'}; ${most === 1 || !most ? 'one line' : `${most} lines that differ`}.`];
    return [];
  });
}

export const wantsLines = (fields: readonly FieldForm[]): boolean => fields.some(field => field.sort === 'texts');
