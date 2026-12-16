// engine/world/map.ts: the world map's pure reads (D-1125; docs/design/world-map.artifact.html; D-1103 points 337-338, 451-464). It
// imports data and params only, so the base (wp.ts) can read the biome effect without a cycle. The scenario's map is static
// (data/worldmap.ts); a game's MapState only says where the base settled and which LOCATION moved for it.

import { companyName } from '../names/company';
import { P } from '../params';
import { BIOMES, FACTION_HOMES, MAP_BIO, MAP_H, MAP_OWNER, MAP_SUBDIVISION, MAP_W, PAINT_H, PAINT_W, homeAt, type Biome } from '../data/worldmap';
import { locationAt } from '../data/locations';
import type { GameState, MapState } from '../types';
import { hash } from '../util';

export const cellX = (c: number): number => c % MAP_W;
export const cellY = (c: number): number => Math.floor(c / MAP_W);
const tileX = (c: number): number => Math.floor(cellX(c) / MAP_SUBDIVISION);
const tileY = (c: number): number => Math.floor(cellY(c) / MAP_SUBDIVISION);
/** The original painted tile that contains a cell. */
export const paintedTile = (c: number): number => tileY(c) * PAINT_W + tileX(c);
const firstCell = (tile: number): number => (tile % PAINT_W + Math.floor(tile / PAINT_W) * MAP_W) * MAP_SUBDIVISION;
const nb4 = (c: number): number[] => {
  const x = cellX(c), y = cellY(c), o: number[] = [];
  if (x > 0) o.push(c - 1); if (x < MAP_W - 1) o.push(c + 1); if (y > 0) o.push(c - MAP_W); if (y < MAP_H - 1) o.push(c + MAP_W);
  return o;
};
const dist = (a: number, b: number): number => Math.hypot(cellX(a) - cellX(b), cellY(a) - cellY(b));
export const isWater = (c: number): boolean => !!BIOMES[MAP_BIO[c]!]?.water;
/** The cells each territory ships with (before the base settles). */
const STATIC_CELLS = new Map<string, number[]>();
MAP_OWNER.forEach((o, c) => {
  if (!o) return;
  const cells = STATIC_CELLS.get(o);
  if (cells) cells.push(c);
  else STATIC_CELLS.set(o, [c]);
});
/** Are these cells one piece (4-neighbours)? */
function onePiece(cells: readonly number[]): boolean {
  if (!cells.length) return true;
  const left = new Set(cells), q = [cells[0]!];
  left.delete(cells[0]!);
  for (let k = 0; k < q.length; k++) for (const j of nb4(q[k]!)) if (left.has(j)) { left.delete(j); q.push(j); }
  return left.size === 0;
}

const BASE_CANDIDATES = Array.from({ length: PAINT_W * PAINT_H }, (_, tile) => firstCell(tile)).filter(c => {
  const e = P.worldMap.baseEdge, x = tileX(c), y = tileY(c), o = MAP_OWNER[c];
  return o && !homeAt(o) && x >= e && y >= e && x < PAINT_W - e && y < PAINT_H - e;
});
const TILE_OFFSETS = Array.from({ length: MAP_SUBDIVISION ** 2 }, (_, i) => i % MAP_SUBDIVISION + Math.floor(i / MAP_SUBDIVISION) * MAP_W);

/** The nearest same-biome cell that a territory can spare without splitting. */
function donor(base: number, loc: string): MapState['moved'] {
  const spare: { c: number; from: string; d: number }[] = [];
  for (const [id, cells] of STATIC_CELLS) {
    if (id === loc || homeAt(id) || cells.length < 2) continue;
    for (const c of cells) if (MAP_BIO[c] === MAP_BIO[base]) spare.push({ c, from: id, d: dist(c, base) });
  }
  spare.sort((a, b) => a.d - b.d || a.c - b.c);
  const k = spare.find(x => onePiece(STATIC_CELLS.get(x.from)!.filter(c => c !== x.c)));
  return k ? { loc, to: k.c, from: k.from } : null;
}

/**
 * D-1125: hash the seed into the original row-major painted tiles, at least P.worldMap.baseEdge in, with no game RNG draw.
 * Settle on the first cell of that tile whose loss leaves a connected territory, relocating a singleton to a same-biome donor.
 */
export function settleBase(seed: number): MapState {
  const first = BASE_CANDIDATES[hash(`${seed}:map:base`) % BASE_CANDIDATES.length]!;
  for (const offset of TILE_OFFSETS) {
    const base = first + offset, loc = MAP_OWNER[base]!;
    const cells = STATIC_CELLS.get(loc)!;
    if (cells.length > 1) {
      if (onePiece(cells.filter(c => c !== base))) return { base, moved: null };
    } else {
      const moved = donor(base, loc);
      if (moved) return { base, moved };
    }
  }
  throw new Error(`No base cell in painted tile ${paintedTile(first)}`);
}

/** The base's cell (null on a state made without a map). */
export const baseCell = (s: GameState): number | null => s.map?.base ?? null;
/** The base's biome (Plains when the state has no map: no effect). */
export const baseBiome = (s: GameState): Biome => (s.map ? MAP_BIO[s.map.base]! : 'plains');

/**
 * D-1125 (point 451; the page's "Biomes: the one effect"): the base's biome on a gatherer's goods: x(1 + P.worldMap.bonus) on its `up`
 * gatherer, x(1 - P.worldMap.penalty) on its `down`, 1 on every other building (Plains none). One multiplier on the goods the tiles
 * make, beside the week's Output event (base/wp.ts goodsMult), never on the building's work output.
 */
export function biomeMult(s: GameState, building: string): number {
  const b = BIOMES[baseBiome(s)];
  return b.up === building ? 1 + P.worldMap.bonus : b.down === building ? 1 - P.worldMap.penalty : 1;
}
const pctText = (x: number): string => `${x >= 0 ? '+' : '−'}${Math.round(Math.abs(x) * 100)}%`;
/** The biome's effect in words: "Hunter's Lodge +10%, Mine −10%", or "no effect". */
export function biomeEffectText(biome: Biome): string {
  const b = BIOMES[biome];
  if (b.water) return 'decoration, cannot be chosen';
  return b.up ? `${b.up} ${pctText(P.worldMap.bonus)}, ${b.down} ${pctText(-P.worldMap.penalty)}` : 'no effect';
}
/** The base's biome and its effect, one line for both UIs' base screens: "Base: Forest (Hunter's Lodge +10%, Mine −10% goods)". */
export function baseBiomeLine(s: GameState): string {
  const b = baseBiome(s), d = BIOMES[b];
  return `Base: ${d.name}${d.up ? ` (${biomeEffectText(b)} goods)` : ' (no effect)'}`;
}
/** The "why" on a gatherer's yield (the building card, its tip and the text card): "×1.10 Forest base (Hunter's Lodge +10%)"; null when the biome does not touch it. */
export function biomeWhy(s: GameState, building: string): string | null {
  const m = biomeMult(s, building);
  return m === 1 ? null : `×${m.toFixed(2)} goods: the base's biome, ${BIOMES[baseBiome(s)].name} (${building} ${pctText(m - 1)})`;
}

// ------------------------------------------------------------ territories (with the base settled)

/** Who owns a cell in this game: 'base', a LOCATION's dir, a home's id, or null (water). */
export function ownerAt(s: GameState, c: number): string | null {
  const m = s.map;
  if (m && c === m.base) return 'base';
  if (m?.moved && c === m.moved.to) return m.moved.loc;
  return MAP_OWNER[c] ?? null;
}
/** A territory's cells in this game (a LOCATION's dir or a home's id). */
export function territoryCells(s: GameState, id: string): number[] {
  const m = s.map, mv = m?.moved;
  if (mv && id === mv.loc) return [mv.to];
  let cells = STATIC_CELLS.get(id) ?? [];
  if (m) cells = cells.filter(c => c !== m.base && c !== mv?.to);
  return cells;
}
/** A territory's middle: its cell nearest its cells' centre (the pin's spot; the page: "the pin sits at the territory's middle"). */
export function middleCell(cells: readonly number[]): number | null {
  if (!cells.length) return null;
  const cx = cells.reduce((a, c) => a + cellX(c), 0) / cells.length, cy = cells.reduce((a, c) => a + cellY(c), 0) / cells.length;
  return [...cells].sort((a, b) => Math.hypot(cellX(a) - cx, cellY(a) - cy) - Math.hypot(cellX(b) - cx, cellY(b) - cy) || a - b)[0]!;
}
export const placeCell = (s: GameState, id: string): number | null => (id === 'base' ? baseCell(s) : middleCell(territoryCells(s, id)));

/** The nine compass regions of the map, thirds across and down (the homes' compass spots, point 454). */
export const REGIONS = ['north-west', 'north', 'north-east', 'west', 'centre', 'east', 'south-west', 'south', 'south-east'] as const;
export type Region = (typeof REGIONS)[number];
/** A cell's compass region. */
export const regionOf = (c: number): Region => REGIONS[Math.floor((tileY(c) * 3) / PAINT_H) * 3 + Math.floor((tileX(c) * 3) / PAINT_W)]!;

/** A place on the map (a LOCATION, a faction home or the base): its name, biome, region and pin cell. */
export interface MapPlace { id: string; name: string; biome: Biome; biomeName: string; region: Region; cell: number }
/** D-1125 (the page's "In v5"; for the events system's regional conditions): a LOCATION's or a home's place in this game; null for an unknown id. */
export function placeOf(s: GameState, id: string): MapPlace | null {
  const home = homeAt(id), loc = home ? null : locationAt(id), cell = placeCell(s, id);
  if ((!home && !loc && id !== 'base') || cell == null) return null;
  const biome: Biome = home ? home.biome : loc ? (loc.biome as Biome) : baseBiome(s);
  return { id, name: home ? home.name : loc ? loc.name : `The base of ${companyName(s)}`, biome, biomeName: BIOMES[biome].name, region: regionOf(cell), cell };
}

/** D-1125: each painted land tile within P.worldMap.landRadius of a home, the nearest home's faction id; null elsewhere. */
export const FACTION_LAND: readonly (string | null)[] = Array.from({ length: PAINT_W * PAINT_H }, (_, tile) => {
  const c = firstCell(tile);
  if (isWater(c)) return null;
  let best: string | null = null, bd = Infinity;
  for (const h of FACTION_HOMES) {
    const d = dist(c, h.cell) / MAP_SUBDIVISION;
    if (d <= P.worldMap.landRadius && d < bd) { bd = d; best = h.faction.id; }
  }
  return best;
});
