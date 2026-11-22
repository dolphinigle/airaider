// engine/data/battleItems.ts: the battle items the Arsenal unlocks (D-0977, D-0978, D-0981 to D-0985, D-0989, D-0990, D-0993, D-1001, D-1003, D-1006; the
// Quest Rework artifact docs/design/quest-rework.artifact.html, section 7). Hand-written content: names, who carries, the goods each
// uses, the Arsenal upgrade that unlocks it and what it answers on a quest card. Battle items are NOT goods (D-0993): nothing is
// stocked; a picked item's upkeep comes out of the week's stock (quest/items.ts). Every number lives in P.items.

import type { BattleMod, BattleSkill, DamageType } from './content';

/** D-0982: the nightmare's four elite mods; one on every nightmare quest, softened (never removed) by one T4 item. */
export const ELITE_MODS = ['Undying', 'Ironclad', 'Frenzied', 'Herculean'] as const;
export type EliteMod = (typeof ELITE_MODS)[number];

/** What an item does in the engine (fight/sim.ts, fight/index.ts fightLine, quest/run.ts read it). */
export type ItemEffect =
  | 'bandages' | 'whetstone' | 'jack' | 'map' | 'draught' | 'salts'
  | 'bomb' | 'explosion' | 'arcana' | 'poison' | 'blessing' | 'soften';

export interface BattleItemDef {
  id: string;
  name: string;
  tier: 1 | 2 | 3 | 4;
  /** Who may carry it: anyone (an improviser too, D-0631), or one fighting class (the merc's fighting skill). */
  who: 'any' | BattleSkill;
  /** D-0983, D-1006: the goods it uses (T1 cheap goods; a T4 softener an essence plus one other good, the price split half and half). */
  goods: string[];
  /** The Arsenal upgrade (its card's special label) that unlocks it; a T3 group shares one (D-0982). */
  unlock: string;
  effect: ItemEffect;
  /** bomb, poison: its element. */
  type?: DamageType;
  /** D-1001, D-1003: the starred mod it switches off (a poison on the foe its carrier hits, a blessing quest-wide). */
  mod?: BattleMod;
  elite?: EliteMod;
  /** One line in plain words (the picker and the text UI). */
  text: string;
}

const bomb = (type: DamageType, name: string): BattleItemDef => ({
  id: `bomb-${type.toLowerCase()}`, name, tier: 3, who: 'Ranged', goods: ['bombs'], unlock: 'Bombs', effect: 'bomb', type,
  text: `an extra ${type === 'Chaos' ? 'Dark' : type} attack on every foe on its own timer, from the carrier's Ranged skill; never dodged`,
});
/** D-1001: a Melee poison: the carrier's hits poison the foe hit (its element a second, its mod off while it lasts). */
const poison = (id: string, name: string, type: DamageType, mod: BattleMod, off: string): BattleItemDef => ({
  id, name, tier: 3, who: 'Melee', goods: ['poison'], unlock: 'Poisons', effect: 'poison', type, mod,
  text: `its hits poison the foe: ${type === 'Chaos' ? 'Dark' : type} damage a second and ${off} while it lasts`,
});
/** D-1003: a Spirit blessing: quest-wide, the whole squad, even with its carrier down: a counter and a buff. D-1009: on charms (was belts and clasps). */
const blessing = (id: string, name: string, mod: BattleMod, text: string): BattleItemDef => ({
  id, name, tier: 3, who: 'Spirit', goods: ['charms'], unlock: 'Blessings', effect: 'blessing', mod, text: `the whole squad, all quest: ${text}`,
});

export const BATTLE_ITEMS: BattleItemDef[] = [
  // T1: between fights, general buffs (D-0981, D-0983); D-1006: on cheap goods
  { id: 'bandages', name: 'Bandages', tier: 1, who: 'any', goods: ['herbs'], unlock: 'Bandages', effect: 'bandages', text: 'heals 20% more of its max HP after each fight' },
  { id: 'whetstone', name: 'Whetstone', tier: 1, who: 'any', goods: ['stone'], unlock: 'Whetstone', effect: 'whetstone', text: '+25% damage all quest' },
  { id: 'jack', name: 'Padded jack', tier: 1, who: 'any', goods: ['hides'], unlock: 'Padded jack', effect: 'jack', text: '+25% max HP all quest' },
  // T2: reactive, in the fight
  { id: 'map', name: 'Map', tier: 2, who: 'any', goods: ['parchment'], unlock: 'Map', effect: 'map', text: '+10% level on any check it takes' },
  { id: 'draught', name: 'Healing draught', tier: 2, who: 'any', goods: ['potion'], unlock: 'Healing draught', effect: 'draught', text: 'once a quest, below 50% HP, heals 50% of its max HP' },
  { id: 'salts', name: 'Smelling salts', tier: 2, who: 'any', goods: ['salt'], unlock: 'Smelling salts', effect: 'salts', text: 'once a quest, when it goes down, it stands up at 30% HP with no injury' },
  // T3: one group a class (D-1001, D-1003)
  bomb('Fire', 'Fire Bomb'), bomb('Frost', 'Frost Bomb'), bomb('Lightning', 'Lightning Bomb'), bomb('Spirit', 'Spirit Bomb'), bomb('Chaos', 'Dark Bomb'),
  { id: 'explosion', name: 'Scroll: Explosion', tier: 3, who: 'Magic', goods: ['magic scrolls'], unlock: 'Scrolls', effect: 'explosion', text: "an extra attack on every foe in the caster's element, on its own timer; never dodged" },
  { id: 'arcana', name: 'Scroll: Arcana', tier: 3, who: 'Magic', goods: ['magic scrolls'], unlock: 'Scrolls', effect: 'arcana', text: "an extra big hit on the foe with the most HP in the caster's element, on its own timer; never dodged" },
  poison('venom', 'Venom', 'Chaos', 'Vampiric', "it can't drink life (Vampiric)"),
  poison('paralytic', 'Paralytic Poison', 'Lightning', 'Evasive', "it can't evade (Evasive)"),
  poison('corrosive', 'Corrosive Poison', 'Fire', 'Thorns', 'no thorns (Thorns)'),
  poison('numbing', 'Numbing Poison', 'Frost', 'Volatile', 'no burst when it dies (Volatile)'),
  poison('soulbane', 'Soulbane Poison', 'Spirit', 'Ethereal', 'it turns solid (Ethereal)'),
  blessing('withering', 'Withering rite', 'Regenerating', "foes can't regenerate; +10% max HP"),
  blessing('purifying', 'Purifying incense', 'Venomous', 'no poison from foes; +20% Melee and Ranged damage'),
  blessing('vigil', 'Vigil charm', 'Ambush', 'no Ambush slow; +10% attack speed'),
  blessing('nullward', 'Null ward', 'Mirrored', 'no magic reflection (Mirrored); +20% Magic and Spirit damage'),
  // T4: soften the nightmare's elite mod, for the whole squad all quest (D-0990); D-1003: the Ironclad one renamed Coating: Melting
  { id: 'turn-undead', name: 'Turn undead scroll', tier: 4, who: 'Magic', goods: ['spirit essence', 'magic scrolls'], unlock: 'Turn undead scroll', effect: 'soften', elite: 'Undying', text: 'Undying foes rise again at 30% HP, not 100%' },
  { id: 'melting', name: 'Coating: Melting', tier: 4, who: 'Melee', goods: ['fire essence', 'poison'], unlock: 'Coating: Melting', effect: 'soften', elite: 'Ironclad', text: 'Ironclad foes take 30% less damage, not 60%' },
  { id: 'incense', name: 'Chilling incense', tier: 4, who: 'Spirit', goods: ['frost essence', 'fragrance'], unlock: 'Chilling incense', effect: 'soften', elite: 'Frenzied', text: 'Frenzied foes attack 30% faster, not twice as fast' },
  { id: 'smoke', name: 'Blinding smoke', tier: 4, who: 'Ranged', goods: ['dark essence', 'bombs'], unlock: 'Blinding smoke', effect: 'soften', elite: 'Herculean', text: 'Herculean foes deal 30% more damage, not double' },
];
export const BATTLE_ITEM: Record<string, BattleItemDef> = Object.fromEntries(BATTLE_ITEMS.map(x => [x.id, x]));

/** D-0982: what each elite mod does, in words (the card shows it in red with its softener). */
export const ELITE_TEXT: Record<EliteMod, string> = {
  Undying: 'foes rise again at 100% HP', Ironclad: 'foes take 60% less damage', Frenzied: 'foes attack twice as fast', Herculean: 'foes deal double damage',
};

/**
 * D-1001, D-1003 (the Quest Rework artifact v18, section 7's mod table): what answers each card trait. `counters` switch it off (or,
 * Swarm and Resist, beat it head on); `helps` the artifact's indirect help. The quest screen tags a packable item with them.
 */
export const MOD_ANSWERS: Record<string, { counters: string[]; helps: string[] }> = {
  Regenerating: { counters: ['withering'], helps: ['arcana'] },
  Vampiric: { counters: ['venom'], helps: [] },
  Evasive: { counters: ['paralytic'], helps: ['bomb', 'explosion', 'arcana'] },
  Thorns: { counters: ['corrosive'], helps: ['bomb', 'explosion', 'arcana'] },
  Mirrored: { counters: ['nullward'], helps: [] },
  Volatile: { counters: ['numbing'], helps: ['jack'] },
  Ethereal: { counters: ['soulbane'], helps: ['bomb', 'explosion', 'arcana', 'nullward'] },
  Venomous: { counters: ['purifying'], helps: ['draught', 'bandages'] },
  Ambush: { counters: ['vigil'], helps: ['jack', 'salts'] },
  Swarm: { counters: ['bomb', 'explosion'], helps: [] },
  'Single target': { counters: [], helps: ['arcana', 'whetstone', 'draught'] },
};
