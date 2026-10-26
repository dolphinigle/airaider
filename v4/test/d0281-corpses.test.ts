// D-0281 (Holy): clearCorpses clears every corpse the hit touched and pays off only if one was cleared; text, plain line and price.
import { describe, expect, it } from 'vitest';
import '../src/engine/index';
import { useAbility } from '../src/engine/fight/resolve';
import { order } from '../src/engine/fight/core';
import { targetSets } from '../src/engine/fight/targeting';
import { abilityDetails } from '../src/engine/fight/details';
import { ability } from '../src/engine/data/abilities';
import { abilityValue } from '../src/engine/balance/value';
import { plainAbility } from '../src/engine/text/plain-ability';
import { foe, merc, setup } from './fixtures/units';

const one = (id: string) => ({ main: id, ids: [id], shares: [1] });

describe('clearCorpses', () => {
  it('an area hit clears every corpse on the line, however much HP it holds; living foes stay', () => {
    const ab = ability('Holy|Smite All and Clear Corpses');
    const m = merc('m', { abilities: [ab] }), fs = ['a', 'b', 'c'].map(id => foe(id, { maxHp: 999, hp: 999 }));
    const { c } = setup([m], fs, 3);
    Object.assign(c.f.units.b!, { corpse: true, dead: true, hp: 900 }); // a corpse holding far more HP than the hit deals
    useAbility(c, m, ab, targetSets(c, m, ab)[0]!);
    expect(order(c.f, 'foe')).toEqual(['a', 'c']);
    expect(c.f.units.b!.corpse).toBe(false);
  });
  it('clearing a corpse heals the squad; hitting a living foe heals no one', () => {
    const ab = ability('Holy|Clear Corpse to Heal All Allies');
    for (const corpse of [true, false]) {
      const m = merc('m', { abilities: [ab], maxHp: 100, hp: 40 }), m2 = merc('m2', { maxHp: 100, hp: 40 }), fs = [foe('a', { maxHp: 999, hp: 900 })];
      const { c } = setup([m, m2], [...fs, foe('z', { maxHp: 999, hp: 999 })], 5);
      if (corpse) Object.assign(c.f.units.a!, { corpse: true, dead: true });
      useAbility(c, m, ab, one('a'));
      expect(c.f.units.m2!.hp > 40, `corpse ${corpse}`).toBe(corpse);
      expect(c.f.units.a!.corpse).toBe(false);
      if (!corpse) expect(order(c.f, 'foe')).toContain('a');
    }
  });
  it('reads in the card text and the plain line, and is priced', () => {
    const ab = ability('Holy|Clear Corpse to Heal All Allies');
    const d = abilityDetails(merc('m', { abilities: [ab] }), ab);
    expect(d.effects.map(e => e.text).join(' | ')).toContain('clears every corpse it hits; if it clears one: heals every ally');
    expect(plainAbility(ab)).toContain('clears corpses, on clearing one: heals all allies');
    expect(abilityValue(ab).valueLines.some(l => l.what === 'clears corpses')).toBe(true);
  });
});
