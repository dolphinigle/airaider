// D-0213: merc max HP grows with level, CON scales it as a percentage; D-0217: foe hits follow the level's merc HP at its expected CON.
import { describe, expect, it } from 'vitest';
import { seedRng } from '../src/engine/rng';
import { baseMaxHp } from '../src/engine/data/mercgen';
import { foeHit } from '../src/engine/data/foes';
import { foeHit as foeCardHit } from '../src/engine/fight/resolve';
import { expectedMercHp, stdMercHp } from '../src/engine/data/hp';
import { levelUp, newMerc, rebuild } from '../src/engine/campaign/career';
import type { Stats } from '../src/engine/types';

const st = (CON: number): Stats => ({ STR: 10, DEX: 10, INT: 10, CHA: 10, CON, LUK: 10 });

describe('D-0213 merc max HP', () => {
  it('Lv 1: CON 10 / 14 / 6 = 30 / 42 / 18', () => {
    expect([10, 14, 6].map(c => baseMaxHp(st(c), [], 1))).toEqual([30, 42, 18]);
  });
  it('Lv 10: CON 10 / 14 / 6 = 57 / 80 / 35 (rounded up)', () => {
    expect([10, 14, 6].map(c => baseMaxHp(st(c), [], 10))).toEqual([57, 80, 35]);
  });
  it('traits and kit / injury increases multiply on top, then round up; min 1', () => {
    expect(baseMaxHp(st(10), ['Tough'], 1)).toBe(33);
    expect(baseMaxHp(st(10), [], 10, -0.2)).toBe(46); // 57 × 0.8 = 45.6 (Cracked Ribs)
    expect(baseMaxHp(st(0), [], 1)).toBe(1);
  });
  it('a level up raises max HP and adds the difference to current HP; a level reset never downs', () => {
    const u = newMerc(seedRng(5), 'm1', 1, new Set());
    u.career!.xp = 1e6;
    u.hp = u.maxHp - 5;
    const was = u.maxHp;
    levelUp(seedRng(6), u);
    expect(u.level).toBe(2);
    expect(u.maxHp).toBeGreaterThan(was);
    expect(u.hp).toBe(u.maxHp - 5);
    for (let i = 0; i < 8; i++) levelUp(seedRng(7 + i), u);
    const high = u.maxHp;
    u.hp = 3; u.level = 1; rebuild(u);
    expect(u.maxHp).toBeLessThan(high);
    expect(u.hp).toBeGreaterThanOrEqual(1);
    expect(u.hp).toBeLessThanOrEqual(u.maxHp);
  });
});

describe('D-0217 foe hit', () => {
  it('= 0.22 × the merc HP of the level at its expected CON (10 + 0.45 × (L − 1)): Lv 1 6.6, Lv 10 17.62', () => {
    expect(stdMercHp(10)).toBe(57);
    expect(expectedMercHp(1)).toBe(30);
    expect(expectedMercHp(10)).toBeCloseTo(57 * 1.405, 6); // CON 14.05
    expect(foeHit(1)).toBeCloseTo(6.6, 6);
    expect(foeHit(10)).toBeCloseTo(0.22 * 57 * 1.405, 6); // 17.6187
  });
  it('a foe card with no flat damage falls back to its own level', () => {
    const u = { level: 10 } as Parameters<typeof foeCardHit>[0];
    expect(foeCardHit(u, { power: 1, type: 'Physical' })).toBeCloseTo(0.22 * 57 * 1.405, 6);
    expect(foeCardHit({ ...u, level: 1 }, { power: 0.5, type: 'Physical' })).toBeCloseTo(3.3, 6);
  });
});
