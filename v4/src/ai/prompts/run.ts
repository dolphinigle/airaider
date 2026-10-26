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
/** the challenge shape sample: one per skill, the first whose skill this quest doesn't check is shown, so the model can't copy it */
const CHALLENGE: [string, string][] = [
  ['Athletics', 'line "A rope bridge hangs over the gorge, half its planks gone. Someone has to cross first." pass "{m} crosses plank by plank and ties off a rope." fail "{m} steps on a rotten plank and drops through."'],
  ['Thievery', 'line "The gate is chained shut with a rusted padlock. Someone has to pick it." pass "{m} works the lock open in a few breaths." fail "{m} snaps the pick in the lock."'],
  ['Lore', 'line "Old runes cover the sealed door. Someone has to read them." pass "{m} reads the runes aloud and the door grinds open." fail "{m} reads them wrong and the runes flare."'],
];
const an = (w: string): string => `${/^[AEIOU]/.test(w) ? 'an' : 'a'} ${w}`;

export function runPrompt(r: Req): AiPrompt {
  const props: Record<string, Schema> = {};
  const fid = (i: number): string => `f${i + 1}`;
  const inFight = (node: number): string => r.foes.map((f, i) => (f.at.includes(node) ? fid(i) : '')).filter(Boolean).join(', ') || 'foes';
  const lines: string[] = [
    CALLOUT,
    '',
    'The lines of one quest run, in the order the game shows them.',
    `Quest: ${r.title}. ${r.hook}`,
    `Foes: ${FAMILY[r.family] ?? r.family}. Place: ${r.place.toLowerCase()}. Weave ${r.atoms[0]} and ${r.atoms[1]} into the start or a fight line, as an image or a twist.`,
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
  const checked = new Set(r.nodes.map(n => n.skill).filter(Boolean));
  if (checked.size) lines.push( // designer 2026-10-25: check lines read like riddles; say the problem and the job plainly
    'A challenge says plainly what is in the way and what someone has to do, so a player gets it in one read. A challenge from another quest, for the shape only:',
    (CHALLENGE.find(([k]) => !checked.has(k)) ?? CHALLENGE[0]!)[1],
  );
  r.nodes.forEach((n, i) => {
    const k = `n${i + 1}`;
    if (n.kind === 'rest') return; // the healing point's line is the engine's for now (D-0249)
    if (n.skill) {
      const tk = r.tickets.findIndex(t => t.pass && t.node === i); // D-0276: the recruit a pass turns up has its own line, so pass leaves them unsaid
      const pass = tk >= 0 ? `{m} does the job, and t${tk + 1} then brings in the recruit` : `{m} does the job (the game then shows the reward: ${PASS[n.pass ?? ''] ?? 'it pays off'})`;
      lines.push(`${k}: ${an(n.skill)} challenge. line: what is in the way, then "Someone has to" and the job, ${an(n.skill)} job. pass: ${pass}. fail: how {m}'s try goes wrong (the game then shows the cost: ${FAIL[n.fail ?? ''] ?? 'it hurts'}).`);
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
    const k = `t${i + 1}`, n = `n${t.node + 1}`, at = t.node >= 0 ? ` once ${n} is done` : '';
    lines.push(t.pass ? `${k}: the recruit ${n}'s pass turns up (${t.facts}), the line right after that pass: what they are doing, and that they join.`
      : t.kind === 'recruit' ? `${k}: a recruit found${at} (${t.facts}): where the squad finds them and what they are doing.`
      : `${k}: a forging material found${at}: where the squad finds it.`);
    props[k] = str;
  });
  if (r.tickets.some(t => t.kind === 'recruit')) lines.push('A recruit is called by what they are, as "an orc soldier"; the game gives them their name when they join.');
  lines.push(
    '',
    'Every field except names is one short sentence (a challenge line is two). start and each line of n1, n2… open with one emoji. Fight lines may call foes by their names.',
    'pass and fail name the merc as {m}, written just so; the game puts in the name.',
  );
  return { name: 'quest_run', system: SYSTEM, user: lines.join('\n'), schema: obj(props) };
}
