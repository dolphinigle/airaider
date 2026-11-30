// The run calls (D-0309, D-0358, D-0599): two a quest. The before call (made when the squad is assigned, handed over at departure)
// writes one bubble before each speaking node and knows nothing of the outcome. The departure call is given the run as the engine
// foresaw it, as data lines per node, and writes the bubbles after each node for the branch that happens, then each merc's line
// on the way home and one for pulling out early.

import type { RunReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { BUBBLE, FACES, TIES, arr, foeWords, obj, str, strEnum, type Schema } from './common';
import { ODDS_WORDS } from '../../engine/quest/dialogue';
import { hash } from '../../engine/util';

// E-0218, D-0624 (the designer: "cheap ai models need clear concise instruction"): one plain line a merc, the shared bubble length
// D-1159 (D-1103 point 646): each line's face, the expression the speaker makes (web/look.ts Mood), one short sentence for every line
const VOICE = 'speaker: the id of the merc who speaks (the examples show names). Each bubble is what that merc would really say there, in their own manner: how they talk, their persona and traits. face: the face they make saying it.';
/** a spoken line's fields: who, the words, then its face (D-1159; text before face, E-0218 samples/faces.md) */
const said = (who: readonly string[]): Schema => obj({ speaker: strEnum(who), text: str, face: strEnum(FACES) });

/** D-1114: what a check is for and what rides on it, in words (D-1103 points 154, 210-217; the zero-context check: say why the squad tries it) */
const STAKE: Record<string, string> = {
  gate: 'to get past it; a fail ends the quest', wound: 'to get past it; a fail hurts whoever tries', injure: 'to get past it; a fail hurts the whole squad',
  weaken: 'to get past it; a fail weakens the squad for the next fight',
  healing: 'to rest and heal there; a fail means no rest', strengthen: 'to make use of it; a pass makes the squad stronger for the next fight',
};

/** D-1156 (D-1103 point 640): the check's odds band sets how sure its goer sounds; the bands named once */
const ODDS_LINE = `They sound as sure as their odds: ${ODDS_WORDS.slice(0, -1).join(', ')} or ${ODDS_WORDS.at(-1)}.`;

/** D-1156 (the designer: "is the skill check failure dialogue not ai generated? it feels a bit samey"): each call is dealt one check
 *  example of each kind by hash of the call (one fixed example was copied in shape), from these, varied in shape and odds */
const BEFORE_CHECK = [
  `room "Old mill": Jammed winch (needs Crafting) ${STAKE.gate}. Odds: likely): actor: Rusted solid. I can free it.`,
  `room "Cellar": Rotten stair (needs Athletics) ${STAKE.wound}. Odds: a long shot): actor: That stair won't hold me. Here goes.`,
  `room "Chapel": Sealed reliquary (needs Lore) to win a purse of gold there; a fail loses it. Odds: very likely): actor: Old script. I can read this.`,
  `room "Riverbank": Rope ferry (needs Survival) ${STAKE.gate}. Odds: a toss-up): actor: Strong current. I might make it.`,
  `room "Guard post": Barred door (needs Roguery) ${STAKE.injure}. Odds: unlikely): actor: Nasty lock. Keep your heads down.`,
  `room "Kennel": Snarling hound (needs Animal Handling) ${STAKE.wound}. Odds: very likely): actor: Easy, girl. Good dog.`,
];
const AFTER_FAIL = [
  'room "Old mill": Locked chest (needs Roguery). Odds: unlikely): Umber tried it and failed: a haul of lumber is lost, the quest goes on. Umber: Blasted lock. All that wood, gone.',
  'room "Riverbank": Rope ferry (needs Survival). Odds: very likely): Isolde tried it and failed: Isolde got hurt (injury: twisted ankle), the quest goes on. Isolde: Ow! How did I slip?',
  'room "Chapel": Sealed reliquary (needs Lore). Odds: a toss-up): Lior tried it and failed: a rare loot chest is lost, the quest goes on. Lior: Half the words are gone. The chest stays shut.',
  'room "Guard post": Barred door (needs Roguery). Odds: a long shot): Umber tried it and failed: the whole squad got hurt, the quest goes on. Umber: Told you. Everyone all right?',
  'room "Kennel": Snarling hound (needs Animal Handling). Odds: likely): Isolde tried it and failed: the quest is over. Isolde: It bit me! We have to go.',
];
const AFTER_PASS = [
  'room "Cellar": Rotten stair (needs Athletics). Odds: likely): Isolde tried it and pulled it off: the way is open. Isolde: Held my weight. Come on.',
  'room "Old mill": Jammed winch (needs Crafting). Odds: a long shot): Umber tried it and pulled it off: the way is open. Umber: It moved? It actually moved!',
  'room "Chapel": Sealed reliquary (needs Lore). Odds: very likely): Lior tried it and pulled it off: they won a purse of gold. Lior: Old words, and gold behind them.',
  'room "Riverbank": Rope ferry (needs Survival). Odds: unlikely): Isolde tried it and pulled it off: nobody got hurt. Isolde: Made it. Barely.',
  'room "Guard post": Barred door (needs Roguery). Odds: a toss-up): Umber tried it and pulled it off: nobody got hurt. Umber: Got it. Quiet now.',
];
/** D-1159 (D-1103 point 651): the ties sentence after the voice line, when a merc of the squad has a tie */
const ties = (r: RunReq): string => (r.party.some(m => m.ties?.length) ? ` ${TIES}` : '');
const dealt = (r: RunReq, kind: string, xs: readonly string[]): string => xs[hash(`${r.id}:${r.title}:${kind}`) % xs.length]!;

export function runPrompt(r: RunReq): AiPrompt {
  return r.after ? afterPrompt(r) : beforePrompt(r);
}

/** a merc as one plain line: id, name, persona and traits, its ties to the squad as background (D-1123: the blurb, only for family or a status; D-1159: TIES), then how they talk, a dealt quirk (D-0548: the part after the semicolon,
 *  on the departure call of one quest in P.ai.quirkEvery) and their own sample lines; empty parts left out */
function mercLine(m: RunReq['party'][number]): string {
  const [tone = '', quirk = ''] = m.speech.split(';').map(x => x.trim()), who = [m.persona, m.traits.join(', ')].filter(Boolean).join('; ');
  const says = (m.speechExamples ?? []).map(x => `"${x}"`).join(' ');
  return `${m.id} ${m.name}${who ? `: ${who}` : ''}.${m.epithet ? ` The company calls them ${m.name.split(' ')[0]} ${m.epithet}; another merc may call them that in one bubble, once in the whole reply.` : ''}${m.ties?.length ? ` Background: ${m.ties.join('; ')}.` : ''}${tone ? ` Talks: ${tone}.` : ''}${quirk ? ` Habit, used in just one of their lines: ${quirk}.` : ''}${says ? ` Says things like: ${says}` : ''}`;
}
const header = (r: RunReq): string[] => [
  `Quest: ${r.title}. ${r.hook}`,
  `Place: ${r.place}.${r.weather ? ` Weather: ${r.weather}.` : ''} Foes: ${foeWords(r.foeType)}.`, // D-1114: the LOCATION and its one weather
  'Mercs:',
  ...r.party.map(mercLine),
];

/** D-0358: one bubble before each speaking node (the squad has not seen how it goes). */
function beforePrompt(r: RunReq): AiPrompt {
  const ids = r.party.map(m => m.id), props: Record<string, Schema> = {};
  const situations = r.speaking.map(i => {
    const node = r.nodes[i]!, key = `n${i + 1}`;
    props[key] = obj({ before: arr(said([...(node.kind === 'check' ? ['actor'] : []), ...ids]), 1, 1) });
    // D-1114 (D-1103 point 221): the room first, then the fight or the curio and what rides on its check; D-1156 (point 640): its odds for whoever tries it
    return `${key}: ${node.room ? `room "${node.room}": ` : ''}${node.kind === 'fight' ? node.boss ? `final fight, with the boss ${r.boss}` : `fight with ${(node.foes ?? r.foes).join(', ')}` : `${node.place ? node.place : 'Something'} (needs ${node.skill}) ${node.prize ? `to win ${node.prize} there; a fail loses it` : STAKE[node.hazard ?? (node.endsQuest ? 'gate' : 'injure')] ?? STAKE.injure}${node.odds ? `. Odds: ${node.odds}` : ''}`}.`;
  });
  const check = r.speaking.some(i => r.nodes[i]?.kind === 'check'), solo = ids.length === 1;
  props.intro = arr(said(ids), solo ? 1 : 2, 1); // D-1075
  return { name: 'quest_run', system: [
    `Write speech bubbles for mercenaries on a fantasy quest: one bubble as the squad reaches each step listed, about what lies just ahead. ${BUBBLE}`,
    `intro: ${solo ? 'one bubble' : 'one or two bubbles from different mercs'} as the squad sets out, about the quest itself: the place, the foes or the job.`,
    `${VOICE}${ties(r)}${check ? ` For a step that needs a skill, speaker actor is whoever attempts it, stepping up to the thing: what they see there and what they will do about it, a small bit of story. ${ODDS_LINE}` : ''}`,
    [check ? 'Examples from another quest:' : 'An example from another quest:', 'intro: Lior: Bandits again? Easy money.', 'n1 (room "Forest track": fight with a bandit captain): Lior: Stay close, Isolde.', ...(check ? [`n2 (${dealt(r, 'check', BEFORE_CHECK)}`] : [])].join('\n'),
  ].join('\n\n'), user: [...header(r), ...situations].join('\n'), schema: obj(props) };
}

/** D-0599: the bubbles after each node and on the way home, from the run as foreseen. */
function afterPrompt(r: RunReq): AiPrompt {
  const a = r.after!, ids = r.party.map(m => m.id), solo = ids.length === 1, props: Record<string, Schema> = {};
  r.speaking.forEach(i => { props[`n${i + 1}`] = obj({ after: arr(said(ids), solo ? 1 : 2, 1) }); });
  props.reward = obj(Object.fromEntries(r.party.filter(m => a.alive.includes(m.id)).map(m => [m.id, obj({ end: str, face: strEnum(FACES) })])));
  return { name: 'quest_run', system: [
    `Write speech bubbles for mercenaries on a fantasy quest that has just played out. ${BUBBLE}`,
    `The lines below say what happened at each step listed. after: ${solo ? 'one bubble' : 'one or two bubbles from different mercs,'} said right after that step, about what just happened there to the speaker or a squadmate.${solo ? '' : ' The second may answer or agree with the first, by first name.'} A merc who went down still talks, hurt; a merc who died says nothing after that. After a step that needs a skill, whoever tried it says how it went with that thing, given its odds.`,
    VOICE + ties(r),
    'In reward, give each merc alive at the end one end line: what they say on the way home, about the subject the Home talk lines give that merc.',
    ['Examples from another quest:',
      ...(solo ? [] : ["n1 (fight with bandits): won; Isolde went down (injury: cracked rib); Lior dealt the most damage. Lior: Isolde! Stay down, I've got this. / Isolde: Just a rib. I'm fine."]),
      `n2 (${dealt(r, 'fail', AFTER_FAIL)}`, `n3 (${dealt(r, 'pass', AFTER_PASS)}`,
      'Home talk, Lior: Isolde taking the most hits. Lior: Thanks for standing in front, Isolde.'].join('\n'),
  ].join('\n\n'), user: [...header(r), ...a.facts, a.end, ...r.party.filter(m => a.talk?.[m.id]).map(m => `Home talk, ${m.id}: ${a.talk![m.id]}.`)].join('\n'), schema: obj(props) };
}
