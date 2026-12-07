// D-0599 (designer: "the engine rolls quest outcome etc first? then the dialogue can eg if someone is down, someone is injured, someone
// dealt a lot of damage, etc, comment on the fight just now", "including the end of quest dialogue"): the run foreseen at departure.
// The whole quest plays on a deep copy of the game (advanceRun, what the `go` command runs), and each node's facts are read off it
// (Run.facts, recorded as a node plays). The run draws no input (D-0730: no Retreat), so the real run then plays out exactly as
// foreseen. The copy leaves the real state untouched (its rng included). Flavor only: no rule reads it.

import type { CheckPrize, GameState, NodeFacts, Run } from '../types';
import { itemName } from '../inventory';
import { factionOfKey } from '../factions/keys';
import { clone, findMerc } from '../util';
import { starWord } from '../text';
import { BATTLE_ITEM, type HazardKind } from '../data';
import { advanceRun } from './run';
import { lineGold } from './board';
import { callName } from './dialogue';
import { momentWords } from './moments';

const KIND_WORD: Record<string, string> = { recruit: 'recruit', captive: 'captive', relic: 'unidentified relic' };

/** A check's prize in words for the run calls (the designer: "should be told what happens too, e.g., gold found, lumber found"; no numbers). */
export function prizeWords(p: CheckPrize): string {
  if (p.kind === 'gold') return 'a purse of gold';
  const d = p.drop;
  switch (d.kind) {
    case 'goods': { const f = factionOfKey(d.good); return f ? `the favour of ${f.name}` : `a haul of ${d.good}`; } // E-0468 audit class 9: never "a haul of Wolfkin Tribes favour"
    case 'ticket': return `${d.ticket.star >= 2 ? `a ${starWord(d.ticket.star)} ` : 'a '}${KIND_WORD[d.ticket.kind] ?? d.ticket.kind}`.replace(/^a (?=[aeiou])/i, 'an ');
    case 'item': return itemName(d.item).replace(/\s*\d*½?★/g, '').trim();
    case 'box': return d.box.star >= 2 ? `a ${starWord(d.box.star)} loot chest` : 'a loot chest'; // E-0468 cold read: "plain" is the game's word
  }
}

/** The real run as it will play: each node's facts, where and how it ends, the gold banked and the finds in words. */
export function foresee(s: GameState): NonNullable<Run['foreseen']> {
  return foreseeCopy(s).foreseen;
}

/**
 * foresee, with the copy it played on (the run ended, the week not yet resolved): D-0721 carries that copy on through the week's
 * resolution and the next week's start (week/prep.ts), so the quest is played once on a copy. History lines are never changed, so
 * the copy shares them (as step() does).
 */
export function foreseeCopy(s: GameState): { foreseen: NonNullable<Run['foreseen']>; copy: GameState } {
  const c: GameState = { ...clone({ ...s, history: [] }), history: s.history.slice() };
  c.phase = 'run';
  const run = c.quest.run!;
  delete run.foreseen;
  for (let i = 0; i <= run.quest.nodes.length && !run.result; i++) advanceRun(c, []);
  const purse = lineGold(s.quest.run!.quest), got = run.banked.gold;
  const finds = [
    ...run.banked.tickets.map(t => `${t.star >= 2 ? `a ${starWord(t.star)} ` : 'a '}${KIND_WORD[t.kind] ?? t.kind}`.replace(/^a (?=[aeiou])/i, 'an ')),
    ...Object.keys(run.banked.goods),
  ];
  return { foreseen: { nodes: run.facts ?? [], at: run.at, result: run.result ?? 'win', gold: got <= 0 ? 'none' : got >= purse ? 'full' : 'part', finds }, copy: c };
}

// ------------------------------------------------------------ the facts in words (the departure call's data lines; no numbers)

const first = (s: GameState, id: string): string => callName(s, s.quest.run?.squad ?? [], id);
/** a survivor's HP share left, in words */
const leftWords = (share: number): string => (share < 0.12 ? 'was left barely standing' : 'was left badly hurt');

/** a packed battle item that took effect, in words: "Ines drank the Healing draught", "Sela threw the Fire Bomb" */
function itemWords(who: string, id: string): string {
  const d = BATTLE_ITEM[id], name = d?.name ?? id;
  switch (d?.effect) {
    case 'draught': return `${who} drank the ${name}`;
    case 'salts': return `${who} got back up with the ${name}`;
    case 'bomb': return `${who} threw the ${name}`;
    default: return `${who} used the ${name}`;
  }
}

/** D-1114: what a hazard's pass and fail did, in words for the departure call (no numbers). */
const HAZARD_PASS: Record<HazardKind, string> = { gate: 'the way is open', wound: 'nobody got hurt', injure: 'nobody got hurt', healing: 'the squad rested and healed there', strengthen: 'the squad goes into the next fight stronger', weaken: 'the squad got through unharmed' };
const HAZARD_FAIL: Record<HazardKind, string> = { gate: 'the quest is over', wound: 'someone got hurt', injure: 'the whole squad got hurt', healing: 'no rest there', strengthen: 'no edge for the next fight', weaken: 'the squad goes into the next fight weakened' };

/** One node's facts as a data line: "won; Ines went down (a broken arm); Sela hit the foes hardest; Yara was left barely standing." */
export function factWords(s: GameState, f: NodeFacts, boss: string, prize = 'the prize'): string {
  const n = (id: string): string => first(s, id), items = (f.items ?? []).map(x => itemWords(n(x.unit), x.item));
  if (f.kind === 'check') {
    return `${n(f.actor ?? '')} tried it and ${f.passed ? `pulled it off: ${f.prize ? `they won ${prize}` : HAZARD_PASS[f.hazard ?? 'injure']}` : f.ends ? 'failed: the quest is over' : f.prize ? `failed: ${prize} is lost, the quest goes on` : `failed: ${f.hazard === 'wound' ? `${n(f.actor ?? '')} got hurt (injury: ${injuryWords(f.injury ?? 'hurt')})` : HAZARD_FAIL[f.hazard ?? 'injure']}, the quest goes on`}${items.map(x => `; ${x}`).join('')}.`;
  }
  const out: string[] = [f.outcome === 'win' ? 'won' : f.outcome === 'wipe' ? 'lost: the whole squad went down' : f.outcome === 'stall' ? 'dragged on too long: the squad pulled back' : 'cut short: the squad pulled back'];
  for (const d of f.down ?? []) out.push(`${n(d.unit)} went down (injury: ${injuryWords(d.injury) || 'hurt'})`);
  if (f.killer) out.push(`${n(f.killer)} landed the killing blow on the boss, ${boss}`);
  if (f.moment) out.push(`standout moment: ${momentWords(f.moment, n, boss)}`); // D-1103 point 1155 (E-0468 cold read: marked, so it is not one fact among many)
  out.push(...items);
  // E-0468's blind judge: a stat in the facts was said back as one ("Faelira dealt most damage"): what the fight looked like instead
  if (f.top) out.push(`${n(f.top.unit)} ${f.top.share >= 0.6 ? 'did most of the fighting' : 'hit the foes hardest'}`);
  if (f.tank) out.push(`${n(f.tank)} stood in front and took the blows`);
  if (f.close && !(f.moment?.kind === 'brink' && f.moment.unit === f.close.unit)) out.push(`${n(f.close.unit)} ${leftWords(f.close.share)}`);
  if (f.flawless) out.push('nobody got badly hurt');
  if (f.slow) out.push('a long, slow fight');
  if (f.quick) out.push('a short fight, over in moments'); // D-1103 point 1176
  return `${out.join('; ')}.`;
}

/** An injury's name for the model, without its star ("Bruised ribs 1★" is "bruised ribs"): the model never sees a number (ui-ai.md). */
export const injuryWords = (x: string): string => x.replace(/\s*\d*½?★/g, '').trim().toLowerCase();

/** The end in words: how the run ended, who died and who came home hurt, the gold and the finds. */
export function endWords(s: GameState, run: Run): string {
  const f = run.foreseen!, last = f.nodes.at(-1), n = (id: string): string => first(s, id);
  const where = last ? `n${last.index + 1}` : 'the start';
  const how = f.result === 'win' ? 'the quest was done' : f.result === 'failed' ? `the quest failed at ${where}` : f.result === 'wipe' ? `the squad was beaten at ${where}` : `the squad pulled back at ${where}`;
  const downs = f.nodes.flatMap(x => x.down ?? []);
  const hurt = [...new Set(downs.map(d => d.unit))].map(u => `${n(u)} (injury: ${downs.filter(d => d.unit === u).map(d => injuryWords(d.injury)).join(', ')})`);
  const gold = f.gold === 'full' ? 'the full purse' : f.gold === 'part' ? 'part of the purse' : 'no gold';
  // E-0468 audit class 9: a find twice is said once with its count ("two recruits", never "a recruit, a recruit")
  const finds = [...new Set(f.finds)].map(x => { const k = f.finds.filter(y => y === x).length; return k < 2 ? x : `${['', '', 'two', 'three', 'four'][k] ?? 'several'} ${x.replace(/^an? /, '')}s`; });
  return [`End: ${how}`, ...(hurt.length ? [`came home hurt: ${hurt.join(', ')}`] : []), `brought home ${gold}${finds.length ? ` and ${finds.join(', ')}` : ''}`].join('; ') + '.';
}
