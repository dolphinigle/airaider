// engine/data/battleItems.ts: the battle items the Arsenal unlocks (D-0977, D-0978, D-0981 to D-0985, D-0989, D-0990, D-0993; the
// Quest Rework artifact docs/design/quest-rework.artifact.html, section 7). Hand-written content: names, who carries, the goods each
// uses, the Arsenal upgrade that unlocks it and what it answers on a quest card. Battle items are NOT goods (D-0993): nothing is
// stocked; a picked item's upkeep comes out of the week's stock (quest/items.ts). Every number lives in P.items.

import type { BattleSkill, DamageType } from './content';

/** D-0982: the nightmare's four elite mods; one on every nightmare quest, softened (never removed) by one T4 item. */
export const ELITE_MODS = ['Undying', 'Ironclad', 'Frenzied', 'Herculean'] as const;
export type EliteMod = (typeof ELITE_MODS)[number];

/** What an item does in the engine (fight/sim.ts, quest/run.ts read it). */
export type ItemEffect =
  | 'bandages' | 'whetstone' | 'jack' | 'map' | 'draught' | 'salts'
  | 'bomb' | 'explosion' | 'arcana' | 'coating' | 'charm' | 'soften';

export interface BattleItemDef {
  id: string;
  name: string;
  tier: 1 | 2 | 3 | 4;
  /** Who may carry it: anyone (an improviser too, D-0631), or one fighting class (the merc's fighting skill). */
  who: 'any' | BattleSkill;
  /** D-0983: every item uses a T3 good; a T4 softener an essence plus one other good (D-0982 item 5), the price split half and half. */
  goods: string[];
  /** The Arsenal upgrade (its card's special label) that unlocks it; a T3 group shares one (D-0982). */
  unlock: string;
  effect: ItemEffect;
  /** bomb: its element; coating: the battle mod it turns off; charm: the class it lifts; soften: the elite mod. */
  type?: DamageType;
  mod?: 'Regenerating' | 'Evasive' | 'Thorns';
  charm?: BattleSkill;
  elite?: EliteMod;
  /** One line in plain words (the picker and the text UI). */
  text: string;
}

const bomb = (type: DamageType, name: string): BattleItemDef => ({
  id: `bomb-${type.toLowerCase()}`, name, tier: 3, who: 'Ranged', goods: ['bombs'], unlock: 'Bombs', effect: 'bomb', type,
  text: `an extra ${type === 'Chaos' ? 'Dark' : type} attack on every foe on its own timer, from the carrier's Ranged skill`,
});

export const BATTLE_ITEMS: BattleItemDef[] = [
  // T1: between fights, general buffs (D-0981, D-0983)
  { id: 'bandages', name: 'Bandages', tier: 1, who: 'any', goods: ['honey'], unlock: 'Bandages', effect: 'bandages', text: 'heals 20% more of its max HP after each fight' },
  { id: 'whetstone', name: 'Whetstone', tier: 1, who: 'any', goods: ['sand'], unlock: 'Whetstone', effect: 'whetstone', text: '+25% damage all quest' },
  { id: 'jack', name: 'Padded jack', tier: 1, who: 'any', goods: ['wool'], unlock: 'Padded jack', effect: 'jack', text: '+25% max HP all quest' },
  // T2: reactive, in the fight
  { id: 'map', name: 'Map', tier: 2, who: 'any', goods: ['parchment'], unlock: 'Map', effect: 'map', text: '+30% on any check it takes' },
  { id: 'draught', name: 'Healing draught', tier: 2, who: 'any', goods: ['potion'], unlock: 'Healing draught', effect: 'draught', text: 'once a quest, below 50% HP, heals 50% of its max HP' },
  { id: 'salts', name: 'Smelling salts', tier: 2, who: 'any', goods: ['salt'], unlock: 'Smelling salts', effect: 'salts', text: 'once a quest, when it goes down, it stands up at 30% HP with no injury' },
  // T3: damage types, one group a class
  bomb('Fire', 'Fire Bomb'), bomb('Frost', 'Frost Bomb'), bomb('Lightning', 'Lightning Bomb'), bomb('Spirit', 'Spirit Bomb'), bomb('Chaos', 'Dark Bomb'),
  { id: 'explosion', name: 'Scroll: Explosion', tier: 3, who: 'Magic', goods: ['magic scrolls'], unlock: 'Scrolls', effect: 'explosion', text: "an extra attack on every foe in the caster's element, on its own timer" },
  { id: 'arcana', name: 'Scroll: Arcana', tier: 3, who: 'Magic', goods: ['magic scrolls'], unlock: 'Scrolls', effect: 'arcana', text: "an extra attack on the strongest foe in the caster's element, on its own timer" },
  { id: 'venom', name: 'Coating: Venom', tier: 3, who: 'Melee', goods: ['poison'], unlock: 'Coatings', effect: 'coating', mod: 'Regenerating', text: '+30% damage to regenerating foes; a foe it hits stops healing for the fight' },
  { id: 'paralysis', name: 'Coating: Paralysis', tier: 3, who: 'Melee', goods: ['poison'], unlock: 'Coatings', effect: 'coating', mod: 'Evasive', text: '+30% damage to evasive foes; a foe it hits stops dodging for the fight' },
  { id: 'barbs', name: 'Coating: Barbs', tier: 3, who: 'Melee', goods: ['iron'], unlock: 'Coatings', effect: 'coating', mod: 'Thorns', text: '+30% damage to thorned foes; a foe it hits loses its thorns for the fight' },
  { id: 'charm-melee', name: 'Charm of the Blade', tier: 3, who: 'Spirit', goods: ['belts and clasps'], unlock: 'Charms', effect: 'charm', charm: 'Melee', text: "+20% damage to the squad's Melee mercs" },
  { id: 'charm-magic', name: 'Charm of the Arcane', tier: 3, who: 'Spirit', goods: ['belts and clasps'], unlock: 'Charms', effect: 'charm', charm: 'Magic', text: "+20% damage to the squad's Magic mercs" },
  { id: 'charm-ranged', name: 'Charm of the Bow', tier: 3, who: 'Spirit', goods: ['belts and clasps'], unlock: 'Charms', effect: 'charm', charm: 'Ranged', text: "+20% damage to the squad's Ranged mercs" },
  // T4: soften the nightmare's elite mod, for the whole squad all quest (D-0990)
  { id: 'turn-undead', name: 'Turn undead scroll', tier: 4, who: 'Magic', goods: ['spirit essence', 'magic scrolls'], unlock: 'Turn undead scroll', effect: 'soften', elite: 'Undying', text: 'Undying foes rise again at 30% HP, not 100%' },
  { id: 'corrosive', name: 'Coating: Corrosive', tier: 4, who: 'Melee', goods: ['fire essence', 'poison'], unlock: 'Coating: Corrosive', effect: 'soften', elite: 'Ironclad', text: 'Ironclad foes take 30% less damage, not 60%' },
  { id: 'incense', name: 'Chilling incense', tier: 4, who: 'Spirit', goods: ['frost essence', 'fragrance'], unlock: 'Chilling incense', effect: 'soften', elite: 'Frenzied', text: 'Frenzied foes attack 30% faster, not twice as fast' },
  { id: 'smoke', name: 'Blinding smoke', tier: 4, who: 'Ranged', goods: ['dark essence', 'bombs'], unlock: 'Blinding smoke', effect: 'soften', elite: 'Herculean', text: 'Herculean foes deal 30% more damage, not double' },
];
export const BATTLE_ITEM: Record<string, BattleItemDef> = Object.fromEntries(BATTLE_ITEMS.map(x => [x.id, x]));

/** D-0982: what each elite mod does, in words (the card shows it in red with its softener). */
export const ELITE_TEXT: Record<EliteMod, string> = {
  Undying: 'foes rise again at 100% HP', Ironclad: 'foes take 60% less damage', Frenzied: 'foes attack twice as fast', Herculean: 'foes deal double damage',
};
