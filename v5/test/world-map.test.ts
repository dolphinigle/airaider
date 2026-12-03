// D-1125: the world map (docs/design/world-map.artifact.html; D-1103 points 337-338, 451-464). Golden tests: the ported map gives every
// LOCATION a territory on its own biome in one piece; the nine homes link to the factions and stay off the board; the base settles on
// a land cell in the same painted tile per seed, and a one-cell territory's LOCATION moves; the base's biome multiplies the
// two gatherers' goods and never their work; each quest's place carries its biome and region; a won quest marks its place.
import { describe, expect, it } from 'vitest';
import layout from '../../experiments/E-0408-world-map-painting-trial-gpt-image-2-5-sunburst-paints-over-/layout-4.json';
import { newGame } from '../src/engine';
import type { GameState } from '../src/engine/types';
import { goodsMult, weekTiles, buildingWp } from '../src/engine/base/wp';
import { buildingKey } from '../src/engine/week/views';
import { LOCATIONS } from '../src/engine/data';
import { FACTIONS } from '../src/engine/data/factions';
import { remember } from '../src/engine/chronicle';
import { hash } from '../src/engine/util';
import {
  BIOMES, FACTION_HOMES, FACTION_LAND, GATHERERS, MAP_BIO, MAP_OWNER, MAP_W, MAP_H, PAINT_W, PAINT_H, REGIONS, baseBiomeLine, biomeMult, cellX, cellY, homeOf, isWater, mapLines, mapView,
  ownerAt, paintedTile, placeOf, questPlace, questRoute, regionOf, settleBase, territoryCells, wonPlaces,
} from '../src/engine/world';

const homeTiles = new Map(layout.terr.flatMap(t => t.home ? t.cells.map(c => [c, t.home] as const) : []));
const water = (b: string): boolean => b === 'sea' || b === 'lake';
const nb4 = (c: number): number[] => [c - 1, c + 1, c - MAP_W, c + MAP_W].filter(j => j >= 0 && j < MAP_W * MAP_H && (Math.abs(cellX(j) - cellX(c)) + Math.abs(cellY(j) - cellY(c)) === 1));
const onePiece = (cells: number[]): boolean => {
  const left = new Set(cells), q = [cells[0]!]; left.delete(cells[0]!);
  for (let k = 0; k < q.length; k++) for (const j of nb4(q[k]!)) if (left.has(j)) { left.delete(j); q.push(j); }
  return left.size === 0;
};
/** A seed-1 game with its base moved to the first cell of a biome (no LOCATION moved), and one worker in the Work Yard. */
function baseOn(biome: string): GameState {
  const s = newGame({ seed: 1 });
  s.map = { base: MAP_BIO.findIndex(b => b === biome), moved: null };
  s.base.buildings['Work Yard']!.jobs[0]!.workers = [s.roster.mercs[0]!.id];
  return s;
}

/** Fixed cases for the map reads, since adding LOCATIONs changes the dealt board. */
function mapBoard(): GameState {
  const s = newGame({ seed: 1 });
  const card = s.quest.board[0]!;
  s.quest.board = ['ruins/spirits', 'ruins/ensorcelled-thralls', 'sanctum/cultists'].map(dir => {
    const l = LOCATIONS.find(l => l.dir === dir)!;
    return {
      ...card, id: dir, title: `Hunt at ${l.name}`, foeType: 'Gargoyles',
      place: { dir, location: l.name, locationType: l.type, weather: 'clear', hour: 12 },
    };
  });
  return s;
}

describe('D-1125: the ported map', () => {
  it('every LOCATION has at least one cell, every cell of its territory on its own biome, in one piece', () => {
    for (const l of LOCATIONS) {
      const cells = MAP_OWNER.flatMap((o, c) => (o === l.dir ? [c] : []));
      expect(cells.length, l.dir).toBeGreaterThan(0);
      expect(cells.every(c => MAP_BIO[c] === l.biome), l.dir).toBe(true);
      expect(onePiece(cells), l.dir).toBe(true);
    }
    // every land cell is owned, no water cell is
    expect(MAP_BIO.every((_, c) => (isWater(c) ? MAP_OWNER[c] === null : MAP_OWNER[c] !== null))).toBe(true);
    expect([MAP_W, MAP_H, MAP_BIO.filter((_, c) => !isWater(c)).length, new Set(MAP_OWNER.filter(Boolean)).size])
      .toEqual([60, 40, 1480, LOCATIONS.length + FACTION_HOMES.length]);
  });

  it('keeps the painting’s original biomes, coastlines, home footprints and faction tint', () => {
    expect([PAINT_W, PAINT_H]).toEqual([layout.W, layout.H]);
    const homes = new Map(layout.homes.map((h, i) => [h.name, FACTION_HOMES[i]!]));
    expect(MAP_BIO.filter((b, c) => b !== layout.bio[paintedTile(c)])).toEqual([]);
    expect(MAP_OWNER.filter((o, c) => {
      const home = homeTiles.get(paintedTile(c));
      return (o?.startsWith('home/') ? o : undefined) !== (home ? homes.get(home)?.dir : undefined);
    })).toEqual([]);
    expect(FACTION_LAND).toEqual(layout.bio.map((b, tile) => {
      if (water(b)) return null;
      const distance = (c: number): number => Math.hypot(c % layout.W - tile % layout.W, Math.floor(c / layout.W) - Math.floor(tile / layout.W));
      const nearest = [...layout.homes].sort((a, b) => distance(a.cell) - distance(b.cell))[0]!;
      return distance(nearest.cell) <= 3.5 ? homes.get(nearest.name)!.faction.id : null;
    }));
  });

  it('the nine homes link to the factions, one each, at their compass spot, and are never board LOCATIONs', () => {
    expect(FACTION_HOMES.map(h => h.faction.id).sort()).toEqual(FACTIONS.map(f => f.id).sort());
    for (const f of FACTIONS) {
      const h = homeOf(f.id)!;
      expect(h.name).toBe(f.home);
      expect(MAP_BIO[h.cell]).toBe(h.biome);
      expect(MAP_OWNER[h.cell]).toBe(h.dir);
      expect(regionOf(h.cell)).toBe(h.where);
      expect(LOCATIONS.some(l => l.dir === h.dir)).toBe(false);
    }
    expect(homeOf('woods')).toMatchObject({ dir: 'home/woods', biome: 'forest', where: 'north-east', landmark: 'a city of pale towers grown into giant trees' });
  });
});

describe('D-1125: the base spot', () => {
  it('hashes to the same painted tile per seed and can take a cell at all 276 original landing tiles', () => {
    const candidates = layout.bio.flatMap((b, c) => {
      const x = c % layout.W, y = Math.floor(c / layout.W);
      return !water(b) && !homeTiles.has(c) && Math.min(x, y, layout.W - 1 - x, layout.H - 1 - y) >= 3 ? [c] : [];
    });
    expect(candidates).toHaveLength(276);
    const seen = new Set<number>();
    const s = newGame({ seed: 1 });
    for (let seed = 1; seed <= 4096 && seen.size < candidates.length; seed++) {
      const tile = candidates[hash(`${seed}:map:base`) % candidates.length]!;
      if (seen.has(tile)) continue;
      seen.add(tile);
      const m = settleBase(seed), c = m.base;
      expect(settleBase(seed)).toEqual(m);
      expect(paintedTile(c)).toBe(tile);
      expect(MAP_BIO[c]).toBe(layout.bio[tile]);
      const x = tile % layout.W, y = Math.floor(tile / layout.W);
      expect(regionOf(c)).toBe(REGIONS[Math.floor(y * 3 / layout.H) * 3 + Math.floor(x * 3 / layout.W)]);
      expect(isWater(c)).toBe(false);
      const loc = MAP_OWNER[c]!;
      expect(loc.startsWith('home/')).toBe(false);
      s.map = m;
      expect(ownerAt(s, c)).toBe('base');
      const rest = territoryCells(s, loc);
      expect(rest).not.toContain(c);
      expect(rest.length).toBeGreaterThan(0);
      expect(rest.every(c => MAP_BIO[c] === MAP_BIO[m.base])).toBe(true);
      expect(onePiece(rest)).toBe(true);
      if (m.moved) expect(onePiece(territoryCells(s, m.moved.from))).toBe(true);
    }
    expect(seen.size).toBe(candidates.length);
  });

  it('moves a singleton to a donor of the same biome when the base takes its cell', () => {
    const seed = Array.from({ length: 4096 }, (_, i) => i + 1).find(seed => settleBase(seed).moved);
    expect(seed).toBeDefined();
    const s = newGame({ seed: seed! }), m = s.map!;
    const { loc, to, from } = m.moved!;
    expect(MAP_OWNER.filter(o => o === loc)).toHaveLength(1);
    expect(territoryCells(s, loc)).toEqual([to]);
    expect(MAP_BIO[to]).toBe(MAP_BIO[m.base]);
    expect(MAP_OWNER[to]).toBe(from);
    expect(territoryCells(s, from)).not.toContain(to);
    expect(LOCATIONS.every(l => territoryCells(s, l.dir).length > 0)).toBe(true);
  });
});

describe('D-1125: the biome effect', () => {
  it('the table: 13 land biomes, Plains none, the others +10% on one gatherer and −10% on another', () => {
    const land = Object.entries(BIOMES).filter(([, b]) => !b.water);
    expect(land.length).toBe(13);
    for (const [k, b] of land) if (k !== 'plains') expect([GATHERERS.includes(b.up as never), GATHERERS.includes(b.down as never), b.up !== b.down]).toEqual([true, true, true]);
    expect(BIOMES.plains.up).toBeUndefined();
  });

  it('multiplies the two gatherers\' goods (Forest: Hunter\'s Lodge x1.1, Mine x0.9) and nothing else', () => {
    const s = baseOn('forest');
    expect(GATHERERS.map(g => biomeMult(s, g))).toEqual([1, 1, 1.1, 1, 0.9]);
    expect(biomeMult(s, 'Embassy')).toBe(1);
    expect(baseBiomeLine(s)).toBe("Base: Forest (Hunter's Lodge +10%, Mine −10% goods)");
    expect(baseBiomeLine(baseOn('plains'))).toBe('Base: Plains (no effect)');
  });

  it('Waterside makes the Work Yard\'s goods x1.1, Savanna x0.9; its work output stays; the "why" is on the card', () => {
    const pl = baseOn('plains'), ws = baseOn('waterside'), sv = baseOn('savanna');
    const eff = [pl, ws, sv].map(s => weekTiles(s, 'Work Yard').eff);
    expect(eff[1]! / eff[0]!).toBeCloseTo(1.1, 9);
    expect(eff[2]! / eff[0]!).toBeCloseTo(0.9, 9);
    expect([pl, ws, sv].map(s => goodsMult(s, 'Work Yard'))).toEqual([1, 1.1, 0.9]);
    expect(buildingWp(ws, 'Work Yard').wp).toBe(buildingWp(pl, 'Work Yard').wp); // the Output event's rule: goods, never the work output
    const made = [pl, ws].map(s => Object.values(weekTiles(s, 'Work Yard').plan!.made).reduce((a, n) => a + n, 0));
    expect(made[1]! / made[0]!).toBeCloseTo(1.1, 6);
    expect(buildingKey(ws, 'Work Yard').goodsWhy).toBe("×1.10 goods: the base's biome, Waterside (Work Yard +10%)");
    expect(buildingKey(ws, 'Work Yard').tip).toContain("×1.10 goods: the base's biome, Waterside (Work Yard +10%)");
    expect(buildingKey(pl, 'Work Yard').goodsWhy).toBeUndefined();
  });
});

describe('D-1125: places on the map', () => {
  it('each quest pin belongs to its LOCATION and carries its name, biome and compass region', () => {
    const s = mapBoard();
    const places = s.quest.board.map(q => {
      const p = questPlace(s, q)!;
      expect(p.id).toBe(q.place.dir);
      expect(ownerAt(s, p.cell)).toBe(q.place.dir);
      expect(MAP_BIO[p.cell]).toBe(p.biome);
      return [p.name, p.biome, p.region, paintedTile(p.cell)];
    });
    expect(places).toEqual([
      ["The old gods' shrine", 'forest', 'east', 232],
      ['The dig site', 'desert', 'centre', 409],
      ['The hijacked cathedral', 'plains', 'north-west', 128],
    ]);
  });

  it('a won quest marks its place (the chronicle\'s quest_won entries), and the text map lists it', () => {
    const s = mapBoard(), dir = 'ruins/ensorcelled-thralls';
    remember(s, { kind: 'quest_won', people: [], place: dir, about: { ref: 'q1', name: 'Test', difficulty: 'easy' } });
    remember(s, { kind: 'quest_won', people: [], place: dir, about: { ref: 'q2', name: 'Test', difficulty: 'easy' } });
    expect(wonPlaces(s)).toEqual({ [dir]: 2 });
    expect(mapView(s).quests.find(q => q.id === dir)?.won).toBe(2);
    const text = mapLines(s);
    expect(text[0]).toBe('World map (a picture in the GUI, the quest board\'s background; distance never matters). Base: Waterside (Work Yard +10%, Hunter\'s Lodge −10% goods), at the south (cell 19, 15).');
    expect(text.some(l => l.includes('The dig site (centre, Desert; north-east of the base, 10 leagues) · won here 2×'))).toBe(true);
    expect(placeOf(s, 'home/horde')).toMatchObject({ name: 'The war camp, always on the move', biome: 'savanna', region: 'south-west' });
  });

  it('D-1146: quest routes show a compass direction and ten leagues per painted tile', () => {
    const s = mapBoard(); // seed 1 keeps the base in painted tile (19, 15)
    const routes = s.quest.board.map(q => questRoute(s, q)!);
    expect(routes.map(r => [r.dir, r.leagues])).toEqual([
      ['north-east', 80],
      ['north-east', 10],
      ['north-west', 140],
    ]);
    expect(routes.map(r => r.line)).toEqual([
      "The old gods' shrine · north-east of the base, 80 leagues · Forest",
      'The dig site · north-east of the base, 10 leagues · Desert',
      'The hijacked cathedral · north-west of the base, 140 leagues · Plains',
    ]);
  });
});
