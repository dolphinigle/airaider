// designer 2026-10-27: a foe's corpse keeps its bad statuses (bleed, burn and the rest); its ailments tick once a round, its buffs go.
import { describe, expect, it } from 'vitest';
import '../src/engine/index';
import { die } from '../src/engine/fight/damage';
import { startRound } from '../src/engine/fight/turns';
import { foe, merc, setup } from './fixtures/units';

describe('a corpse keeps its debuffs', () => {
  it('keeps bad tokens and ailments, drops buffs; its bleed ticks at round start and can clear it', () => {
    const m = merc('m'), f = foe('a', { maxHp: 40, hp: 1 });
    const { c } = setup([m], [f, foe('b')], 2);
    const a = c.f.units.a!;
    a.stacks = [{ kind: 'bleed', potency: 6, count: 3 } as never, { kind: 'regen', potency: 5, count: 3 } as never];
    a.tokens = [{ kind: 'weak', plus: false } as never, { kind: 'block', plus: false } as never];
    die(c, a, m, true);
    expect(a.corpse).toBe(true);
    expect(a.stacks.map(s => s.kind)).toEqual(['bleed']);
    expect(a.tokens.map(t => t.kind)).toEqual(['weak']);
    const hp = a.hp; // 25% of 40 = 10
    startRound(c);
    expect(a.hp).toBe(hp - 6);
    expect(a.stacks[0]!.count).toBe(2);
    startRound(c); // 4 → cleared
    expect(a.corpse).toBe(false);
    expect(a.stacks).toEqual([]);
  });
});
