// The quest card call (D-0310; v4's quest call, designer 2026-10-25: one plain crier's line; D-0624: one crier sample dealt): one call per board quest. The
// engine deals the battle mods, for Unknown the Weak/Resist pairs, a place and two word atoms (D-1103 point 155: the checks' skills are the engine's, n 0); the model picks,
// names the foes and the boss, writes title and hook and a line per Unknown the quest drops. The run call later reads the title,
// hook and names, so what the card says carries into the run.

import type { QuestReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { hash } from '../../engine/util';
import { BATTLE_MOD, SYSTEM, an, arr, gloss, list, num, obj, str, strEnum, foeWords, type Schema } from './common';

const KIND: Record<string, string> = { recruit: 'recruit', captive: 'captive', relic: 'relic (an old thing)' };
/** D-0624: the crier samples; one is dealt per quest by hash, so the hooks do not all take one sample's shape */
const CRIER = ['Bandits infest a deep cave rumoured full of riches!', "Hunt the wolf that drags off the miller's goats!"];

export function questPrompt(r: QuestReq): AiPrompt {
  const props: Record<string, Schema> = {};
  const lines = [
    `A quest card on the company's board. Foes: ${foeWords(r.foeType)}. Place: ${r.place}. The card may mention ${r.atoms.join(' or ')}, as things found there.`,
    '',
  ];
  if (r.mods.n) { // R99: hard and nightmare pick their counter mod; easy and medium are plain (point 134)
    lines.push(`mods: the ${r.mods.n === 1 ? 'fight twist that fits' : `${num(r.mods.n)} fight twists that fit`} best, from: ${list(r.mods.deal.map(m => gloss(m, BATTLE_MOD)))}.`);
    props.mods = arr(strEnum(r.mods.deal), r.mods.n);
  }
  if (r.checks.n) {
    lines.push(`checks: the ${r.checks.n === 1 ? 'skill' : `${num(r.checks.n)} skills`} the squad uses on the way, fitting the place, from: ${list(r.checks.deal.map(k => gloss(k)))}.`);
    props.checks = arr(strEnum(r.checks.deal), r.checks.n);
  }
  if (r.pairs) {
    lines.push(`pair: what these strange foes are weak to and resist, from: ${list(r.pairs.map(p => `"${p}"`))}.`);
    props.pair = strEnum(r.pairs);
  }
  // D-1124 (D-1103 point 397): a faction quest is brought by the faction's envoy, in the faction's voice (the roster's story, form, voice, sample)
  const f = r.faction;
  if (f) lines.splice(1, 0, `It comes from ${f.name}, led by ${f.leader}: ${f.story.split('. ')[0]!.replace(/\.?$/, '.')} ${f.form}`); // D-1186: the leader's dealt name // the story's first sentence (cheap models: short)
  lines.push(
    `foes: ${num(r.foes)} different foe names, singular, one to three words each, as "Bone Hound".`,
    ...(r.boss !== false ? [`boss: the boss's name, one to three words, built on the word ${r.bossWord}.`] : []), // E-0387 section 9: easy has no boss
    "title: the card's headline, two to four words naming the foes, the place or the prize.",
    f ? `hook: the words of ${f.who}, the ${f.envoy}, giving this job, under thirty words: the foes, the place and the job: ${r.goal}; any leader named is ${f.leader}, anyone else goes by a role. Voice: ${f.voice} The voice in another job: "${f.line}"` // D-1186: the envoy's dealt name
      : `hook: the card's text, a town crier's shout in one breath, under fourteen words, ending in "!": the foes, the place and the job: ${r.goal}. As: "${CRIER[hash(r.id) % CRIER.length]}"`,
  );
  Object.assign(props, { foes: arr(str, r.foes), ...(r.boss !== false ? { boss: str } : {}), title: str, hook: str });
  if (r.drops.length) {
    // D-0466: a find's Guaranteed leans are given facts the line may name; X2 (zero-context check): finds apart with semicolons and a
    // find's leans joined by "and", so a lean never reads as another find; a gender after the kind, a race, body word or Type before it
    // D-0467 (X2 review): the find is named in its given words (a trade only from "known for"); clothing, wrapping and the spot are the flavor
    const finds = r.drops.map(d => {
      const is = d.is ?? [], gender = is.find(w => w === 'man' || w === 'woman'), adj = is.filter(w => w !== gender);
      return `${an(`${d.star === 'plain' ? 'common' : d.star} ${[...adj, KIND[d.kind] ?? d.kind].join(' ')}`)}${gender ? ` (a ${gender})` : ''}${d.leans?.length ? ` known for ${d.leans.map(k => gloss(k)).join(' and ')}` : ''}`;
    }).join('; ');
    lines.push(`drops: a line for ${r.drops.length > 1 ? `each find, in this order: ${finds}. Each under` : `the find: ${finds}. Under`} ten words, shaped "a [clothing or wrapping] [the find in its given words] from [a spot there]", as "a cloaked recruit from the old well". A find known for a skill may go by that trade.`);
    props.drops = arr(str, r.drops.length);
  }
  return { name: 'quest_card', system: SYSTEM, user: lines.join('\n'), schema: obj(props) };
}
