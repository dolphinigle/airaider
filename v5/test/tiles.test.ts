import LEDGER from '../src/engine/data/ledger.json';
import { tileGate } from '../src/engine/base/tiles';
import { GOODS } from '../src/engine/data';
const LEDGER_GOODS = LEDGER.goods;
// D-0549: production tiles. The plan (tiles.ts planTiles: grid order, a WP a tile, the last part-worked, skipped tiles pass the work on,
// shared inputs, winter), the prices (tiles and worker slots compound), buyTile and paint, and the plan the week runs.
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, nodeCost, step, tileView, treeOf } from '../src/engine';
import { applyBaseCommand, autoPaint, inputUnits, makeBuilding, planTiles, runHomeWork, tilePrice, tileTotals, tileYield, unitWork } from '../src/engine/base';
import type { BaseCommand, GameEvent, GameState } from '../src/engine/types';

/** A planning game with plenty of gold, the stock as given, and a Kitchen with gruel, juice and bread unlocked (tier 3). */
function game(stock: Record<string, number> = {}): GameState {
  const s = newGame({ seed: 1 });
  s.phase = 'plan';
  s.gold = 1000;
  s.stock = { ...stock };
  const k = makeBuilding('Kitchen');
  for (const id of ['t2', 't3', 'yield:sugar', 'yield:bread']) k.nodes[id] = 1; // D-1136: sugar, a Kitchen good (juice moved to the Brewery)
  s.base.buildings.Kitchen = k;
  return s;
}
const run = (s: GameState, cmd: BaseCommand): GameEvent[] => { const ev: GameEvent[] = []; applyBaseCommand(s, cmd, ev); return ev; };
const failed = (ev: GameEvent[]): boolean => ev.some(e => e.t === 'error');
const W = (...ps: number[]) => ps.map((power, i) => ({ id: `w${i + 1}`, power }));

describe('D-0549: the tile plan', () => {
  it('fills the tiles in grid order, a WP a tile, the last part-worked, and idles the rest', () => {
    const s = game(), b = s.base.buildings['Work Yard']!;
    b.tiles = ['wood', 'wood', 'wood', 'wood'];
    const p = planTiles(s, b, { goods: b.tiles, workers: W(1.5, 0.9), eff: 1 });
    expect(p.tiles.map(r => r.state)).toEqual(['worked', 'worked', 'part', 'idle']);
    expect(p.tiles.map(r => r.share)).toEqual([1, 1, expect.closeTo(0.4, 9), 0]);
    expect(p.used).toBeCloseTo(2.4); expect(p.unused).toBeCloseTo(0); expect(p.idle).toBe(1);
    expect(p.tiles[1]!.workers).toEqual(['w1', 'w2']); // the first worker's 1.5 ends half way through tile 2
    expect(p.made.wood).toBeCloseTo(2.4 / unitWork('wood'));
  });
  it('caps the work at the tiles: Base WP = min(the workers\' work, the tiles)', () => {
    const s = game(), b = s.base.buildings['Work Yard']!;
    b.tiles = ['wood', 'wood', 'wood'];
    const p = planTiles(s, b, { goods: b.tiles, workers: W(4.2), eff: 1.3 });
    expect(p.used).toBeCloseTo(3); expect(p.unused).toBeCloseTo(1.2);
    expect(p.made.wood).toBeCloseTo((3 * 1.3) / unitWork('wood')); // yield = share x the good's units a WP x Effectiveness
  });
  it('skips a tile at its make-until target, an empty one costs nothing, and the work moves on', () => {
    const s = game({ water: 10, wood: 0 }), b = s.base.buildings['Work Yard']!;
    b.nodes['yield:water'] = 1;
    b.tiles = ['water', null, 'water', 'wood', 'wood'];
    b.targets = { water: 10.5 };
    const p = planTiles(s, b, { goods: b.tiles, workers: W(2), eff: 1 });
    expect(p.tiles.map(r => r.state)).toEqual(['target', 'empty', 'skip', 'worked', 'part']);
    expect(p.tiles[0]!.share).toBeCloseTo(0.5 * unitWork('water')); // half a unit to the target
    expect(p.tiles[2]!.why).toBe('target');
    expect(p.used).toBeCloseTo(2);
    expect(p.made.water).toBeCloseTo(0.5);
  });
  it.skip('shares inputs in grid order: a tile runs out part way and the next one with none is skipped', () => {
    const s = game({ grain: 0.3, water: 10 }), b = s.base.buildings.Kitchen!; // gruel eats grain and water; bread eats grain
    b.tiles = ['gruel/grain+water', 'bread', 'juice'];
    s.stock.fruit = 5; s.stock.salt = 5; // D-0877: bread is grain + salt
    const p = planTiles(s, b, { goods: b.tiles, workers: W(3), eff: 1 });
    const g = p.tiles[0]!, y = tileYield('gruel', 1), sh = inputUnits('gruel', ['grain', 'water'], 'grain'); // D-0915 (E-0368): a gruel draws sh of each input
    expect(sh).toBeLessThan(1);
    expect(g.state).toBe('part'); expect(g.needs).toEqual(['grain']);
    expect(g.share).toBeCloseTo(0.3 / sh / y); expect(g.units).toBeCloseTo(0.3 / sh);
    expect(p.tiles[1]).toMatchObject({ state: 'skip', why: 'input', needs: ['grain'] });
    expect(p.tiles[2]!.state).toBe('worked'); // the work moved on to the juice station
    expect(p.drawn.grain).toBeCloseTo(0.3);
  });
  it('rests a food tile in a halt week (winter); the work moves on to a tile that is not food', () => {
    const s = game(), b = makeBuilding('Farm');
    b.nodes['yield:flax'] = 1;
    s.base.buildings.Farm = b;
    b.tiles = ['vegetables', 'flax', 'vegetables'];
    s.week = 9; // weeks 9 to 11: the first winter (P.calendar)
    const p = planTiles(s, b, { goods: b.tiles, workers: W(2), eff: 1 });
    expect(p.tiles.map(r => r.why ?? r.state)).toEqual(['winter', 'worked', 'winter']);
    expect(p.used).toBeCloseTo(1);
    s.week = 5;
    expect(planTiles(s, b, { goods: b.tiles, workers: W(2), eff: 1 }).tiles.map(r => r.state)).toEqual(['worked', 'worked', 'idle']);
  });
  it('is the plan the week makes: runHomeWork stores it and its units are the goods made', () => {
    const s = game({ wood: 0 }), b = s.base.buildings['Work Yard']!;
    b.jobs[0]!.workers = [s.roster.mercs[0]!.id];
    for (const x of Object.values(s.base.buildings)) if (x !== b) for (const j of x.jobs) j.workers = [];
    runHomeWork(s, [], []);
    const p = s.base.wp['Work Yard']!.tiles!;
    expect(s.base.wp['Work Yard']!.base).toBeCloseTo(p.used);
    expect(s.base.made['Work Yard']!.wood).toBeCloseTo(p.made.wood!);
    expect(s.base.flows.wood!.made).toBeCloseTo(p.made.wood!);
  });
  it('shows the projected plan in both UIs (tileView): captions, statuses and the next tile\'s price', () => {
    const s = game(), v = tileView(s, 'Work Yard')!;
    expect(v.cells).toHaveLength(P.base.tile.start); // D-0555: 2 when built
    expect(v.price).toBe(P.base.tile.goldBase); // D-1066: the first bought tile costs the base
    expect(v.next).toBe('wood');
    expect(v.cells.every(c => typeof c.status === 'string' && c.tip.length === 2)).toBe(true);
  });
});

describe('D-0549: prices, paint and buyTile', () => {
  it('a tile costs goldBase + goldStep x its index on the building, any Build tier (D-1066); a worker slot copy costs the price of the tier it opens at', () => {
    const s = game(), b = s.base.buildings['Work Yard']!;
    const prices: number[] = [];
    for (let k = 0; k < 4; k++) { prices.push(tilePrice(b)); expect(failed(run(s, { t: 'buyTile', building: 'Work Yard' }))).toBe(false); }
    expect(prices).toEqual([0, 1, 2, 3].map(k => P.base.tile.goldBase + P.base.tile.goldStep * k));
    expect(tileTotals(s)).toEqual({ tiles: 4, gold: prices.reduce((a, x) => a + x, 0) });
    expect(tilePrice(makeBuilding('Kitchen'))).toBe(P.base.tile.goldBase); // D-1066: by index, no Build-tier index
    expect(s.gold).toBe(1000 - prices.reduce((a, x) => a + x, 0));
    const slot = treeOf('Work Yard').find(n => n.kind === 'slot')!;
    const c0 = nodeCost('Work Yard', slot, 0), c1 = nodeCost('Work Yard', slot, 1), c2 = nodeCost('Work Yard', slot, 2);
    expect([c0.gold, c1.gold, c2.gold]).toEqual([0, 1, 2].map(k => P.base.cost.slotCopy![k]![1])); // D-1066: copies at T1 early / mid / late, T2 early / late, ..., each the key table's price at its level
  });
  it('a bought tile copies the last painted tile\'s good; short of gold it is refused', () => {
    const s = game(), b = s.base.buildings['Work Yard']!;
    b.nodes['yield:water'] = 1;
    b.tiles = ['wood', 'water', null];
    run(s, { t: 'buyTile', building: 'Work Yard' });
    expect(b.tiles).toEqual(['wood', 'water', null, 'water']);
    s.gold = 1;
    expect(failed(run(s, { t: 'buyTile', building: 'Work Yard' }))).toBe(true);
    expect(failed(run(s, { t: 'buyTile', building: 'Library' }))).toBe(true); // not production: no tiles
  });
  it('the card lists the buy (tb) only with the gold; paint is free, outside choices, plan phase only', () => {
    const s = game();
    s.screen = { name: 'building', id: 'Work Yard' };
    expect(choices(s).some(c => c.id === 'tb')).toBe(true);
    const r = step(s, { t: 'paint', building: 'Work Yard', tile: 1, good: null });
    expect(r.events.some(e => e.t === 'error')).toBe(false);
    expect(r.state.base.buildings['Work Yard']!.tiles).toEqual(['wood', null]);
    expect(r.state.gold).toBe(s.gold);
    s.gold = 0;
    expect(choices(s).some(c => c.id === 'tb')).toBe(false);
    const t = { ...s, phase: 'report' as const };
    expect(failed(run(t, { t: 'paint', building: 'Work Yard', tile: 0, good: 'wood' }))).toBe(true);
  });
});

describe('D-0549: the Auto planner (lowest stock first until the target)', () => {
  it('paints each tile the work reaches with the good lowest in stock, counting what the tiles before it make', () => {
    // stocks in tiles' worth: a full tile makes tileYield units (D-1103 point 977: 2.64 units of a 0.379 WP gathered good; was 1 at 1 WP)
    const tw = tileYield('wood', 1), tr = tileYield('water', 1);
    const s = game({ wood: 3 * tw, water: 1 * tr }), b = s.base.buildings['Work Yard']!;
    b.nodes['yield:water'] = 1;
    b.tiles = ['wood', 'wood', 'wood', 'wood', 'wood'];
    b.targets = { water: 2.5 * tr };
    const { tiles, reach } = autoPaint(s, b, { workers: W(3.5), eff: 1 });
    // water 1 < wood 3 (in tiles): water (to 2); water 2 < 3: water (to 2.5, its target, half a tile); then wood
    expect(tiles).toEqual(['water', 'water', 'wood', 'wood', 'wood']);
    expect(reach).toBe(4);
    expect(autoPaint(s, b, { workers: W(3.5), eff: 1, goods: ['wood'] }).tiles).toEqual(['wood', 'wood', 'wood', 'wood', 'wood']);
  });
});

describe('D-0549: Auto tiles, a paid Research node', () => {
  /** A game with the Library (Research opens with it). */
  function lib(): GameState {
    const s = game({ wood: 50, clay: 50, water: 0 }); // D-1136: the Library pays wood and clay (the Halls line)
    run(s, { t: 'build', building: 'Library' });
    s.base.prestige.held = 100;
    return s;
  }
  it('is offered only once a production building stands at step 2, for gold only (no Prestige entry)', () => {
    const s = lib(), at = { ...s, screen: { name: 'research' as const, id: 'Kitchen', from: 'base' as const } }; // D-1192: on a production building's own screen
    expect(choices(at).some(c => c.id === 'rsauto')).toBe(false);
    s.base.buildings.Kitchen!.tier = 2;
    const c = choices({ ...at, base: s.base }).find(x => x.id === 'rsauto')!;
    expect(c.preview).toMatchObject({ gold: P.base.tile.autoGold, prestige: 0 });
    const gold = s.gold, entries = s.base.prestige.entries.length;
    expect(failed(run(s, c.cmd as BaseCommand))).toBe(false);
    expect(s.base.autoTiles).toBe(true);
    expect(s.gold).toBe(gold - P.base.tile.autoGold);
    expect(s.base.prestige.entries).toHaveLength(entries);
    expect(choices({ ...at, base: s.base, gold: s.gold }).some(x => x.id === 'rsauto')).toBe(false); // once
  });
  it('gives each production building a Manual/Auto switch; on Auto the planner paints and the paint stays on the tiles', () => {
    const s = lib(), b = s.base.buildings['Work Yard']!;
    s.screen = { name: 'building', id: 'Work Yard' };
    expect(choices(s).some(c => c.cmd.t === 'tileMode')).toBe(false); // Manual only before the research
    expect(failed(run(s, { t: 'tileMode', building: 'Work Yard', auto: true }))).toBe(true);
    s.base.autoTiles = true;
    b.nodes['yield:water'] = 1;
    b.tiles = ['wood', 'wood', 'wood'];
    b.jobs[0]!.workers = [s.roster.mercs[0]!.id];
    for (const x of Object.values(s.base.buildings)) if (x !== b) for (const j of x.jobs) j.workers = [];
    const ta = choices(s).find(c => c.id === 'ta')!;
    expect(failed(run(s, ta.cmd as BaseCommand))).toBe(false);
    expect(b.auto).toBe(true);
    expect(failed(run(s, { t: 'paint', building: 'Work Yard', tile: 0, good: 'wood' }))).toBe(true); // Auto paints
    runHomeWork(s, [], []);
    expect(s.base.wp['Work Yard']!.tiles!.auto).toBe(true);
    expect(b.tiles[0]).toBe('water'); // water 0 is lowest: the first tile the work reaches makes it
    expect(s.base.made['Work Yard']!.water).toBeGreaterThan(0);
  });
});

describe('D-0552: skill gates and the greedy assignment', () => {
  // D-1164 (the designer: "all T1 crafting options should not require high level skill? otherwise they cant level up"): no tier-1 good is gated
  it('no tier-1 good has a skill gate, in any building that makes it', () => {
    const t1 = (LEDGER_GOODS as { name: string; tier: number; sources: { building: string }[] }[]).filter(g => g.tier === 1);
    expect(t1.flatMap(g => g.sources.map(x => [x.building, g.name] as const)).filter(([b, g]) => tileGate(b, g) > 1)).toEqual([]);
  });
  // D-1164: gates by the good's tier; a test's { good: n } sets that good's tier's gate (every other tier ungated)
  const gated = <T,>(m: Record<string, number>, f: () => T): T => { const old = P.base.tile.gateByTier, g = [1, 1, 1, 1]; for (const [k, n] of Object.entries(m)) g[GOODS[k]!.tier - 1] = n; P.base.tile.gateByTier = g; try { return f(); } finally { P.base.tile.gateByTier = old; } };
  // D-1136: the Kitchen's gated good is sugar now (juice moved to the Brewery)
  it('fills a gated tile with the qualified workers only, lowest skill first; work below every gate stays unused', () => {
    gated({ sugar: 3 }, () => {
      const s = game({ vegetables: 50 }), b = s.base.buildings.Kitchen!;
      b.tiles = ['sugar', 'gruel/grain+water', 'sugar'];
      s.stock.grain = 50; s.stock.water = 50;
      // w1 skill 2 (below the gate) 1.5 WP, w2 skill 4 1.0 WP, w3 skill 3 0.8 WP
      const p = planTiles(s, b, { goods: b.tiles, workers: [{ id: 'w1', power: 1.5, skill: 2 }, { id: 'w2', power: 1, skill: 4 }, { id: 'w3', power: 0.8, skill: 3 }], eff: 1 });
      expect(p.tiles[0]).toMatchObject({ state: 'worked', gate: 3, workers: ['w3', 'w2'] }); // the lowest qualified first
      expect(p.tiles[1]).toMatchObject({ state: 'worked', workers: ['w1'] }); // gruel: no gate, w1 takes it
      expect(p.tiles[2]!.share).toBeCloseTo(0.8); // w2's 0.8 left; w1's 0.5 cannot go here
      expect(p.unused).toBeCloseTo(0.5);
      expect(p.spare).toEqual({ w1: expect.closeTo(0.5, 9) });
    });
  });
  it('skips a tile whose gate no present worker meets (why skill), and Auto offers a gated good only to a qualified worker', () => {
    gated({ sugar: 3 }, () => {
      const s = game({ vegetables: 50, gruel: 0, sugar: 0 }), b = s.base.buildings.Kitchen!;
      s.stock.grain = 50; s.stock.water = 50;
      b.tiles = ['sugar', 'gruel/grain+water'];
      const p = planTiles(s, b, { goods: b.tiles, workers: [{ id: 'w1', power: 2, skill: 2 }], eff: 1 });
      expect(p.tiles[0]).toMatchObject({ state: 'skip', why: 'skill', gate: 3 });
      expect(p.tiles[1]!.state).toBe('worked');
      expect(autoPaint(s, b, { workers: [{ id: 'w1', power: 2, skill: 2 }], eff: 1, goods: ['sugar', 'gruel'] }).tiles).toEqual(['gruel/grain+water', 'gruel/grain+water']);
    });
  });
  it('E-0362: a gated tile with nobody working the building idles for want of hands, not for the gate', () => {
    gated({ sugar: 3 }, () => {
      const s = game({ vegetables: 50 }), b = s.base.buildings.Kitchen!;
      b.tiles = ['sugar'];
      expect(planTiles(s, b, { goods: b.tiles, workers: [], eff: 1 }).tiles[0]).toMatchObject({ state: 'idle', gate: 3 });
    });
  });
  it('with no gates (an empty map) every worker fills every tile in slot order, as D-0549 pooled it', () => {
    const s = game(), b = s.base.buildings['Work Yard']!;
    b.tiles = ['wood', 'wood', 'wood'];
    const p = planTiles(s, b, { goods: b.tiles, workers: [{ id: 'a', power: 1.5, skill: 5 }, { id: 'b', power: 1, skill: 1 }], eff: 1 });
    expect(p.used).toBeCloseTo(2.5);
    expect(p.tiles.map(r => r.gate)).toEqual([undefined, undefined, undefined]);
  });
});
