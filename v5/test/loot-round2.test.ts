// E-0382 step 4, round 2 (D-1099 points 16, 17, 19, 20): a quest card's gold part by difficulty and tier, the lean as a multiplier with the
// War Room's tier-4 Super lean, the Forge at tier 2, and gold inside a lootbox.
import { describe, expect, it } from 'vitest';
import { P, newGame, leanMult, SUPER_LEAN_NODE } from '../src/engine';
import { activeNodes, buildTier, makeBuilding, treeOf } from '../src/engine/base';
import { loot, openBox, tierOdds } from '../src/engine/loot';
import { claimRungs, rung, rungAt } from '../src/engine/base';
import { lineGold, makeBoard } from '../src/engine/quest';

describe('D-1099 round 2', () => {
  it('point 16, D-1100: a card pays its difficulty\'s gold share (70 / 60 / 50 / 40%) in gold; the rest goes to loot', () => {
    expect(P.loot.questGold).toEqual({ easy: 0.7, medium: 0.6, hard: 0.5, nightmare: 0.4 });
    expect(P.loot.draws).toBe(2); // D-1100: at most two things that are not gold
    const s = newGame({ seed: 3 });
    for (const q of makeBoard(s)) {
      // the gold part in full (D-1103 points 153-154: the fights', the treasure's and a gold prize; the old checks' net is gone)
      expect(lineGold(q)).toBeGreaterThanOrEqual(Math.round(q.budget * P.loot.questGold[q.difficulty]!));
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
    const s = newGame({ seed: 21 }), n = (lean: string[]): number => { let k = 0; for (let i = 0; i < 400; i++) k += loot(s, 150, { odds: tierOdds(5, 0), level: 3, from: 'quest', lean }).drops.filter(d => d.kind === 'ticket' && d.ticket.kind === 'recruit').length; return k; };
    expect(P.loot.ticketWeights.recruit!).toBeLessThan(0.5); // D-1169: x2.5 recruits fit 0.22 (was under 0.1); still a fraction of a plain row (1)
    expect(n(['recruit'])).toBeGreaterThan(4 * Math.max(1, n([]))); // a lean shrunk to 3 x the fitted weight would give at most 3x (E-0383: the box row's tiny weight leaves the recruit row more unleaned draws)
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
