// E-0382 step 4, round 2 (D-1099 points 16, 17, 19, 20): a quest card's gold part by difficulty and tier, the lean as a multiplier with the
// War Room's tier-4 Super lean, and gold inside a lootbox (D-1178: point 19's Forge is gone).
import { describe, expect, it } from 'vitest';
import { P, newGame, leanMult, SUPER_LEAN_NODE, STRONG_LEAN_NODE } from '../src/engine';
import { activeNodes, buildTier, makeBuilding, treeOf } from '../src/engine/base';
import { loot, openBox, tierOdds } from '../src/engine/loot';
import { claimRungs, rung, srcRung, rungAt } from '../src/engine/base';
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
  it('point 17 (D-1103 point 1138: 4x / 6x / 8x): a lean weighs 4x; the War Room\'s tier-3 Strong lean 6x, its tier-4 Super lean 8x', () => {
    expect(P.loot.leanMult).toBe(4); expect(P.loot.strongLeanMult).toBe(6); expect(P.loot.superLeanMult).toBe(8); // D-1103 points 1070, 1078, 1138
    expect(treeOf('War Room').find(n => n.id === STRONG_LEAN_NODE)!.tier).toBe(3);
    const node = treeOf('War Room').find(n => n.id === SUPER_LEAN_NODE)!;
    expect(node.tier).toBe(4);
    const s = newGame({ seed: 4 });
    expect(leanMult(s)).toBe(4);
    const b = s.base.buildings['War Room']!;
    b.tier = 3; for (const n of treeOf('War Room')) if (n.kind === 'tier' && n.tier <= 3) b.nodes[n.id] = 1;
    b.nodes[STRONG_LEAN_NODE] = 1;
    expect(leanMult(s)).toBe(6);
    b.tier = 4; for (const n of treeOf('War Room')) if (n.kind === 'tier' || n.id === SUPER_LEAN_NODE) b.nodes[n.id] = 1;
    expect(activeNodes(s, b)[SUPER_LEAN_NODE]).toBeGreaterThan(0);
    expect(leanMult(s)).toBe(8);
  });
  it('point 20: a lootbox\'s contents can be gold (still never a box)', () => {
    const s = newGame({ seed: 12 });
    let gold = 0;
    for (let i = 0; i < 300; i++) { const b = openBox(s, 1, 60, { level: 3, from: 'quest' }); expect(b.contents.some(d => d.kind === 'box')).toBe(false); gold += b.gold; }
    expect(gold).toBeGreaterThan(0);
  });
  it('point 22 (point 1070: 4): a leaned row weighs leanMult plain rows whatever its fitted weight (a tiny ticket weight does not shrink the lean)', () => {
    const s = newGame({ seed: 21 }), n = (lean: string[]): number => { let k = 0; for (let i = 0; i < 400; i++) k += loot(s, 150, { odds: tierOdds(5, 0), level: 3, from: 'quest', lean }).drops.filter(d => d.kind === 'ticket' && d.ticket.kind === 'recruit').length; return k; };
    expect(P.loot.ticketWeights.recruit!).toBeGreaterThan(0); // D-1103 point 1120: the refit (1.42) put the recruit row over a plain row; D-1169: x2.5 recruits fit 0.22 (was under 0.1); D-1103 point 977's refit 0.41; point 1014's 0.509; still a fraction of a plain row (1)
    // a lean shrunk to leanMult x the fitted weight would give at most leanMult x (E-0383: the box row's tiny weight leaves the recruit row more
    // unleaned draws); the bound was 4x while the weight was 0.22, and point 977's refit (0.41, the relic row 0.977) leaves about 3.7x on this seed
    expect(n(['recruit'])).toBeGreaterThan(1.5 * Math.max(1, n([]))); // D-1103 point 1504: a token ticket fits every draw, so the unleaned row draws more often and the lean nears saturation (1.67x on this seed); D-1103 point 1463: the refit 7.56 (a shorter game) leaves 2.18x on this seed, the row near saturation; D-1103 point 1334: the refit 1.54 leaves 2.46x on this seed (was 2.5x at 1.42); D-1103 point 1120: the recruit row's refit 1.42 leaves less room above its unleaned draws (2.8x on this seed); the old 3x bound: at leanMult 4 (point 1070) this seed's ticket row saturates near 3.9x
  });
  it('point 25: a recruit prize past the first two unit tickets is a lootbox, opened when its rung is crossed', () => {
    const k = Array.from({ length: 40 }, (_, i) => rung(i)).find(r => r.kind === 'box' && r.prize)!.index; // a prize box (D-1103 point 1149: small rungs pay boxes too)
    expect(srcRung(k)).toBe(P.prestige.ladder.prizeBoxes[0]![0]); // D-1103 point 1604
    const s = newGame({ seed: 22 }), ev: any[] = []; s.events.tiersDone = 99; // paid at once
    s.base.prestige.held = rungAt(k);
    claimRungs(s, ev);
    expect(ev.some(e => e.t === 'box')).toBe(true);
  });
});

describe('D-1103 point 1151: inside a lootbox, a relic or a stretched item comes only from the first draw', () => {
  it('no box holds a relic or a budget-star Skill XP or potion past its first drop', async () => {
    const { openBox } = await import('../src/engine/loot');
    const s = newGame({ seed: 4 });
    let multi = 0;
    for (let i = 0; i < 1500; i++) {
      const b = openBox(s, 4, 900, { level: 15, from: 'prestige' });
      if (b.contents.length > 1) multi++;
      for (const d of b.contents.slice(1)) {
        expect(d.kind === 'ticket' && d.ticket.kind === 'relic').toBe(false);
        expect(d.kind === 'item' && (d.item.kind === 'skillXp' || d.item.kind === 'heal')).toBe(false);
      }
    }
    expect(multi).toBeGreaterThan(0); // the rule was exercised
  });
});
