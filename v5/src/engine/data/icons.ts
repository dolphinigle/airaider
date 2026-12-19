// The one icon registry (X2, D-0466, D-0467; the E-0127 mock the designer approved: "IMAGES (icons) instead of texts"): a glyph per
// skill, trait, gender, race, relic Type, Element, Style, Attribute and lean strength. Data only (strings), so the engine, the GUI
// and the CLI read the same table: the GUI draws each as an icon tile (the group's border shape, the name on hover), the CLI prints
// the glyph beside the NAME and the strength word (text-UI parity: words in the text UI, icons in the GUI). Display only: no rule reads it.

import { BATTLE_ITEM } from './battleItems';
import { ATTRS, BATTLE_SKILLS, BODY_AXES, BODY_TYPES, ELEMENTS, GENDERS, MARKS, MOODS, PERSONALITY_PAIRS, RACES, RELIC_TYPES, SIZE_TRAITS, STYLES, WORK_SKILLS } from './content';

/** The work skills (the common three first) and the relic Skill umbrellas Combat and Magic (a relic ticket's Skill lean, D-0299). */
export const SKILL_GLYPH: Record<string, string> = {
  Nature: '🌿', Athletics: '🏃', Mining: '⛏️',
  Cooking: '🍳', Crafting: '🪚', Tailoring: '🧵', Survival: '🏕️', Artistry: '🎭', Negotiation: '🤝', Leadership: '🚩', Intimidation: '😠',
  Lore: '📜', Smithing: '🔨', Roguery: '🗝️', 'Animal Handling': '🐴', Doctor: '🩺', Alchemy: '⚗️',
  Combat: '🪖', Magic: '🔮',
};
/** D-0556: the four combat classes (the GUI draws every skill as a picture: public/img/skills, E-0212). */
export const BATTLE_GLYPH: Record<string, string> = { Melee: '⚔️', Ranged: '🏹', Magic: '🔮', Spirit: '✨' };
/** D-0818: the four human peoples by the compass and the sky (north cold, south sun, east sunrise, west sunset). */
export const RACE_GLYPH: Record<string, string> = { northerner: '❄️', westerner: '🌇', easterner: '🌅', southerner: '☀️', wolfkin: '🐺', catfolk: '🐱', elf: '🧝', dragonkin: '🐉', orc: '👹' };
export const GENDER_GLYPH: Record<string, string> = { man: '♂️', woman: '♀️' };
/** Body traits (the Looks steps by gender included), marks, personality and moods. A background has its kind's glyph. */
export const TRAIT_GLYPH: Record<string, string> = {
  Strong: '🏋️', Weak: '🍂', Tough: '🧱', Frail: '🦴', Nimble: '🐇', Clumsy: '🤕', Clever: '🦉', Dim: '💤', Tall: '🦒', Short: '🍄',
  Handsome: '🌹', 'Very Handsome': '💐', Beautiful: '🌷', 'Very Beautiful': '🌺', Ugly: '🐸', 'Very Ugly': '👺',
  'Sharp-eyed': '👁️', Scarred: '🩸',
  Brave: '🦁', Craven: '🐔', Calm: '🧘', Wrathful: '🌋', Humble: '🙇', Proud: '🦚', Patient: '⏳', Reckless: '🧨', Gregarious: '🎉', Quiet: '🤫',
  Kind: '🤲', Cruel: '🔪', Stubborn: '🐂', Fickle: '🌪️', Zealous: '🕯️', Cynical: '🙄', Chaste: '🕊️', Lustful: '💋', Honest: '⚖️', Deceitful: '🃏',
  Temperate: '🍵', Greedy: '💰', Diligent: '🐜', Lazy: '🦥',
  Depressive: '🌧️', Pessimist: '☁️', Optimist: '🌈', Sanguine: '😄',
  Avatar: '👑', // D-1103 point 911
  // D-1212: the Body type (the dealt body; no pictures, the emoji everywhere)
  Hunk: '🦾', Bara: '🦬', Musclegut: '🍺', Bear: '🐻', Chubby: '🧸', Lean: '🐆', Mature: '🧔', Slender: '🎋', Curvy: '🍐', Voluptuous: '🍒', Athletic: '🤸', Thick: '🌳',
};
/** A trait kind's glyph, for a trait with none of its own (a background, an injury). */
export const TRAIT_KIND_GLYPH: Record<string, string> = { race: '🧬', gender: '⚥', background: '🎒', body: '🧍', mark: '✳️', personality: '💭', mood: '🌤️', injury: '✚', style: '🤺', build: '🧍', avatar: '👑' };
/** A trait kind in the player's words ("Body type" for D-1212's build; the kind capitalised otherwise). */
export const traitKindLabel = (kind: string): string => (kind === 'build' ? 'Body type' : kind.charAt(0).toUpperCase() + kind.slice(1));
export const TYPE_GLYPH: Record<string, string> = { Furniture: '🪑', Clothing: '🧥', Metalwork: '⚒️', Baubles: '🧿', Literature: '📖', Artwork: '🖼️' }; // D-1178: the six relic Types
export const ELEMENT_GLYPH: Record<string, string> = { Fire: '🔥', Frost: '🧊', Lightning: '🌩️', Spirit: '💫', Dark: '🌚', Physical: '🪨' }; // D-0635: one glyph per damage-type name
export const STYLE_GLYPH: Record<string, string> = {
  Elven: '🌙', Tribal: '🥁', Arabesque: '🕌', Ancient: '🏛️', Martial: '🥋', Rustic: '🌾', Medieval: '🏰', Japanese: '⛩️', Tropical: '🌴', Classical: '🎻', Gothic: '🦇',
};
export const ATTR_GLYPH: Record<string, string> = { STR: '💪', DEX: '🪶', INT: '🧠', CHA: '💖', CON: '🐢' };
/**
 * A lean's strength as a text glyph (the CLI; the GUI draws the E-0127 badges: a shield with a check, a three-quarter pie, a
 * two-fifths pie in a dashed ring). Shapes, not colours, so they read in greyscale: full, three-quarter, a quarter.
 */
export const STRENGTH_GLYPH: Record<'guaranteed' | 'nearSure' | 'veryLikely' | 'likely' | 'probably' | 'maybe', string> = { guaranteed: '●', nearSure: '⦿', veryLikely: '◍', likely: '◉', probably: '◕', maybe: '◔' };
/** A relic ticket's star (real: the relic's rarity) and a ticket with no leans. */
export const BASE_GLYPH = '🏅';
export const NO_LEANS_GLYPH = '🎲';

/**
 * The goods', needs' and resources' glyphs (ui-language.md sections 3 and 6), for the engine's read helpers that hand the GUI an icon
 * with each number (week/views.ts) and the GUI's look.ts. Every ledger good has its own glyph (views.test checks it); an unknown name
 * shows the crate.
 */
export const GOOD_GLYPH: Record<string, string> = {
  vegetables: '🥕', grain: '🌾', flax: '🌱', fruit: '🍎', flowers: '🌸', milk: '🥛', wool: '🐑', honey: '🍯', meat: '🍖', hides: '🟫', fertilizer: '🪱',
  beasts: '🐗', herbs: '🌿', fish: '🐟', wood: '🪵', water: '💧', sand: '⏳', ore: '⛰️', gems: '💎', coal: '⚫', stone: '🪨', woodenware: '🥄',
  planks: '🪜', rope: '🪢', 'practice weapons': '🗡️', games: '🎲', parchment: '📜', salt: '🧂', clay: '🟤', pottery: '🏺', linen: '🧻', leather: '👜',
  'basic clothes': '👕', boots: '🥾', cloak: '🧥', buckles: '🧷', 'fine clothes': '👗', 'fine boots': '👢', bandages: '🩹', iron: '🧲', steel: '🔩',
  jewelry: '💍', 'iron tools': '🛠️', 'steel tools': '🪛', glassware: '🫙', cages: '🪤', oil: '🫒', soap: '🧼', dye: '🎨', salve: '🧴', moonshine: '🥃',
  potion: '🧪', medicines: '💊', liqueur: '🍸', ink: '🖋️', meal: '🍲', feast: '🍗', bread: '🍞', cheese: '🧀', sweets: '🍬', juice: '🧃', tea: '🫖',
  beer: '🍻', wine: '🍷', gruel: '🍚', 'frost essence': '❄️', 'spirit essence': '💫', 'dark essence': '🌑', 'fire essence': '🔥', 'lightning essence': '⚡',
  mushrooms: '🍄', gloves: '🧤', fragrance: '💐', roast: '🥩', // D-0871, D-0885, D-0888, D-0895
  bombs: '💣', acid: '🧫', 'magic scrolls': '📃', charms: '🧿', // D-0985, D-0989, D-1009
  // D-1136: the goods rework's new goods
  smokeleaf: '🍂', eggs: '🥚', bricks: '🧱', furniture: '🪑', cushions: '🛋️', 'luxury furniture': '🛏️', rags: '🩲', hats: '👒', rugs: '🧶', winterwear: '🧣', velvet: '🟪', armaments: '⚔️', armour: '🛡️', machinery: '⚙️', lye: '🪣', lotions: '🫧', pipeweed: '🚬', 'sweet resin': '🟠', opium: '💭', soup: '🥣', sugar: '🍭', jerky: '🥓', 'preserved food': '🥫', grog: '🍹', mead: '🍶', 'mulled wine': '♨️', incense: '🪔', candles: '🕯️', 'holy water': '⛲', books: '📚', figurines: '🗿', tomes: '📕', mana: '💠', runestones: '🔯', art: '🖼️', 'fine art': '🖌️',
  bones: '🦴', 'growth serum': '🌟', mandrake: '🪴', silk: '🎀', hardwood: '🌳', 'fine armaments': '🏹', // D-1103 point 1620: the T4 goods
  chains: '⛓️', elixir: '⚗️', // D-1103 point 1823
};
export const goodGlyph = (good: string): string => GOOD_GLYPH[good] ?? '📦';
/** The six needs and the two dreads (the GUI's Needs screen table). */
export const NEED_GLYPH: Record<string, string> = { Food: '🍲', Drink: '🍺', Hygiene: '🛁', Clothing: '🧥', Medicine: '💊', Entertainment: '🎻', Quarters: '🛏️', ThrallFood: '🥣', Discipline: '⛓️', Wellbeing: '🩹' };
/** The resources (ui-language.md "Resource hues"), a building's work, housing's rooms and cells, and the Prestige ladder's prizes. */
export const RESOURCE_GLYPH = { gold: '🪙', prestige: '◆', morale: '🙂', terror: '⛓', xp: '✦', work: '⚒️', room: '🛏️', cell: '⛓️', materials: '🧱' } as const;
/** D-1103 point 1050 (the designer: "each building should have an ICON. its placed in front of the, seg [garden] in layers etc"): one glyph
 *  a building, before its name on the hold's layers, the job cards, the building card and the text UI. */
export const BUILDING_GLYPH: Record<string, string> = {
  Gate: '🏯', Library: '📚', Colosseum: '🏟️', Salon: '🎭', 'Tournament Grounds': '🏹', Museum: '🏛️', Garden: '🌷', Zoo: '🦁', 'Guild Hall': '🏰', Armory: '⚔️', Port: '⚓',
  Farm: '🌾', Pasture: '🐄', "Hunter's Lodge": '🏹', 'Work Yard': '🪵', Mine: '⛏️',
  Workshop: '🔧', Tailor: '🧵', Smithy: '⚒️', 'Alchemy Lab': '⚗️', Apothecary: '🌿', Kitchen: '🍳', Brewery: '🍺', Shrine: '⛩️', 'Mage Tower': '🔮', Scriptorium: '📜', Atelier: '🎨',
  'Mess Hall': '🍽️', Tavern: '🍻', Bathhouse: '🛁', Laundry: '🧺', Infirmary: '🏥', 'Common Room': '🛋️', Dormitory: '🏘️',
  Prison: '🚪', 'Torture Chamber': '🗜️', 'Pillory Hall': '🔨', Watchtower: '🗼', 'Thrall Mess': '🥣', 'Discipline Yard': '🪢', 'Captive Yard': '🔒', 'Captive Market': '🏷️', "Broker's Hall": '💼',
  'War Room': '🧭', Arsenal: '🛡️', Inn: '🏨', Reliquary: '🏺', 'Training Ground': '🎯', 'Training Pit': '🥊', Market: '🛒', 'Contracts Office': '📋', Warehouse: '📦', Embassy: '🏳️',
};
/** A building's glyph ('' for one with none). */
export const buildingGlyph = (name: string): string => BUILDING_GLYPH[name] ?? '';
export const RUNG_GLYPH: Record<string, string> = { recruit: '🧑', captive: '⛓️', relic: '🏺', relicUnknown: '🏺', gold: '🪙', item: '🧪', box: '🎁' }; // D-0976: a consumable rung
/**
 * D-1119: a battle item's glyph (data/battleItems ids): the quest player's item pop and squad strip, the text UI's item lines. The T1 and
 * T2 items and the T4 ones their own; a T3 family its good's (coatings acid, charms, ward scrolls magic scrolls, bombs).
 */
const ITEM_OWN: Record<string, string> = {
  rope: '🪢', whetstone: '🪨', jack: '🦺', map: '🗺️', draught: '🧪', salts: '🧂',
  'turn-undead': '☀️', melting: '🔥', incense: '🪔', smoke: '💨',
};
const ITEM_FAMILY: Record<string, string> = { acid: '🧫', charms: '🧿', 'magic scrolls': '📜', bombs: '💣' };
export const itemGlyph = (id: string): string => ITEM_OWN[id] ?? ITEM_FAMILY[BATTLE_ITEM[id]?.goods[0] ?? ''] ?? '🎒';

/** The icon tile's group (its border colour and shape in the GUI): skill (blue circle), battle (red circle), trait (rose rounded square), found quality (teal square), relic Type (brass dashed square), base star (gold double ring). */
export type IconShape = 'skill' | 'battle' | 'trait' | 'quality' | 'type' | 'base' | 'who' | 'none';
/** D-0844: who can take a Job, one icon a kind (the Roster's Mercs and Thralls tabs use the same two). */
export const WHO_GLYPH = { merc: '🧑', thrall: '⛓' } as const;

/** A skill's glyph (work, battle or a relic Skill umbrella). */
export const skillGlyph = (name: string): string => BATTLE_GLYPH[name] ?? SKILL_GLYPH[name] ?? '❔';
/** A trait's glyph: race, gender, its own, else its kind's. */
export function traitGlyph(kind: string, name: string): string {
  if (kind === 'race') return RACE_GLYPH[name.toLowerCase()] ?? TRAIT_KIND_GLYPH.race!;
  if (kind === 'gender') return GENDER_GLYPH[name.toLowerCase()] ?? TRAIT_KIND_GLYPH.gender!;
  return TRAIT_GLYPH[name] ?? TRAIT_KIND_GLYPH[kind] ?? '•';
}
/** A relic quality's glyph by its group (Element, Style, Attribute, Skill). */
/** D-1096 (relics.md section 1): the Value quality's glyph. */
export const VALUE_GLYPH = '💰';
export function qualityGlyph(group: string, value: string): string {
  if (group === 'Element') return ELEMENT_GLYPH[value] ?? '❔';
  if (group === 'Style') return STYLE_GLYPH[value] ?? '❔';
  if (group === 'Attribute') return ATTR_GLYPH[value] ?? '❔';
  if (group === 'Value') return VALUE_GLYPH; // D-1096: the Value quality
  return skillGlyph(value);
}

/** Every name the registry covers, by the lists the game deals from (a test checks each has its own glyph). */
export const ICON_SETS: { label: string; shape: IconShape; names: readonly string[]; glyph: (n: string) => string }[] = [
  { label: 'Skills', shape: 'skill', names: WORK_SKILLS, glyph: skillGlyph },
  { label: 'Battle skills', shape: 'battle', names: BATTLE_SKILLS, glyph: skillGlyph },
  { label: 'Relic Skill leanings', shape: 'skill', names: ['Combat', 'Magic'], glyph: skillGlyph },
  { label: 'Race', shape: 'trait', names: RACES, glyph: n => traitGlyph('race', n) },
  { label: 'Gender', shape: 'trait', names: GENDERS, glyph: n => traitGlyph('gender', n) },
  { label: 'Body type', shape: 'trait', names: BODY_TYPES, glyph: n => traitGlyph('build', n) },
  { label: 'Body traits', shape: 'trait', names: [...BODY_AXES.flat().filter(n => n !== 'Handsome' && n !== 'Ugly'), ...SIZE_TRAITS, 'Handsome', 'Very Handsome', 'Beautiful', 'Very Beautiful', 'Ugly', 'Very Ugly'], glyph: n => traitGlyph('body', n) },
  { label: 'Marks', shape: 'trait', names: MARKS, glyph: n => traitGlyph('mark', n) },
  { label: 'Personality', shape: 'trait', names: PERSONALITY_PAIRS.flat(), glyph: n => traitGlyph('personality', n) },
  { label: 'Mood', shape: 'trait', names: MOODS, glyph: n => traitGlyph('mood', n) },
  { label: 'Relic Type', shape: 'type', names: RELIC_TYPES, glyph: n => TYPE_GLYPH[n] ?? '❔' },
  { label: 'Element', shape: 'quality', names: ELEMENTS, glyph: n => qualityGlyph('Element', n) },
  { label: 'Style', shape: 'quality', names: STYLES, glyph: n => qualityGlyph('Style', n) },
  { label: 'Attribute', shape: 'quality', names: ATTRS, glyph: n => qualityGlyph('Attribute', n) },
];
