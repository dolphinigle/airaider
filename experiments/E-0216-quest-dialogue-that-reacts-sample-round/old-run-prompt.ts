// The run call (D-0309; v4's run call without foe flavor menus, D-0310: v5 foes have no kits): one call at departure. Lines for
// the start, every node (fights by their foes; checks as the problem plus what the merc does on a pass and on a fail; the engine
// prints each outcome's numbers after the line), the win, the retreat and the wipe.

import type { RunReq } from '../../v5/src/engine/types';
import type { AiPrompt } from '../../v5/src/ai/types';
import { CALLOUT, FAMILY, SKILL, SYSTEM, an, arr, obj, str, strEnum, type Schema } from '../../v5/src/ai/prompts/common';

/** the challenge shape sample: the first whose skill this run doesn't check, so the model can't copy it (v4) */
const CHALLENGE: [string, string][] = [
  ['Athletics', 'line "A rope bridge hangs over the gorge, half its planks gone. Someone has to cross first." pass "{m} crosses plank by plank to the far side." fail "{m} steps on a rotten plank and drops through."'],
  ['Roguery', 'line "The gate is chained shut with a rusted padlock. Someone has to pick it." pass "{m} works the lock open in a few breaths." fail "{m} snaps the pick in the lock."'],
  ['Lore', 'line "Old runes cover the sealed door. Someone has to read them." pass "{m} reads the runes aloud and the door grinds open." fail "{m} reads them wrong and the runes flare."'],
];

export function runPrompt(r: RunReq): AiPrompt {
  if (r.party && r.speaking) return dialoguePrompt(r);
  const props: Record<string, Schema> = {};
  const lines: string[] = [
    CALLOUT,
    '',
    'The lines of one quest run, in the order the game shows them.',
    `Quest: ${r.title}. ${r.hook}`,
    `Foes: ${r.foes.join(', ')} (${FAMILY[r.family] ?? r.family}). Boss: ${r.boss}. Place: ${r.place}.`,
    `Weave ${r.atoms.join(' or ')} into the start or a fight line.`,
    '',
    'start: the first sight on the way in.',
  ];
  props.start = str;
  const checked = new Set(r.nodes.flatMap(n => (n.kind === 'check' ? [n.skill] : [])));
  if (checked.size) lines.push(
    'A challenge reads plainly, so a player gets it in one read. One from another quest, for the shape only:',
    (CHALLENGE.find(([k]) => !checked.has(k)) ?? CHALLENGE[0]!)[1],
  );
  r.nodes.forEach((n, i) => {
    const k = `n${i + 1}`;
    if (n.kind === 'check') {
      const job = SKILL[n.skill] ? `${n.skill} (${SKILL[n.skill]})` : n.skill;
      lines.push(`${k}: ${an(job)} challenge. line: what is in the way, then "Someone has to" and the job. pass: how {m} does it. fail: how {m}'s try goes wrong.`);
      props[k] = obj({ line: str, pass: str, fail: str });
    } else {
      lines.push(`${k}: ${n.boss ? `the boss fight with ${r.boss}. line: the moment the boss shows up.` : 'a fight. line: the moment the foes show up.'}`);
      props[k] = obj({ line: str });
    }
  });
  lines.push(
    'win: the last line when the job is done: one image of how it ends.',
    'retreat: the last line if the squad pulls out, at any step.',
    'wipe: the last line if the whole squad falls, at any step: a grim image of the place after.',
    '',
    'Every field is one short sentence (a challenge line is two). Fight lines may call foes by their names.',
    'pass and fail name the merc as {m}, written just so; the game puts in the name.',
  );
  Object.assign(props, { win: str, retreat: str, wipe: str });
  return { name: 'quest_run', system: SYSTEM, user: lines.join('\n'), schema: obj(props) };
}

/** D-0358: one departure artifact for the selected encounters and all check-result alternatives. */
function dialoguePrompt(r: RunReq): AiPrompt {
  const party = r.party!, solo = party.length === 1, props: Record<string, Schema> = {};
  const bubble = (actor: boolean, n: number) => arr(obj({ speaker: strEnum([...(actor ? ['actor'] : []), ...party.map(m => m.id)]), text: str }), n, 1);
  const situations = r.speaking!.map(i => {
    const node = r.nodes[i]!, key = `n${i + 1}`;
    props[key] = node.kind === 'fight' ? obj({ before: bubble(false, 1), win: bubble(false, solo ? 1 : 2) })
      : obj({ before: bubble(true, 1), pass: bubble(true, solo ? 1 : 2), fail: bubble(true, solo ? 1 : 2) });
    return `${key}: ${node.kind === 'fight' ? node.boss ? `final fight with ${r.boss}` : `fight with ${r.foes.join(', ')}` : `${node.skill} obstacle; failure ${node.endsQuest ? 'ends the quest' : 'costs reward and the quest continues'}`}.`;
  });
  const line = (): Schema => obj({ win: str, loss: str });
  props.reward = obj(Object.fromEntries(party.map(m => [m.id, line()])));
  return { name: 'quest_run', system: [
    'Write mercenary speech bubbles for a fantasy quest. Plain spoken words, three to eight words per bubble.',
    'before: one bubble about the immediate obstacle. win: one or two replies after victory. pass/fail: separate replies after the check result; the engine shows only the actual branch. A solo merc has one bubble per moment. Bubbles in one moment are read in order: a later speaker may answer, tease or agree with an earlier one, and mercs may name each other by first name.',
    "speaker is a supplied merc ID. For checks, actor means whoever actually attempts it; their pass/fail line comes first, and a companion may reply. Each merc's speech and speechExamples set their tone, persona and traits their attitude: they colour the word choice. Every bubble is the plain thing that merc would say about the moment. A speech that ends with a quirk after a semicolon: that merc uses the quirk in only one bubble of the whole quest, rewards included; all their other bubbles are plain.",
    'Two examples from another quest, for the writing level:',
"Combat, bandit captain: before Lior: Stay close, Isolde. / win Isolde: We earned this one, Lior. / Lior: Pay me first.",
    "Crafting, jammed winch: before actor: Give me a moment with this winch. / pass actor: There, try it now. / Umber: You make that look easy. / fail actor: The teeth are stripped. / Lior: We'll find another way in.",
    'reward: for each merc ID, what that merc says on the way home, in their own tone, three to eight words; here too a later merc may answer, tease or name an earlier one. win: after the quest is done. loss: after the squad pulls out or the quest fails.',
    'Reward example from another quest: Lior win: We earned this one. / Isolde win: Pay me first, Lior. / Lior loss: We were not ready. / Isolde loss: Next time, Lior.',
  ].join('\n\n'), user: [
    `Quest: ${r.title}. ${r.hook}`,
    `Place: ${r.place}. Foes: ${FAMILY[r.family] ?? r.family}.`,
    `Participating mercs: ${JSON.stringify(party)}`,
    ...situations,
  ].join('\n'), schema: obj(props) };
}
