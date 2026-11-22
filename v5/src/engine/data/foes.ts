// Typed access to foes.json (ported by `npm run port-data` from docs/design/foe-archetypes.artifact.html; never hand-edit the JSON):
// the foe abilities (AB), the sixteen archetypes (CLS) and the 22 enemy types (TYPES). D-1103 points 89-152; E-0387 build spec 2-3.

import foesJson from './foes.json';
import type { BattleSkill, DamageType, Family } from './content';

/** One part of an ability: its %/s (of the foe's damage a second; an effect's size for an effect part), its worth on the budget. */
export interface AbilityPart { label: string; pct: number | null; worth: number | null }
/** A foe ability (Foe Archetypes section 5): `byArch` the damage part's %/s by archetype where the page gives one each (Mark, Rally); `scale` Berserk's and Execute's 0.9. */
export interface FoeAbility { name: string; rule: string; parts: AbilityPart[]; byArch?: Record<string, number>; scale?: number }
/** An archetype (Foe Archetypes section 2): its class, the ranks it wants (S strong, w weak, - none, ranks 1-4), its HP share, its ability pool. */
export interface Archetype { name: string; cls: BattleSkill; role: string; ranks: string; hp: number; pool: string[]; job: string }
/** An enemy type (section 6, D-1103 points 144-152): its Resist and Weak in the page's words (Storm, Dark), and its lean by archetype (1-3). */
export interface EnemyType { name: string; resist: string | null; weak: string | null; people: boolean; look: string; lean: Record<string, number> }

const F = foesJson as unknown as { abilities: Record<string, FoeAbility>; archetypes: Archetype[]; types: EnemyType[] };
export const FOE_ABILITIES: Record<string, FoeAbility> = F.abilities;
export const ARCHETYPES: Archetype[] = F.archetypes;
export const ARCHETYPE: Record<string, Archetype> = Object.fromEntries(F.archetypes.map(a => [a.name, a]));
export const ENEMY_TYPES: EnemyType[] = F.types;
export const ENEMY_TYPE: Record<string, EnemyType> = Object.fromEntries(F.types.map(t => [t.name, t]));

/** The build spec section 2: the page's element words as the engine's damage types (Storm = Lightning, Dark = Chaos; typeLabel shows them back). */
export const elementType = (w: string | null): DamageType | null => (!w ? null : w === 'Storm' ? 'Lightning' : w === 'Dark' ? 'Chaos' : (w as DamageType));

/**
 * The build spec section 2 (no new images): each type's art is the nearest existing family's sheet. Undead: Skeletons, Ghosts, Vampires;
 * Beast: Beasts, Insects, Dragons, Slimes, Plants, Ogres; Construct: Constructs, Gargoyles; Eldritch: Eldritch, Spirits, Demons; the rest Humanoid (Unknown its own).
 */
const ART: Record<string, Family> = {
  Skeletons: 'Undead', Ghosts: 'Undead', Vampires: 'Undead',
  Beasts: 'Beast', Insects: 'Beast', Dragons: 'Beast', Slimes: 'Beast', Plants: 'Beast', Ogres: 'Beast',
  Constructs: 'Construct', Gargoyles: 'Construct', Eldritch: 'Eldritch', Spirits: 'Eldritch', Demons: 'Eldritch', Unknown: 'Unknown',
};
export const artFamily = (type: string): Family => ART[type] ?? 'Humanoid';

/** A type's name for one foe: "Skeletons" → "Skeleton", "Mermen" → "Merman", "Ensorcelled thralls" → "Ensorcelled thrall" ("Eldritch", "Unknown" as they are). */
export const typeSingular = (type: string): string => (/men$/.test(type) ? type.replace(/men$/, 'man') : /s$/.test(type) ? type.slice(0, -1) : type);
