// The quest card call (D-0310; v4's quest call, designer 2026-10-25: one plain crier's line): one call per board quest. The
// engine deals the battle mods, the check skills, for Unknown the Weak/Resist pairs, a place and two word atoms; the model picks,
// names the foes and the boss, writes title and hook and a line per Unknown the quest drops. The run call later reads the title,
// hook and names, so what the card says carries into the run.

import type { QuestReq } from '../../engine/types';
import type { AiPrompt } from '../types';
import { BATTLE_MOD, FAMILY, SYSTEM, an, arr, gloss, list, num, obj, str, strEnum, type Schema } from './common';

const KIND: Record<string, string> = { recruit: 'recruit (a person)', captive: 'captive (a person)', relic: 'relic (an old thing)', material: 'crafting material (raw stuff)' };

export function questPrompt(r: QuestReq): AiPrompt {
  const props: Record<string, Schema> = {};
  const lines = [
    'Voice: a plain notice a town crier shouts, one breath. Lines from other quests, for the voice only:',
    '"Bandits infest a deep cave rumoured full of riches!" "Hunt the wolf that drags off the miller\'s goats!"',
    '',
    `A quest card on the company's board. Foes: ${FAMILY[r.family] ?? r.family}. Place: ${r.place}. ${r.difficulty === 'hard' ? 'A hard job.' : r.difficulty === 'easy' ? 'An easy job.' : 'A fair job.'}`,
    `The card may mention ${r.atoms.join(' or ')}, as plain things in the place.`,
    '',
    `mods: the ${r.mods.n === 1 ? 'fight twist that fits' : `${num(r.mods.n)} fight twists that fit`} these foes best, from: ${list(r.mods.deal.map(m => gloss(m, BATTLE_MOD)))}.${r.mods.n > 1 && r.mods.deal.includes('Swarm') && r.mods.deal.includes('Single target') ? ' Pick Swarm or Single target, not both.' : ''}`,
  ];
  props.mods = arr(strEnum(r.mods.deal), r.mods.n);
  if (r.checks.n) {
    lines.push(`checks: the ${r.checks.n === 1 ? 'skill' : `${num(r.checks.n)} skills`} the squad must use on the way, fitting the place, from: ${list(r.checks.deal.map(k => gloss(k)))}.`);
    props.checks = arr(strEnum(r.checks.deal), r.checks.n);
  }
  if (r.pairs) {
    lines.push(`pair: what these strange foes are weak to and resist, from: ${list(r.pairs.map(p => `"${p}"`))}.`);
    props.pair = strEnum(r.pairs);
  }
  lines.push(
    `foes: ${num(r.foes)} names, one per kind of foe the squad fights: singular, one to three words, as "Bone Hound", fitting the place and the twists.`,
    `boss: the name of the boss in the last fight, one to three words, built on the word ${r.bossWord}.`,
    "title: the card's headline, two to four plain words naming the foes, the place or the prize.",
    `hook: the card's text, one plain clause under fourteen words ending in "!": the foes, the place, and the job: ${r.goal}.`,
  );
  Object.assign(props, { foes: arr(str, r.foes), boss: str, title: str, hook: str });
  if (r.drops.length) {
    // "plain" reads as the style word here; D-0466: a find's Guaranteed leans are given facts the line may name
    // X2 (zero-context check): finds apart with semicolons and a find's leans joined by "and", so a lean never reads as another find
    // a find's Trait leans say what it is: a gender stands for "person", a race, body word or Type before the kind
    // D-0467 (X2 review): the find is named in its given words (a trade only from "known for"); clothing, wrapping and the spot are the flavor
    const finds = r.drops.map(d => {
      const is = d.is ?? [], gender = is.find(w => w === 'man' || w === 'woman'), adj = is.filter(w => w !== gender);
      const kind = (KIND[d.kind] ?? d.kind).replace('a person', gender ? `a ${gender}` : 'a person');
      return `${an(`${d.star === 'plain' ? 'common' : d.star} ${[...adj, kind].join(' ')}`)}${d.leans?.length ? ` known for ${d.leans.map(k => gloss(k)).join(' and ')}` : ''}`;
    }).join('; ');
    lines.push(`drops: a line for each find the squad can bring home (${finds}${r.drops.length > 1 ? ', in this order' : ''}): under ten words, shaped "a [clothing or wrapping] [the find in its given words] from [a spot there]", as "a cloaked recruit from the old well". A find known for a skill may go by that trade.`);
    props.drops = arr(str, r.drops.length);
  }
  return { name: 'quest_card', system: SYSTEM, user: lines.join('\n'), schema: obj(props) };
}
