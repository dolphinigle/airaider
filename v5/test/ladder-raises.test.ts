// D-1103 point 3 (R87): the ladder pays one generic raise of each star 2★ to 5★, once each, on the consumable rungs the paper names.
import { describe, expect, it } from 'vitest';
import { P, newGame, rung, rungFor } from '../src/engine';
import { itemTierOf } from '../src/engine/loot/table';

describe('D-1103 point 3: the ladder\'s generic raises', () => {
  it('one raise of each star 2★ to 5★, each on a consumable rung, shown and paid as itself', () => {
    const rz = P.prestige.ladder.raises;
    expect(rz.map(x => x[1])).toEqual([2, 2.5, 3, 3.5, 4, 4.5, 5]);
    const s = newGame({ seed: 1 });
    for (const [k, star] of rz) {
      const r = rung(k), f = rungFor(s, k);
      expect(r.kind).toBe('item');
      expect(f.item).toEqual({ kind: 'raise', form: 'generic', star });
      expect(f.text).toContain('Raise any skill');
    }
    // the other consumable rungs still draw theirs
    const plain = Array.from({ length: 40 }, (_, k) => k).filter(k => k > 0 && rung(k).kind === 'item' && !rz.some(x => x[0] === k));
    expect(plain.every(k => rung(k).item == null)).toBe(true);
  });
  it('the 2★ generic raise (the ladder\'s only) reads a tier under the 2½★\'s', () => {
    const t25 = itemTierOf({ kind: 'raise', form: 'generic', star: 2.5 }), t2 = itemTierOf({ kind: 'raise', form: 'generic', star: 2 });
    expect(t2).toBe(t25 - 1);
  });
});
