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
 * just the other character doing actions, etc. and can be longer, eg longer replies, or some narration"; then: "reply should NOT get a random
 * shape. the shape should be up to the ai they should look at the previous context and just decide. it can be paragraph or one line, up to
 * them"): the reply's shape is the model's own choice, read from the talk. Deeds and narration go between asterisks (italics in the chat).
 * A ruled thrall manner keeps its way of speaking whatever the shape.
 */
function what(r: ChatReq, me: string, lead: string): string {
  const after = r.goOn ? (r.lines.length ? 'next, going on from the talk' : 'to start the talk') : `back to ${lead}'s last ${/^\*[^*]+\*$/.test(r.lines.at(-1)?.text ?? '') ? 'deed' : 'words'}`;
  const voice = r.manner ? `only in the way ${me} speaks, as said above` : `in ${me}'s own voice`;
  return `what ${me} says or does ${after}, spoken words ${voice}. Its shape is ${me}'s to choose, as the talk and the moment call for it: one line, a few sentences, or a whole paragraph; or only a deed between asterisks with no words; or a short narration between asterisks (what ${me} does, what happens around the two of them) before or between the words.`;
}

export function chatPrompt(r: ChatReq): AiPrompt {
  const me = first(r.name), lead = first(r.avatar.name);
  const role = r.thrall ? `a thrall (a slave the company holds and works), ${r.thrall}` : 'a mercenary of the company';
  const about = [role, r.persona, r.traits.join(', ')].filter(Boolean).join('; ');
  const leads = r.company ? `the leader of ${r.company}, a mercenary company` : "the company's leader";
  const leader = `${r.avatar.name}, ${r.thrall ? 'your master and ' : ''}${leads}`;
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
