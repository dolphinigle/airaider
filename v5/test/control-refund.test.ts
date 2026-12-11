// D-1103 point 1433 (the designer: "if thrall terror is reduced because not enough control vs defiance thing, their needs should also be
// reduced proporitonally so the math checks out ... the 25 should be "refunded""): a thrall's dread goods are drawn at the Control share.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { consumeNeeds } from '../src/engine/base/week';
import { makeBuilding } from '../src/engine/base';
import { defianceSum } from '../src/engine/base/manpower';
import type { GameState } from '../src/engine/types';

const withThrall = (): GameState => {
  const s = newGame({ seed: 3 }), t = s.roster.mercs.pop()!;
  t.thrall = true; t.disposition = 'Longing';
  s.roster.thralls.push(t);
  for (const g of Object.keys(s.stock)) s.stock[g] = 999;
  s.stock.herbs = 999; s.stock.rags = 999;
  s.base.buildings['Captive Yard'] = makeBuilding('Captive Yard'); // Wellbeing served: its items make Terror (a ration, its upkeep, is drawn whole)
  return s;
};
const thrallUsed = (s: GameState): number => (s.base.flowLines ?? []).filter(l => l.amount < 0 && l.who === 'Captive Yard').reduce((a, l) => a - l.amount, 0);

describe('D-1103 point 1433: dread goods at the Control share', () => {
  it('full Control draws the whole share; half Control half; the line says so', () => {
    const full = withThrall(), half = withThrall(), d = defianceSum(full);
    expect(d).toBeGreaterThan(0);
    full.base.control = d * 10; half.base.control = d / 2;
    consumeNeeds(full, []); consumeNeeds(half, []);
    const a = thrallUsed(full), b = thrallUsed(half);
    expect(a).toBeGreaterThan(0);
    expect(b).toBeCloseTo(a / 2, 6);
    expect((half.base.flowLines ?? []).some(l => /thrall.*\(at 50%: Control short\)/.test(l.how))).toBe(true);
    // the score is untouched: the same dread scores either way (Terror is cut by the share in setMorale)
    expect(half.roster.thralls[0]!.needs).toEqual(full.roster.thralls[0]!.needs);
  });
});
