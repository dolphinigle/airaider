// D-0218: every skill and ability shows the attribute it flips, and the details spell the coin sum out (one engine helper).
import { describe, expect, it } from 'vitest';
import { abilityAttrText, abilitySkillText, checkCoins, coinBreakdown, skillAttrText, skillWithAttr } from '../src/engine/index';
import { coinsFor } from '../src/engine/fight/damage';
import type { Ability, Unit } from '../src/engine/types';
import { foe, merc, stats } from './fixtures/units';

const ab = (skill: string, o: Partial<Ability> = {}): Ability => ({ id: `${skill}|X`, name: 'X', skill, from: [1, 2, 3, 4], target: { side: 'foe' }, hit: { power: 1, type: 'Physical' }, effects: [], ...o });
const withCareer = (u: Unit, checks: Record<string, number>): Unit => ({ ...u, career: { checks, xp: 0, quests: 0, locker: [] } as never });

describe('skillAttrText (D-0218)', () => {
  it('reads the skill tables: one attribute, two, check skills, Generic; nothing for an unknown or a foe skill', () => {
    expect(skillAttrText('Holy')).toBe('CHA');
    expect(skillAttrText('Dual Wield')).toBe('DEX+STR');
    expect(skillAttrText('Streetwise')).toBe('CHA+INT');
    expect(skillAttrText('Generic')).toBe('STR');
    expect(skillAttrText('Bone Magic')).toBe('');
    expect(skillWithAttr('Holy')).toBe('Holy (CHA)');
    expect(skillWithAttr('Bone Magic')).toBe('Bone Magic');
  });
  it("prefers the merc's own skill record; a foe shows none", () => {
    const m = merc('m', { skills: { Holy: { level: 2, attrs: ['CHA'] } } });
    expect(skillAttrText('Holy', m)).toBe('CHA');
    expect(abilityAttrText(ab('Holy'), foe('f'))).toBe('');
  });
  it('an ability shows its flip skill: a support card flips the attack skill', () => {
    expect(abilitySkillText(ab('Holy'))).toBe('Holy (CHA)');
    expect(abilitySkillText(ab('Dual Wield', { rider: { skill: 'Leadership', target: { side: 'ally' }, effects: [] } as never }))).toBe('Leadership, flips Dual Wield (DEX+STR)');
  });
});

describe('coinBreakdown (D-0218)', () => {
  it('one attribute: CHA 11 + Holy 2 = 13 coins, the same number the fight flips', () => {
    const m = merc('m', { stats: stats({ CHA: 11 }), skills: { Holy: { level: 2, attrs: ['CHA'] } } });
    const cb = coinBreakdown(m, ab('Holy'))!;
    expect(cb.attrs).toEqual([{ attr: 'CHA', value: 11 }]);
    expect([cb.attrPart, cb.skillLevel, cb.total, cb.kitCap]).toEqual([11, 2, 13, null]);
    expect(cb.text).toBe('CHA 11 + Holy 2 = 13 coins');
    expect(cb.total).toBe(coinsFor(m, ab('Holy')));
  });
  it('two attributes: 80% of the stronger + 20% of the weaker, rounded half up (D-0277: DEX 12, STR 9 → 11.4 → 11)', () => {
    const m = merc('m', { stats: stats({ DEX: 12, STR: 9 }), skills: { 'Dual Wield': { level: 2, attrs: ['DEX', 'STR'] } } });
    const cb = coinBreakdown(m, ab('Dual Wield'))!;
    expect(cb.attrPart).toBe(11);
    expect(cb.text).toBe('(80% DEX 12, 20% STR 9) = 11 + Dual Wield 2 = 13 coins');
    const low = merc('m', { stats: stats({ DEX: 12, STR: 8 }), skills: { 'Dual Wield': { level: 2, attrs: ['DEX', 'STR'] } } });
    expect(coinBreakdown(low, ab('Dual Wield'))!.attrPart).toBe(11); // 9.6 + 1.6 = 11.2
    const flip = merc('m', { stats: stats({ DEX: 8, STR: 13 }), skills: { 'Dual Wield': { level: 0, attrs: ['DEX', 'STR'] } } });
    expect(coinBreakdown(flip, ab('Dual Wield'))!.text).toBe('(80% STR 13, 20% DEX 8) = 12 + Dual Wield 0 = 12 coins'); // 10.4 + 1.6 = 12, stronger first
  });
  it('the kit cap: shown under it, applied over it', () => {
    const m = merc('m', { stats: stats({ DEX: 12, STR: 9 }), skills: { 'Dual Wield': { level: 2, attrs: ['DEX', 'STR'] } }, kitLevel: 1 }); // cap floor(13 + 1.5) = 14
    expect(coinBreakdown(m, ab('Dual Wield'))!.text).toBe('(80% DEX 12, 20% STR 9) = 11 + Dual Wield 2 = 13 coins, kit cap 14');
    const big = merc('m', { stats: stats({ DEX: 14, STR: 14 }), skills: { 'Dual Wield': { level: 3, attrs: ['DEX', 'STR'] } }, kitLevel: 1 });
    const cb = coinBreakdown(big, ab('Dual Wield'))!;
    expect([cb.raw, cb.kitCap, cb.total]).toEqual([17, 14, 14]);
    expect(cb.text).toBe('(80% DEX 14, 20% STR 14) = 14 + Dual Wield 3 = 17, kit cap 14: 14 coins');
    expect(cb.total).toBe(coinsFor(big, ab('Dual Wield')));
  });
  it('a skill not learned yet (a Lv 3 pick card) flips its own attribute at Lv 0', () => {
    const m = merc('m', { stats: stats({ CHA: 13, STR: 8 }) });
    expect(coinBreakdown(m, ab('Holy'))!.text).toBe('CHA 13 + Holy 0 = 13 coins');
  });
  it('a check: no kit cap, the check skill level, trained +8 (D-0262), Concussion −3; the total is checkCoins', () => {
    const m = withCareer(merc('m', { stats: stats({ CHA: 12, INT: 9 }), kitLevel: 0, injuries: ['Concussion'] }), { Streetwise: 3 });
    const cb = coinBreakdown(m, 'Streetwise')!;
    expect(cb.kitCap).toBeNull();
    expect(cb.text).toBe('(80% CHA 12, 20% INT 9) = 11 + Streetwise 3 + trained 8 − injury 3 = 19 coins');
    expect(cb.total).toBe(checkCoins(m, 'Streetwise'));
  });
  it('a foe has no breakdown', () => {
    expect(coinBreakdown(foe('f'), ab('Holy'))).toBeNull();
  });
});
