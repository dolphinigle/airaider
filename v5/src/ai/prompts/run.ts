// The run calls (D-0309, D-0358, D-0599): two a quest. The before call (made when the squad is assigned, handed over at departure)
// writes one bubble before each speaking node and knows nothing of the outcome. The departure call is given the run as the engine
// foresaw it, as data lines per node, and writes the bubbles after each node for the branch that happens, then each merc's line
// on the way home and one for pulling out early.

import type { RunReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { FAMILY, arr, obj, str, strEnum, type Schema } from './common';

const VOICE = "speaker is a supplied merc ID (the examples show names, for reading). Each merc's speech and speechExamples set their tone, persona and traits their attitude: they colour the word choice. Every bubble is the plain thing that merc would say.";

export function runPrompt(r: RunReq): AiPrompt {
  return r.after ? afterPrompt(r) : beforePrompt(r);
}

const header = (r: RunReq): string[] => [
  `Quest: ${r.title}. ${r.hook}`,
  `Place: ${r.place}. Foes: ${FAMILY[r.family] ?? r.family}.`,
  `Participating mercs: ${JSON.stringify(r.party)}`,
];

/** D-0358: one bubble before each speaking node (the squad has not seen how it goes). */
function beforePrompt(r: RunReq): AiPrompt {
  const ids = r.party.map(m => m.id), props: Record<string, Schema> = {};
  const situations = r.speaking.map(i => {
    const node = r.nodes[i]!, key = `n${i + 1}`;
    props[key] = obj({ before: arr(obj({ speaker: strEnum([...(node.kind === 'check' ? ['actor'] : []), ...ids]), text: str }), 1, 1) });
    return `${key}: ${node.kind === 'fight' ? node.boss ? `final fight, with the boss ${r.boss}` : `fight with ${r.foes.join(', ')}` : `${node.skill} obstacle; failure ${node.endsQuest ? 'ends the quest' : 'costs reward and the quest continues'}`}.`;
  });
  return { name: 'quest_run', system: [
    'Write mercenary speech bubbles for a fantasy quest, one said as the squad reaches each step listed, before it starts. Only some steps of the quest are listed; the rest play without a line. Plain spoken words, three to eight words per bubble.',
    'before: one bubble about what lies just ahead.',
    `${VOICE} For a check, actor means whoever attempts it (the game knows who that is).`,
    'Two examples from another quest, for the writing level:',
    'n1 (fight with a bandit captain): before Lior: Stay close, Isolde.',
    'n2 (Crafting obstacle): before actor: Give me a moment with this winch.',
  ].join('\n\n'), user: [...header(r), ...situations].join('\n'), schema: obj(props) };
}

/** D-0599: the bubbles after each node and on the way home, from the run as foreseen. */
function afterPrompt(r: RunReq): AiPrompt {
  const a = r.after!, ids = r.party.map(m => m.id), solo = ids.length === 1, props: Record<string, Schema> = {};
  r.speaking.forEach(i => { props[`n${i + 1}`] = obj({ after: arr(obj({ speaker: strEnum(ids), text: str }), solo ? 1 : 2, 1) }); });
  props.reward = obj(Object.fromEntries(r.party.map(m => [m.id, a.alive.includes(m.id) ? obj({ end: str, retreat: str }) : obj({ retreat: str })])));
  return { name: 'quest_run', system: [
    'Write mercenary speech bubbles for a fantasy quest that has just played out. Plain spoken words, three to eight words per bubble.',
    `The lines below say what happened at each step listed (the other steps passed without note). after: ${solo ? 'one bubble' : 'one or two bubbles, from different mercs,'} said right after that step, about what just happened there to the speaker or a squadmate. ${solo ? '' : 'Bubbles are read in order: the second speaker may answer, tease or agree with the first, and mercs may call each other by the names the lines use. '}A merc who went down is hurt but still talks; a merc who died says nothing after that step.`,
    `${VOICE} A speech that ends with a quirk after a semicolon: that merc uses the quirk in one bubble only, the reward lines included.`,
    'An example from another quest, for the writing level:',
    'n1 (fight with bandits): won; Isolde went down (injury: cracked rib); Lior dealt the most damage. after Lior: Isolde! Stay down, I have this. / Isolde: Just a rib. I am fine.',
    'n2 (Roguery check): Umber tried it and failed: less reward, the quest goes on. after Umber: Blasted lock. Sorry.',
    "reward: for each merc ID, what that merc says on the way home, in their own tone, three to eight words. end: about how the quest really ended, as the End line says. retreat: the line the game shows instead if the player pulls the squad out early, at any step. A merc who died is given only a retreat field.",
    'Reward example from another quest: Lior end: Next round is on me, Isolde. / Isolde end: You owe me a rib. / Lior retreat: We were not ready.',
  ].join('\n\n'), user: [...header(r), ...a.facts, a.end].join('\n'), schema: obj(props) };
}
