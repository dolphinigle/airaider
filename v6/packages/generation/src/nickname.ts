// A nickname earned by one deed (docs/design/epithets.md, "For the builder").
import type { AiRequest, NicknameDealt } from '@misfits/contracts';
import { describe, natureOf } from './people.ts';
import type { Recipe } from './recipe.ts';

const System = `A mercenary company in a fantasy world gives one of its people a nickname. It is said between the first and the last name: Tamsin "Wet Boots" Hale.

name: only the nickname, one to four plain words, as comrades would really shout it across a yard. It comes from what they did, and whoever was there gets it at once. It is a thing, a habit or a part of them that one can call somebody, as Butterfingers, Lucky Boot, Thunderclap, Late Bloomer, One Good Arm, Frying Pan, The Brains. It has no number and no age in it. Nightmare is the hardest kind of quest; the name leaves that word out.`;

export const nickname: Recipe = {
  kind: 'nickname',
  forms: [1],
  version: 2,
  mostOut: 800,
  write({ dealt }: AiRequest) {
    const { who, deed, alsoTrue, craft, like, worn } = dealt as unknown as NicknameDealt;
    const user = [
      describe(who),
      ...natureOf(who),
      ...(who.life ? [`Their life: ${who.life}`] : []),
      deed ? `What they did: ${deed}${/[.!?]$/.test(deed) ? '' : '.'}${alsoTrue ? ` ${alsoTrue}` : ''}` : 'Everybody here has known them for a long time. The name says who they are to the others.',
      ...(craft ? [`What they do best: ${craft}.`] : []),
      ...(like.length > 0 ? [`Names given to others for the same, to show how one sounds: ${like.join(', ')}. Yours is a new one.`] : []),
      ...(worn.length > 0 ? [`Already worn in the company: ${worn.join(', ')}.`] : []),
    ].join('\n');
    return { system: System, user };
  },
};
