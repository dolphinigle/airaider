// Typed access to foes.json (ported by `npm run port-data` from docs/design/foe-archetypes.artifact.html; never hand-edit the JSON):
// the abilities (AB: one set for foes and mercs, R102), the sixteen archetypes (CLS), the mercs' pools by class (MERC) and the 36 enemy
// types (TYPES). D-1103 points 89-166; E-0387 build spec 2-3; D-1109; D-1218 (the 36: 30 on the six-element table, 6 neutral, 9 of them factions').

import foesJson from './foes.json';
import type { BattleSkill, DamageType } from './content';

/** One part of an ability: its %/s (of the foe's damage a second; an effect's size for an effect part), its worth on the budget. */
export interface AbilityPart { label: string; pct: number | null; worth: number | null }
/** An ability (Foe Archetypes section 5; one set for foes and mercs, R102): `byArch` the damage part's %/s by user where the page gives one each
 *  (Mark, Rally, Inspire; the key is the archetype, or `Merc` for a merc); `scale` Berserk's and Execute's 0.9. */
export interface FoeAbility { name: string; rule: string; parts: AbilityPart[]; byArch?: Record<string, number>; scale?: number }
/** An archetype (Foe Archetypes section 2): its class, the ranks it wants (S strong, w weak, - none, ranks 1-4), its HP share, its ability pool. */
export interface Archetype { name: string; cls: BattleSkill; role: string; ranks: string; hp: number; pool: string[]; job: string }
/** An enemy type (section 6, D-1103 points 144-152, D-1218): its Resist and Weak in the page's words (Storm, Dark, Spirit; both null on the six
 *  neutral types), its lean by archetype (1-3), and on the nine faction types `faction`, the race of the faction whose own forces they are. */
export interface EnemyType { name: string; resist: string | null; weak: string | null; people: boolean; look: string; lean: Record<string, number>; faction?: string }

const F = foesJson as unknown as { abilities: Record<string, FoeAbility>; archetypes: Archetype[]; mercPools: Record<BattleSkill, string[]>; types: EnemyType[] };
export const FOE_ABILITIES: Record<string, FoeAbility> = F.abilities;
export const ARCHETYPES: Archetype[] = F.archetypes;
/** D-1103 point 166 (R102): the abilities each merc class is dealt from (its four archetypes' pools, less the designer's cuts). */
export const CLASS_ABILITIES: Record<BattleSkill, string[]> = F.mercPools;
export const ARCHETYPE: Record<string, Archetype> = Object.fromEntries(F.archetypes.map(a => [a.name, a]));
export const ENEMY_TYPES: EnemyType[] = F.types;
export const ENEMY_TYPE: Record<string, EnemyType> = Object.fromEntries(F.types.map(t => [t.name, t]));
/** D-1218, D-1219: the faction type of a race's faction ("northerner" → Northern Jarldom), or undefined. */
export const factionFoeType = (race: string): EnemyType | undefined => F.types.find(t => t.faction === race);
/**
 * D-1218 (Claude's picks): until a type has its own art and LOCATIONs, it borrows an older type's: its shared type sheet (web stage/assets)
 * and the places it is dealt to (data/locations locationFoe). Read only where the type has none of its own.
 */
export const STAND_IN: Record<string, string> = {
  'Western Kingdom': 'Soldiers', 'Northern Jarldom': 'Soldiers', 'Eastern Empire': 'Soldiers', 'Dragon Throne': 'Soldiers', 'Orc Horde': 'Greenskins',
  'Wolfkin Tribes': 'Tribesmen', 'Elven Woods': 'Tribesmen', 'Catfolk Bazaar': 'Bandits', 'Southern Isles': 'Bandits', Slavers: 'Bandits',
  Zombies: 'Skeletons', Devils: 'Demons', Celestials: 'Inquisitors', Golems: 'Gargoyles', Spirits: 'Ghosts',
};
/** The build spec section 2: the page's element words as the engine's damage types (Storm = Lightning, Dark = Chaos; typeLabel shows them back). */
export const elementType = (w: string | null): DamageType | null => (!w ? null : w === 'Storm' ? 'Lightning' : w === 'Dark' ? 'Chaos' : (w as DamageType));

/** A type's name for one foe: "Skeletons" → "Skeleton", "Mermen" → "Merman", "Ensorcelled thralls" → "Ensorcelled thrall" ("Eldritch", "Unknown"
 *  and the faction types, proper names, as they are: "Southern Isles Sniper"). */
export const typeSingular = (type: string): string =>
  ENEMY_TYPE[type]?.faction ? type : /men$/.test(type) ? type.replace(/men$/, 'man') : /s$/.test(type) ? type.slice(0, -1) : type;
