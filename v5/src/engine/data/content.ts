// Hand-written content lists from the design pages (rules, not tunables): skills, attributes, traits, injuries, families,
// battle mods, relic shapes. The ported tables (goods, buildings, abilities, research) are the JSON next to this file.
// Odds and sizes that testing may change live in params.ts, not here.

// ------------------------------------------------------------ attributes and skills (mercs.md, D-0298)

export const ATTRS = ['STR', 'DEX', 'INT', 'CHA', 'CON'] as const;
export type Attr = (typeof ATTRS)[number];

/** D-0296: the battle skills (names as in abilities.json); D-0333 brings Berserk back, 15 in all. */
export const BATTLE_SKILLS = [
  'Two-handed', 'Polearm', 'Weapon and Shield', 'Dual Wield', 'Single Weapon', 'Unarmed', 'Shooting', 'Throwing',
  'Fire Magic', 'Frost Magic', 'Lightning Magic', 'Holy Magic', 'Dark Magic', 'Animal Companion', 'Berserk',
] as const;
export type BattleSkill = (typeof BATTLE_SKILLS)[number];

/** D-0298: every merc has these, at 1★ or more. */
export const COMMON_SKILLS = ['Nature', 'Athletics', 'Mining'] as const;
/** D-0298: held only with a star of 1½★ or more. */
export const SPECIFIC_SKILLS = [
  'Cooking', 'Crafting', 'Tailoring', 'Survival', 'Artistry', 'Negotiation', 'Leadership', 'Intimidation', 'Lore', 'Smithing',
  'Roguery', 'Animal Handling', 'Doctor', 'Alchemy',
] as const;
export type WorkSkill = (typeof COMMON_SKILLS)[number] | (typeof SPECIFIC_SKILLS)[number];
export type SkillName = BattleSkill | WorkSkill;
export const WORK_SKILLS: readonly WorkSkill[] = [...COMMON_SKILLS, ...SPECIFIC_SKILLS];
export const ALL_SKILLS: readonly SkillName[] = [...BATTLE_SKILLS, ...WORK_SKILLS];

/**
 * Every skill's attribute (D-0298 for the work skills, D-0332 for the battle skills, three per attribute): the attribute
 * scales the skill's level through D-0325's rule (roster `effLevel`). A new skill must be added here (the Record type checks it).
 */
export const SKILL_ATTR: Record<SkillName, Attr> = {
  // D-0332: the battle skills (D-0333: Berserk is CON's third)
  'Two-handed': 'STR', Polearm: 'STR', Throwing: 'STR',
  'Dual Wield': 'DEX', 'Single Weapon': 'DEX', Shooting: 'DEX',
  'Weapon and Shield': 'CON', Unarmed: 'CON', Berserk: 'CON',
  'Fire Magic': 'INT', 'Frost Magic': 'INT', 'Lightning Magic': 'INT',
  'Holy Magic': 'CHA', 'Dark Magic': 'CHA', 'Animal Companion': 'CHA',
  // D-0298: the work skills
  Nature: 'INT', Athletics: 'CON', Mining: 'STR',
  Cooking: 'CON', Crafting: 'DEX', Tailoring: 'DEX', Survival: 'DEX', Artistry: 'CHA', Negotiation: 'CHA', Leadership: 'CHA',
  Intimidation: 'STR', Lore: 'INT', Smithing: 'STR', Roguery: 'DEX', 'Animal Handling': 'CHA', Doctor: 'INT', Alchemy: 'INT',
};

/** D-0298: minimum star to hold a skill (absent = no minimum beyond the kind's: common 1★, specific 1½★). */
export const SKILL_MIN_STAR: Partial<Record<SkillName, number>> = {
  Artistry: 2, Leadership: 2, Lore: 2, Smithing: 2, Roguery: 2, 'Animal Handling': 2, Doctor: 2, Alchemy: 3,
  'Fire Magic': 2, 'Frost Magic': 2, 'Lightning Magic': 2, 'Animal Companion': 2, 'Holy Magic': 3, 'Dark Magic': 3,
};

export const isBattleSkill = (s: string): s is BattleSkill => (BATTLE_SKILLS as readonly string[]).includes(s);
export const isWorkSkill = (s: string): s is WorkSkill => (WORK_SKILLS as readonly string[]).includes(s);

// ------------------------------------------------------------ traits (mercs.md Traits, D-0298)

export type TraitKind = 'race' | 'gender' | 'background' | 'body' | 'mark' | 'personality' | 'mood' | 'injury';

export const RACES = ['human', 'wolfkin', 'catfolk', 'elf', 'dragonkin', 'orc'] as const;
export type Race = (typeof RACES)[number];
/** D-0298: race attribute shifts, in whole tenths (D-0457: +1 is 10). */
export const RACE_ATTRS: Record<Race, Partial<Record<Attr, number>>> = {
  human: {}, wolfkin: { DEX: 10, INT: -10 }, catfolk: { CHA: 10, CON: -10 }, elf: { INT: 10, STR: -10 }, dragonkin: { CON: 10, DEX: -10 }, orc: { STR: 10, CHA: -10 },
};
export const GENDERS = ['man', 'woman'] as const;

/** D-0298: the 25 backgrounds and the skills each skews (×P.roster.backgroundSkew in the deal; battle skills skew the battle deal). */
export const BACKGROUNDS: Record<string, SkillName[]> = {
  Soldier: ['Polearm', 'Weapon and Shield', 'Leadership'], Farmer: ['Nature', 'Animal Handling', 'Cooking'], Hunter: ['Shooting', 'Survival', 'Animal Handling'],
  Thief: ['Dual Wield', 'Roguery'], Sailor: ['Single Weapon', 'Athletics'], Laborer: ['Two-handed', 'Athletics', 'Mining'], Thug: ['Unarmed', 'Intimidation'],
  Bandit: ['Throwing', 'Intimidation', 'Survival'], Merchant: ['Negotiation', 'Roguery'], Entertainer: ['Artistry', 'Throwing', 'Negotiation'],
  Cook: ['Cooking', 'Crafting'], Mercenary: ['Two-handed', 'Intimidation'], Monk: ['Unarmed', 'Lore', 'Nature'], Priest: ['Holy Magic', 'Doctor', 'Lore'],
  Apprentice: ['Fire Magic', 'Frost Magic', 'Lightning Magic', 'Lore'], Smith: ['Two-handed', 'Smithing', 'Mining'], Physician: ['Doctor', 'Alchemy'],
  Scholar: ['Lore', 'Alchemy'], Artisan: ['Crafting', 'Tailoring'], Officer: ['Leadership', 'Single Weapon'], Knight: ['Weapon and Shield', 'Leadership'],
  Noble: ['Single Weapon', 'Leadership', 'Negotiation'], Assassin: ['Roguery', 'Alchemy', 'Throwing'], Witch: ['Dark Magic', 'Alchemy'],
  Wizard: ['Fire Magic', 'Frost Magic', 'Lightning Magic', 'Lore'],
};
/** D-0299: each race's Style (a merc's room wants its race's Style about half the time); humans have four regional ones. */
export const RACE_STYLES: Record<Race, string[]> = {
  human: ['Rustic', 'Medieval', 'Japanese', 'Tropical'], wolfkin: ['Tribal'], catfolk: ['Arabesque'], elf: ['Elven'], dragonkin: ['Ancient'], orc: ['Martial'],
};

/** Personality pairs (D-0298): [one end, other end], each with its attribute shifts. Never both ends on one merc. */
export const PERSONALITY_PAIRS: [string, string][] = [
  ['Brave', 'Craven'], ['Calm', 'Wrathful'], ['Humble', 'Proud'], ['Patient', 'Reckless'], ['Gregarious', 'Quiet'], ['Kind', 'Cruel'],
  ['Stubborn', 'Fickle'], ['Zealous', 'Cynical'], ['Chaste', 'Lustful'], ['Honest', 'Deceitful'], ['Temperate', 'Greedy'], ['Diligent', 'Lazy'],
];
/** Attribute shifts of the traits that have them (D-0298 Traits), in whole tenths (D-0457: +1 is 10). Effects beyond attributes (wage, output, Morale, damage) are read by name. */
export const TRAIT_ATTRS: Record<string, Partial<Record<Attr, number>>> = {
  Strong: { STR: 10 }, Weak: { STR: -10 }, Tough: { CON: 10 }, Frail: { CON: -10 }, Nimble: { DEX: 10 }, Clumsy: { DEX: -10 }, Clever: { INT: 10 }, Dim: { INT: -10 },
  Fat: { CON: 10 }, Skinny: { CON: -10 }, Handsome: { CHA: 10 }, 'Very Handsome': { CHA: 20 }, Beautiful: { CHA: 10 }, 'Very Beautiful': { CHA: 20 }, Ugly: { CHA: -10 }, 'Very Ugly': { CHA: -20 },
  Brave: { STR: 10, DEX: -10 }, Craven: { DEX: 10, STR: -10 }, Calm: { CON: 10, STR: -10 }, Wrathful: { STR: 10, CON: -10 }, Humble: { CON: 10, CHA: -10 }, Proud: { CHA: 10, CON: -10 },
  Patient: { CON: 10, DEX: -10 }, Reckless: { DEX: 10, CON: -10 }, Gregarious: { CHA: 10, INT: -10 }, Quiet: { INT: 10, CHA: -10 }, Kind: { CHA: 10, STR: -10 }, Cruel: { STR: 10, CHA: -10 },
  Stubborn: { STR: 10, INT: -10 }, Fickle: { INT: 10, STR: -10 }, Zealous: { CON: 10, INT: -10 }, Cynical: { INT: 10, CON: -10 }, Chaste: { INT: 10, DEX: -10 }, Lustful: { DEX: 10, INT: -10 },
  Honest: { CHA: 10, DEX: -10 }, Deceitful: { DEX: 10, CHA: -10 },
};
/** Body axes (D-0298): one trait per axis at most. */
export const BODY_AXES: [string, string][] = [
  ['Strong', 'Weak'], ['Tough', 'Frail'], ['Nimble', 'Clumsy'], ['Clever', 'Dim'], ['Tall', 'Short'], ['Fat', 'Skinny'], ['Handsome', 'Ugly'],
];
export const MARKS = ['Sharp-eyed', 'Scarred'] as const;
export const MOODS = ['Depressive', 'Pessimist', 'Optimist', 'Sanguine'] as const;

/** D-0298, D-0305: injury traits, each P.roster.injuryAttrTenths to one attribute until treated. */
export const INJURIES: Record<string, Attr> = {
  'Broken Arm': 'STR', 'Torn Muscle': 'STR', 'Bad Back': 'STR', 'Twisted Ankle': 'DEX', 'Sprained Wrist': 'DEX', Concussion: 'INT', 'Ringing Ears': 'INT',
  'Black Eye': 'CHA', Shaken: 'CHA', 'Cracked Ribs': 'CON', 'Deep Gash': 'CON', Fever: 'CON',
};

// ------------------------------------------------------------ combat content (combat.md)

export const DAMAGE_TYPES = ['Physical', 'Fire', 'Frost', 'Lightning', 'Chaos'] as const;
export type DamageType = (typeof DAMAGE_TYPES)[number];

/** D-0310: quest families and their fixed Weak / Resist (Unknown: dealt per quest). */
export const FAMILIES = ['Humanoid', 'Beast', 'Undead', 'Construct', 'Eldritch', 'Unknown'] as const;
export type Family = (typeof FAMILIES)[number];
export const FAMILY_TYPES: Record<Exclude<Family, 'Unknown'>, { weak: DamageType; resist: DamageType }> = {
  Undead: { weak: 'Fire', resist: 'Frost' }, Eldritch: { weak: 'Physical', resist: 'Chaos' }, Construct: { weak: 'Lightning', resist: 'Physical' },
  Beast: { weak: 'Frost', resist: 'Lightning' }, Humanoid: { weak: 'Chaos', resist: 'Fire' },
};

/** D-0295: the battle mods a quest carries (the family's Weak/Resist/Immune sit on the quest separately). */
export const BATTLE_MODS = ['Swarm', 'Single target', 'Evasive', 'Thorns', 'Regenerating', 'Boss'] as const;
export type BattleMod = (typeof BATTLE_MODS)[number];

/** D-0294: ability mods (combat.md table). 'to X' conversions are written `{ mod: 'to', type }`. */
export const ABILITY_MODS = ['Potent', 'Leech', 'Keen', 'Quick', 'Heavy', 'Charging', 'Slow Start', 'Guarded', 'Evasive', 'Cleaving', 'Focused', 'Accurate', 'Warded', 'Wounding', 'Slayer'] as const;
export type AbilityModName = (typeof ABILITY_MODS)[number];

/**
 * D-0331: the five weak abilities (generic names; the AI skins them), each at half budget (50%/s on D-0306's table), all
 * Physical, no mods. A merc with fewer than two battle-skill abilities takes one per missing slot, based on a non-battle
 * skill. Effect text in abilities.json's wording (the AI reads it in plain words; fight/abilities.ts holds each one's shape).
 * Ids: `weak/<slug>` in data/index.ts's ABILITIES.
 */
export const WEAK_ABILITY_TABLE = [
  { slug: 'quick-strike', name: 'Quick Strike', cooldown: 2, pctPerSec: 50, effect: '50%/s to the target in quick, light blows', shapes: ['Fast'], tags: [] },
  { slug: 'heavy-strike', name: 'Heavy Strike', cooldown: 8, pctPerSec: 50, effect: '50%/s to the target in one slow, heavy blow', shapes: ['Slow'], tags: [] },
  { slug: 'random-hits', name: 'Random Hits', cooldown: 4, pctPerSec: 62.5, effect: '62.5%/s, split into 2 hits, each at a random foe', shapes: ['Random'], tags: [] },
  { slug: 'two-foe-attack', name: 'Two-Foe Attack', cooldown: 6, pctPerSec: 100 / 3, effect: '33.3%/s to the front foe and the one behind it', shapes: ['Area'], tags: [] },
  { slug: 'weakening-strike', name: 'Weakening Strike', cooldown: 4, pctPerSec: 35, effect: '35%/s; Weak on the foe', shapes: [], tags: ['Weak'] },
] as const;

// ------------------------------------------------------------ relics (mercs.md Relics, D-0299)

/** D-0427: eight Types, no subtypes (Type is widened instead); Provision is the new wider Type (a Meal, a brew, a remedy). */
export const RELIC_TYPES = ['Furniture', 'Decor', 'Tool', 'Literature', 'Baubles', 'Restraint', 'Equipment', 'Provision'] as const;
export type RelicType = (typeof RELIC_TYPES)[number];
export const STYLES = ['Elven', 'Tribal', 'Arabesque', 'Ancient', 'Martial', 'Rustic', 'Medieval', 'Japanese', 'Tropical', 'Classical', 'Gothic'] as const;
export const ELEMENTS = ['Fire', 'Ice', 'Thunder', 'Holy', 'Dark', 'Physical'] as const;
/** D-0299: the Skill quality group: the 17 non-battle skills plus the Combat and Magic umbrellas. */
export const RELIC_SKILLS: readonly string[] = [...WORK_SKILLS, 'Combat', 'Magic'];
/** D-0427: Attribute is a new quality group (STR DEX INT CHA CON, with stars), found on a Material like Element and Style. */
export type QualityGroup = 'Skill' | 'Element' | 'Style' | 'Attribute';
/** D-0427 (forge.md rule 1): the groups a Material's found qualities come from; never Skill (the forge adds that). */
export const FOUND_GROUPS = ['Element', 'Style', 'Attribute'] as const;
/** Each quality group's values (D-0299, D-0427). */
export const QUALITY_VALUES: Record<QualityGroup, readonly string[]> = { Skill: RELIC_SKILLS, Element: ELEMENTS, Style: STYLES, Attribute: ATTRS };
/**
 * forge.md rule 2 (Claude's lean, D-0427): the skills each Type reads; the forge takes the roster's best of them. The ledger's
 * skill is Doctor (forge.md writes Doctoring).
 */
export const TYPE_SKILLS: Record<RelicType, readonly WorkSkill[]> = {
  Equipment: ['Smithing', 'Tailoring'], Tool: ['Smithing'], Restraint: ['Smithing'], Decor: ['Artistry', 'Tailoring'], Furniture: ['Crafting'],
  Baubles: ['Crafting', 'Artistry'], Literature: ['Lore'], Provision: ['Cooking', 'Alchemy', 'Doctor'],
};
/** forge.md rule 6 (D-0427, Claude's examples): the unaimed relic traits, binary and mild; weights and effects are P.forge.traits. */
export const RELIC_TRAITS = ['Sturdy', 'Gleaming', 'Blessed', 'Heirloom', 'Warding', 'Storied'] as const;
export type RelicTrait = (typeof RELIC_TRAITS)[number];

// ------------------------------------------------------------ needs and dreads (base.md)

export const NEEDS = ['Food', 'Drink', 'Hygiene', 'Clothing', 'Medicine', 'Entertainment'] as const;
export type Need = (typeof NEEDS)[number];
/** D-0450, D-0451: the five basic needs, always on: every merc draws a weekly ration of each from the stock with no building, and keeps at least one good of each on (Entertainment is exempt). */
export const BASIC_NEEDS = ['Food', 'Drink', 'Hygiene', 'Clothing', 'Medicine'] as const;
/** D-0426, D-0449: the needs a merc leaves over (the same Hungry / Thirsty ladder). */
export const LEAVE_NEEDS = ['Food', 'Drink'] as const;
export type LeaveNeed = (typeof LEAVE_NEEDS)[number];
export const DREADS = ['Keep', 'Discipline'] as const;
export type Dread = (typeof DREADS)[number];
/** D-0300: each need's (dread's) one core building. */
export const NEED_BUILDING: Record<Need | Dread, string> = {
  Food: 'Mess Hall', Drink: 'Tavern', Hygiene: 'Bathhouse', Clothing: 'Laundry', Medicine: 'Infirmary', Entertainment: 'Common Room',
  Keep: "Captives' Yard", Discipline: 'Torture Chamber',
};

// ------------------------------------------------------------ Prestige buildings: what they raise (D-0501, D-0492)

/**
 * Per Prestige building, the half of WP = Base WP × Effectiveness that its upgrades grow (D-0492: "for prestige building, it depends on
 * the building. some raises base WP, some raises effectivness"). 'base': an output building, what it makes or holds stands as a Base
 * (its standing value grows with each tier step). 'eff': a research or quality building, its upgrades multiply the work put in (its
 * standing value stays flat). The card says which (buildingKey.raises). Claude's drafting of the designer's rule, reviewed in play.
 */
export const PRESTIGE_RAISES: Record<string, 'base' | 'eff'> = {
  Library: 'eff', Museum: 'eff', Armory: 'eff',
  Colosseum: 'base', Garden: 'base', 'Guild Hall': 'base', Salon: 'base', Zoo: 'base',
};
