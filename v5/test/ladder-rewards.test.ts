// D-1103 points 3 and 333 (E-0406): the ladder's consumable rungs are a fixed table: the raises at the star caps' cusps, rare copies,
// 18 healing potions (two of each star), the rest Skill XP and (D-1237) the orbs that were gold; D-1103 point 1149: the Skill XP rungs lootboxes.
import { describe, expect, it } from 'vitest';
import { P, newGame } from '../src/engine';
import { claimRungs, rung, rungFor } from '../src/engine/base';
import { itemTierOf, parseItem } from '../src/engine/loot/table';
import type { GameEvent } from '../src/engine/types';

const table = P.prestige.ladder.rewards;
const items = table.map(([k, x]) => [k, parseItem(x)] as const);

describe('D-1103 point 333: the ladder\'s reward table', () => {
  // D-1103 point 1278: the table re-placed on the 155-rung ladder (E-0406 rescale.mts), so every consumable rung has its row again (was skipped, D-1169)
  it('every consumable rung of the ladder has its reward, and only those', () => {
    const c = P.prestige.ladder.cycle;
    const want = P.prestige.ladder.rungs.map((_, k) => k).filter(k => k > 0 && c[(k - 1) % c.length] === 'item');
    expect(table.map(x => x[0])).toEqual(want);
  });
  it('the designer\'s split: 18 potions, two of each star; Skill XP of all three forms; D-1237: the gold rungs are orbs, every fifth an exalt', () => {
    const heal = items.filter(([, it]) => it?.kind === 'heal').map(([, it]) => it!.star);
    expect(heal).toEqual([1, 1, 1.5, 1.5, 2, 2, 2.5, 2.5, 3, 3, 3.5, 3.5, 4, 4, 4.5, 4.5, 5, 5]);
    expect(items.filter(([, it]) => it?.kind === 'skillXp').every(([, it]) => it!.form === 'generic')).toBe(true); // D-1103 points 1149, 1152: only any-skill Skill XP is left; no named skill's
    expect(table.filter(([, x]) => x.startsWith('gold:'))).toEqual([]);
    const orbs = items.filter(([, it]) => it?.kind === 'reroll' || it?.kind === 'exalt');
    expect(orbs).toHaveLength(24); // D-1103 point 1356: the 154-rung ladder's 24 gold rungs (point 1334's 151-rung ladder 23) (point 1278's 155-rung ladder 24; 65 on the 318-rung one)
    expect(orbs.map(([, it], i) => it!.kind === 'exalt' ? i % 5 : -1).filter(i => i >= 0).every(i => i === 4)).toBe(true); // every fifth
    expect(orbs.every(([, it]) => it!.star! >= P.relic.orbFrom)).toBe(true);
  });
  it('one raise of each star: Raise any skill 2★ to 5★, Raise attack skill 2½★ to 5★, the attack one first at each star', () => {
    const r = (form: string) => items.filter(([, it]) => it?.kind === 'raise' && it.form === form);
    expect(r('generic').map(([, it]) => it!.star)).toEqual([2, 2.5, 3, 3.5, 4, 4.5, 5]);
    expect(r('best').map(([, it]) => it!.star)).toEqual([2.5, 3, 3.5, 4, 4.5, 5]);
    for (const [k, it] of r('best')) expect(k).toBeLessThan(r('generic').find(([, g]) => g!.star === it!.star)![0]);
  });
  it('an orb rung pays its orb (D-1237: kept until the Reliquary stands); an item rung its item', () => {
    const [k, x] = table.find(([, x]) => x.startsWith('item:reroll:'))!;
    const s = newGame({ seed: 3 });
    expect(rung(k)).toMatchObject({ kind: 'item', item: parseItem(x) });
    expect(rungFor(s, k).note).toMatch(/Reliquary/);
    s.base.prestige.rungs = k; s.base.prestige.held = rung(k).at; s.base.prestige.boxes = P.prestige.ladder.boxes.length; // the box rungs passed already
    const ev: GameEvent[] = [];
    claimRungs(s, ev);
    expect(s.inv!.stacks.some(st => st.kind === 'reroll' && st.star === parseItem(x)!.star)).toBe(true);
    const [kr, xr] = table.find(([, x]) => x.startsWith('item:raise:best'))!;
    expect(rungFor(s, kr).item).toEqual(parseItem(xr));
    expect(rungFor(s, kr).text).toContain('Raise main skill');
  });
  it('D-1103 points 1149, 1152: the 88 named-skill and random-skill Skill XP rungs are lootboxes, worth the item each replaced, their stars rising with the ladder; one opens at once', () => {
    const boxes = table.filter(([, x]) => x.startsWith('box:')).map(([k, x]) => [k, ...x.split(':').slice(1).map(Number)] as [number, number, number]);
    expect(boxes).toHaveLength(32); // D-1103 point 1334: on the 151-rung ladder (point 1278's 155-rung one 33; was 88)
    expect(new Set(boxes.map(b => b[2]))).toEqual(new Set([37, 49])); // the 1★ named-skill and random-skill Skill XP items' worth
    expect(items.filter(([, it]) => it?.kind === 'skillXp')).toHaveLength(16); // point 1152: the any-skill ones are Skill XP again (point 1356: 16 on the 154-rung ladder; point 1334 15; point 1278's 16, was 43)
    expect(boxes.every((b, i) => i === 0 || b[1] >= boxes[i - 1]![1])).toBe(true);
    const [k, star, worth] = boxes[0]!;
    expect(rung(k)).toMatchObject({ kind: 'box', star, worth, prize: false });
    expect(rung(k).text).toMatch(/lootbox \(worth \d+ gold\)/);
    const s = newGame({ seed: 3 }), gold = s.gold;
    s.base.prestige.rungs = k; s.base.prestige.held = rung(k).at; s.base.prestige.boxes = P.prestige.ladder.boxes.length;
    const ev: GameEvent[] = [], lines = claimRungs(s, ev);
    expect(s.base.prestige.rungs).toBe(k + 1);
    expect(lines.join(' ') + ev.map(e => JSON.stringify(e)).join(' ')).toMatch(/lootbox/);
    expect(s.gold).toBeGreaterThanOrEqual(gold);
  });
  it('the 2★ generic raise (the ladder\'s only) reads a tier under the 2½★\'s', () => {
    const t25 = itemTierOf({ kind: 'raise', form: 'generic', star: 2.5 }), t2 = itemTierOf({ kind: 'raise', form: 'generic', star: 2 });
    expect(t2).toBe(t25 - 1);
  });
});
