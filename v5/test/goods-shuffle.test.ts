// D-1103 points 1125, 1128 (the designer: "they cannot have toggles from their own products"): no building's toggle draws a good it makes.
import { describe, expect, it } from 'vitest';
import { BUILDINGS, GOODS } from '../src/engine/data';

describe('the rule: a toggle never draws its own building\'s goods', () => {
  it('every toggle of every building consumes only goods made elsewhere', () => {
    const bad: string[] = [];
    for (const [name, b] of Object.entries(BUILDINGS)) {
      const makes = new Set(Object.values(GOODS).filter(g => g.sources.some(s => s.building === name)).map(g => g.name));
      for (const u of b.upgrades) if (u.kind === 'toggle') for (const g of u.consumes) if (makes.has(g)) bad.push(`${name}: ${u.name} draws ${g}`);
    }
    expect(bad).toEqual([]);
  });
});
