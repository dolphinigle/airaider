// engine/craft/data.ts: the Crafting desk's group tables (D-0403 §1, §7; design/crafting.md). A wing of the Artisans' Hall is one
// GroupDef: its skills, elements, request types, quality pool and traits. The engine reads these only, so a wing is a card line
// of data. Placeholders drafted from the E-0098 mock (bench-mock.html) and D-0403's examples; the balancer tunes the weights.
// Pieces is built at Build (D-0409); Goods and Inspirations are stubs, loadable and playable on the same engine, opened by the
// Hall's upgrade nodes named in `wing`.

import type { SkillName } from '../data/content';
import type { CraftGroup } from '../types';

/** A request type: only picks the skill that is tested on the crafter (D-0403 §3). */
export interface TypeDef { name: string; skill: SkillName; weight: number }
/** A quality (D-0403 §2, D-0396's typed slots): separate from the group's elements. */
export interface QualityDef { name: string; kind: 'Skill' | 'Element' | 'Style'; weight: number }
/** A trait: a conditional multiplier by use (D-0403 §2): it multiplies that Material's star in the average, by the skill the request tests (default 1). */
export interface TraitDef { name: string; text: string; mult: Partial<Record<SkillName, number>>; weight: number }

export interface GroupDef {
  id: CraftGroup;
  label: string;
  skills: readonly SkillName[];
  elements: readonly string[];
  types: readonly TypeDef[];
  qualities: readonly QualityDef[];
  traits: readonly TraitDef[];
  /** The Hall upgrade node (`kind:name`, as base's tree ids it) that opens this wing; null: it comes with Build. */
  wing: string | null;
  makes: string;
}

const PIECES: GroupDef = {
  id: 'Pieces', label: 'Pieces', wing: null, makes: 'weapons, armor, clothes, furniture and tools',
  skills: ['Smithing', 'Tailoring', 'Crafting'],
  elements: ['Metal', 'Hide', 'Cloth', 'Wood', 'Bone'],
  types: [
    { name: 'weapon', skill: 'Smithing', weight: 3 }, { name: 'armor', skill: 'Smithing', weight: 3 },
    { name: 'clothes', skill: 'Tailoring', weight: 3 }, { name: 'cloak', skill: 'Tailoring', weight: 2 },
    { name: 'furniture', skill: 'Crafting', weight: 3 }, { name: 'tool', skill: 'Crafting', weight: 2 },
  ],
  qualities: [
    { name: 'Elven', kind: 'Style', weight: 1 }, { name: 'Tribal', kind: 'Style', weight: 1 }, { name: 'Gothic', kind: 'Style', weight: 1 },
    { name: 'Martial', kind: 'Style', weight: 1 }, { name: 'Rustic', kind: 'Style', weight: 1 },
    { name: 'Fire', kind: 'Element', weight: 1 }, { name: 'Ice', kind: 'Element', weight: 1 }, { name: 'Thunder', kind: 'Element', weight: 1 },
    { name: 'Combat', kind: 'Skill', weight: 1 }, { name: 'Magic', kind: 'Skill', weight: 1 }, { name: 'Survival', kind: 'Skill', weight: 1 },
  ],
  traits: [
    { name: 'Heavy', text: 'x1.2 in Smithing, x0.6 in Tailoring', mult: { Smithing: 1.2, Tailoring: 0.6 }, weight: 2 },
    { name: 'Supple', text: 'x1.2 in Tailoring, x0.6 in Smithing', mult: { Tailoring: 1.2, Smithing: 0.6 }, weight: 2 },
    { name: 'Knotty', text: 'x0.6 in Crafting', mult: { Crafting: 0.6 }, weight: 2 },
    { name: 'Brittle', text: 'x0.5 in Smithing, x0.8 in Crafting', mult: { Smithing: 0.5, Crafting: 0.8 }, weight: 1 },
    { name: 'Blessed', text: 'x1.15 in everything', mult: { Smithing: 1.15, Tailoring: 1.15, Crafting: 1.15 }, weight: 1 },
  ],
};

const GOODS: GroupDef = {
  id: 'Goods', label: 'Goods', wing: 'special:Goods wing', makes: 'potions, oil, medicine, bandages and dishes',
  skills: ['Alchemy', 'Doctor', 'Cooking'],
  elements: ['Fire', 'Water', 'Earth', 'Air', 'Spirit'],
  types: [
    { name: 'potion', skill: 'Alchemy', weight: 3 }, { name: 'oil', skill: 'Alchemy', weight: 2 },
    { name: 'medicine', skill: 'Doctor', weight: 3 }, { name: 'bandage', skill: 'Doctor', weight: 2 },
    { name: 'dish', skill: 'Cooking', weight: 3 },
  ],
  qualities: [
    { name: 'Doctor', kind: 'Skill', weight: 1 }, { name: 'Alchemy', kind: 'Skill', weight: 1 }, { name: 'Cooking', kind: 'Skill', weight: 1 },
    { name: 'Holy', kind: 'Element', weight: 1 }, { name: 'Dark', kind: 'Element', weight: 1 }, { name: 'Rustic', kind: 'Style', weight: 1 },
  ],
  traits: [
    { name: 'Toxic', text: 'x0.2 in Cooking, x1 in Alchemy', mult: { Cooking: 0.2 }, weight: 2 },
    { name: 'Soothing', text: 'x1.2 in Doctor, x0.8 in Alchemy', mult: { Doctor: 1.2, Alchemy: 0.8 }, weight: 2 },
    { name: 'Savory', text: 'x1.2 in Cooking, x0.7 in Doctor', mult: { Cooking: 1.2, Doctor: 0.7 }, weight: 2 },
  ],
};

const INSPIRATIONS: GroupDef = {
  id: 'Inspirations', label: 'Inspirations', wing: 'special:Inspirations wing', makes: 'books, maps, paintings, statues, counterfeits and false papers',
  skills: ['Lore', 'Roguery', 'Artistry'],
  elements: ['Glory', 'Grief', 'Dread', 'Piety', 'Wit'],
  types: [
    { name: 'book', skill: 'Lore', weight: 3 }, { name: 'map', skill: 'Lore', weight: 2 },
    { name: 'painting', skill: 'Artistry', weight: 3 }, { name: 'statue', skill: 'Artistry', weight: 2 },
    { name: 'counterfeit', skill: 'Roguery', weight: 2 }, { name: 'false papers', skill: 'Roguery', weight: 2 },
  ],
  qualities: [
    { name: 'Lore', kind: 'Skill', weight: 1 }, { name: 'Artistry', kind: 'Skill', weight: 1 }, { name: 'Roguery', kind: 'Skill', weight: 1 },
    { name: 'Classical', kind: 'Style', weight: 1 }, { name: 'Ancient', kind: 'Style', weight: 1 }, { name: 'Gothic', kind: 'Style', weight: 1 },
  ],
  traits: [
    { name: 'Forged', text: 'x1.3 in Roguery, x0.2 in Lore', mult: { Roguery: 1.3, Lore: 0.2 }, weight: 2 },
    { name: 'Devout', text: 'x1.2 in Lore, x0.7 in Roguery', mult: { Lore: 1.2, Roguery: 0.7 }, weight: 2 },
    { name: 'Moving', text: 'x1.2 in Artistry', mult: { Artistry: 1.2 }, weight: 2 },
  ],
};

/** The wings in desk order (tabs). Pieces first: it comes with Build. */
export const GROUPS: readonly GroupDef[] = [PIECES, GOODS, INSPIRATIONS];
export const GROUP_IDS: readonly CraftGroup[] = GROUPS.map(g => g.id);
export const groupOf = (id: CraftGroup): GroupDef => GROUPS.find(g => g.id === id)!;
/** The Hall's upgrade nodes beyond the wings that the Crafting desk reads (named as the card lists them; `special:` + the card's name). */
export const NODES = { fourthRequest: 'special:Fourth request', largerShelf: 'special:Larger shelf', rerollSupply: 'special:Reroll supply' } as const;

const CLIENTS = [
  'a caravan master', 'the village reeve', 'a guild factor', 'a travelling tinker', 'the abbey steward', 'a river-barge captain', "a hedge-knight's squire",
  "the keep's quartermaster", 'a spice merchant', 'the mill-wright', 'a border sheriff', 'a collector from the coast',
];
export { CLIENTS };
