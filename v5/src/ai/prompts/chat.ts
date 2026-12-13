// D-1103 point 1446 (the designer: "add a basic chat with merc/thrall feature -- pls note this is the basic version of the planned full
// version of v6. the basic version should just be like dialogues, with sometimes things happen (eg *scratches ear*, etc). you can add
// custom context to it as free text. it should have a memory size, i.e., how many tokens worth of last conversations to send to ai for
// generating more." / "it should have face cards though, i.e., ai should pick which expression to use. for the character, use the AVATAR
// as the one talking."): one call a reply. The unit's own data (who it is, its voice and carried lines, a thrall's place and manner, its
// week), the player's free-text context, the talk's last lines up to the memory size, and the avatar's last words; the model writes the
// unit's answer and picks its face. FT-097 is the full v6 version (memories, other units).

import type { ChatReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { FACES, SYSTEM, obj, str, strEnum } from './common';

const first = (name: string): string => name.split(' ')[0]!;

/**
 * D-1103 point 1475 (the designer: "pls make "talk with xxx" so its more flexible, it doesnt always the other character replying, can also
 * just the other character doing actions, etc. and can be longer, eg longer replies, or some narration"): the reply's dealt shape (the
 * engine's hash, P.ai.chatShapes) in words. Deeds and narration go between asterisks (the chat shows them in italics). A ruled thrall manner
 * keeps its way of speaking in every shape. No shape (an old request): plain words, now and then a deed.
 */
function what(r: ChatReq, me: string, lead: string): string {
  const after = r.goOn ? (r.lines.length ? 'next, going on from the talk' : 'to start the talk') : `back to ${lead}'s last ${/^\*[^*]+\*$/.test(r.lines.at(-1)?.text ?? '') ? 'deed' : 'words'}`;
  const voice = r.manner ? `only in the way ${me} speaks, as said above` : `in ${me}'s own voice`;
  switch (r.shape) {
    case 'long': return `what ${me} says ${after}: a longer answer this time, four to six sentences of spoken words ${voice}. ${me} tells something, explains, or follows a thought of their own. It may hold one action between asterisks.`;
    case 'act': return `what ${me} does ${after}: no words this time, only a deed between asterisks, one or two sentences (a look, a gesture, something ${me} does with their hands or the things nearby).`;
    case 'actSay': return `what ${me} does and says ${after}: first a deed between asterisks, one sentence, then a few spoken words ${voice}.`;
    case 'scene': return `the moment ${r.goOn ? after : after.replace(/^back to/, 'after')}, told as a story: first two or three sentences of narration between asterisks (what ${me} does, what happens around the two of them, the place), then one or two sentences ${me} says ${voice}.`;
    default: return `what ${me} says ${after}: one to three short sentences of spoken words ${voice}. Now and then, not every time, it holds one small action between asterisks: a gesture, or something ${me} does.`;
  }
}

export function chatPrompt(r: ChatReq): AiPrompt {
  const me = first(r.name), lead = first(r.avatar.name);
  const role = r.thrall ? `a thrall (a slave the company holds and works), ${r.thrall}` : 'a mercenary of the company';
  const about = [role, r.persona, r.traits.join(', ')].filter(Boolean).join('; ');
  const leader = r.thrall ? `${r.avatar.name}, your master and the company's leader` : `${r.avatar.name}, the company's leader`;
  const user = [
    `You are ${r.name}: ${about}.`,
    // D-1103 point 1464 (the designer: "talk should get Bio though???" / "its an important description of who they are"): the bio, right under the name
    ...(r.bio ? [`Who you are: ${r.bio.replace(/\.?$/, '.')}`] : []),
    ...(r.manner ? [`How ${me} speaks: ${r.manner}`] : r.speech ? [`How you talk: ${r.speech}.`] : []),
    ...(r.examples.length ? [`Things you have said, to show your voice only: ${r.examples.map(x => `"${x}"`).join(' ')}`] : []),
    ...(r.doing ? [`This week ${me} ${r.doing}.`] : []),
    `You are talking with ${leader}${r.avatar.title ? `, whom everyone calls ${r.avatar.title}` : ''}.`,
    ...(r.context ? [`About this talk: ${r.context}`] : []),
    '',
    // D-1103 point 1456: the avatar may act as well as speak; a deed is written between asterisks
    ...(r.lines.some(l => /\*[^*]+\*/.test(l.text)) ? ['Words between asterisks are what someone does, not what they say.'] : []),
    ...(r.lines.length ? ['The talk so far:', ...r.lines.map(l => `${l.by === 'you' ? lead : me}: ${l.text}`)] : [`Nothing has been said yet.`]),
    ...(r.goOn ? [`${lead} says nothing now and waits for ${me}.`] : []), // D-1103 point 1453
    '',
    // a thrall's ruled manner (the gagged only muffle, the broken few words) stands in for the plain sentences
    `text: ${what(r, me, lead)}`,
    `face: the face ${me} makes saying it.`,
  ].join('\n');
  return { name: 'chat', system: SYSTEM, user, schema: obj({ text: str, face: strEnum(FACES) }) };
}
