// D-1125: the scenario's world map (D-1103 points 337-338, 451-464; docs/design/world-map.artifact.html), typed. worldmap.json is
// ported by `node scripts/port-worldmap.mjs` from E-0408's accepted layout (layout-4.json, painted as paint-4-high-v6, point 462) and
// locations.json; never hand-edit it. The painting's 30 x 20 tiles each contain four cells for LOCATIONs. Every cell has its tile's
// biome, and every land cell belongs to one territory: a LOCATION (its `dir`) or a faction home (`home/<faction id>`).

import mapJson from './worldmap.json';
import { FACTION, type FactionDef } from './factions';

/** The 13 land biomes and the two waters (point 453). */
export type Biome = 'plains' | 'forest' | 'jungle' | 'riverlands' | 'savanna' | 'hills' | 'mountains' | 'waterside' | 'marsh' | 'taiga' | 'tundra'
  | 'desert' | 'volcanic' | 'sea' | 'lake';
export interface BiomeDef { name: string; water?: true; up?: string; down?: string }
/** The page's table (point 451; Claude's draft approved in point 464): a land biome but Plains gives the base's `up` gatherer its bonus
 *  and its `down` gatherer its penalty (P.worldMap); only the five gatherers are touched. Sea and Lake cannot be chosen. */
export const BIOMES: Record<Biome, BiomeDef> = {
  plains: { name: 'Plains' },
  forest: { name: 'Forest', up: "Hunter's Lodge", down: 'Mine' },
  jungle: { name: 'Jungle', up: 'Farm', down: 'Pasture' },
  riverlands: { name: 'Riverlands', up: 'Farm', down: "Hunter's Lodge" },
  savanna: { name: 'Savanna', up: "Hunter's Lodge", down: 'Work Yard' },
  hills: { name: 'Hills', up: 'Pasture', down: 'Farm' },
  mountains: { name: 'Mountains', up: 'Mine', down: 'Pasture' },
  waterside: { name: 'Waterside', up: 'Work Yard', down: "Hunter's Lodge" },
  marsh: { name: 'Marsh', up: 'Work Yard', down: 'Farm' },
  taiga: { name: 'Taiga', up: "Hunter's Lodge", down: 'Farm' },
  tundra: { name: 'Tundra', up: 'Pasture', down: 'Farm' },
  desert: { name: 'Desert', up: 'Work Yard', down: 'Farm' },
  volcanic: { name: 'Volcanic', up: 'Mine', down: 'Farm' },
  sea: { name: 'Sea', water: true },
  lake: { name: 'Lake', water: true },
};
/** The five gatherers the biomes touch (the page: "Only the five gatherers are touched"). */
export const GATHERERS = ['Farm', 'Pasture', "Hunter's Lodge", 'Work Yard', 'Mine'] as const;

/** A faction home as the layout placed it: its faction, its cell, biome and compass spot, the painter's landmark line and city size. */
interface HomeRow { id: string; faction: string; people: string; cell: number; biome: Biome; where: string; landmark: string; size: string }
const M = mapJson as unknown as { W: number; H: number; subdivision: number; bio: Biome[]; owner: (string | null)[]; homes: HomeRow[] };
export const MAP_W = M.W, MAP_H = M.H;
export const MAP_SUBDIVISION = M.subdivision, PAINT_W = MAP_W / MAP_SUBDIVISION, PAINT_H = MAP_H / MAP_SUBDIVISION;
/** Each cell's biome, row by row (cell = y × MAP_W + x). */
export const MAP_BIO: readonly Biome[] = M.bio;
/** Each cell's territory as the scenario ships it (before the base takes its cell): a LOCATION's dir, a home's id, null for water. */
export const MAP_OWNER: readonly (string | null)[] = M.owner;

/**
 * D-1125 (points 337, 451, 454): a faction's home, a LOCATION of its own, used only by event quests (never dealt on the weekly board,
 * so it is kept apart from LOCATIONS). Its name is the faction's home (the roster's); its landmark line is the painter's.
 */
export interface FactionHome {
  dir: string; type: 'Faction home'; name: string; faction: FactionDef; biome: Biome;
  cell: number; where: string; landmark: string; size: string;
}
export const FACTION_HOMES: readonly FactionHome[] = M.homes.map(h => {
  const f = FACTION[h.faction];
  if (!f) throw new Error(`worldmap.json: home ${h.id} has no faction`);
  return { dir: h.id, type: 'Faction home', name: f.home, faction: f, biome: h.biome, cell: h.cell, where: h.where, landmark: h.landmark, size: h.size };
});
const HOME_BY_DIR = new Map(FACTION_HOMES.map(h => [h.dir, h]));
/** The home LOCATION at an id (`home/<faction id>`). */
export const homeAt = (dir: string): FactionHome | undefined => HOME_BY_DIR.get(dir);
/** A faction's home LOCATION. */
export const homeOf = (factionId: string): FactionHome | undefined => HOME_BY_DIR.get(`home/${factionId}`);
