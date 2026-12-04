// engine/data/relicMods: the relic mod pool (D-1236, D-1237; D-1103 points 985-994; docs/design/relics.md). Every effect a relic has is a
// rolled mod; each (mod, star) is one entry, nine a mod at half stars (Damage and HP from 3★). Sizes and gates: P.relic.mods.
// Pure data: no state, no rng.

import { ALL_SKILLS, ATTRS, PASSIVE_MODS, type Attr, type SkillName } from './content';

export type RelicModKind = 'skill' | 'attr' | 'building' | 'damage' | 'hp' | 'morale' | 'thrifty';

/** One mod: its id (`skill:Melee`, `attr:STR`, `building:Smithy`, `damage`, `hp`, `morale`, `thrifty`), kind, name and what it acts on. */
export interface RelicModDef { id: string; kind: RelicModKind; name: string; skill?: SkillName; attr?: Attr; building?: string }

/** D-1237: the 16 production buildings (the gatherers and the workshops) a building mod can name. */
export const RELIC_MOD_BUILDINGS = ['Farm', 'Pasture', "Hunter's Lodge", 'Work Yard', 'Mine', 'Workshop', 'Tailor', 'Smithy', 'Alchemy Lab', 'Apothecary', 'Kitchen', 'Brewery', 'Shrine', 'Laboratory', 'Scriptorium', 'Atelier'] as const;

const ATTR_MOD_NAME = Object.fromEntries(Object.entries(PASSIVE_MODS).map(([n, a]) => [a, n])) as Record<Attr, string>; // D-1237: named after the fight's passive mods

/** D-1237: the 46 mods (D-1238: the decision's 58 was a miscount): 21 skills, 5 attributes, 16 production buildings, Damage, HP, Morale, Thrifty. */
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
