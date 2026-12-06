// Typed access to locations.json (ported by `node scripts/port-locations.mjs` from E-0398's curios/out and input.json and the weather of
// v5/src/web/stage/particles.js; never hand-edit the JSON). D-1103 points 221-249 (the LOCATIONs, rooms and curios), 287-289 (built into v5).
// A LOCATION is one (location type, enemy type) pair: its rooms (each hosting curios of some curio types, fights and/or the boss fight,
// outdoor, sheltered or indoor) and its curios (each holding some prizes and hazards, with 1-4 skills). Images, gitignored, at
// /home/irvan/airaider-assets/locations, served by the GUI at /loc/<dir>/cut/room-<slug>.png and curio-<slug>-closed|open.png (v5/public/loc).

import locJson from './locations.json';
import type { SkillName } from './content';
import { STAND_IN } from './foes';

/** The seven prizes (D-1103 point 215) and six hazards (points 210-217) a curio can hold. */
export type PrizeHold = 'gold' | 'lootbox' | 'recruit' | 'captive' | 'relic' | 'goods' | 'item';
export type HazardKind = 'healing' | 'injure' | 'strengthen' | 'weaken' | 'gate' | 'wound';
export type HoldKind = PrizeHold | HazardKind;
export type RoomHost = 'curio' | 'fight' | 'boss';
export type RoomCover = 'outdoor' | 'sheltered' | 'indoor';

/** A room of a LOCATION (point 221): `hosts` which nodes it can stage, `curioTypes` the curio types that can stand in it, `cover` point 249. */
export interface Room { name: string; slug: string; hosts: RoomHost[]; curioTypes: string[]; cover: RoomCover }
/** A curio of a LOCATION (points 221-226, 242): its curio type (a label), what it can hold, its skills (the check lean picks one). */
/** `acts` (E-0468, D-1103 point 1158): what a merc does to it with each skill, in words for the quest's AI call ("haggle with the toll keeper"). */
export interface Curio { name: string; slug: string; type: string; holds: HoldKind[]; skills: SkillName[]; size: 'small' | 'medium' | 'large'; form: 'object' | 'person'; acts?: Partial<Record<SkillName, string>> }
/** A LOCATION: `enemy` the enemy type it was designed and painted for, `enemies` every enemy type that can be fought there (that one first,
 *  then E-0404's, D-1103 point 339), `dir` its image folder (`<type slug>/<enemy slug>`, its id); `biome` its world-map biome and `mapLook`
 *  its plain look on the map (D-1103 point 459, E-0408; the world map reads them, D-1125). */
export interface Location { type: string; enemy: string; enemies: string[]; name: string; dir: string; biome: string; mapLook: string; ambienceDir?: string; rooms: Room[]; curios: Curio[] }
/** A location type: the weather kinds it allows (clear among them, point 248) and each enemy type's leaning to it (1-3). */
export interface LocationType { weather: string[]; lean: Record<string, number> }

const L = locJson as unknown as { weather: Record<string, string>; types: Record<string, LocationType>; locations: Location[] };
export const LOCATION_TYPES: Record<string, LocationType> = L.types;
export const LOCATION_TYPE_NAMES: string[] = Object.keys(L.types);
export const LOCATIONS: Location[] = L.locations;
/** The weather kinds in words ("Cold snap"), v5/src/web/stage/particles.js WEATHER's labels. */
export const WEATHER_LABEL: Record<string, string> = L.weather;
const BY = new Map(L.locations.map(l => [`${l.type}|${l.enemy}`, l]));
/** The LOCATION of a (location type, enemy type it was painted for) pair. */
export const locationOf = (type: string, enemy: string): Location | undefined => BY.get(`${type}|${enemy}`);
const BY_DIR = new Map(L.locations.map(l => [l.dir, l]));
/** The LOCATION of an image folder (its id). */
export const locationAt = (dir: string): Location | undefined => BY_DIR.get(dir);
/** D-1103 point 339 (E-0404): the LOCATIONs of a location type where an enemy type can be fought. */
export const locationsFor = (type: string, enemy: string): Location[] => L.locations.filter(l => l.type === type && l.enemies.includes(enemy));
const HOSTED = new Set(L.locations.flatMap(l => l.enemies));
/** D-1218: the enemy type whose LOCATIONs a type is dealt to: its own, else (a new type before its LOCATIONs are drawn) its stand-in's (data/foes STAND_IN). */
export const locationFoe = (enemy: string): string => (HOSTED.has(enemy) ? enemy : STAND_IN[enemy] ?? enemy);
export const PRIZE_HOLDS: PrizeHold[] = ['gold', 'lootbox', 'recruit', 'captive', 'relic', 'goods', 'item'];
export const HAZARD_KINDS: HazardKind[] = ['healing', 'injure', 'strengthen', 'weaken', 'gate', 'wound'];
