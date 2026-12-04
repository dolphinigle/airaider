// D-1122: the factions' pure keys, readable from any system without an import cycle (base/tree.ts, base/tiles.ts and base/rules.ts
// read them): the Embassy's name, each faction's favour key (favour is a good in `s.stock`, D-1103 points 351, 356), the T5 node and
// the blueprints. No rules here; engine/factions/index.ts holds them.

import { P } from '../params';
import { FACTION, FACTIONS, type FactionDef } from '../data/factions';
import type { GameState } from '../types';

/** D-1103 points 351, 364: the Embassy, the building whose tiles make favour; building it opens factions (D-0799). */
export const EMBASSY: string = P.factions.building;
/** A faction's favour as its good's key in `s.stock` ("Elven Woods favour"); never an Inventory or Stock line (point 356). */
export const favourKey = (f: FactionDef | string): string => `${typeof f === 'string' ? FACTION[f]?.name ?? f : f.name} favour`;
export const FAVOUR_KEYS: readonly string[] = FACTIONS.map(f => favourKey(f));
const KEYS = new Set(FAVOUR_KEYS);
/** Is a stock key a faction's favour (shown as favour, decayed by the ladder, never by goods' decay)? */
export const isFavourKey = (good: string): boolean => KEYS.has(good);
export const factionOfKey = (good: string): FactionDef | undefined => FACTIONS.find(f => favourKey(f) === good);
/** Factions are open once the Embassy stands (point 349: before it everything is "no faction"). */
export const factionsOpen = (s: GameState): boolean => !!s.base.buildings[EMBASSY];

/** D-1103 point 368: every building's one T5 upgrade (+10% Effectiveness flat), behind its blueprint. */
export const T5_NODE = 'special:T5';
/** Blueprint keys (point 385: a race's search; point 368: a building's T5 upgrade). */
export const raceBlueprint = (race: string): string => `race:${race}`;
export const t5Blueprint = (building: string): string => `t5:${building}`;
/** D-1103 point 974: a need building's Lavish servings (its goods' spending level 4), bought at T4 behind its blueprint. */
export const liftBlueprint = (building: string): string => `lift:${building}`;
export const hasBlueprint = (s: GameState, key: string): boolean => !!s.factions?.blueprints.includes(key);
/** Point 385: a race the Kin notices may tick: its free search upgrade clicked (it needs the race's blueprint). */
export const raceSearched = (s: GameState, race: string): boolean => !!s.factions?.searches.includes(race);
