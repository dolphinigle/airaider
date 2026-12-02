// D-1125: the world map (docs/design/world-map.artifact.html; D-1103 points 337-338, 451-464). Golden tests: the ported map gives every
// LOCATION a territory on its own biome in one piece; the nine homes link to the factions and stay off the board; the base settles on
// a land cell, the same per seed (exact cells on fixed seeds), and a one-cell territory's LOCATION moves; the base's biome multiplies the
// two gatherers' goods and never their work; each quest's place carries its biome and region; a won quest marks its place.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import type { GameState } from '../src/engine/types';
import { goodsMult, weekTiles, buildingWp } from '../src/engine/base/wp';
import { buildingKey } from '../src/engine/week/views';
import { LOCATIONS } from '../src/engine/data';
import { FACTIONS } from '../src/engine/data/factions';
import { remember } from '../src/engine/chronicle';
import {
  BIOMES, FACTION_HOMES, GATHERERS, MAP_BIO, MAP_OWNER, MAP_W, MAP_H, baseBiomeLine, biomeMult, cellX, cellY, homeOf, isWater, mapLines, mapView,
  ownerAt, placeOf, questPlace, questRoute, regionOf, settleBase, territoryCells, wonPlaces,
} from '../src/engine/world';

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
      .toEqual([30, 20, 370, LOCATIONS.length + FACTION_HOMES.length]);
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
  it('is the same per seed, on a LOCATION\'s land cell at least 3 cells in (exact cells on fixed seeds)', () => {
    const got = [1, 2, 3, 7].map(seed => { const s = newGame({ seed }); return [s.map!.base, MAP_BIO[s.map!.base], s.map!.moved?.loc ?? null, s.map!.moved?.to ?? null]; });
    expect(got).toEqual([
      [438, 'waterside', 'otherworld/slimes', 444],
      [224, 'volcanic', null, null],
      [159, 'riverlands', 'settlement/inquisitors', 165],
      [217, 'plains', 'sanctum/inquisitors', 187],
    ]);
    for (let seed = 1; seed <= 60; seed++) {
      const m = settleBase(seed), c = m.base;
      expect(settleBase(seed)).toEqual(m);
      expect(isWater(c)).toBe(false);
      expect(MAP_OWNER[c]!.startsWith('home/')).toBe(false);
      expect(Math.min(cellX(c), cellY(c), MAP_W - 1 - cellX(c), MAP_H - 1 - cellY(c))).toBeGreaterThanOrEqual(3);
    }
  });

  it('takes its cell from its territory; a one-cell territory moves its LOCATION to a cell of its biome that leaves the donor in one piece', () => {
    const s = newGame({ seed: 1 }), m = s.map!;
    expect(ownerAt(s, m.base)).toBe('base');
    expect(MAP_OWNER[m.base]).toBe('otherworld/slimes'); // its only cell
    expect(territoryCells(s, 'otherworld/slimes')).toEqual([444]);
    expect(MAP_BIO[444]).toBe(LOCATIONS.find(l => l.dir === 'otherworld/slimes')!.biome);
    const donor = territoryCells(s, 'waterside/slimes');
    expect(donor.includes(444)).toBe(false);
    expect(onePiece(donor)).toBe(true);
    // every LOCATION still has a cell in this game
    expect(LOCATIONS.every(l => territoryCells(s, l.dir).length > 0)).toBe(true);
    // the draw comes from the seed, not s.rng: two games of one seed start with the same rng words
    expect(newGame({ seed: 1 }).rng).toEqual(s.rng);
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
  it('each quest\'s place carries its LOCATION\'s biome and its region (seed 1\'s first board)', () => {
    const s = newGame({ seed: 1 });
    expect(s.quest.board.map(q => { const p = questPlace(s, q)!; return [p.name, p.biome, p.region, p.cell]; })).toEqual([
      // D-1219: seed 1's first board moved with the enemy deal's weights (the 36 types); D-1185, D-1179, D-1136 before it
      ["The old gods' shrine", 'forest', 'east', 232],
      ['The dig site', 'desert', 'centre', 409],
      ['The hijacked cathedral', 'plains', 'north-west', 128],
    ]);
    for (const q of s.quest.board) expect(questPlace(s, q)!.biome).toBe(LOCATIONS.find(l => l.dir === q.place.dir)!.biome);
  });

  it('a won quest marks its place (the chronicle\'s quest_won entries), and the text map lists it', () => {
    const s = newGame({ seed: 1 }), dir = 'ruins/ensorcelled-thralls'; // D-1219: a place on seed 1's first board
    remember(s, { kind: 'quest_won', people: [], place: dir, about: { ref: 'q1', name: 'Test', difficulty: 'easy' } });
    remember(s, { kind: 'quest_won', people: [], place: dir, about: { ref: 'q2', name: 'Test', difficulty: 'easy' } });
    expect(wonPlaces(s)).toEqual({ [dir]: 2 });
    expect(mapView(s).quests.find(q => q.id === dir)?.won).toBe(2);
    const text = mapLines(s);
    expect(text[0]).toBe('World map (a picture in the GUI, the quest board\'s background; distance never matters). Base: Waterside (Work Yard +10%, Hunter\'s Lodge −10% goods), at the south (cell 19, 15).');
    expect(text.some(l => l.includes('The dig site (centre, Desert; north-east of the base, 10 leagues) · won here 2×'))).toBe(true);
    expect(placeOf(s, 'home/horde')).toMatchObject({ name: 'The war camp, always on the move', biome: 'savanna', region: 'south-west' });
  });

  it('D-1146: each quest\'s way from the base in words: eight winds and leagues, ten a cell (display only)', () => {
    const s = newGame({ seed: 1 }); // the base at cell (19, 15), 0-based (18, 14)
    expect(s.quest.board.map(q => questRoute(s, q)!.line)).toEqual([
      "The old gods' shrine · north-east of the base, 80 leagues · Forest", // D-1219: seed 1's board moved
      'The dig site · north-east of the base, 10 leagues · Desert',
      'The hijacked cathedral · north-west of the base, 140 leagues · Plains',
    ]);
  });
});
