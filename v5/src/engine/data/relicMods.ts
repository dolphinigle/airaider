// engine/data/relicMods: the relic mod pool (D-1236, D-1237; D-1103 points 985-994; docs/design/relics.md). Every effect a relic has is a
// rolled mod; each (mod, star) is one entry, nine a mod at half stars (Damage and HP from 3★). Sizes and gates: P.relic.mods.
// Pure data: no state, no rng.

import { ALL_SKILLS, ATTRS, PASSIVE_MODS, type Attr, type SkillName } from './content';

export type RelicModKind = 'skill' | 'attr' | 'building' | 'damage' | 'hp' | 'morale' | 'thrifty';

/** One mod: its id (`skill:Melee`, `attr:STR`, `building:Smithy`, `damage`, `hp`, `morale`, `thrifty`), kind, name and what it acts on. */
export interface RelicModDef { id: string; kind: RelicModKind; name: string; skill?: SkillName; attr?: Attr; building?: string }

/** The buildings a building mod can name: every one with Effectiveness and a worker Job (test/relic-mods.test.ts holds the list to that; a
 *  staffless one has no work of the unit's own to raise). D-1103 point 2147; D-1237 had the first row only, the 16 gatherers and workshops. */
export const RELIC_MOD_BUILDINGS = [
  'Farm', 'Pasture', "Hunter's Lodge", 'Work Yard', 'Mine', 'Workshop', 'Tailor', 'Smithy', 'Alchemy Lab', 'Apothecary', 'Kitchen', 'Brewery', 'Shrine', 'Mage Tower', 'Scriptorium', 'Atelier',
  'Embassy', 'Mess Hall', 'Tavern', 'Bathhouse', 'Laundry', 'Infirmary', 'Common Room', 'Dormitory',
  'Library', 'Colosseum', 'Salon', 'Tournament Grounds', 'Museum', 'Garden', 'Zoo', 'Guild Hall', 'Armory', 'Port',
  'Torture Chamber', 'Pillory Hall', 'Watchtower', 'Captive Market', "Broker's Hall", 'Inn', 'Training Ground', 'Training Pit',
] as const;

const ATTR_MOD_NAME = Object.fromEntries(Object.entries(PASSIVE_MODS).map(([n, a]) => [a, n])) as Record<Attr, string>; // D-1237: named after the fight's passive mods

/** D-1237: the 72 mods: 21 skills, 5 attributes, 42 buildings, Damage, HP, Morale, Thrifty. */
export const RELIC_MODS: readonly RelicModDef[] = [
  ...ALL_SKILLS.map(k => ({ id: `skill:${k}`, kind: 'skill' as const, name: k, skill: k })),
  ...ATTRS.map(a => ({ id: `attr:${a}`, kind: 'attr' as const, name: ATTR_MOD_NAME[a], attr: a })),
  ...RELIC_MOD_BUILDINGS.map(b => ({ id: `building:${b}`, kind: 'building' as const, name: b, building: b })),
  { id: 'damage', kind: 'damage', name: 'Damage' },
  { id: 'hp', kind: 'hp', name: 'HP' },
  { id: 'morale', kind: 'morale', name: 'Morale' },
  { id: 'thrifty', kind: 'thrifty', name: 'Thrifty' },
];
export const RELIC_MOD: Readonly<Record<string, RelicModDef>> = Object.fromEntries(RELIC_MODS.map(m => [m.id, m]));
/** The half stars a relic, an entry and an orb take. */
export const HALF_STARS = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5] as const;
