// engine/data/battleItems.ts: the battle items the Arsenal unlocks (D-0977, D-0978, D-0981 to D-0985, D-0989, D-0990, D-0993, D-1006; Enemy
// Mods sections 3-6, docs/design/enemy-mods.artifact.html; balance.md R93, R99). Hand-written content: names, who carries, the goods each
// uses, the Arsenal upgrade that unlocks it and the mod it answers. Battle items are NOT goods (D-0993): nothing is stocked; a picked
// item's upkeep comes out of the week's stock (quest/items.ts). Every number lives in P.items.

import type { BattleMod, BattleSkill, DamageType } from './content';

/** D-0982, Enemy Mods section 5: the nightmare's four T4 elite mods, one on every nightmare quest, on every foe; mitigated (never removed) by its T4 item. */
export const ELITE_MODS = ['Undying', 'Ironclad', 'Frenzied', 'Herculean'] as const;
export type EliteMod = (typeof ELITE_MODS)[number];

/**
 * What an item does in the engine (fight/sim.ts, fight/index.ts fightLine, quest/run.ts read it). T1 / T2 on their carrier (R93: +15% since D-1103 point 321, was +10%
 * each); the T3 and T4 counters squad-wide, all quest, carrier down or not, only on a quest with their mod (Enemy Mods section 1):
 * `counter` disables its T3 mod and the squad deals +25% to the foes with it (point 321); `ward` (a ward scroll) the squad takes 8/15 of its touched
 * element; `bomb` breaks its skin and hits every foe on its own timer; `soften` mitigates the T4 mod to × 1.35 and the squad deals +82% (point 321).
 */
export type ItemEffect = 'rope' | 'whetstone' | 'jack' | 'map' | 'draught' | 'salts' | 'counter' | 'ward' | 'bomb' | 'soften';

export interface BattleItemDef {
  id: string;
  name: string;
  tier: 1 | 2 | 3 | 4;
  /** Who may carry it: anyone (an improviser too, D-0631), or one fighting class (the merc's fighting skill). */
  who: 'any' | BattleSkill;
  /** D-0983, D-1006: the goods it uses (T1 cheap goods; a T4 an essence plus one other good, the price split half and half). */
  goods: string[];
  /** The Arsenal upgrade (its card's special label) that unlocks it; a T3 group shares one (D-0982). */
  unlock: string;
  effect: ItemEffect;
  /** ward, bomb: its element. */
  type?: DamageType;
  /** A T3 item: the counter mod it answers (Enemy Mods section 4). */
  mod?: BattleMod;
  /** A T4 item: the elite mod it mitigates (section 5). */
  elite?: EliteMod;
  /** One line in plain words (the picker and the text UI). */
  text: string;
}

/** Enemy Mods section 4: a Melee coating (on poison goods, as Coating: Melting): its mod off, +25% to the foes with it. */
const coating = (id: string, name: string, mod: BattleMod, off: string): BattleItemDef => ({
  id, name, tier: 3, who: 'Melee', goods: ['poison'], unlock: 'Poisons', effect: 'counter', mod, text: `the whole squad, all quest: ${off}; +25% damage to them`,
});
/** A Spirit charm (on charms, D-1009): its mod off, +25% to the foes with it. */
const charm = (id: string, name: string, mod: BattleMod, off: string): BattleItemDef => ({
  id, name, tier: 3, who: 'Spirit', goods: ['charms'], unlock: 'Blessings', effect: 'counter', mod, text: `the whole squad, all quest: ${off}; +25% damage to them`,
});
/** A Magic ward scroll (on magic scrolls): the squad takes 5/9 of its element (points 126, 128). */
const ward = (type: DamageType, label: string, mod: BattleMod): BattleItemDef => ({
  id: `ward-${type.toLowerCase()}`, name: `${label} ward scroll`, tier: 3, who: 'Magic', goods: ['magic scrolls'], unlock: 'Scrolls', effect: 'ward', type, mod,
  text: `the whole squad, all quest: takes 47% less ${label} damage from ${mod} foes`,
});
/** A Ranged bomb (on bombs, points 125, 128): its first throw breaks every foe's skin, then a throw every 2 s hits every foe. */
const bomb = (type: DamageType, name: string, mod: BattleMod): BattleItemDef => ({
  id: `bomb-${type.toLowerCase()}`, name, tier: 3, who: 'Ranged', goods: ['bombs'], unlock: 'Bombs', effect: 'bomb', type, mod,
  text: `the whole squad, all quest: breaks the ${mod} foes' skin at the start of each fight, then hits every foe every 2 s (double on the broken skin)`,
});

/** D-1103 point 788 (the designer: "arsenal should open with whetstone automatically unlocked"): the unlocks that come with building the Arsenal, no upgrade node. */
export const ARSENAL_FREE: readonly string[] = ['Whetstone'];
export const BATTLE_ITEMS: BattleItemDef[] = [
  // T1: general buffs on the carrier (D-0981, D-0983; R93: +15% each, point 321); D-1006: on cheap goods
  // D-1103 point 1583 (the designer: "add a new arsenal item that gives a FLAT +25% skill check bonus, not stackable with itself but stackable
  // with map ... it should be a T1 upgrade replacing the useless herbs"; picked "Climbing rope on rope"): replaces the Bandages (on herbs)
  { id: 'rope', name: 'Climbing rope', tier: 1, who: 'any', goods: ['rope'], unlock: 'Climbing rope', effect: 'rope', text: '+25% chance on every check the squad takes, before a Map doubles it (one rope a quest)' },
  { id: 'whetstone', name: 'Whetstone', tier: 1, who: 'any', goods: ['stone'], unlock: 'Whetstone', effect: 'whetstone', text: '+15% damage all quest' }, // D-1103 point 1411 (the designer: "change whetstone (STONE) to stone not wood"): on stone again (point 328 had it on wood)
  { id: 'jack', name: 'Padded jack', tier: 1, who: 'any', goods: ['hides'], unlock: 'Padded jack', effect: 'jack', text: '+15% max HP all quest' },
  // T2: reactive
  { id: 'map', name: 'Map', tier: 2, who: 'any', goods: ['parchment'], unlock: 'Map', effect: 'map', text: '+100% chance on every check the squad takes (one Map a quest)' },
  // D-1103 point 1253 (the designer: "yes fix healing draught"): on Healing Salve, the Apothecary's T2 good (was Potions, its T3 good)
  { id: 'draught', name: 'Healing draught', tier: 2, who: 'any', goods: ['salve'], unlock: 'Healing draught', effect: 'draught', text: 'once a quest, below 50% HP, heals 30% of its max HP' },
  { id: 'salts', name: 'Smelling salts', tier: 2, who: 'any', goods: ['salt'], unlock: 'Smelling salts', effect: 'salts', text: 'once a quest, when it goes down, it stands up at 10% HP with no injury' },
  // T3: three counters a class (Enemy Mods section 4): Melee coatings, Spirit charms, Magic ward scrolls, Ranged bombs
  coating('venom', 'Coating: Venom', 'Vampiric', 'foes cannot drink life (Vampiric)'),
  coating('corrosive', 'Coating: Corrosive', 'Thorns', 'no thorns (Thorns)'),
  coating('soulbane', 'Coating: Soulbane', 'Ethereal', 'the foes turn solid (Ethereal)'),
  charm('withering', 'Withering rite', 'Regenerating', 'foes cannot regenerate (Regenerating)'),
  charm('nullward', 'Null ward', 'Mirrored', 'no magic reflection (Mirrored)'),
  charm('vigil', 'Vigil charm', 'Ambush', 'no Ambush slow (Ambush)'),
  ward('Fire', 'Fire', 'Fire-touched'), ward('Frost', 'Frost', 'Frost-touched'), ward('Lightning', 'Storm', 'Storm-touched'),
  bomb('Physical', 'Shrapnel Bomb', 'Iron-skinned'), bomb('Spirit', 'Spirit Bomb', 'Hex-skinned'), bomb('Chaos', 'Dark Bomb', 'Radiant-skinned'),
  // T4: mitigate the nightmare's elite mod to × 1.35, the squad deals +82% to its foes (section 5); D-1003: the Ironclad one Coating: Melting
  { id: 'turn-undead', name: 'Turn undead scroll', tier: 4, who: 'Magic', goods: ['spirit essence', 'magic scrolls'], unlock: 'Turn undead scroll', effect: 'soften', elite: 'Undying', text: 'Undying foes rise again at 35% HP, not 100%; +82% damage to them' },
  { id: 'melting', name: 'Coating: Melting', tier: 4, who: 'Melee', goods: ['fire essence', 'poison'], unlock: 'Coating: Melting', effect: 'soften', elite: 'Ironclad', text: 'Ironclad foes take 26% less damage, not half; +82% damage to them' },
  { id: 'incense', name: 'Chilling incense', tier: 4, who: 'Spirit', goods: ['frost essence', 'fragrance'], unlock: 'Chilling incense', effect: 'soften', elite: 'Frenzied', text: 'Frenzied foes attack 35% faster, not twice as fast; +82% damage to them' },
  { id: 'smoke', name: 'Blinding smoke', tier: 4, who: 'Ranged', goods: ['dark essence', 'bombs'], unlock: 'Blinding smoke', effect: 'soften', elite: 'Herculean', text: 'Herculean foes deal 35% more damage, not double; +82% damage to them' },
];
export const BATTLE_ITEM: Record<string, BattleItemDef> = Object.fromEntries(BATTLE_ITEMS.map(x => [x.id, x]));

/** Enemy Mods section 5: what each elite mod does left on, in words (the card shows it in red with its T4 item). */
export const ELITE_TEXT: Record<EliteMod, string> = {
  Undying: 'each foe rises once at full HP', Ironclad: 'foes take half damage', Frenzied: 'foes attack twice as fast', Herculean: 'foes deal double damage',
};

/**
 * R99, Enemy Mods sections 4-6 (point 134): what answers each counter mod on a card: its one T3 item (`counters`); `helps` the items
 * that help without answering it (none: a counter mod needs its answer; leaving the classes it hurts at home is the other answer).
 * The quest screen tags a packable item with them.
 */
export const MOD_ANSWERS: Record<string, { counters: string[]; helps: string[] }> = Object.fromEntries(
  BATTLE_ITEMS.filter(d => d.mod).map(d => [d.mod!, { counters: [d.id], helps: [] }]),
);
