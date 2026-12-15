// D-1103 point 1419 (the designer: "goods should be clickable into a goods detail screen where you can see where its produced and used"):
// the good card's engine view, and the text UI's `good <name>`.
import { describe, expect, it } from 'vitest';
import { goodInfo, goodInfoText, newGame } from '../src/engine';
import { GOODS } from '../src/engine/data';

describe('D-1103 point 1419: a good\'s detail', () => {
  it('lists what makes it and what uses it, from the goods data, the need items and the battle items', () => {
    const s = newGame({ seed: 3 });
    const fruit = goodInfo(s, 'fruit');
    expect(fruit.makers.map(m => m.building)).toEqual(GOODS.fruit!.sources.map(x => x.building));
    expect(fruit.users.some(u => u.kind === 'recipe' && u.makes === 'juice')).toBe(true);
    expect(fruit.users.some(u => u.kind === 'need' && u.need === 'Food')).toBe(true);
    // D-1103 point 1430: a building's toggle that draws it (rope: the Training Pit's Leashes)
    expect(goodInfo(s, 'rope').users.some(u => u.kind === 'toggle' && u.label === 'Leashes' && u.building === 'Training Pit')).toBe(true);
    // D-1103 point 1583: the Climbing rope (an Arsenal item) draws rope; the Bandages on herbs are gone
    expect(goodInfo(s, 'rope').users.some(u => u.kind === 'item' && u.label === 'Climbing rope')).toBe(true);
    expect(goodInfo(s, 'herbs').users.some(u => u.kind === 'item')).toBe(false);
    // every recipe that takes a good is listed under that good
    for (const [g, d] of Object.entries(GOODS)) for (const src of d.sources) for (const r of src.recipes) for (const input of r)
      expect(goodInfo(s, input).users.some(u => u.kind === 'recipe' && u.makes === g && u.building === src.building)).toBe(true);
  });
  it('the text UI prints it', () => {
    const t = goodInfoText(goodInfo(newGame({ seed: 3 }), 'fruit')).join('\n');
    expect(t).toMatch(/^fruit: tier 1/);
    expect(t).toContain('Made at:');
    expect(t).toContain('Used by:');
    expect(t).toContain('  to make juice at the Brewery');
  });
});
