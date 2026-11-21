// E-0382 step 4, round 2 (D-1099 points 16, 17, 19, 20): a quest card's gold part by difficulty and tier, the lean as a multiplier with the
// War Room's tier-4 Super lean, the Forge at tier 2, and gold inside a lootbox.
import { describe, expect, it } from 'vitest';
import { P, newGame, leanMult, SUPER_LEAN_NODE } from '../src/engine';
import { activeNodes, buildTier, makeBuilding, treeOf } from '../src/engine/base';
import { loot, openBox } from '../src/engine/loot';
import { claimRungs, rung, rungAt } from '../src/engine/base';
import { makeBoard } from '../src/engine/quest';

describe('D-1099 round 2', () => {
  it('point 16: a card\'s gold part is P.loot.questGold by its difficulty and tier; the rest goes to loot', () => {
    expect(Object.keys(P.loot.questGold).sort()).toEqual(['easy', 'hard', 'medium', 'nightmare']);
    for (const xs of Object.values(P.loot.questGold)) { expect(xs).toHaveLength(4); for (const x of xs) expect(x).toBeGreaterThan(0); }
    // easy pays the most coin, nightmare the least (70 / 60 / 50 / 40%): the gold parts fall with the difficulty from T2 (in T1 an easy pull's
    // tiny budget already pays most of itself in gold, so its split is small)
    for (let t = 1; t < 4; t++) expect(P.loot.questGold.easy![t]!).toBeGreaterThan(P.loot.questGold.nightmare![t]!);
    const s = newGame({ seed: 3 });
    for (const q of makeBoard(s)) {
      const gold = q.nodes.reduce((a, n) => a + (n.kind === 'fight' ? n.gold : 0), 0);
      expect(gold).toBeGreaterThanOrEqual(Math.round(q.budget * P.loot.questGold[q.difficulty]![0]!) * 0.5); // the gold part, less the checks' net
    }
  });
  it('point 17: a lean triples its row; the War Room\'s tier-4 Super lean makes it 5x', () => {
    expect(P.loot.leanMult).toBe(3); expect(P.loot.superLeanMult).toBe(5);
    const node = treeOf('War Room').find(n => n.id === SUPER_LEAN_NODE)!;
    expect(node.tier).toBe(4);
    const s = newGame({ seed: 4 });
    expect(leanMult(s)).toBe(3);
    const b = s.base.buildings['War Room']!;
    b.tier = 4; for (const n of treeOf('War Room')) if (n.kind === 'tier' || n.id === SUPER_LEAN_NODE) b.nodes[n.id] = 1;
    expect(activeNodes(s, b)[SUPER_LEAN_NODE]).toBeGreaterThan(0);
    expect(leanMult(s)).toBe(5);
  });
  it('point 19: the Forge builds at tier 2', () => { expect(buildTier('Forge')).toBe(2); });
  it('point 20: a lootbox\'s contents can be gold (still never a box)', () => {
    const s = newGame({ seed: 12 });
    let gold = 0;
    for (let i = 0; i < 300; i++) { const b = openBox(s, 1, 60, { level: 3, from: 'quest' }); expect(b.contents.some(d => d.kind === 'box')).toBe(false); gold += b.gold; }
    expect(gold).toBeGreaterThan(0);
  });
  it('point 22: a leaned row weighs 3 plain rows whatever its fitted weight (a tiny ticket weight does not shrink the lean)', () => {
    const s = newGame({ seed: 21 }), n = (lean: string[]): number => { let k = 0; for (let i = 0; i < 400; i++) k += loot(s, 150, { cap: 5, ir: 0, level: 3, from: 'quest', lean }).drops.filter(d => d.kind === 'ticket' && d.ticket.kind === 'recruit').length; return k; };
    expect(P.loot.ticketWeights.recruit!).toBeLessThan(0.1);
    expect(n(['recruit'])).toBeGreaterThan(5 * Math.max(1, n([])));
  });
  it('point 25: a recruit prize past the first two unit tickets is a lootbox, opened when its rung is crossed', () => {
    const k = Array.from({ length: 40 }, (_, i) => rung(i)).find(r => r.kind === 'box')!.index;
    expect(k).toBe(P.prestige.ladder.prizeBoxes[0]![0]);
    const s = newGame({ seed: 22 }), ev: any[] = [];
    s.base.prestige.held = rungAt(k);
    claimRungs(s, ev);
    expect(ev.some(e => e.t === 'box')).toBe(true);
  });
});
