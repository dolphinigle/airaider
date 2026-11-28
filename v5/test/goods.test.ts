// The goods build (D-0871 to D-0904): every good used has a maker; one tile, one recipe (D-0871); a tile's unit work is the frame
// less its own recipe's inputs (D-0894); the Auto planner's recipe pick; thralls draw the five basics (D-0903).
import { describe, expect, it } from 'vitest';
import { P, newGame } from '../src/engine';
import { BUILDINGS, GOODS, LEDGER } from '../src/engine/data';
import { applyBaseCommand, autoPaint, consumeNeeds, makeBuilding, planTiles, tileKeys, tileLabel, tileRecipe, tileYield, unitWork } from '../src/engine/base';
import { goodValue } from '../src/engine/base/tree';
import type { BaseCommand, GameEvent, GameState } from '../src/engine/types';

const W = (...ps: number[]) => ps.map((power, i) => ({ id: `w${i + 1}`, power }));
const run = (s: GameState, cmd: BaseCommand): GameEvent[] => { const ev: GameEvent[] = []; applyBaseCommand(s, cmd, ev); return ev; };

/** The goods some building makes: a production card's starting goods and yields, matched to the goods table's sources. */
function made(): Set<string> {
  const out = new Set<string>();
  for (const g of Object.values(GOODS)) for (const src of g.sources) {
    const card = BUILDINGS[src.building];
    if (card && (card.base.goods.includes(g.name) || card.upgrades.some(u => u.kind === 'yield' && u.good === g.name))) out.add(g.name);
  }
  return out;
}

describe('every good in use has a maker', () => {
  it('each good a need, dread, Prestige toggle, building toggle, recipe or build cost names is made by some building', () => {
    const mk = made(), uses: [string, string][] = [];
    for (const [k, rows] of Object.entries({ ...LEDGER.needs, ...LEDGER.dreads })) for (const r of rows) for (const g of r.goods) uses.push([g, `${k} T${r.tier} ${r.label}`]); // D-1136: the Prestige toggles are building toggles (below)
    for (const b of LEDGER.buildings) for (const u of b.upgrades) if (u.kind === 'toggle') for (const g of u.consumes) uses.push([g, `${b.name} ${u.name}`]);
    for (const g of Object.values(GOODS)) for (const src of g.sources) for (const r of src.recipes) for (const i of r) uses.push([i, `recipe of ${g.name}`]);
    for (const l of Object.values(LEDGER.materialLines)) for (const half of l.halves) for (const g of half) uses.push([g, 'build cost']); // D-1136: by line; D-1165: by half-tier
    const missing = uses.filter(([g]) => !mk.has(g)).map(([g, where]) => `${g} (${where})`);
    expect(missing).toEqual([]);
  });
});

// D-1139 (the goods paper pass): data/balance.json, the paper's goods table, covers every good with each of its recipes (the engine's
// placeholder path is gone, so a good the paper has not valued would price at 1 WP)
describe('D-1139: the paper values every good', () => {
  it('every good has a balance.json row whose recipes are the good\'s own', async () => {
    const paper = (await import('../src/engine/data/balance.json')).default as unknown as { goods: Record<string, { sources: { building: string; recipe: string[] }[] }> };
    const off = Object.values(GOODS).filter(g => {
      const row = paper.goods[g.name]; if (!row) return true;
      const own = g.sources.flatMap(x => (x.recipes.length ? x.recipes : [[]]).map(r => `${x.building}:${r.join('+')}`)).sort(), its = row.sources.map(x => `${x.building}:${x.recipe.join('+')}`).sort();
      return JSON.stringify(own) !== JSON.stringify(its);
    }).map(g => g.name);
    expect(off).toEqual([]);
  });
});

// D-1136: the real game's recipes (PLAN): oil from fish or flax, gruel from grain or vegetables, meal any three of four
describe('D-0871: one tile, one recipe', () => {
  it('a good with several recipes at a building is one tile key a recipe; one recipe is the good alone', () => {
    expect(tileKeys('Alchemy Lab', 'oil')).toEqual(['oil/fish', 'oil/flax']);
    expect(tileKeys('Kitchen', 'meal')).toHaveLength(4);
    expect(tileKeys('Kitchen', 'cheese')).toEqual(['cheese']);
    expect(tileKeys('Pasture', 'meat')).toEqual(['meat/vegetables', 'meat/grain']);
    expect(tileRecipe('Alchemy Lab', 'oil/fish')).toEqual(['fish']);
    expect(tileRecipe('Alchemy Lab', 'oil')).toBeNull(); // a bare good with several recipes names none
    expect(tileLabel('meal/vegetables+eggs+fish')).toBe('meal ← vegetables + eggs + fish');
  });
  it('a tile draws only its own recipe; short of its inputs it is skipped though another recipe could run', () => {
    const s = newGame({ seed: 1 }), b = makeBuilding('Alchemy Lab', 20);
    s.base.buildings['Alchemy Lab'] = b;
    s.stock = { flax: 10, fish: 0 };
    b.tiles = ['oil/fish', 'oil/flax'];
    const p = planTiles(s, b, { goods: b.tiles, workers: W(2), eff: 1 });
    expect(p.tiles[0]).toMatchObject({ state: 'skip', why: 'input', needs: ['fish'], key: 'oil/fish' });
    expect(p.tiles[1]).toMatchObject({ state: 'worked', recipe: ['flax'], key: 'oil/flax' });
    expect(p.drawn.fish ?? 0).toBe(0);
  });
  it('paint takes a recipe key, and refuses a bare good with several recipes', () => {
    const s = newGame({ seed: 1 });
    s.phase = 'plan';
    s.base.buildings.Kitchen = makeBuilding('Kitchen', 20);
    expect(run(s, { t: 'paint', building: 'Kitchen', tile: 0, good: 'gruel' }).some(e => e.t === 'error')).toBe(true);
    expect(run(s, { t: 'paint', building: 'Kitchen', tile: 0, good: 'gruel/vegetables+water' }).some(e => e.t === 'error')).toBe(false);
    expect(s.base.buildings.Kitchen!.tiles[0]).toBe('gruel/vegetables+water');
  });
  it('the Auto planner paints the recipe whose inputs are in stock, the cheaper first', () => {
    const s = newGame({ seed: 1 }), b = makeBuilding('Kitchen', 20);
    s.base.buildings.Kitchen = b;
    b.tiles = [null];
    s.stock = { grain: 5, vegetables: 5, water: 5 };
    expect(autoPaint(s, b, { workers: W(1), eff: 1 }).tiles).toEqual(['gruel/grain+water']); // a tie in cost: the ledger's first
    s.stock = { grain: 0, vegetables: 5, water: 5 };
    expect(autoPaint(s, b, { workers: W(1), eff: 1 }).tiles).toEqual(['gruel/vegetables+water']);
  });
});

describe('D-0894: a tile\'s unit work is the frame less its own recipe\'s inputs', () => {
  // D-1136: meat is the Pasture's alone (PLAN), fed vegetables or grain; a gathered good (eggs) pays its whole value as work
  it('eggs (no inputs) pay their whole value as work; the Pasture\'s meat the value less its feed', () => {
    expect(unitWork('eggs', [])).toBeCloseTo(goodValue('eggs'));
    expect(unitWork('meat', ['vegetables'])).toBeLessThan(goodValue('meat'));
    expect(tileYield('meat', 1, 0, ['vegetables'])).toBeGreaterThan(0);
  });
});

describe('D-0903, D-1064: thralls draw their needs\' tier-1 basics', () => {
  it('with no Thrall Mess, Discipline Yard or Captive Yard a thrall draws vegetables, water, wood, flax, herbs and rags as a ration, no Terror', () => {
    const s = newGame({ seed: 1 });
    const m = s.roster.mercs.pop()!;
    m.thrall = true;
    s.roster.thralls.push(m);
    for (const n of ['Thrall Mess', 'Discipline Yard', 'Captive Yard']) delete s.base.buildings[n];
    s.stock = { water: 10, vegetables: 10, herbs: 10, rags: 10, wood: 10, flax: 10 }; // D-1136: Wellbeing's T1 is herbs and rags
    consumeNeeds(s, []);
    const lines = (s.base.flowLines ?? []).filter(l => l.how.includes('thrall'));
    expect(new Set(lines.map(l => l.good))).toEqual(new Set(['water', 'vegetables', 'herbs', 'rags', 'wood', 'flax']));
    expect(lines.every(l => l.who === 'Ration')).toBe(true);
    expect(m.needs).toEqual({});
  });
});
