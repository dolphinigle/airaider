// The quest's check nodes (D-1103 points 153-158, balance.md R101; the tables: docs/design/quest-play.artifact.html section 3 "Skill
// checks", Claude's, the designer's trust, point 156). A reward check guards the quest's most valuable loot piece: the prize's kind
// picks the node (one at random where a kind has several), the node's options the skill (the check lean, quest/board.ts). A deterrent
// is a hazard node: the lean picks the skill first, then a hazard that holds it. Every one of the seventeen work skills has a gold node
// and a hazard, so none is starved.

import type { Drop } from '../types';
import type { WorkSkill } from './content';
import { GOODS, JOBS } from './index';

/** A prize's kind on the reward-node table: the loot piece's kind, or gold (30% of the budget when the loot has no piece). */
export type PrizeKind = 'gold' | 'box' | 'recruit' | 'captive' | 'material' | 'library' | 'heal' | 'shrine' | 'goods';

/** A check node: its name (the card and the run show it; the AI's line, when present, narrates it) and its skill options. */
export interface CheckPlace { name: string; skills: readonly WorkSkill[] }

/** Quest Play "The reward nodes": the nodes by prize kind. Goods' Stores take the good's home skill and Athletics (goodsPlace). */
export const REWARD_PLACES: Record<Exclude<PrizeKind, 'goods'>, readonly CheckPlace[]> = {
  gold: [
    { name: 'Strongbox', skills: ['Roguery', 'Smithing', 'Athletics'] },
    { name: 'Toll keeper', skills: ['Negotiation', 'Intimidation', 'Leadership'] },
    { name: 'Buried cache', skills: ['Survival', 'Mining', 'Nature'] },
    { name: "Fair's contest", skills: ['Artistry', 'Cooking', 'Tailoring'] },
    { name: 'Stranded caravan', skills: ['Animal Handling', 'Crafting', 'Doctor'] },
    { name: 'Coded ledger', skills: ['Lore', 'Alchemy'] },
  ],
  box: [
    { name: 'Locked chest', skills: ['Roguery', 'Smithing', 'Crafting'] },
    { name: 'Sunken chest', skills: ['Athletics', 'Survival'] },
  ],
  recruit: [
    { name: 'Stranger in need', skills: ['Doctor', 'Cooking', 'Negotiation'] },
    { name: 'Would-be recruit', skills: ['Leadership', 'Intimidation', 'Artistry'] },
  ],
  captive: [{ name: 'Cornered fugitive', skills: ['Intimidation', 'Survival', 'Animal Handling', 'Roguery'] }],
  material: [
    { name: 'Ancient vault', skills: ['Lore', 'Mining', 'Smithing'] },
    { name: 'Relic seller', skills: ['Negotiation', 'Lore'] },
  ],
  library: [{ name: "A master's library", skills: ['Lore', 'Artistry', 'Leadership'] }],
  heal: [{ name: "Apothecary's cabinet", skills: ['Alchemy', 'Doctor', 'Nature'] }],
  shrine: [{ name: 'Old shrine', skills: ['Lore', 'Artistry', 'Alchemy'] }],
};

/** Quest Play "The hazard nodes (deterrents)", Claude's. */
export const HAZARD_PLACES: readonly CheckPlace[] = [
  { name: 'Rope bridge', skills: ['Athletics', 'Crafting', 'Survival'] },
  { name: 'Rockslide', skills: ['Mining', 'Athletics'] },
  { name: 'Fouled well', skills: ['Alchemy', 'Doctor', 'Nature'] },
  { name: 'Sucking bog', skills: ['Nature', 'Survival', 'Animal Handling'] },
  { name: 'Checkpoint', skills: ['Negotiation', 'Intimidation', 'Roguery'] },
  { name: 'Trapped hall', skills: ['Roguery', 'Crafting', 'Lore'] },
  { name: 'Freezing pass', skills: ['Tailoring', 'Survival', 'Cooking'] },
  { name: 'Spooked mounts', skills: ['Animal Handling', 'Leadership'] },
  { name: 'Sealed door', skills: ['Lore', 'Smithing', 'Artistry'] },
  { name: 'Long night watch', skills: ['Leadership', 'Cooking', 'Artistry'] },
];

/** A loot piece's prize kind (Quest Play: Raise, Add skill, Skill XP the library; Heal the cabinet; Attribute trade, Reroll attack,
 *  Annul the shrine). */
export function prizeKind(d: Drop): Exclude<PrizeKind, 'gold'> {
  switch (d.kind) {
    case 'box': return 'box';
    case 'goods': return 'goods';
    case 'ticket': return d.ticket.kind === 'captive' ? 'captive' : d.ticket.kind === 'material' ? 'material' : 'recruit';
    case 'item': return d.item.kind === 'heal' ? 'heal' : d.item.kind === 'raise' || d.item.kind === 'addSkill' || d.item.kind === 'skillXp' ? 'library' : 'shrine';
  }
}

/** Quest Play "Stores": a good's home skill from the ledger (its first source's job skill: its gatherer's or maker's), and Athletics.
 *  A good made with a battle skill (charms, the essences) has Athletics alone. */
export function goodsPlace(good: string): CheckPlace {
  const b = GOODS[good]?.sources[0]?.building, home = (b ? JOBS[b] ?? [] : []).map(j => j.skill).find(k => !!k && k !== 'Melee' && k !== 'Ranged' && k !== 'Magic' && k !== 'Spirit') as WorkSkill | undefined;
  return { name: 'Stores', skills: home && home !== 'Athletics' ? [home, 'Athletics'] : ['Athletics'] };
}

/** The nodes a prize may sit at. */
export const prizePlaces = (kind: PrizeKind, good?: string): readonly CheckPlace[] => (kind === 'goods' ? [goodsPlace(good ?? '')] : REWARD_PLACES[kind]);
