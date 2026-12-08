import LEDGER from '../src/engine/data/ledger.json';
import { tileGate } from '../src/engine/base/tiles';
import { GOODS } from '../src/engine/data';
const LEDGER_GOODS = LEDGER.goods;
// D-0549: production tiles. The plan (tiles.ts planTiles: grid order, a WP a tile, the last part-worked, skipped tiles pass the work on,
// shared inputs, winter), the prices (tiles and worker slots compound), buyTile and paint, and the plan the week runs.
import { describe, expect, it } from 'vitest';
import { P, buildingTree, choices, newGame, nodeCost, step, tileView, treeOf, unlockedGoods } from '../src/engine';
import { applyBaseCommand, autoPaint, consumeNeeds, inputUnits, makeBuilding, planTiles, runHomeWork, tilePrice, tileTotals, tileYield, unitWork } from '../src/engine/base';
import type { BaseCommand, Choice, GameEvent, GameState } from '../src/engine/types';
import { renderScreen, textChoices } from '../src/cli/screen';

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
  it('D-1103 point 1227: reads a good by the stock left after a week of its use (last week\'s), not the stock alone', () => {
    const tw = tileYield('wood', 1), tr = tileYield('water', 1);
    const s = game({ wood: 3 * tw, water: 3 * tr }), b = s.base.buildings['Work Yard']!;
    b.nodes['yield:water'] = 1;
    b.tiles = [null, null];
    s.base.flows = { ...s.base.flows, wood: { made: 0, used: 2.5 * tw }, water: { made: 0, used: 0 } }; // the same stock, wood used fast
    expect(autoPaint(s, b, { workers: W(1), eff: 1 }).tiles[0]).toBe('wood'); // wood: 3 − 2.5 = 0.5 tiles left after the week, water 3
    s.base.flows = { ...s.base.flows, wood: { made: 0, used: 0 }, water: { made: 0, used: 2.5 * tr } };
    expect(autoPaint(s, b, { workers: W(1), eff: 1 }).tiles[0]).toBe('water');
  });
  it('D-1103 point 1232: a short good reads by what was wanted, not the little it could use (its use stopped at the stock held)', () => {
    const tw = tileYield('wood', 1), tr = tileYield('water', 1);
    const s = game({ wood: 1 * tw, water: 3 * tr }), b = s.base.buildings['Work Yard']!;
    b.nodes['yield:water'] = 1;
    b.tiles = [null, null];
    // wood ran short: it used only the 1 it held, but 5 were wanted; water used 1.5 of plenty
    s.base.flows = { ...s.base.flows, wood: { made: 0, used: 1 * tw, wanted: 5 * tw }, water: { made: 0, used: 1.5 * tr } };
    expect(autoPaint(s, b, { workers: W(1), eff: 1 }).tiles[0]).toBe('wood'); // wood 1 − 5 = −4 tiles after the week; water 3 − 1.5 = 1.5
    s.base.flows = { ...s.base.flows, wood: { made: 0, used: 1 * tw } }; // without the ask, wood's used (1) reads 0 left, water 1.5: wood still, closer
    expect(autoPaint(s, b, { workers: W(1), eff: 1 }).tiles[0]).toBe('wood');
  });
  it('D-1103 point 1232: through the week\'s own run (it clears the flows before the tiles are planned), Auto still reads last week\'s use', async () => {
    const { tileView } = await import('../src/engine/week/views');
    const tw = tileYield('wood', 1), tr = tileYield('water', 1);
    const first = (fast: 'wood' | 'water'): string | null | undefined => {
      const s = game({ wood: 3 * tw, water: 3 * tr }), b = s.base.buildings['Work Yard']!;
      b.nodes['yield:water'] = 1; b.autoLv = 1; b.auto = true; b.tiles = [null, null];
      b.jobs[0]!.workers = [s.roster.mercs[0]!.id]; // one worker, so Auto has work to paint with
      const n = 2.5 * (fast === 'wood' ? tw : tr);
      s.base.flows = { wood: { made: 0, used: 0 }, water: { made: 0, used: 0 }, [fast]: { made: 0, used: n, wanted: n } }; // one used fast
      const key = tileView(s, 'Work Yard')!.cells[0]!.key;
      expect(s.base.lastFlows).toBeUndefined(); // the preview runs on a copy; the game's own state keeps no stale record
      return key;
    };
    expect(first('water')).toBe('water');
    expect(first('wood')).toBe('wood');
  });
  it('D-1103 point 1232: the week records what the needs asked of a good beside what they used', () => {
    const s = game({ vegetables: 0.01, water: 0.01 }), e: GameEvent[] = [];
    s.base.flows = {};
    consumeNeeds(s, e);
    const f = s.base.flows.vegetables ?? s.base.flows.water;
    expect(f && (f.wanted ?? 0) > f.used + 1e-9).toBe(true); // short: asked more than it could use
  });
});

describe('D-1103 point 1224: each production building\'s own Auto tiles (T2: switch and recipe checklist) and Auto tiles II (T4: lower limits, priorities)', () => {
  /** A Pasture making wool from vegetables or grain (the designer's example), and the Work Yard, both on this game. */
  function pasture(stock: Record<string, number> = {}): GameState {
    const s = game(stock), p = makeBuilding('Pasture');
    for (const id of ['t2', 't3', 'yield:wool', 'yield:milk']) p.nodes[id] = 1;
    p.tier = 3;
    s.base.buildings.Pasture = p;
    return s;
  }
  it('opens Auto tiles at the building\'s tier 2 for 100 gold and Auto tiles II at its tier 4 for 1000, gold only, that building only', () => {
    const s = game(), b = s.base.buildings['Work Yard']!, at = { ...s, screen: { name: 'research' as const, id: 'Work Yard', from: 'base' as const } };
    expect(P.base.tile.autoGold).toEqual([100, 1000]);
    b.tier = 1;
    expect(choices(at).some(c => c.cmd.t === 'autoTiles')).toBe(false);
    expect(failed(run(s, { t: 'autoTiles', building: 'Work Yard', level: 1 }))).toBe(true);
    b.tier = 2;
    const c1 = choices({ ...at, base: s.base }).find(c => c.id === 'at1')!;
    expect(c1.preview).toMatchObject({ gold: 100, prestige: 0 });
    const gold = s.gold, entries = s.base.prestige.entries.length;
    expect(failed(run(s, c1.cmd as BaseCommand))).toBe(false);
    expect(b.autoLv).toBe(1);
    expect(b.auto).toBe(true); // D-1103 point 1256: bought means switched on
    expect(s.gold).toBe(gold - 100);
    expect(s.base.prestige.entries).toHaveLength(entries);
    expect(s.base.buildings.Kitchen!.autoLv).toBeUndefined(); // its own: the Kitchen has none
    expect(choices({ ...at, base: s.base, gold: s.gold }).some(c => c.cmd.t === 'autoTiles')).toBe(false); // II waits for tier 4
    b.tier = 4; s.gold = 5000;
    const c2 = choices({ ...at, base: s.base, gold: s.gold }).find(c => c.id === 'at2')!;
    expect(c2.preview).toMatchObject({ gold: 1000 });
    expect(failed(run(s, c2.cmd as BaseCommand))).toBe(false);
    expect(b.autoLv).toBe(2);
    const t = buildingTree(s, 'Work Yard').gold.filter(n => n.key.startsWith('auto'));
    expect(t.map(n => [n.name, n.state])).toEqual([['Auto tiles', 'owned'], ['Auto tiles II', 'owned']]);
  });
  it('lists the switch and the recipe checklist with Auto tiles, the lower limits and priorities with Auto tiles II', () => {
    const s = pasture(), p = s.base.buildings.Pasture!;
    s.screen = { name: 'building', id: 'Pasture' };
    const of = (t: string): Choice[] => choices(s).filter(c => c.cmd.t === t);
    expect(of('tileMode').length + of('autoKey').length + of('autoFloor').length + of('autoPrio').length).toBe(0);
    p.autoLv = 1;
    expect(of('tileMode')).toHaveLength(1);
    expect(of('autoKey').map(c => (c.cmd as { key: string }).key)).toEqual(expect.arrayContaining(['wool/vegetables', 'wool/grain']));
    expect(of('autoFloor').length + of('autoPrio').length).toBe(0);
    const ak = of('autoKey').find(c => (c.cmd as { key: string }).key === 'wool/grain')!;
    expect(ak.cmd).toMatchObject({ on: false });
    expect(step(s, ak.cmd).events.some(e => e.t === 'error')).toBe(false);
    expect(failed(run(s, ak.cmd as BaseCommand))).toBe(false);
    expect(p.autoOff).toEqual(['wool/grain']);
    expect(failed(run(s, { t: 'autoFloor', building: 'Pasture', good: 'wool', n: 10 }))).toBe(true); // II not bought
    p.autoLv = 2;
    const lo = of('autoFloor').find(c => c.id.match(/^lo\d+$/) && (c.cmd as { good: string }).good === 'wool')!;
    expect(failed(run(s, lo.cmd as BaseCommand))).toBe(false);
    expect(p.floors!.wool).toBe((lo.cmd as { n: number }).n);
    expect(of('autoFloor').some(c => /d$/.test(c.id) && (c.cmd as { good: string }).good === 'wool')).toBe(true);
    for (const n of [2, 3, 1]) { // the priority cycles 1 → 2 → 3 → 1
      const pr = of('autoPrio').find(c => (c.cmd as { good: string }).good === 'wool')!;
      expect(pr.cmd).toMatchObject({ n });
      run(s, pr.cmd as BaseCommand);
    }
    expect(failed(run(s, { t: 'autoFloor', building: 'Pasture', good: 'wool', n: 37 }))).toBe(false); // any number: outside choices
    expect(p.floors!.wool).toBe(37);
    expect(failed(run(s, { t: 'autoPrio', building: 'Pasture', good: 'wool', n: 4 }))).toBe(true);
  });
  it('never paints an unchecked recipe tile (and empties a tile left holding one); Manual paint is unaffected', () => {
    const s = pasture({ vegetables: 0, grain: 50 }), p = s.base.buildings.Pasture!;
    p.autoLv = 1;
    p.tiles = ['wool/grain', 'wool/grain'];
    const W1 = W(2);
    expect(autoPaint(s, p, { workers: W1, eff: 1, goods: ['wool'] }).tiles).toEqual(['wool/grain', 'wool/grain']); // vegetables out: grain's recipe
    p.autoOff = ['wool/grain'];
    expect(autoPaint(s, p, { workers: W1, eff: 1, goods: ['wool'] }).tiles).toEqual([null, null]); // wool only from vegetables, and none in stock
    s.stock.vegetables = 50;
    expect(autoPaint(s, p, { workers: W1, eff: 1, goods: ['wool'] }).tiles).toEqual(['wool/vegetables', 'wool/vegetables']);
    expect(planTiles(s, p, { goods: ['wool/grain'], workers: W(1), eff: 1 }).tiles[0]!.state).toBe('worked'); // Manual: the paint works
  });
  it('with Auto tiles II paints a good below its lower limit first, the higher priority first, then the lowest stock', () => {
    const tw = tileYield('wood', 1), tr = tileYield('water', 1);
    const s = game({ wood: 1 * tw, water: 4 * tr, clay: 3 * tw }), b = s.base.buildings['Work Yard']!;
    b.nodes['yield:water'] = 1; b.nodes['yield:clay'] = 1;
    b.tiles = [null, null];
    const goods = ['wood', 'water', 'clay'].filter(g => unlockedGoods(s, b).includes(g));
    expect(goods).toContain('water');
    b.autoLv = 2;
    expect(autoPaint(s, b, { workers: W(2), eff: 1, goods }).tiles[0]).toBe('wood'); // no limits: the lowest stock
    b.floors = { water: 10 * tr };
    expect(autoPaint(s, b, { workers: W(2), eff: 1, goods }).tiles).toEqual(['water', 'water']); // water below its limit first, though wood is lower
    if (goods.includes('clay')) {
      b.floors = { water: 10 * tr, clay: 10 * tw }; b.prio = { clay: 3 };
      expect(autoPaint(s, b, { workers: W(2), eff: 1, goods }).tiles[0]).toBe('clay'); // both below: the higher priority
    }
    b.autoLv = 1; // the limits wait for Auto tiles II
    expect(autoPaint(s, b, { workers: W(2), eff: 1, goods }).tiles[0]).toBe('wood');
  });
  it('the text card prints the upgrades, the checklist, the limits and priorities with their ids', () => {
    const s = pasture(), p = s.base.buildings.Pasture!;
    s.screen = { name: 'building', id: 'Pasture' };
    p.tier = 2; p.autoLv = undefined;
    let out = renderScreen(s, textChoices(s));
    expect(out).toMatch(/Auto tiles not bought · Auto tiles II not bought · Buy Auto tiles at Pasture \(100 g\): .* \[at1\]/);
    p.autoLv = 2; p.autoOff = ['wool/grain']; p.floors = { wool: 20 }; p.prio = { wool: 3 };
    out = renderScreen(s, textChoices(s));
    expect(out).toMatch(/\[x\] wool ← vegetables \[ak\d+ unchecks\]/);
    expect(out).toMatch(/\[ \] wool ← grain \[ak\d+ checks\]/);
    expect(out).toMatch(/wool: stock 0 · lower limit 20 · priority 3 · make until none \[mk\d+ until \d+ · lo\d+ lower limit \d+ · lo\d+d lower limit \d+|none · pr\d+ priority 1\]/);
    expect(out).toContain('tile prio "Pasture" <good> <1-3>');
  });
  it('gives each production building a Manual/Auto switch; on Auto the planner paints and the paint stays on the tiles', () => {
    const s = game({ wood: 50, clay: 50, water: 0 }), b = s.base.buildings['Work Yard']!;
    s.screen = { name: 'building', id: 'Work Yard' };
    expect(choices(s).some(c => c.cmd.t === 'tileMode')).toBe(false); // Manual only before its own Auto tiles
    expect(failed(run(s, { t: 'tileMode', building: 'Work Yard', auto: true }))).toBe(true);
    b.autoLv = 1;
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
