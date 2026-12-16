// Hand-written content lists from the design pages (rules, not tunables): skills, attributes, traits, injuries,
// battle mods, relic shapes. The ported tables (goods, buildings, abilities, research) are the JSON next to this file.
// Odds and sizes that testing may change live in params.ts, not here.

// ------------------------------------------------------------ attributes and skills (mercs.md, D-0298)

export const ATTRS = ['STR', 'DEX', 'INT', 'CHA', 'CON'] as const;
export type Attr = (typeof ATTRS)[number];
/** Each attribute's full name, for the words a player reads ("based on CHA (Charisma)"). */
export const ATTR_NAME: Record<Attr, string> = { STR: 'Strength', DEX: 'Dexterity', INT: 'Intelligence', CHA: 'Charisma', CON: 'Constitution' };

/** D-0556, D-0561 item 2: the four combat skills; each is a class (one attack, one rule). A merc holds 0 or 1 of them. */
export const BATTLE_SKILLS = ['Melee', 'Ranged', 'Magic', 'Spirit'] as const;
export type BattleSkill = (typeof BATTLE_SKILLS)[number];

/** D-0298: every merc has these, at 1★ or more. D-1046 made Survival one (the Hunter's Lodge's herbs were a starting need); D-1080 (the
 *  designer: "make survival no longer a GLOBAL skill, now that we make herbs not a starting goods"): Survival is a specific skill again. */
export const COMMON_SKILLS = ['Nature', 'Athletics'] as const;
/** D-0298: held only with a star of 1½★ or more. */
export const SPECIFIC_SKILLS = [
  'Cooking', 'Crafting', 'Tailoring', 'Mining', 'Artistry', 'Negotiation', 'Leadership', 'Intimidation', 'Lore', 'Smithing',
  'Roguery', 'Animal Handling', 'Doctor', 'Alchemy', 'Survival',
] as const;
export type WorkSkill = (typeof COMMON_SKILLS)[number] | (typeof SPECIFIC_SKILLS)[number];
export type SkillName = BattleSkill | WorkSkill;
export const WORK_SKILLS: readonly WorkSkill[] = [...COMMON_SKILLS, ...SPECIFIC_SKILLS];
export const ALL_SKILLS: readonly SkillName[] = [...BATTLE_SKILLS, ...WORK_SKILLS];

/**
 * Every skill's attribute (D-0298 for the work skills, D-0332 for the battle skills; D-1103 point 1304: Nature is CON): the attribute
 * scales the skill's level through D-0325's rule (roster `effLevel`). A new skill must be added here (the Record type checks it).
 */
export const SKILL_ATTR: Record<SkillName, Attr> = {
  // D-0556, D-0561 item 2: the combat skills (CON has none and still gives HP)
  Melee: 'STR', Ranged: 'DEX', Magic: 'INT', Spirit: 'CHA',
  // D-0298: the work skills
  Nature: 'CON', Athletics: 'CON', Mining: 'STR', // D-1103 point 1304 (the designer: "move Nature to CON since its essentially farming"; was INT)
  Cooking: 'CON', Crafting: 'DEX', Tailoring: 'DEX', Survival: 'DEX', Artistry: 'CHA', Negotiation: 'CHA', Leadership: 'CHA',
  Intimidation: 'STR', Lore: 'INT', Smithing: 'STR', Roguery: 'DEX', 'Animal Handling': 'CHA', Doctor: 'INT', Alchemy: 'INT',
};

/** D-0298: minimum star to hold a skill (absent = no minimum beyond the kind's: common 1★, specific 1½★). */
export const SKILL_MIN_STAR: Partial<Record<SkillName, number>> = {
  Artistry: 2, Leadership: 2, Lore: 2, Smithing: 2, Roguery: 2, 'Animal Handling': 2, Doctor: 2, Alchemy: 3,
  Magic: 2, Spirit: 2, // D-0561 item 2
};

export const isBattleSkill = (s: string): s is BattleSkill => (BATTLE_SKILLS as readonly string[]).includes(s);
export const isWorkSkill = (s: string): s is WorkSkill => (WORK_SKILLS as readonly string[]).includes(s);

// ------------------------------------------------------------ traits (mercs.md Traits, D-0298)

export type TraitKind = 'race' | 'gender' | 'background' | 'body' | 'build' | 'mark' | 'personality' | 'mood' | 'injury' | 'style' | 'avatar'; // D-1103 point 911: 'avatar', the player's own merc (the AVATAR trait); D-0584: a fighter's style is a trait; D-1212: 'build' is the Body type

/** D-0818: the four human peoples are races in their own right (Northerner, Westerner, Easterner, Southerner); "human" is no race value. */
export const HUMAN_RACES = ['northerner', 'westerner', 'easterner', 'southerner'] as const;
export const RACES = [...HUMAN_RACES, 'wolfkin', 'catfolk', 'elf', 'dragonkin', 'orc'] as const;
export type Race = (typeof RACES)[number];
/** D-0818: any of the four human peoples (the rules and the art that mean "a human"). */
export const isHuman = (race: string): boolean => (HUMAN_RACES as readonly string[]).includes(race);
/**
 * D-0821: the one race name table. `shown` is the game name the player reads, `ai` the mask sent to the AI in its place (the recruit
 * call's race word, any list offered to the AI); the player never sees a mask. A rename is a change to this table only (the values stay).
 */
export const RACE_NAMES: Record<Race, { shown: string; ai: string }> = {
  northerner: { shown: 'Northern human', ai: 'Nordic or Slavic human' }, westerner: { shown: 'Western human', ai: 'European or Greco-Roman human' }, // D-0833
  easterner: { shown: 'Eastern human', ai: 'East Asian human' },
  southerner: { shown: 'Southern human', ai: 'Persian, Polynesian or island human' }, // D-0823 to D-0825; D-1103 point 748: the Island-style strand (Indonesian, Malay, Filipino)
  wolfkin: { shown: 'Wolfkin', ai: 'wolfkin' }, catfolk: { shown: 'Catfolk', ai: 'catfolk' }, elf: { shown: 'Elf', ai: 'elf' }, dragonkin: { shown: 'Dragonkin', ai: 'dragonkin' }, orc: { shown: 'Orc', ai: 'orc' },
};
/** D-0821: a race as the player reads it ("Northern human", "Wolfkin"); both UIs show a race through this. */
export const raceLabel = (race: string): string => RACE_NAMES[race as Race]?.shown ?? race.charAt(0).toUpperCase() + race.slice(1);
/** D-0821: a race in running player text ("a northern human", "a wolfkin"). */
export const raceWord = (race: string): string => raceLabel(race).toLowerCase();
/** D-0821: a race as the AI is offered it (the mask for a human race). */
export const raceForAi = (race: string): string => RACE_NAMES[race as Race]?.ai ?? race;
/** D-0821: an AI answer given in a mask (or a shown name, or a value), back to the race; null when it names none. */
export const raceFromAi = (word: string): Race | null => {
  const w = word.trim().toLowerCase();
  return RACES.find(r => r === w || RACE_NAMES[r].ai.toLowerCase() === w || RACE_NAMES[r].shown.toLowerCase() === w) ?? null;
};
/** D-0298: race attribute shifts, in whole tenths (D-0457: +1 is 10). D-0818 item 3: the four peoples none for now, as the human had. */
export const RACE_ATTRS: Record<Race, Partial<Record<Attr, number>>> = {
  northerner: {}, westerner: {}, easterner: {}, southerner: {}, wolfkin: { DEX: 10, INT: -10 }, catfolk: { CHA: 10, CON: -10 }, elf: { INT: 10, STR: -10 }, dragonkin: { CON: 10, DEX: -10 }, orc: { STR: 10, CHA: -10 },
};
export const GENDERS = ['man', 'woman'] as const;

/**
 * D-0298: the 25 backgrounds (D-1071: 28, Freed Thrall, Shaman, Courtier) and the skills each skews (D-1103 point 1628: the skills are rolled first now, the background offered by them; a combat skill skews the class
 * deal). D-0561 item 2: the old battle skills mapped to their class (Two-handed, Polearm, Weapon and Shield, Dual Wield, Single
 * Weapon, Unarmed, Berserk → Melee; Shooting, Throwing → Ranged; the four Magics → Magic; Holy Magic, Animal Companion → Spirit).
 */
export const BACKGROUNDS: Record<string, SkillName[]> = {
  // D-1103 point 1628 (the designer's list, 2026-12-16): the skills a background suits, rolled first; it is then offered by them (roster offerBackgrounds)
  Soldier: ['Melee', 'Ranged'], Officer: ['Leadership', 'Melee'], Knight: ['Melee', 'Leadership', 'Animal Handling'], Mercenary: ['Melee', 'Ranged', 'Intimidation'],
  Fighter: ['Melee', 'Athletics', 'Ranged'], Jailer: ['Intimidation', 'Leadership'], Thug: ['Intimidation', 'Melee'], Bandit: ['Intimidation', 'Ranged', 'Survival'],
  Thief: ['Roguery', 'Athletics'], Assassin: ['Roguery', 'Alchemy', 'Ranged'],
  Farmer: ['Nature', 'Animal Handling', 'Cooking'], Hunter: ['Ranged', 'Survival', 'Animal Handling'], Nomad: ['Animal Handling', 'Survival', 'Nature'],
  Wanderer: ['Survival', 'Lore'], Sailor: ['Athletics', 'Survival'],
  Laborer: ['Athletics', 'Mining'], 'Freed Thrall': ['Athletics', 'Mining', 'Cooking'], Smith: ['Smithing', 'Mining'], Craftsman: ['Crafting', 'Smithing', 'Tailoring'],
  Engineer: ['Crafting', 'Smithing', 'Mining', 'Tailoring'], Tailor: ['Tailoring', 'Artistry'], Cook: ['Cooking', 'Alchemy'], Attendant: ['Cooking', 'Tailoring', 'Negotiation'],
  Merchant: ['Negotiation', 'Roguery'],
  Scholar: ['Lore', 'Alchemy'], Scientist: ['Alchemy', 'Lore', 'Doctor', 'Crafting', 'Smithing'], Healer: ['Doctor', 'Alchemy', 'Spirit'], Apprentice: ['Magic', 'Lore', 'Spirit'],
  Wizard: ['Magic', 'Lore'], Witch: ['Magic', 'Alchemy', 'Spirit'], Priest: ['Spirit', 'Doctor', 'Lore'], Monk: ['Spirit', 'Melee'], Shaman: ['Spirit', 'Nature', 'Doctor', 'Magic'],
  Noble: ['Leadership', 'Negotiation', 'Melee'], Official: ['Leadership', 'Negotiation', 'Lore'], Courtier: ['Negotiation', 'Roguery', 'Artistry'],
  Entertainer: ['Artistry', 'Athletics', 'Animal Handling'], Artist: ['Artistry', 'Crafting', 'Tailoring'],
};
/** D-1103 point 1628 (the designer: "make sure it doesnt break saves (the renames)"): the backgrounds renamed, read when a save loads (web/saves.ts). */
export const BACKGROUND_RENAMED: Readonly<Record<string, string>> = { Artisan: 'Craftsman', Physician: 'Healer' };
/** D-0561 item 2: the 15 old battle skills and the class each became (data that still names one maps through here: the magic workshops' Jobs). */
export const OLD_SKILL_CLASS: Record<string, BattleSkill> = {
  'Two-handed': 'Melee', Polearm: 'Melee', 'Weapon and Shield': 'Melee', 'Dual Wield': 'Melee', 'Single Weapon': 'Melee', Unarmed: 'Melee', Berserk: 'Melee',
  Shooting: 'Ranged', Throwing: 'Ranged', 'Fire Magic': 'Magic', 'Frost Magic': 'Magic', 'Lightning Magic': 'Magic', 'Dark Magic': 'Magic',
  'Holy Magic': 'Spirit', 'Animal Companion': 'Spirit',
};
/** D-0561 item 2: where a background's old battle skill is now a fight style, that style is put in the merc's style deal (a Monk's Unarmed). */
export const BACKGROUND_STYLES: Record<string, string[]> = {
  Soldier: ['Polearm', 'Weapon and shield'], Thief: ['Dual wield'], Sailor: ['Single weapon'], Laborer: ['Two-handed heavy'], Thug: ['Unarmed'],
  Bandit: ['Throwing'], Entertainer: ['Throwing'], Mercenary: ['Two-handed graceful'], Monk: ['Unarmed'], Priest: ['Holy'], Smith: ['Two-handed heavy'],
  Officer: ['Single weapon'], Knight: ['Weapon and shield'], Noble: ['Single weapon'], Assassin: ['Throwing'],
  Shaman: ['Nature'], Courtier: ['Single weapon'], // D-1071
};
/** D-0299: each race's Style (a merc's room wants its race's Style about half the time); D-0818 item 2: one each for the four peoples. */
export const RACE_STYLES: Record<Race, string[]> = {
  northerner: ['Rustic'], westerner: ['Medieval'], easterner: ['Japanese'], southerner: ['Tropical'], wolfkin: ['Tribal'], catfolk: ['Arabesque'], elf: ['Elven'], dragonkin: ['Ancient'], orc: ['Martial'],
};

/** Personality pairs (D-0298): [one end, other end], each with its attribute shifts. Never both ends on one merc. */
export const PERSONALITY_PAIRS: [string, string][] = [
  ['Brave', 'Craven'], ['Calm', 'Wrathful'], ['Humble', 'Proud'], ['Patient', 'Reckless'], ['Gregarious', 'Quiet'], ['Kind', 'Cruel'],
  ['Stubborn', 'Fickle'], ['Zealous', 'Cynical'], ['Chaste', 'Lustful'], ['Honest', 'Deceitful'], ['Temperate', 'Greedy'], ['Diligent', 'Lazy'],
];
/** Attribute shifts of the traits that have them (D-0298 Traits), in whole tenths (D-0457: +1 is 10). Effects beyond attributes (wage, output, Morale, damage) are read by name. */
export const TRAIT_ATTRS: Record<string, Partial<Record<Attr, number>>> = {
  Strong: { STR: 10 }, Weak: { STR: -10 }, Tough: { CON: 10 }, Frail: { CON: -10 }, Nimble: { DEX: 10 }, Clumsy: { DEX: -10 }, Clever: { INT: 10 }, Dim: { INT: -10 },
  Handsome: { CHA: 10 }, 'Very Handsome': { CHA: 20 }, Beautiful: { CHA: 10 }, 'Very Beautiful': { CHA: 20 }, Ugly: { CHA: -10 }, 'Very Ugly': { CHA: -20 },
  Brave: { STR: 10, DEX: -10 }, Craven: { DEX: 10, STR: -10 }, Calm: { CON: 10, STR: -10 }, Wrathful: { STR: 10, CON: -10 }, Humble: { CON: 10, CHA: -10 }, Proud: { CHA: 10, CON: -10 },
  Patient: { CON: 10, DEX: -10 }, Reckless: { DEX: 10, CON: -10 }, Gregarious: { CHA: 10, INT: -10 }, Quiet: { INT: 10, CHA: -10 }, Kind: { CHA: 10, STR: -10 }, Cruel: { STR: 10, CHA: -10 },
  Stubborn: { STR: 10, INT: -10 }, Fickle: { INT: 10, STR: -10 }, Zealous: { CON: 10, INT: -10 }, Cynical: { INT: 10, CON: -10 }, Chaste: { INT: 10, DEX: -10 }, Lustful: { DEX: 10, INT: -10 },
  Honest: { CHA: 10, DEX: -10 }, Deceitful: { DEX: 10, CHA: -10 },
};
/** Body axes (D-0298): one trait per axis at most. D-1212: Fat and Skinny are gone; Tall and Short are no longer dealt here but follow the
 *  dealt height (SIZE_TRAITS, roster sizeTrait); the dealt body shows as the Body type trait (kind 'build'). */
export const BODY_AXES: [string, string][] = [
  ['Strong', 'Weak'], ['Tough', 'Frail'], ['Nimble', 'Clumsy'], ['Clever', 'Dim'], ['Handsome', 'Ugly'],
];
/** D-1212: the two body traits the height sets (top and bottom fifth of the race and gender's art-table heights). */
export const SIZE_TRAITS = ['Tall', 'Short'] as const;
/** D-1212: the Body type trait's names, the art tables' body words capitalised (men's, then women's). */
export const BODY_TYPES = ['Hunk', 'Bara', 'Musclegut', 'Bear', 'Chubby', 'Lean', 'Mature', 'Slender', 'Curvy', 'Voluptuous', 'Athletic', 'Thick'] as const; // Chubby: D-1103 point 1343
/** D-1103 point 1142 (the designer: "pls rename the geeky ones like the "danderer", "bara" etc into ordinary names (eg "muscular", etc). when you
 *  are giving to AI you can still use the "bara" etc, just the DISPLAY needs to be fixed"): a Body type's player-facing word (Claude's picks);
 *  the stored trait, the art tables and every prompt keep the precise word. */
export const BODY_SHOWN: Readonly<Record<string, string>> = { Bara: 'Muscular', Musclegut: 'Beefy', Bear: 'Burly' };
export const bodyShown = (name: string): string => BODY_SHOWN[name] ?? name;
export const MARKS = ['Sharp-eyed', 'Scarred'] as const;
export const MOODS = ['Depressive', 'Pessimist', 'Optimist', 'Sanguine'] as const;

/** D-1112: an injury's kind, one a body part, each on one attribute (INJURY_KINDS). */
export type InjuryKind = 'arm' | 'leg' | 'head' | 'face' | 'chest';
/** D-1112: the injury kinds, one a body part and attribute; D-1103 point 1300 (the designer: "make the half star has its own names", "make
 *  three-four random options per each. in particular CON ones can be diseases too"): each star, the half stars too (1★ to 5★, the
 *  INJURY_STARS order), has four names, one dealt at random when the injury lands or changes star. */
export const INJURY_KINDS: Record<InjuryKind, { attr: Attr; names: readonly (readonly string[])[] }> = {
  arm: { attr: 'STR', names: [
    ['Pulled Muscle', 'Strained Wrist', 'Bruised Arm', 'Stiff Shoulder'], // 1★
    ['Jammed Fingers', 'Sprained Wrist', 'Wrenched Elbow', 'Deep Bruise'], // 1½★
    ['Torn Muscle', 'Sprained Shoulder', 'Cracked Knuckles', 'Gashed Forearm'], // 2★
    ['Dislocated Shoulder', 'Broken Fingers', 'Torn Bicep', 'Cracked Wrist'], // 2½★
    ['Broken Arm', 'Broken Wrist', 'Snapped Collarbone', 'Cracked Elbow'], // 3★
    ['Broken Forearm', 'Crushed Hand', 'Torn Shoulder', 'Split Bone'], // 3½★
    ['Shattered Shoulder', 'Shattered Elbow', 'Mangled Hand', 'Splintered Arm'], // 4★
    ['Shattered Arm', 'Torn Ligaments', 'Crushed Elbow', 'Ruined Hand'], // 4½★
    ['Crushed Limb', 'Mangled Arm', 'Severed Fingers', 'Ruined Shoulder'], // 5★
  ] },
  leg: { attr: 'DEX', names: [
    ['Twisted Ankle', 'Stubbed Toes', 'Cramped Calf', 'Bruised Shin'], // 1★
    ['Rolled Ankle', 'Pulled Hamstring', 'Bruised Hip', 'Blistered Feet'], // 1½★
    ['Sprained Knee', 'Sprained Ankle', 'Torn Calf', 'Gashed Thigh'], // 2★
    ['Torn Hamstring', 'Cracked Shin', 'Dislocated Knee', 'Broken Toes'], // 2½★
    ['Broken Leg', 'Broken Ankle', 'Cracked Hip', 'Torn Knee'], // 3★
    ['Broken Shin', 'Fractured Hip', 'Torn Heel Tendon', 'Crushed Foot'], // 3½★
    ['Shattered Knee', 'Shattered Ankle', 'Broken Hip', 'Splintered Shin'], // 4★
    ['Shattered Hip', 'Crushed Knee', 'Mangled Foot', 'Shattered Leg'], // 4½★
    ['Severed Tendons', 'Crushed Leg', 'Ruined Knee', 'Mangled Leg'], // 5★
  ] },
  head: { attr: 'INT', names: [
    ['Ringing Ears', 'Headache', 'Bumped Head', 'Dizzy Spells'], // 1★
    ['Mild Concussion', 'Pounding Headache', 'Blurred Vision', 'Scalp Cut'], // 1½★
    ['Concussion', 'Split Scalp', 'Double Vision', 'Head Fever'], // 2★
    ['Bad Concussion', 'Burst Eardrum', 'Memory Gaps', 'Swamp Delirium'], // 2½★
    ['Cracked Skull', 'Skull Fracture', 'Severe Concussion', 'Brain Fever'], // 3★
    ['Dented Skull', 'Bleeding Ear', 'Lost Memories', 'Sleeping Sickness'], // 3½★
    ['Brain Swelling', 'Shattered Temple', 'Lost Years', 'Brain Bleed'], // 4★
    ['Caved Skull', 'Seizures', 'Deep Brain Bleed', 'Mind Rot'], // 4½★
    ['Shattered Skull', 'Broken Mind', 'Crushed Skull', 'Brain Rot'], // 5★
  ] },
  face: { attr: 'CHA', names: [
    ['Black Eye', 'Fat Lip', 'Scratched Cheek', 'Bloody Nose'], // 1★
    ['Swollen Eye', 'Chipped Tooth', 'Cut Brow', 'Bruised Jaw'], // 1½★
    ['Split Lip', 'Missing Tooth', 'Cut Cheek', 'Swollen Jaw'], // 2★
    ['Broken Teeth', 'Torn Ear', 'Gashed Brow', 'Cracked Cheekbone'], // 2½★
    ['Broken Nose', 'Broken Jaw', 'Burned Face', 'Torn Lip'], // 3★
    ['Smashed Nose', 'Lost Ear', 'Scalded Face', 'Shattered Teeth'], // 3½★
    ['Slashed Face', 'Lost Eye', 'Shattered Jaw', 'Branded Face'], // 4★
    ['Torn Cheek', 'Severed Nose', 'Acid Scars', 'Crushed Cheekbone'], // 4½★
    ['Ruined Face', 'Flayed Face', 'Mauled Face', 'Shattered Face'], // 5★
  ] },
  chest: { attr: 'CON', names: [
    ['Bruised Ribs', 'Bad Cough', 'Winded Chest', 'Head Cold'], // 1★
    ['Stomach Bug', 'Chest Cold', 'Cracked Rib', 'Fever'], // 1½★
    ['Cracked Ribs', 'Flu', 'Food Poisoning', 'Shallow Stab'], // 2★
    ['Broken Rib', 'Swamp Fever', 'Infected Cut', 'Dysentery'], // 2½★
    ['Deep Gash', 'Broken Ribs', 'Pneumonia', 'Camp Fever'], // 3★
    ['Stab Wound', 'Blood Poisoning', 'Bloody Flux', 'Festering Wound'], // 3½★
    ['Punctured Lung', 'Lung Rot', 'Gangrene', 'Spotted Fever'], // 4★
    ['Pierced Gut', 'Consumption', 'Black Lung', 'Wasting Sickness'], // 4½★
    ['Gut Wound', 'Plague', 'Spilled Guts', 'Black Rot'], // 5★
  ] },
};

// ------------------------------------------------------------ combat content (combat.md)

/** D-0633: six damage types (Spirit is a proper one; no untyped player hit). A foe's hit stays untyped inside the engine. */
export const DAMAGE_TYPES = ['Physical', 'Fire', 'Frost', 'Lightning', 'Chaos', 'Spirit'] as const;
export type DamageType = (typeof DAMAGE_TYPES)[number];

/**
 * R99, Enemy Mods section 4 (D-1103 points 121-134): the quest mods are the T3 counter mods only, no stars, on every foe of the quest:
 * one on every hard and nightmare card, none on easy and medium (the nightmare's T4 sits on Quest.elite). Swarm, Single target,
 * Evasive, Volatile and Venomous are gone (points 108, 123, 132, 134). The enemy type's Weak / Resist sit on the quest separately.
 */
export const BATTLE_MODS = ['Regenerating', 'Vampiric', 'Thorns', 'Mirrored', 'Ethereal', 'Ambush', 'Fire-touched', 'Frost-touched', 'Storm-touched', 'Iron-skinned', 'Hex-skinned', 'Radiant-skinned'] as const;
export type BattleMod = (typeof BATTLE_MODS)[number];
/** Enemy Mods section 4 (point 128): a touched mod's element (the foes' damage, × 1.5); a skin's element (only that element's bomb breaks it). Storm = Lightning, Dark = Chaos. */
export const TOUCHED: Partial<Record<BattleMod, DamageType>> = { 'Fire-touched': 'Fire', 'Frost-touched': 'Frost', 'Storm-touched': 'Lightning' };
export const SKINNED: Partial<Record<BattleMod, DamageType>> = { 'Iron-skinned': 'Physical', 'Hex-skinned': 'Spirit', 'Radiant-skinned': 'Chaos' };

/**
 * Foe Archetypes 5b (R102, D-1109): the ability mods, one pool for foes and mercs, each worth about +10% (their numbers P.foes.abilityMods).
 * Element is written `{ mod: 'to', type }` (today's conversion). The passive mods (mercs only, points 109, 120) give +1 to an attribute
 * and take a mod slot, at most one a merc. Charging, Focused, Evasive, Accurate, Cleaving, Warded, Wounding and Slayer are deleted.
 */
export const ABILITY_MODS = ['Potent', 'Keen', 'Quick', 'Heavy', 'Guarded', 'Leeching', 'Poisonous', 'Stunning', 'Weakening', 'Strengthening', 'Berserking', 'Executioner', 'Slow Start', 'Lumbering'] as const;
export const PASSIVE_MODS = { Strong: 'STR', Dexterous: 'DEX', Clever: 'INT', Charming: 'CHA', Hardy: 'CON' } as const satisfies Record<string, Attr>;
export type PassiveModName = keyof typeof PASSIVE_MODS;
export type AbilityModName = (typeof ABILITY_MODS)[number] | PassiveModName;
export const isPassive = (mod: string): mod is PassiveModName => mod in PASSIVE_MODS;

/** D-0561 item 5: a damage type as the player reads it (Chaos is shown as Dark everywhere; the label only). D-0633: no type ('' , a foe's hit) prints nothing. */
export const typeLabel = (t: DamageType | null | undefined): string => (t === 'Chaos' ? 'Dark' : t ?? '');
/** The four Magic elements (D-0562: two are dealt to a Magic merc, the AI picks one, kept for life). */
export const MAGIC_TYPES = ['Fire', 'Frost', 'Lightning', 'Chaos'] as const satisfies readonly DamageType[];

/**
 * R102, D-1109: each ability in plain words, no numbers (both UIs and the fight call; the generic name is FOE_ABILITIES' and the AI names a
 * merc's own). Written from the user's side: "foe" the other side, "ally" its own.
 */
export const ABILITY_WORDS: Record<string, string> = {
  attack: 'a steady hit on the front foe', heavy: 'slow, heavy hits on the front foe', quick: 'fast, light hits on the front foe',
  cleave: 'hits the front foe and the next one for less', slowcleave: 'slow, heavy swings at the front foe and the next one for less',
  double: 'hits the front two foes', area: 'hits every foe', slowarea: 'slow, heavy blasts at every foe',
  stun: "hits the front foe and knocks its attack back", areastun: "hits every foe and knocks their attacks back",
  weaken: 'hits the front foe and weakens its hits for a while', areaweak: 'hits every foe and weakens their hits for a while',
  mark: 'marks the front foe to take more from every ally', guard: 'hits, then blocks part of the next hit it takes',
  wall: 'lighter hits, then blocks much of the next hit it takes', brace: 'hits, then takes a little less from the next hit',
  spikes: 'hits, and strikes back the first time it is struck', selfheal: 'hits, and heals itself', heal: 'hits, and heals the most hurt ally',
  ward: 'hits, and blocks part of the next hit on the front ally', rally: "hits, and speeds up the other allies' attacks",
  inspire: 'lighter hits that make every other ally hit harder for a while', empower: 'hits, and makes another ally hit harder for a while',
  dot: 'a hit that keeps hurting for a few seconds', puredot: 'a light hit that keeps hurting for a few seconds',
  slowpuredot: 'slow, a light hit that keeps hurting for a few seconds', areadot: 'light hits on every foe that keep hurting for a few seconds',
  execute: 'hits harder the more hurt the foe is', berserk: 'hits harder the more hurt it is',
};
/**
 * D-0556 item 1, D-1109: each class's rule in plain words (both UIs and the fight call): what the counter mods read by class (Thorns on
 * Melee and Ranged, Mirrored on Magic and Spirit, Ethereal halves Melee and Ranged) and Spirit's D-0556 item 11b. What a merc hits is its
 * ability's, not its class's (R102); the place passive (D-0583) is placeRule's.
 */
export const CLASS_RULE: Record<BattleSkill, string> = {
  Melee: 'close combat; Thorns reflects it',
  Ranged: 'shots from range; Thorns reflects it',
  Magic: 'elemental spells; Mirrored reflects them',
  Spirit: 'spirit power that strikes and helps; its help never reaches another Spirit fighter; Mirrored reflects it',
};

/** D-0556 version 4, D-0576: each class's fight styles (flavour only, no rule; every class has Unorthodox). */
export const FIGHT_STYLES: Record<BattleSkill, readonly string[]> = {
  Melee: ['Two-handed heavy', 'Two-handed graceful', 'Polearm', 'Weapon and shield', 'Dual wield', 'Single weapon', 'Unarmed', 'Natural weapons', 'Beast form', 'Unorthodox'],
  Ranged: ['Bow', 'Crossbow', 'Throwing', 'Firearm', 'Unorthodox'],
  Magic: ['Fire', 'Frost', 'Lightning', 'Dark', 'Elemental', 'Blood', 'Unorthodox'],
  Spirit: ['Fae', 'Holy', 'Nature', 'Faith', 'Draconic', 'Animal companion', 'Unorthodox'],
};
/** D-0580: a style with a row here is offered only to these races (in the deal and a background's hint); every other style to every race. */
export const STYLE_RACES: Record<string, readonly string[]> = { 'Natural weapons': ['wolfkin', 'catfolk', 'dragonkin'], 'Beast form': [...HUMAN_RACES, 'elf', 'orc'] };
/** A style a merc of this race can be offered (D-0580). */
export const styleFits = (style: string, race: string): boolean => !STYLE_RACES[style] || STYLE_RACES[style]!.includes(race);
/**
 * D-0562 (replacing D-0561 item 5's roll): a Magic merc is dealt two elements; its style deal is those two elements' own styles
 * plus one of the other Magic styles. The fight call picks the style and the element: a style named for an element sets it.
 */
export const ELEMENT_STYLE: Record<(typeof MAGIC_TYPES)[number], string> = { Fire: 'Fire', Frost: 'Frost', Lightning: 'Lightning', Chaos: 'Dark' };
export const MAGIC_OTHER_STYLES = ['Elemental', 'Blood', 'Unorthodox'] as const;

// ------------------------------------------------------------ relics (mercs.md Relics, D-0299)

/** D-1178 (D-1103 point 695): six Types; a relic drops finished with one of them (was D-1136's nine, each read by a workshop's skill). */
export const RELIC_TYPES = ['Furniture', 'Clothing', 'Metalwork', 'Baubles', 'Literature', 'Artwork'] as const;
export type RelicType = (typeof RELIC_TYPES)[number];
export const STYLES = ['Elven', 'Tribal', 'Arabesque', 'Ancient', 'Martial', 'Rustic', 'Medieval', 'Japanese', 'Tropical', 'Classical', 'Gothic'] as const;
export const ELEMENTS = ['Fire', 'Frost', 'Lightning', 'Spirit', 'Dark', 'Physical'] as const; // D-0635: the damage types' player names (were Ice, Thunder, Holy; same slots)
/** D-1178 (D-1103 points 696-698, the designer's subtypes): flavour only, as a merc's combat style; the AI writing a relic picks one,
 *  with the AI off the engine deals one (hashed). D-1236: the Type and subtype are flavour only (the picture, the AI's pick). */
export const RELIC_SUBTYPES: Record<RelicType, readonly string[]> = { // D-1183 (D-1103 point 727): the designer's final table
  Furniture: ['Chair', 'Table', 'Storage', 'Bed', 'Lighting'],
  Clothing: ['Cape', 'Hat', 'Boots', 'Gloves', 'Clothes', 'Accessory'],
  Metalwork: ['Melee Weapon', 'Ranged Weapon', 'Firearm', 'Armour', 'Restraints', 'Tool', 'Tableware', 'Contraption'],
  Baubles: ['Valuables', 'Curio', 'Ingredient', 'Potion', 'Material'],
  Literature: ['Scroll', 'Map', 'Book', 'Journal', 'Recipes'],
  Artwork: ['Painting', 'Statue', 'Tapestry', 'Instruments', 'Trophy'],
};
// ------------------------------------------------------------ needs and dreads (base.md)

/** D-1103 points 531-542, 594 (D-1136): Quarters, the seventh need, what a merc keeps in its room (the Dormitory's): no ration, no unmet penalty. */
export const NEEDS = ['Food', 'Drink', 'Hygiene', 'Clothing', 'Medicine', 'Entertainment', 'Quarters'] as const;
export type Need = (typeof NEEDS)[number];
/** D-0450, D-0451: the five basic needs: every merc keeps at least one good on for each active weekly ration (Entertainment is exempt). */
export const BASIC_NEEDS = ['Food', 'Drink', 'Hygiene', 'Clothing', 'Medicine'] as const;
/** D-0426, D-0449: the needs a merc leaves over (the same Hungry / Thirsty ladder). */
export const LEAVE_NEEDS = ['Food', 'Drink'] as const;
export type LeaveNeed = (typeof LEAVE_NEEDS)[number];
/** D-1063: the thralls' three needs (dreads). The engine keys the thralls' Food `ThrallFood` (the mercs' Food is `Food`); the player
 *  reads "Food" (needName). The ledger (production-chains TERROR) keys it Food: data/index.ts renames it on load (DREAD_KEY). */
export const DREADS = ['ThrallFood', 'Discipline', 'Wellbeing'] as const;
export type Dread = (typeof DREADS)[number];
/** The ledger's TERROR key of each dread. */
export const DREAD_KEY: Record<Dread, string> = { ThrallFood: 'Food', Discipline: 'Discipline', Wellbeing: 'Wellbeing' };
/** A need's (dread's) name on screen: the thralls' ThrallFood reads "Food". */
export const needName = (need: string): string => (need === 'ThrallFood' ? 'Food' : need);
/** D-0300, D-1063: each need's (dread's) one core building. */
export const NEED_BUILDING: Record<Need | Dread, string> = {
  Food: 'Mess Hall', Drink: 'Tavern', Hygiene: 'Bathhouse', Clothing: 'Laundry', Medicine: 'Infirmary', Entertainment: 'Common Room', Quarters: 'Dormitory',
  ThrallFood: 'Thrall Mess', Discipline: 'Discipline Yard', Wellbeing: 'Captive Yard',
};
