// The Inventory's state: the consumables held (D-0970 to D-0976; docs/design/currency.md), and the Warehouse's combinator
// (D-0968, D-0972). Rules: engine/inventory.

import type { SkillName } from '../data/content';

/** D-0967, D-0972: the approved consumables (the Material ones postponed, Chaos and Divine not planned). */
export type ItemKind = 'raise' | 'addSkill' | 'skillXp' | 'attrTrade' | 'heal' | 'rerollAttack' | 'annul' | 'reroll' | 'exalt'; // reroll, exalt: D-1237's relic orbs
/**
 * A consumable's form: raise random / specific / generic / volatile / best (specific with `skill`, generic without; best: the skill the unit's attack is based on, D-1120, D-1103 point 432); Add a skill craft /
 * martial / volatile; Skill XP specific / random / generic. Absent: one form only (the healing potion: its star, D-1112).
 */
export type ItemForm = 'random' | 'specific' | 'generic' | 'volatile' | 'best' | 'craft' | 'martial';

/** One consumable: its kind, form, star (its power; absent where power doesn't scale, D-0972) and, on a specific form, its skill. */
export interface Item { kind: ItemKind; form?: ItemForm; star?: number; skill?: SkillName }
/** D-0970 (the artifact): consumables of the same kind, form, star and skill share one stack with a count. */
export interface Stack extends Item { n: number }

export interface InventoryState {
  stacks: Stack[];         // held, in the order first won (both UIs sort by rarity)
  uses: number;            // consumables used so far: each use's dice are the stream of the game's seed and this count (a reload gives the same result)
  got: number[];           // consumables won by rarity tier (0 Common .. 12 Mythic++), the bench's count
  used?: number;           // consumables used, the bench's count
  combine?: string[];      // D-0968: the relics on the Warehouse combinator's two places (ids; loose relics only)
  // D-0720, D-0968: the relic the foresee copy combined at the End week click, with its name and line as they stand
  combineAhead?: { relic: string; name: string; text: string; subtype?: string } | null;
}

/** The use command's target: a unit (and a skill or an injury place), or an Unknown. */
export interface ItemTarget { unit?: string; skill?: SkillName; injury?: number; ticket?: string; relic?: string } // relic: D-1237, an orb's

export type InventoryCommand =
  | ({ t: 'useItem'; key: string } & ItemTarget)   // D-0964: use one of a stack on a target, instantly, while planning
  | { t: 'sellItem'; key: string }                 // D-1103 point 315: sell one of a stack for P.inventory.sellShare of its gold value
  | { t: 'combine'; relic: string; on: boolean }   // D-0968: a loose relic onto the Warehouse combinator (on) or off it
  | { t: 'hunt'; relic: string; mod: string; star: number }; // D-1237: the Reliquary spends reroll orbs until the relic holds the skill mod at `star` or more

export type InventoryEvent =
  // a consumable used: its words and the change (both UIs' reveal)
  | { t: 'used'; key: string; item: string; target: string; change: string; text: string }
  // one of a stack sold for gold (D-1103 point 315)
  | { t: 'itemSold'; key: string; item: string; gold: number; text: string }
  // the Warehouse combined two relics into a new one as the week resolved
  | { t: 'combined'; relic: string; from: string[]; gold: number; text: string }
  // D-1237: the Reliquary's hunt: the orbs it spent and whether the mod landed
  | { t: 'hunted'; relic: string; mod: string; spent: number; hit: boolean; text: string };
