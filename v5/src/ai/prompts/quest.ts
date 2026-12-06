// The board call (D-0310; v4's quest call, designer 2026-10-25: one plain crier's line; D-1191, E-0421: every new card of a board in
// one call). The engine deals each card's battle mods, for Unknown the Weak/Resist pairs, a place and two word atoms (D-1103 point 155:
// the checks' skills are the engine's, n 0, so the prompt never asks them); the model picks, names the foes and the boss, writes title
// and hook and a line per Unknown the quest drops. The field rules are said once, then one line a card (q1, q2, ...); each card's answer
// is its own request's (cardsOut), checked apart. The run call later reads the title, hook and names, so what the card says carries
// into the run.

import type { QuestReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { BATTLE_MOD, SYSTEM, an, arr, gloss, list, num, obj, str, strEnum, foeWords, type Schema } from './common';

const KIND: Record<string, string> = { recruit: 'recruit', captive: 'captive', relic: 'relic (an old thing)' };
/** D-0624: the crier samples (E-0421: both shown once for the board) */
const CRIER = ['Bandits infest a deep cave rumoured full of riches!', "Hunt the wolf that drags off the miller's goats!"];

/** D-0466: a find's Guaranteed leans are given facts the line may name; X2 (zero-context check): finds apart with semicolons and a
 *  find's leans joined by "and", so a lean never reads as another find; a gender after the kind, a race, body word or Type before it */
const finds = (r: QuestReq): string => r.drops.map(d => {
  const is = d.is ?? [], gender = is.find(w => w === 'man' || w === 'woman'), adj = is.filter(w => w !== gender);
  return `${an(`${d.star === 'plain' ? 'common' : d.star} ${[...adj, KIND[d.kind] ?? d.kind].join(' ')}`)}${gender ? ` (a ${gender})` : ''}${d.leans?.length ? ` known for ${d.leans.map(k => gloss(k)).join(' and ')}` : ''}`;
}).join('; ');

/** one card's line and its answer's schema. D-1124, D-1186: a faction card's envoy block comes first (E-0421: after the finds, its
 *  "sealed letter" read as a find) */
function card(r: QuestReq, key: string): { line: string; schema: Schema } {
  const f = r.faction, p: Record<string, Schema> = {};
  const bits = f ? [`This card comes from ${f.name}, led by ${f.leader}: ${f.story.split('. ')[0]!.replace(/\.?$/, '.')} ${f.form} Its hook is the words of ${f.who}, the ${f.envoy}, giving this job, under thirty words, in place of a crier's shout; any leader named is ${f.leader}, anyone else goes by a role. Voice: ${f.voice} The voice in another job: "${f.line}"`] : [];
  // FT-074 (D-1103 point 1156): each named foe as its art draws it, so its name fits what the player sees (and its gender)
  bits.push(`Foes: ${foeWords(r.foeType)}.`, `Place: ${r.place}.`, `Job: ${r.goal}.`, `Foe names: ${num(r.foes)}${r.foeLooks?.length ? `, one for each of these, in order: ${r.foeLooks.join('; ')}` : ''}.`);
  if (r.boss !== false) bits.push(`Boss word: ${r.bossWord}${r.bossIs ? `; the boss is ${r.bossIs === 'man' ? 'male' : 'female'}` : ''}.`); // E-0387 section 9: easy has no boss
  bits.push(`Its text may mention ${r.atoms.join(' or ')}, places there.`); // E-0421 cold reader: "things found there" beside the finds read as finds; E-0468: the quest's own rooms
  if (r.mods.n) { bits.push(`Twists to pick ${num(r.mods.n)} from: ${list(r.mods.deal.map(m => gloss(m, BATTLE_MOD)))}.`); p.mods = arr(strEnum(r.mods.deal), r.mods.n); } // R99: hard and nightmare pick their counter mod
  if (r.pairs) { bits.push(`Pairs: ${list(r.pairs.map(x => `"${x}"`))}.`); p.pair = strEnum(r.pairs); }
  p.foes = arr(str, r.foes);
  if (r.boss !== false) p.boss = str;
  p.title = str; p.hook = str;
  if (r.drops.length) { bits.push(`Finds, in this order: ${finds(r)}.`); p.drops = arr(str, r.drops.length); }
  return { line: `${key}: ${bits.join(' ')}`, schema: obj(p) };
}

/** the answer's key for each card, in order */
export const cardKey = (i: number): string => `q${i + 1}`;

export function boardPrompt(rs: readonly QuestReq[]): AiPrompt {
  const cards = rs.map((r, i) => card(r, cardKey(i))), one = rs.length === 1;
  const any = (t: (r: QuestReq) => unknown): boolean => rs.some(t);
  const user = [
    one ? "A quest card on the company's board, below with its foes, place and job. Write it under its key."
      : `${num(rs.length)[0]!.toUpperCase()}${num(rs.length).slice(1)} quest cards on the company's board, each below with its own foes, place and job. Write each card under its own key; each card stands alone.`,
    '',
    ...(any(r => r.mods.n) ? ['mods: the fight twists that fit the card best, as many as it says, from its list.'] : []),
    ...(any(r => r.pairs) ? ['pair: on a card with pairs, what its foes are weak to and resist, one from its pairs.'] : []),
    `foes: as many different foe names as the card says, the boss apart, singular, one to three words each, as "Bone Hound"${any(r => r.foeLooks?.length) ? '; where the card says what each foe is, each name fits its own' : ''}.`,
    ...(any(r => r.boss !== false) ? ["boss: on a card with a boss word, the boss's name, one to three words, built on that word."] : []),
    "title: the card's headline, two to four words naming the foes, the place or the prize.",
    `hook: the card's text, a town crier's shout in one breath, under fourteen words, ending in "!": the foes, the place and the job.${any(r => r.faction) ? ' A card from a faction has its own hook rule.' : ''} As: "${CRIER[0]}" or "${CRIER[1]}"`,
    // D-0467 (X2 review): the find is named in its given words (a trade only from "known for"); clothing, wrapping and the spot are the flavor
    ...(any(r => r.drops.length) ? ['drops: on a card with finds, a line for each find in its order, each under ten words, shaped "a [clothing or wrapping] [the find in its given words] from [a spot there]", as "a cloaked recruit from the old well". A find known for a skill may go by that trade.'] : []),
    '',
    ...cards.map(c => c.line),
  ].join('\n');
  return { name: 'quest_board', system: SYSTEM, user, schema: obj(Object.fromEntries(cards.map((c, i) => [cardKey(i), c.schema]))) };
}

/** the board's answer cut back into each card's own answer (a card missing from it: null, its fallback stands) */
export const cardsOut = (out: Record<string, unknown>, n: number): (Record<string, unknown> | null)[] =>
  Array.from({ length: n }, (_, i) => { const x = out[cardKey(i)]; return x && typeof x === 'object' && !Array.isArray(x) ? x as Record<string, unknown> : null; });
