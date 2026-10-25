// D-0219: every ability mod is shown with what it does, from one engine helper (modDetails), carried by abilityDetails.
import { describe, expect, it } from 'vitest';
import { abilityDetails, modDetails } from '../src/engine/index';
import { ABILITY_MODS, applyMods, modsFitting } from '../src/engine/data/abilityMods';
import { ABILITIES, ability } from '../src/engine/data/abilities';
import { generateMerc } from '../src/engine/data/mercgen';
import { seedRng } from '../src/engine/rng';

const all = Object.values(ABILITIES);

describe('modDetails (D-0219)', () => {
  it('no mods, no lines', () => {
    expect(modDetails(ability('Two-handed|Heavy Strike'))).toEqual([]);
  });

  it('every mod on every card it fits reads as plain words: no engine keys, no blanks', () => {
    for (const m of Object.values(ABILITY_MODS)) {
      const fit = all.filter(a => modsFitting(a).some(x => x.name === m.name));
      expect(fit.length, m.name).toBeGreaterThan(0);
      for (const a of fit) {
        const [d] = modDetails(applyMods(a, [m.name]));
        expect(d!.id).toBe(m.name);
        expect(d!.name).not.toContain(':');
        expect(d!.text.length, `${m.name} on ${a.id}`).toBeGreaterThan(3);
        // engine jargon: camelCase keys, decision / migration tags, undefined numbers
        expect(d!.text, `${m.name} on ${a.id}`).not.toMatch(/[a-z][A-Z]|\bF\d+\b|D-\d{4}|undefined|NaN|token-only|\bcd\b/);
      }
    }
  });

  it('says what changes on this card: the element names the old type', () => {
    expect(modDetails(applyMods(ability('Two-handed|Heavy Strike'), ['Frosty']))).toEqual([{ id: 'Frosty', name: 'Frosty', text: 'deals Frost instead of Physical; 10% more damage' }]);
    expect(modDetails(applyMods(ability('Fire|Fireball'), ['Fiery']))[0]!.text).toBe('10% more damage (already Fire)');
  });

  it('each mod reads the card as the earlier mods left it', () => {
    const d = modDetails(applyMods(ability('Two-handed|Stunning Blow'), ['Quick', 'Measured']));
    expect(d.map(x => x.text)).toEqual(['cooldown 2 → 1', '20% more damage; cooldown 1 → 2']);
  });

  it('abilityDetails carries the mods with their words; a rolled merc shows one line per mod', () => {
    const { unit } = generateMerc(seedRng(5), { id: 'm1', level: 10 });
    for (const a of unit.abilities) {
      const d = abilityDetails(unit, a);
      expect(d.mods.map(m => m.id)).toEqual(a.mods ?? []);
      for (const m of d.mods) expect(m.text).not.toBe('');
    }
  });
});
