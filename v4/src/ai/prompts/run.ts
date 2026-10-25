// The run call (quests.md Text, D-0120, D-0160): one call at departure. Per foe design one flavor per ability slot, picked from the
// engine's equal-price menu (the schema's enums hold the model to the menu), and a name; then lines for the start, every node (fights
// by the foes in them, checks as the situation plus what the merc does on a pass and on a fail, told what each outcome does; the engine
// appends each outcome's tag), the win, the retreat and the wipe, and one line per ticket (its core facts given). Foes come first so the
// fight lines can call them by their new names.

import type { AiRequest } from '../../engine/types';
import type { AiPrompt } from '../types';
import { CALLOUT, FAMILY, FAMILY_ONE, SYSTEM, obj, str, strEnum, type Schema } from './common';

type Req = Extract<AiRequest, { kind: 'run' }>;
const AILMENTS = new Set(['Bleed', 'Burn', 'Poison']);
/** a check's outcomes in words (the engine prints the numbers in the tag after the line) */
const PASS: Record<string, string> = {
  gold: 'it turns up coin', buff: 'the squad goes into the next fight with an edge', debuff: 'the foes start the next fight weakened',
  reveal: 'it shows what lies ahead',
};
/** what a foe role does in a fight, in plain words (enemies.md roles), so the name comes from what it is and does */
const ROLE: Record<string, string> = {
  Bruiser: 'hits hard up front', Guard: 'shields the others', Skirmisher: 'darts in and out', Striker: 'shoots from the back',
  Caster: 'casts hexes', Horror: 'spreads dread', Marker: 'marks a target for the others', Payoff: 'strikes marked targets',
  Healer: 'mends its allies', Summoner: 'calls up more foes', Fodder: 'weak, comes in numbers', Brute: 'big, slow and brutal', boss: 'the boss',
};
const FAIL: Record<string, string> = { hurt: '{m} gets hurt', stress: '{m} is shaken', harder: 'the next fight gets tougher' };

export function runPrompt(r: Req): AiPrompt {
  const props: Record<string, Schema> = {};
  const fid = (i: number): string => `f${i + 1}`;
  const inFight = (node: number): string => r.foes.map((f, i) => (f.at.includes(node) ? fid(i) : '')).filter(Boolean).join(', ') || 'foes';
  const lines: string[] = [
    CALLOUT,
    '',
    'The lines of one quest run, in the order the game shows them.',
    `Quest: ${r.title}. ${r.hook}`,
    `Foes: ${FAMILY[r.family] ?? r.family}. Place: ${r.place.toLowerCase()}. Weave in ${r.atoms[0]} and ${r.atoms[1]} as images or a twist.`,
    '',
  ];
  if (r.foes.length) lines.push("The foes first. sN: the element its skill deals (or the wound it leaves), to match the skill's name. name: what the squad calls it on the fight screen, 1 to 3 words naming what it is, fitting its skills.");
  r.foes.forEach((f, i) => {
    const foe: Record<string, Schema> = {};
    const what = `${FAMILY_ONE[f.family] ?? f.family.toLowerCase()}, ${ROLE[f.role] ?? f.role.toLowerCase()}${f.at.length ? '' : ', called up mid-fight'}`;
    const picks = f.slots.map((s, j) => ` s${j + 1} (${s.name}): ${s.menu.join(', ')}${AILMENTS.has(s.menu[0]!) ? ' (wound)' : ''}.`).join('');
    lines.push(`${fid(i)}: ${what}.${picks}`);
    f.slots.forEach((s, j) => { foe[`s${j + 1}`] = strEnum(s.menu); });
    foe.name = str;
    props[fid(i)] = obj(foe);
  });
  lines.push('', 'start: the first sight on the way in.');
  props.start = str;
  r.nodes.forEach((n, i) => {
    const k = `n${i + 1}`;
    if (n.skill) {
      lines.push(`${k}: ${/^[AEIOU]/.test(n.skill) ? 'an' : 'a'} ${n.skill} challenge. line: what stands in the way. pass: what {m} does that works (the game then shows the reward: ${PASS[n.pass ?? ''] ?? 'it pays off'}). fail: how {m}'s try goes wrong (the game then shows the cost: ${FAIL[n.fail ?? ''] ?? 'it hurts'}).`);
      props[k] = obj({ line: str, pass: str, fail: str });
    } else {
      lines.push(`${k}: ${n.kind === 'boss' ? 'the boss fight' : 'a fight'} with ${inFight(i)}. line: the moment they show up.`);
      props[k] = obj({ line: str });
    }
  });
  lines.push(
    'win: the last line when the job is done: one image of how it ends.',
    'retreat: the last line if the squad runs for it, at any step.',
    'wipe: the last line if the whole squad falls, at any step: a grim image of the place after.',
  );
  props.win = str; props.retreat = str; props.wipe = str;
  r.tickets.forEach((t, i) => {
    const k = `t${i + 1}`, at = t.node >= 0 ? ` at n${t.node + 1}` : '';
    lines.push(t.kind === 'recruit'
      ? `${k}: a recruit found${at} (${t.facts}): where the squad finds them and what they are doing.`
      : `${k}: a forging material found${at}: where the squad finds it.`);
    props[k] = str;
  });
  lines.push(
    '',
    'Every field except names is one sentence. start and each line of n1, n2… open with one emoji. Fight lines may call foes by their names.',
    'pass and fail name the merc as {m}, written just so; the game puts in the name.',
  );
  return { name: 'quest_run', system: SYSTEM, user: lines.join('\n'), schema: obj(props) };
}
