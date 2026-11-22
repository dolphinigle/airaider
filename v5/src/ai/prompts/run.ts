// The run calls (D-0309, D-0358, D-0599): two a quest. The before call (made when the squad is assigned, handed over at departure)
// writes one bubble before each speaking node and knows nothing of the outcome. The departure call is given the run as the engine
// foresaw it, as data lines per node, and writes the bubbles after each node for the branch that happens, then each merc's line
// on the way home and one for pulling out early.

import type { RunReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { BUBBLE, FAMILY, arr, obj, str, strEnum, type Schema } from './common';

// E-0218, D-0624 (the designer: "cheap ai models need clear concise instruction"): one plain line a merc, the shared bubble length
const VOICE = 'speaker: the id of the merc who speaks (the examples show names). Each bubble is what that merc would really say there, in their own manner: how they talk, their persona and traits.';

export function runPrompt(r: RunReq): AiPrompt {
  return r.after ? afterPrompt(r) : beforePrompt(r);
}

/** a merc as one plain line: id, name, persona and traits, then how they talk, a dealt quirk (D-0548: the part after the semicolon,
 *  on the departure call of one quest in P.ai.quirkEvery) and their own sample lines; empty parts left out */
function mercLine(m: RunReq['party'][number]): string {
  const [tone = '', quirk = ''] = m.speech.split(';').map(x => x.trim()), who = [m.persona, m.traits.join(', ')].filter(Boolean).join('; ');
  const says = (m.speechExamples ?? []).map(x => `"${x}"`).join(' ');
  return `${m.id} ${m.name}${who ? `: ${who}` : ''}.${tone ? ` Talks: ${tone}.` : ''}${quirk ? ` Habit, used in just one of their lines: ${quirk}.` : ''}${says ? ` Says things like: ${says}` : ''}`;
}
const header = (r: RunReq): string[] => [
  `Quest: ${r.title}. ${r.hook}`,
  `Place: ${r.place}. Foes: ${FAMILY[r.family] ?? r.family}.`,
  'Mercs:',
  ...r.party.map(mercLine),
];

/** D-0358: one bubble before each speaking node (the squad has not seen how it goes). */
function beforePrompt(r: RunReq): AiPrompt {
  const ids = r.party.map(m => m.id), props: Record<string, Schema> = {};
  const situations = r.speaking.map(i => {
    const node = r.nodes[i]!, key = `n${i + 1}`;
    props[key] = obj({ before: arr(obj({ speaker: strEnum([...(node.kind === 'check' ? ['actor'] : []), ...ids]), text: str }), 1, 1) });
    return `${key}: ${node.kind === 'fight' ? node.boss ? `final fight, with the boss ${r.boss}` : `fight with ${(node.foes ?? r.foes).join(', ')}` : `${node.place ? `${node.place}, a ` : ''}${node.skill} check; a fail ${node.endsQuest ? 'ends the quest' : node.prize ? 'loses the prize there' : 'hurts the squad, the quest goes on'}`}.`;
  });
  const check = r.speaking.some(i => r.nodes[i]?.kind === 'check'), solo = ids.length === 1;
  props.intro = arr(obj({ speaker: strEnum(ids), text: str }), solo ? 1 : 2, 1); // D-1075
  return { name: 'quest_run', system: [
    `Write speech bubbles for mercenaries on a fantasy quest: one bubble as the squad reaches each step listed, about what lies just ahead. ${BUBBLE}`,
    `intro: ${solo ? 'one bubble' : 'one or two bubbles from different mercs'} as the squad sets out, about the quest itself: the place, the foes or the job.`,
    `${VOICE}${check ? ' For a check, speaker actor is whoever attempts it.' : ''}`,
    [check ? 'Examples from another quest:' : 'An example from another quest:', 'intro: Lior: Bandits again? Easy money.', 'n1 (fight with a bandit captain): Lior: Stay close, Isolde.', ...(check ? ['n2 (Crafting check): actor: Give me a moment with this winch.'] : [])].join('\n'),
  ].join('\n\n'), user: [...header(r), ...situations].join('\n'), schema: obj(props) };
}

/** D-0599: the bubbles after each node and on the way home, from the run as foreseen. */
function afterPrompt(r: RunReq): AiPrompt {
  const a = r.after!, ids = r.party.map(m => m.id), solo = ids.length === 1, props: Record<string, Schema> = {};
  r.speaking.forEach(i => { props[`n${i + 1}`] = obj({ after: arr(obj({ speaker: strEnum(ids), text: str }), solo ? 1 : 2, 1) }); });
  props.reward = obj(Object.fromEntries(r.party.filter(m => a.alive.includes(m.id)).map(m => [m.id, obj({ end: str })])));
  return { name: 'quest_run', system: [
    `Write speech bubbles for mercenaries on a fantasy quest that has just played out. ${BUBBLE}`,
    `The lines below say what happened at each step listed. after: ${solo ? 'one bubble' : 'one or two bubbles from different mercs,'} said right after that step, about what just happened there to the speaker or a squadmate.${solo ? '' : ' The second may answer or agree with the first, by first name.'} A merc who went down still talks, hurt; a merc who died says nothing after that.`,
    VOICE,
    'In reward, give each merc alive at the end one end line: what they say on the way home, about the subject the Home talk lines give that merc.',
    ['Examples from another quest:',
      ...(solo ? [] : ["n1 (fight with bandits): won; Isolde went down (injury: cracked rib); Lior dealt the most damage. Lior: Isolde! Stay down, I've got this. / Isolde: Just a rib. I'm fine."]),
      'n2 (Locked chest, a Roguery check): Umber tried it and failed: the prize is lost, the quest goes on. Umber: Blasted lock. Sorry.',
      'Home talk, Lior: Isolde taking the most hits. Lior: Thanks for standing in front, Isolde.'].join('\n'),
  ].join('\n\n'), user: [...header(r), ...a.facts, a.end, ...r.party.filter(m => a.talk?.[m.id]).map(m => `Home talk, ${m.id}: ${a.talk![m.id]}.`)].join('\n'), schema: obj(props) };
}
