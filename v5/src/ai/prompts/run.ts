// The run call (D-0309, D-0358, D-0599; D-1191, E-0421: one call at departure). The engine asks two requests a quest, each with its own
// checks and fallback: the before lines (the intro and one bubble before each speaking node) and the after lines (the bubbles after
// each node for the branch that happens, from the run as the engine foresaw it, and each merc's line on the way home). The orchestrator
// asks both in this one prompt: each step says what lay ahead, then what happened there; the before line is said by someone who does
// not know yet how it goes. runOut cuts the answer back into each request's own answer. A request alone gets its own half.

import type { RunReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { BUBBLE, FACES, TIES, an, arr, foeWords, obj, str, strEnum, type Schema } from './common';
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
 *  example by hash of the quest, varied in shape, odds and outcome; E-0421: a step's what-lay-ahead, what happened, before and after */
const CHECK_EX: [desc: string, then: string, before: string, after: string][] = [
  [`room "Riverbank": Rope ferry (needs Survival, to pole across) ${STAKE.gate}. Odds: a toss-up`, 'Isolde tried it and pulled it off: the way is open.', 'actor: Strong current. I might make it.', 'Isolde: Made it. Barely.'],
  [`room "Guard post": Barred door (needs Roguery, to pick the door's lock) ${STAKE.injure}. Odds: unlikely`, 'Lior tried it and failed: the whole squad got hurt, the quest goes on.', 'actor: Nasty lock. Give me a moment.', 'Lior: Sorry. Everyone all right?'],
  ['room "Chapel": Sealed reliquary (needs Lore, to read its old script) to win a purse of gold there; a fail loses it. Odds: very likely', 'Lior tried it and pulled it off: they won a purse of gold.', 'actor: Old script. I can read this.', 'Lior: Old words, and gold behind them.'],
  [`room "Cellar": Rotten stair (needs Athletics, to climb the rotten stair) ${STAKE.wound}. Odds: a long shot`, 'Isolde tried it and failed: Isolde got hurt (injury: twisted ankle), the quest goes on.', "actor: That stair won't hold me. Here goes.", 'Isolde: Ow! Knew it would give.'],
  [`room "Old mill": Jammed winch (needs Crafting, to free its rusted gears) ${STAKE.gate}. Odds: likely`, 'Lior tried it and pulled it off: the way is open.', 'actor: Rusted solid. I can free it.', 'Lior: Turned at last. Come on.'],
];

/** a merc as one plain line: id, name, persona and traits, its ties to the squad as background (D-1123: the blurb, only for family or a status; D-1159: TIES), then how they talk, a dealt quirk (D-0548: the part after the semicolon,
 *  on the after lines' request of one quest in P.ai.quirkEvery) and their own sample lines; empty parts left out */
export function mercLine(m: RunReq['party'][number]): string {
  // D-1103 point 1399 (the designer: thrall speech "is a whiplash compared to their disposition"): a thrall's persona is who it was, its voice its disposition's
  const persona = m.thrall && m.persona ? `once ${an(m.persona.toLowerCase())}` : m.persona;
  const [tone = '', quirk = ''] = m.speech.split(';').map(x => x.trim()), who = [persona, m.traits.join(', ')].filter(Boolean).join('; ');
  const says = (m.speechExamples ?? []).map(x => `"${x}"`).join(' ');
  return `${m.id} ${m.name}${m.gender ? `, a ${m.gender}` : ''}${m.thrall ? `, a thrall, ${m.thrall}` : ''}${who ? `: ${who}` : ''}.${m.leader ? ` ${m.name.split(' ')[0]} leads the company; others may call ${m.name.split(' ')[0]} ${m.leader} at times.` : ''}${m.epithet ? ` The company calls them ${m.name.split(' ')[0]} ${m.epithet}; another merc may call them that in one bubble, once in the whole reply.` : ''}${m.ties?.length ? ` Background: ${m.ties.join('; ')}.` : ''}${tone ? ` Talks: ${tone}.` : ''}${quirk ? ` Habit, used in just one of their lines: ${quirk}.` : ''}${says ? ` At the fort says things like: ${says}` : ''}`;
}

/** D-1103 point 1216 (E-0475): a squad merc's match on the quest, for that merc to say in the intro: the fact in plain words, glad or uneasy,
 *  and a few lines of its archetype's pool for the tone (D-1103 point 1213; the cold read: say the fact in new words, the lines set the tone) */
function remarkLine(m: RunReq['party'][number], x: NonNullable<RunReq['remarks']>[number]): string {
  const f = m.name.split(' ')[0];
  return `${m.id} ${f}'s remark, for ${f} to say in the intro: ${x.about}. ${f} is ${x.sure ? 'glad of it' : 'uneasy about it'} and says it in their own words${x.like?.length ? `, in a tone like: ${x.like.map(l => `"${l}"`).join(' / ')}` : '.'}`;
}

/** D-1114 (D-1103 point 221): a step in words: the room first, then the fight or the curio and what rides on its check; D-1156 (point 640): its odds for whoever tries it;
 *  D-1103 point 1158 (E-0468): what the goer does to it with the skill, from the curio's data (a skill alone gave "talk the purse down") */
function stepWords(r: RunReq, i: number): string {
  const node = r.nodes[i];
  if (!node) return 'the treasure';
  return `${node.room ? `room "${node.room}": ` : ''}${node.kind === 'fight' ? node.boss ? `final fight, with the boss ${r.boss}${r.bossIs ? ` (${r.bossIs === 'man' ? 'he' : 'she'})` : ''}` : `fight with ${(node.foes ?? r.foes).join(', ')}` : `${node.place ? node.place : 'Something'} (needs ${node.skill}${node.act ? `, to ${node.act}` : ''}) ${node.prize ? `to win ${node.prize} there; a fail loses it` : STAKE[node.hazard ?? (node.endsQuest ? 'gate' : 'injure')] ?? STAKE.injure}${node.odds ? `. Odds: ${node.odds}` : ''}`}`;
}

/** The one run call: the before lines' request and the after lines' request of one quest, in any order (either alone gets its own half). */
export function runPrompt(...reqs: RunReq[]): AiPrompt {
  const before = reqs.find(x => !x.after), after = reqs.find(x => x.after), r = after ?? before!, a = after?.after, ids = r.party.map(m => m.id), solo = ids.length === 1, props: Record<string, Schema> = {};
  const then = new Map((after?.speaking ?? []).map((i, j) => [i, a!.facts[j]]));
  const steps = [...new Set([...(before?.speaking ?? []), ...(after?.speaking ?? [])])].sort((x, y) => x - y);
  const check = steps.some(i => r.nodes[i]?.kind === 'check');
  const naming = before?.naming ?? after?.naming; // D-1103 point 1187: the foes' names first, so the lines can use them
  if (naming) props.names = obj({ foes: obj(Object.fromEntries(naming.looks.map((_, i) => [`f${i + 1}`, str]))), ...(naming.bossWord ? { boss: str } : {}) }); // E-0470 lab: a list lost its order (a look's own comma read as a foe)
  if (before) props.intro = arr(said(ids), solo ? 1 : 2, 1); // D-1075
  const lines = steps.map(i => {
    const key = `n${i + 1}`, node: Record<string, Schema> = {};
    if (before?.speaking.includes(i)) node.before = arr(said([...(r.nodes[i]?.kind === 'check' ? ['actor'] : []), ...ids]), 1, 1);
    if (then.has(i)) node.after = arr(said(ids), solo ? 1 : 2, 1);
    props[key] = obj(node);
    return `${key}: ${stepWords(r, i)}.${then.has(i) ? ` Then: ${then.get(i)}` : ''}`;
  });
  if (a) props.reward = obj(Object.fromEntries(r.party.filter(m => a.alive.includes(m.id)).map(m => [m.id, obj({ end: str, face: strEnum(FACES) })])));
  // the examples, from another quest: a fight step, and one check step dealt by hash (D-1156); each shows the halves asked
  const ex = (desc: string, what: string, b: string, af: string): string => `(${desc}${a ? `. Then: ${what.replace(/\.$/, '')}` : ''}):${before ? ` before: ${b}` : ''}${a ? ` after: ${af}` : ''}`;
  const c = CHECK_EX[hash(`${r.ref}:${r.title}:check`) % CHECK_EX.length]!;
  const fight = solo ? ex('room "Forest track": fight with bandits', 'won; Lior hit the foes hardest', 'Lior: Here they come.', 'Lior: That went quick.')
    : ex('room "Forest track": fight with bandits', 'won; Isolde went down (injury: cracked rib); Lior hit the foes hardest', 'Lior: Bandits ahead. Swords out.', "Lior: Isolde! Stay down, I've got this. / Isolde: Just a rib. I'm fine.");
  const system = [
    `Write speech bubbles for mercenaries on a fantasy quest${a ? ' that has just played out' : ''}. ${BUBBLE}`,
    ...(before ? [`intro: ${solo ? 'one bubble' : 'one or two bubbles from different mercs'} as the squad sets out, about the quest itself: the place, the foes, the job or what is worth a remark.`] : []),
    `Each step below says what lay ahead${a ? ', then what happened there' : ''}.${before ? ` before: one bubble as the squad reaches that step, about what lies just ahead, said by someone who does not know yet how it goes, so it gives no hint of what happens there.${check ? ` For a step that needs a skill, speaker actor is whoever attempts it, stepping up to the thing: what they see there and what they will do about it, a small bit of story. ${ODDS_LINE} The odds set how sure they sound; how it goes stays unsaid.` : ''}` : ''}`,
    ...(a ? [`after: ${solo ? 'one bubble' : 'one or two bubbles from different mercs,'} said right after that step, about what just happened there to the speaker or a squadmate.${solo ? '' : ' The second may answer or agree with the first, by first name.'} A standout moment is good to remark on. A merc who went down still talks, hurt; a merc who died says nothing after that. After a step that needs a skill, whoever tried it says how it went with that thing, given its odds.`] : []),
    VOICE + (r.party.some(m => m.ties?.length) ? ` ${TIES}` : ''), // D-1159 (D-1103 point 651): the ties sentence, when a merc of the squad has a tie
    ...(naming ? [`names (before the rest): under each foe's key, what to call that foe: a kind of foe in your own words (not its description's, not a person's name), singular, one to three words, as "Bone Hound" for a skeletal dog${naming.bossWord ? "; and the boss's own name, built on its word" : ''}. The lines may call the foes by these or by the names in the steps.`] : []),
    ...(a ? ['In reward, give each merc alive at the end one end line: what they say on the way home, about the subject the Home talk lines give that merc.'] : []),
    ['Examples from another quest:', ...(before ? ['intro: Lior: Bandits again? Easy money.'] : []), `n1 ${fight}`, ...(check ? [`n2 ${ex(...c)}`] : []),
      ...(a ? ['Home talk, Lior: Isolde standing in front, taking the blows. Lior: Thanks for that, Isolde.'] : [])].join('\n'),
  ].join('\n\n');
  const user = [
    `Quest: ${r.title}. ${r.hook}`,
    `Place: ${r.place}.${r.weather ? ` Weather: ${r.weather}.` : ''} Foes: ${foeWords(r.foeType)}.`,
    ...(r.remarks ?? []).filter(x => !x.id).map(x => `Worth a remark: ${x.about}.`), // D-1103 points 1176, 1178: the quest's odd terms
    ...(naming ? [`What to call the foes: ${naming.looks.map((l, i) => `f${i + 1} ${l}`).join('; ')}.${naming.bossWord ? ` The boss: a name built on "${naming.bossWord}"${naming.bossLike ? `, in the manner of "${naming.bossLike}"` : ''}.` : ''}`] : []), // point 1187 // D-1114: the LOCATION and its one weather
    r.company ? `Mercs of ${r.company}, their company:` : 'Mercs:',
    ...r.party.map(mercLine),
    ...(before ? r.party.flatMap(m => (r.remarks ?? []).filter(x => x.id === m.id).map(x => remarkLine(m, x))) : []), // D-1103 point 1216: a merc's own remark, for the intro, in squad order
    ...lines,
    ...(a ? [a.end, ...r.party.filter(m => a.talk?.[m.id]).map(m => `Home talk, ${m.id}: ${a.talk![m.id]}.`)] : []),
  ].join('\n');
  return { name: 'quest_run', system, user, schema: obj(props) };
}

/** the run's answer cut back into the before lines' answer (intro, each step's before) and the after lines' (each step's after, reward) */
export function runOut(out: Record<string, unknown>): { before: Record<string, unknown>; after: Record<string, unknown> } {
  const before: Record<string, unknown> = { intro: out.intro, ...(out.names !== undefined ? { names: out.names } : {}) }, after: Record<string, unknown> = { reward: out.reward };
  for (const [k, v] of Object.entries(out)) if (/^n\d+$/.test(k) && v && typeof v === 'object') {
    const n = v as Record<string, unknown>;
    if (n.before !== undefined) before[k] = { before: n.before };
    if (n.after !== undefined) after[k] = { after: n.after };
  }
  return { before, after };
}
