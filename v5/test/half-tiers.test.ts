// D-1165 (D-1103 points 661-668): every upgrade is a half-tier (T1, T1.5 ... T4.5). TX opens a tier's content (builds, yields, rooms and
// cells, the War Room's harder boards, the gold buildings' upgrades) and pays the tier before's goods; TX.5 improves it and may pay its own
// tier's; a tier step is T(k-1).5. The prices are each half's (P.base.cost.half), and no upgrade pays a material its own half unlocks.
import { describe, expect, it } from 'vitest';
import { P } from '../src/engine';
import { BUILDINGS, GOODS, HALVES, costMaterials, halfName, tierHalf } from '../src/engine/data';
import { materialUnits } from '../src/engine/base/rules';
import { buildCost, buildHalf, copyTier, goodValue, nodeCost, nodeHalf, treeOf, type NodeDef } from '../src/engine/base/tree';

const node = (b: string, id: string): NodeDef => { const n = treeOf(b).find(x => x.id === id); if (!n) throw new Error(`${b} ${id}`); return n; };
const half = (b: string, id: string): string => halfName(nodeHalf(b, node(b, id))!);
const START = new Set(P.start.buildings);

describe('D-1165: the half-tier classification', () => {
  it('TX opens content: builds, yields, rooms, the harder boards, the gold buildings; TX.5 improves it; a tier step is T(k-1).5', () => {
    expect(halfName(buildHalf('Farm'))).toBe('T1');
    expect(halfName(buildHalf('Mage Tower'))).toBe('T1'); // D-1103 point 1132
    expect(half('Work Yard', 'yield:clay')).toBe('T1');
    expect(half('Work Yard', 'yield:bricks')).toBe('T2');
    expect(half('Dormitory', 'room')).toBe('T1');
    expect(half('War Room', 'special:Medium quests')).toBe('T2');
    expect(half('Farm', 't2')).toBe('T1.5');
    expect(half('Farm', 't3')).toBe('T2.5');
    expect(half('Farm', 'special:T5')).toBe('T4.5');
    const tog = treeOf('Farm').find(n => n.kind === 'toggle')!;
    expect(halfName(nodeHalf('Farm', tog)!)).toBe(`T${tog.tier}`); // D-1167 (point 672): a production building's toggle is TX (the Manure Carts at T2)
    const mess = treeOf('Mess Hall').find(n => n.kind === 'toggle')!;
    expect(halfName(nodeHalf('Mess Hall', mess)!)).toBe(`T${mess.tier}.5`); // a need building's toggle stays TX.5
    expect(nodeHalf('Farm', treeOf('Farm').find(n => n.kind === 'slot')!)).toBeNull(); // a worker slot keeps its own ladder (D-1066)
  });
  it('an upgrade is clamped to its building\'s opening tier', () => {
    expect(half('Training Ground', 't2')).toBe('T2'); // a T2 building's step to T2 comes with its build
    // the Broker's Hall opens at T2 (the designer, 2026-12-17; was T1, D-1103 point 772); the Training Pit at T1 (point 772)
    expect(half("Broker's Hall", 'special:Second Request')).toBe('T2'); // FT-109: its one upgrade
    expect(half('Training Pit', 't2')).toBe('T1.5');
  });
  it('every node but a slot costs its half\'s price and pays its line\'s materials of that half', () => {
    for (const b of Object.keys(BUILDINGS)) {
      expect(buildCost(b).materials).toEqual(costMaterials(b, buildHalf(b)));
      if (!START.has(b)) expect(buildCost(b).gold).toBe(Math.round(P.base.cost.half![buildHalf(b)]![1]));
      for (const n of treeOf(b)) {
        const h = nodeHalf(b, n);
        if (h == null) continue;
        const c = nodeCost(b, n, 0);
        const line = costMaterials(b, h), own = n.kind === 'toggle' ? n.consumes?.[0] : undefined;
        if (!own) { expect(c.materials, `${b} ${n.id}`).toEqual(line); expect(c.shares).toBeUndefined(); }
        else { // D-1103 point 2163: half the goods are the toggle's own, half its line's
          expect(c.wp, `${b} ${n.id}`).toBe(P.base.cost.half![h]![0]);
          const paid = Object.fromEntries(materialUnits(c).map(x => [x.good, (x.units * goodValue(x.good)) / c.wp]));
          for (const g of new Set([own, ...line])) expect(paid[g], `${b} ${n.id} ${g}`).toBeCloseTo((g === own ? 0.5 : 0) + (line.includes(g) ? 0.5 / line.length : 0), 9);
          expect(Object.values(paid).reduce((x, y) => x + y, 0)).toBeCloseTo(1, 9);
        }
        if (n.kind !== 'tier' && n.kind !== 'room' && n.id !== 'special:decay') expect(c.gold, `${b} ${n.id}`).toBe(Math.round(P.base.cost.half![h]![1]));
      }
    }
  });
});

/**
 * The loop-free invariant (D-1103 point 661: "Bricks is a T2 goods that itself require bricks"): for every purchase at half h, each
 * material it pays, and every good feeding that material's recipe, is unlocked at a half strictly before h: a starting good, a
 * building's build or a yield, its parents (the tier steps it hangs on) included, all read from the ledger's recipes. A good with
 * several recipes (iron from ore + wood or ore + coal) is unlocked by its earliest one.
 */
describe('D-1165: no upgrade pays a material its own half unlocks', () => {
  const nodeAt = new Map<string, number>(); // `${building}|${id}` -> the half its unlock stands at, its parents included
  const opened = (b: string, id: string): number => {
    const k = `${b}|${id}`;
    if (nodeAt.has(k)) return nodeAt.get(k)!;
    if (id === 'b') { const h = START.has(b) ? -1 : buildHalf(b); nodeAt.set(k, h); return h; }
    const n = node(b, id), h = Math.max(nodeHalf(b, n) ?? tierHalf(copyTier(n, 0)), opened(b, n.parent));
    nodeAt.set(k, h);
    return h;
  };
  const memo = new Map<string, number>();
  const unlocked = (g: string): number => { // the half from which some building makes g, its inputs included
    if (memo.has(g)) return memo.get(g)!;
    memo.set(g, Infinity); // a recipe loop never unlocks
    let best = Infinity;
    for (const src of GOODS[g]?.sources ?? []) {
      const card = BUILDINGS[src.building];
      if (!card) continue;
      const y = treeOf(src.building).find(n => n.kind === 'yield' && n.good === g);
      const at = card.base.goods.includes(g) ? opened(src.building, 'b') : y ? opened(src.building, y.id) : Infinity;
      const inputs = src.recipes.length ? Math.min(...src.recipes.map(r => Math.max(-1, ...r.map(unlocked)))) : -1;
      best = Math.min(best, Math.max(at, inputs));
    }
    memo.set(g, best);
    return best;
  };
  it('every half-tier row of every line pays goods unlocked before it', () => {
    const bad: string[] = [];
    for (const b of ['Work Yard', 'Workshop', 'Library']) for (let h = 0; h < HALVES; h++) for (const m of costMaterials(b, h))
      if (!(unlocked(m) < h)) bad.push(`${b}'s line at ${halfName(h)} pays ${m}, unlocked at ${Number.isFinite(unlocked(m)) ? halfName(unlocked(m)) : 'never'}`);
    expect(bad).toEqual([]);
  });
  it('every build and node (every copy\'s tier) pays only materials unlocked at an earlier half', () => {
    const bad: string[] = [];
    const check = (b: string, what: string, h: number, mats: string[]): void => {
      for (const m of mats) if (!(unlocked(m) < h)) bad.push(`${b} ${what} (${halfName(h)}) pays ${m}, unlocked at ${Number.isFinite(unlocked(m)) ? halfName(unlocked(m)) : 'never'}`);
    };
    for (const b of Object.keys(BUILDINGS)) {
      if (!START.has(b)) check(b, 'build', buildHalf(b), buildCost(b).materials);
      for (const n of treeOf(b)) for (let k = 0; k < Math.max(1, n.copyTiers?.length ?? 1); k++) {
        const c = nodeCost(b, n, k), h = nodeHalf(b, n, k) ?? tierHalf(c.tier); // a slot pays its tier's TX row
        const own = n.kind === 'toggle' ? n.consumes?.[0] : undefined, line = own ? costMaterials(b, h) : c.materials;
        check(b, `${n.id}#${k}`, h, line);
        // D-1103 point 2163: a toggle opens no good, so its own may come from its own half (coal for the T2 Coal Hearth), never a later one
        if (own) check(b, `${n.id}#${k} (its own good)`, h + 1, [own]);
      }
    }
    expect(bad).toEqual([]);
  });
});
