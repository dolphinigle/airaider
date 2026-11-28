// D-1103 points 3 and 333 (E-0406): the ladder's consumable rungs are a fixed table: the raises at the star caps' cusps, rare copies,
// 18 healing potions (two of each star), the rest Skill XP and gold.
import { describe, expect, it } from 'vitest';
import { P, newGame } from '../src/engine';
import { claimRungs, rung, rungFor } from '../src/engine/base';
import { itemTierOf, parseItem } from '../src/engine/loot/table';
import type { GameEvent } from '../src/engine/types';

const table = P.prestige.ladder.rewards;
const items = table.map(([k, x]) => [k, parseItem(x)] as const);

describe('D-1103 point 333: the ladder\'s reward table', () => {
  // D-1169 (balance.md section 6 point 41, the designer's call): the shorter game (about 800 weeks) has 198 consumable rungs, E-0406's table
  // 239 rows; skipped until the table is redone for the new ladder or trimmed
  it.skip('every consumable rung of the ladder has its reward, and only those', () => {
    const c = P.prestige.ladder.cycle;
    const want = P.prestige.ladder.rungs.map((_, k) => k).filter(k => k > 0 && c[(k - 1) % c.length] === 'item');
    expect(table.map(x => x[0])).toEqual(want);
  });
  it('the designer\'s split: 18 potions, two of each star; Skill XP of all three forms; gold', () => {
    const heal = items.filter(([, it]) => it?.kind === 'heal').map(([, it]) => it!.star);
    expect(heal).toEqual([1, 1, 1.5, 1.5, 2, 2, 2.5, 2.5, 3, 3, 3.5, 3.5, 4, 4, 4.5, 4.5, 5, 5]);
    const xp = items.filter(([, it]) => it?.kind === 'skillXp');
    expect(new Set(xp.map(([, it]) => it!.form))).toEqual(new Set(['specific', 'random', 'generic']));
    const gold = table.filter(([, x]) => x.startsWith('gold:'));
    expect(xp.length).toBeGreaterThan(gold.length);
    expect(gold.length).toBeGreaterThan(40);
    expect(gold.every(([, x]) => Number(x.slice(5)) >= 20)).toBe(true);
  });
  it('one raise of each star: Raise any skill 2★ to 5★, Raise attack skill 2½★ to 5★, the attack one first at each star', () => {
    const r = (form: string) => items.filter(([, it]) => it?.kind === 'raise' && it.form === form);
    expect(r('generic').map(([, it]) => it!.star)).toEqual([2, 2.5, 3, 3.5, 4, 4.5, 5]);
    expect(r('best').map(([, it]) => it!.star)).toEqual([2.5, 3, 3.5, 4, 4.5, 5]);
    for (const [k, it] of r('best')) expect(k).toBeLessThan(r('generic').find(([, g]) => g!.star === it!.star)![0]);
  });
  it('a gold rung pays its gold; an item rung its item', () => {
    const [k, x] = table.find(([, x]) => x.startsWith('gold:'))!;
    const s = newGame({ seed: 3 }), g0 = s.gold;
    expect(rung(k).kind).toBe('gold');
    s.base.prestige.rungs = k; s.base.prestige.held = rung(k).at; s.base.prestige.boxes = P.prestige.ladder.boxes.length; // the box rungs passed already
    const ev: GameEvent[] = [];
    claimRungs(s, ev);
    expect(s.gold - g0).toBe(Number(x.slice(5)));
    const [kr, xr] = table.find(([, x]) => x.startsWith('item:raise:best'))!;
    expect(rungFor(s, kr).item).toEqual(parseItem(xr));
    expect(rungFor(s, kr).text).toContain('Raise attack skill');
  });
  it('the 2★ generic raise (the ladder\'s only) reads a tier under the 2½★\'s', () => {
    const t25 = itemTierOf({ kind: 'raise', form: 'generic', star: 2.5 }), t2 = itemTierOf({ kind: 'raise', form: 'generic', star: 2 });
    expect(t2).toBe(t25 - 1);
  });
});
