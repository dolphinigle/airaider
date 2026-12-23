// D-1103 point 2165 (the designer: "in the "end week?" screen add a "buy all tiles" for all the missing tiles"): missingTiles counts the
// tiles that would take this week's wasted work; one buyTiles command buys them, as far as the gold goes.
import { describe, expect, it } from 'vitest';
import { missingTiles, newGame, step, tileWastes, type GameState } from '../src/engine';
import { makeBuilding, tilePrice } from '../src/engine/base';
import { endWeekText } from '../src/cli/screens/contracts';

/** Two gatherers, each with one strong worker on its two starting tiles: far more work than tiles. */
function fixture(): GameState {
  const s = newGame({ seed: 4 });
  s.phase = 'plan'; s.screen = { name: 'base' }; s.gold = 1000; s.stock = {}; s.quest.plan = { ...s.quest.plan, quest: null, squad: [] };
  [['Farm', 'Nature'], ['Work Yard', 'Athletics']].forEach(([name, skill], i) => {
    const b = s.base.buildings[name!] = makeBuilding(name!), m = s.roster.mercs[i]!;
    m.level = 15; m.moraleLevel = 20; (m.skills as Record<string, unknown>)[skill!] = { star: 5, level: 12, xp: 0 };
    for (const o of Object.values(s.base.buildings)) for (const j of o.jobs) j.workers = j.workers.filter(w => w !== m.id);
    b.jobs[0]!.workers = [m.id];
  });
  return s;
}

describe('End week: every missing tile at once', () => {
  it('buys each building\'s missing tiles for the gold shown, and no work is wasted after', () => {
    const s = fixture(), wastes = tileWastes(s), miss = missingTiles(s)!;
    expect(wastes.map(w => w.name).sort()).toEqual(['Farm', 'Work Yard']);
    expect(Object.keys(miss.tiles).sort()).toEqual(['Farm', 'Work Yard']);
    expect(miss.n).toBeGreaterThan(2);
    expect([miss.canN, miss.canGold]).toEqual([miss.n, miss.gold]);
    expect(endWeekText(s).join('\n')).toContain('cli tile buyall');
    const r = step(s, { t: 'buyTiles', tiles: miss.tiles });
    expect(r.events.filter(e => e.t === 'error')).toEqual([]);
    expect(r.state.gold).toBe(s.gold - miss.gold);
    for (const [b, n] of Object.entries(miss.tiles)) expect(r.state.base.buildings[b]!.tiles).toHaveLength(s.base.buildings[b]!.tiles.length + n);
    expect(tileWastes(r.state)).toEqual([]);
    expect(missingTiles(r.state)).toBeNull();
  });
  it('with too little gold it buys as far as the gold goes; with none it is refused', () => {
    const s = fixture(), full = missingTiles(s)!;
    s.gold = tilePrice(s.base.buildings.Farm!) + 1;
    const miss = missingTiles({ ...s })!;
    expect(miss.n).toBe(full.n); expect(miss.canN).toBe(1);
    const r = step(s, { t: 'buyTiles', tiles: miss.tiles });
    expect(r.state.gold).toBe(s.gold - miss.canGold);
    const poor = { ...s, gold: 0 };
    expect(missingTiles(poor)!.canN).toBe(0);
    expect(step(poor, { t: 'buyTiles', tiles: miss.tiles }).events.some(e => e.t === 'error')).toBe(true);
  });
  it('a building whose new tiles would skip too (its good at its target) is left out: it wants repainting', () => {
    const s = fixture(), farm = s.base.buildings.Farm!;
    farm.tiles = farm.tiles.map(() => farm.tiles[0]!);
    s.stock.vegetables = 500;
    const good = farm.tiles[0]!.split('/')[0]!.split('|')[0]!;
    const t = step(s, { t: 'makeUntil', building: 'Farm', good, n: 1 }).state;
    t.stock[good] = 500;
    expect(tileWastes({ ...t }).map(w => w.name)).toContain('Farm');
    expect(Object.keys(missingTiles({ ...t })!.tiles)).toEqual(['Work Yard']);
  });
});
