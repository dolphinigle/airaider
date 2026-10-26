// D-0281: the new mechanics work in fights, read in the card text and the AI's plain line, and are priced.
import { describe, expect, it } from 'vitest';
import { P } from '../src/engine/params';
import '../src/engine/index';
import { NO_BUFFS, offense } from '../src/engine/fight/damage';
import { useAbility } from '../src/engine/fight/resolve';
import { turnStart } from '../src/engine/fight/turns';
import { addState, pushStack } from '../src/engine/fight/statuses';
import { order } from '../src/engine/fight/core';
import { targetSets, usable } from '../src/engine/fight/targeting';
import { mercChoices } from '../src/engine/fight/choices';
import { abilityDetails } from '../src/engine/fight/details';
import { ABILITIES, ability, convertRow } from '../src/engine/data/abilities';
import { ABILITY_MODS, applyMods, fitMods, modDetails, modsFitting } from '../src/engine/data/abilityMods';
import { abilityValue } from '../src/engine/balance/value';
import { plainAbility } from '../src/engine/text/plain-ability';
import type { Ability } from '../src/engine/types';
import { foe, merc, setup, strikeAb } from './fixtures/units';
import { seedRng } from '../src/engine/rng';

const one = (id: string) => ({ main: id, ids: [id], shares: [1] });
const line = (ab: Ability): string => plainAbility(ab);
const details = (ab: Ability): string => { const d = abilityDetails(merc('m', { abilities: [ab] }), ab); return [...d.effects.map(e => e.text), ...d.costs, d.targets].join(' | '); };

describe('random target (pick: random)', () => {
  const ab = strikeAb(1, { id: 'Blade|Wild', target: { side: 'foe', ranks: [1, 2, 3, 4], pick: 'random' } });
  it('offers one choice, then hits a random living foe in reach; never a corpse', () => {
    const hit = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) {
      const m = merc('m', { abilities: [ab] }), fs = ['a', 'b', 'c'].map(id => foe(id, { maxHp: 999, hp: 999 }));
      fs[1]!.corpse = true;
      const { c, ev } = setup([m], fs, seed);
      const sets = targetSets(c, m, ab);
      expect(sets).toHaveLength(1);
      useAbility(c, m, ab, sets[0]!);
      const use = ev.find(e => e.t === 'use')!;
      expect(use.t === 'use' && use.targets).not.toContain('b');
      if (use.t === 'use') hit.add(use.targets[0]!);
    }
    expect([...hit].sort()).toEqual(['a', 'c']);
  });
  it('the choice says "a random foe"; card text and plain line say random; it pays back budget', () => {
    const m = merc('m', { abilities: [ab] });
    const { c } = setup([m], [foe('a'), foe('b')]);
    c.f.acting = m.id;
    expect(mercChoices(c, m).find(x => x.group === ab.name)!.label).toContain('a random foe');
    expect(details(ab)).toContain('random');
    expect(line(ab)).toContain('a random foe');
    const parsed = convertRow('Shooting', '1|Random Shot|3–4|a random foe in foe 1–4|80%||0 cd|new');
    expect(parsed.target).toEqual({ side: 'foe', ranks: [1, 2, 3, 4], pick: 'random' });
    expect(abilityValue(parsed).budgetLines.find(l => l.what.startsWith('random'))!.pts).toBe(20);
  });
});

describe('usable only from Stealth / only while hurt (cost.only)', () => {
  it('only from Stealth: not usable without Stealth, usable with it; +90 budget', () => {
    const ab = convertRow('Stealth', '1|Ambush|1–2|foe 1–2|190%||0 cd, only from Stealth|new');
    expect(ab.cost?.only).toEqual({ k: 'selfHas', status: 'stealth' });
    const m = merc('m', { abilities: [ab] });
    const { c } = setup([m], [foe('a')]);
    expect(usable(c, m, ab)).toBe(false);
    addState(c, m, 'stealth', 2, {});
    expect(usable(c, m, ab)).toBe(true);
    expect(abilityValue(ab).budgetLines.find(l => l.what === 'only from Stealth')!.pts).toBe(90);
    expect(line(ab)).toContain('only from Stealth');
    expect(details(ab)).toContain('usable only when you have Stealth');
  });
  it('only while hurt: not at full HP; +10 budget', () => {
    const ab = convertRow('Berserk', '2|Hurt Rage|1–4|self||Raging|0 cd, only while hurt|new');
    const m = merc('m', { abilities: [ab] });
    const { c } = setup([m], [foe('a')]);
    expect(usable(c, m, ab)).toBe(false);
    m.hp = m.maxHp - 1;
    expect(usable(c, m, ab)).toBe(true);
    expect(abilityValue(ab).budgetLines.find(l => l.what === 'only while hurt')!.pts).toBe(10);
    expect(line(ab)).toContain('only while you are hurt');
    expect(details(ab)).toContain('you are not at full HP');
  });
});

describe('Dread (stress each turn)', () => {
  it('a merc gains stress at each of its turns; a foe loses nothing (D-0284)', () => {
    const m = merc('m'), f = foe('f', { maxHp: 200, hp: 200 });
    const { c } = setup([m], [f]);
    addState(c, m, 'dread', 2, {});
    addState(c, f, 'dread', 2, {});
    turnStart(c, m);
    expect(m.stress).toBe(P.dreadStress);
    turnStart(c, f);
    expect(f.hp).toBe(200);
  });
  it('a card gives it ("Dread 3 rounds"); Ward stops it; it reads in both texts', () => {
    const ab = convertRow('Dark', '2|Dread Bolt|2–4|foe 1–3|50% Chaos|Dread 3 rounds|0 cd, minimal stress|new');
    expect(ab.effects).toContainEqual({ k: 'state', state: 'dread', turns: 3 });
    const m = merc('m', { abilities: [ab], skills: { Dark: { level: 1, attrs: ['CHA', 'CON'] } } }), f = foe('f', { maxHp: 999, hp: 999 }), g = foe('g', { maxHp: 999, hp: 999 });
    const { c } = setup([m], [f, g]);
    g.tokens.push({ kind: 'ward', plus: false, copies: 1, idle: 0 });
    useAbility(c, m, ab, one('f'));
    useAbility(c, m, ab, one('g'));
    expect(f.states.some(s => s.kind === 'dread')).toBe(true);
    expect(g.states.some(s => s.kind === 'dread')).toBe(false);
    expect(line(ab)).toContain('Dread');
    expect(details(ab)).toContain('stress each turn');
  });
  it('D-0284: the Terrifying mod is cut: never offered, and an old ability holding it drops it and keeps its other mods and full damage', () => {
    const base = ability('Two-handed|Heavy Strike');
    expect(ABILITY_MODS.Terrifying).toBeUndefined();
    expect(modsFitting(base).map(m => m.name)).not.toContain('Terrifying');
    const t = applyMods(base, ['Terrifying', 'Fire']);
    expect(t.mods).toEqual(['Fire']);
    expect(t.effects.some(e => e.k === 'state' && e.state === 'dread')).toBe(false);
    expect(t.hit!.power).toBeCloseTo(applyMods(base, ['Fire']).hit!.power);
    expect(modDetails({ ...t, mods: ['Terrifying', 'Fire'] }).map(d => d.name)).toEqual(['Fire']);
    expect(fitMods(seedRng(1), base, ['Terrifying'], 1, ['Terrifying'])).toEqual([]);
  });
});

describe('acting again (extraTurn)', () => {
  it('to self: the user takes one extra turn right after this one', () => {
    const ab: Ability = { id: 'Berserk|Again', name: 'Again', skill: 'Blade', from: [1, 2, 3, 4], target: { side: 'self' }, effects: [{ k: 'extraTurn', to: 'self' }], cost: { cd: 5 } };
    const m = merc('m', { abilities: [ab] }), f = foe('f');
    const { c } = setup([m], [f]);
    c.f.queue = ['f'];
    useAbility(c, m, ab, one('m'));
    expect(c.f.queue).toEqual(['m', 'f']);
    expect(line(ab)).toContain('you act again');
    expect(details(ab)).toContain('you act again');
    expect(abilityValue(ab).valueLines.find(l => l.what === 'you act again')!.pts).toBe(150);
  });
  it('an ally acting again is priced 150', () => {
    expect(abilityValue(ability('Leadership|Order Ally to Act Again')).valueLines.find(l => l.what === 'ally acts again')!.pts).toBe(150);
  });
});

describe('2-rank moves (D-0281: ×1.33, not double)', () => {
  it('a push 2 moves the foe 2 ranks; an ally step 2 moves the ally 2 ranks', () => {
    const push2 = strikeAb(1, { id: 'Blade|Push2', effects: [{ k: 'push', n: 2 }] });
    const ally2: Ability = { id: 'Warfare|Up2', name: 'Up2', skill: 'Blade', from: [1, 2, 3, 4], target: { side: 'ally', other: true }, effects: [{ k: 'allyStep', dir: 1, n: 2 }] };
    const m = merc('m', { abilities: [push2, ally2] }), a = merc('a'), b = merc('b');
    const fs = ['f', 'g', 'h'].map(id => foe(id, { maxHp: 999, hp: 999 }));
    const { c } = setup([a, m, b], fs);
    useAbility(c, m, push2, one('f'));
    expect(order(c.f, 'foe')).toEqual(['g', 'h', 'f']);
    useAbility(c, m, ally2, one('b'));
    expect(order(c.f, 'merc')).toEqual(['b', 'a', 'm']);
    expect(abilityValue(push2).valueLines.find(l => l.what === 'push 2')!.pts).toBeCloseTo(40, 0);
    expect(abilityValue(ally2).valueLines.find(l => l.what.startsWith('ally steps'))!.pts).toBeCloseTo(40, 0);
    expect(line(push2)).toContain('knocks the foe far back');
    expect(details(ally2)).toContain('2 ranks');
  });
  it('your own step out of the card\'s ranks pays back 20 a rank-move (2 ranks ×1.33); one that stays in its ranks pays nothing', () => {
    const out2 = convertRow('Single Weapon', '2|Charge|3–4|foe 1–2|100%||0 cd|new');
    out2.effects.push({ k: 'step', dir: 1, n: 2 });
    expect(abilityValue(out2).budgetLines.find(l => l.what.includes('out of position'))!.pts).toBeCloseTo(26.6, 0);
    expect(abilityValue(ability('Single Weapon|Advancing Lunge')).budgetLines.some(l => l.what.includes('out of position'))).toBe(false); // from 3 it lands in 2, still its rank
  });
});

describe('more damage against X is +80%, priced 20 on a 100% hit', () => {
  it('the conditional-bonus cards are +80% and on budget', () => {
    for (const a of Object.values(ABILITIES)) for (const m of a.hit?.mods ?? []) if (m.k === 'moreVs') expect(m.more).toBe(0.8);
    const x = abilityValue(convertRow('Fire', '2|Strike the Burning|1|foe 1|100%|80% more against a Burning foe|0 cd|new'));
    expect(x.valueLines.find(l => l.what.includes('condition'))!.pts).toBe(20);
  });
  it('the Hunter mods: +80% against a foe with that ailment, 10% less damage, one at a time', () => {
    const base = ability('Two-handed|Heavy Strike'), a = applyMods(base, ['Burn Hunter']);
    expect(a.hit!.power).toBeCloseTo(base.hit!.power * 0.9);
    const m = merc('m'), f = foe('f'), g = foe('g');
    const { c } = setup([m], [f, g]);
    pushStack(c, f, 'burn', 2, 3, m.id);
    expect(offense(c, m, a, a.hit, f, 10, NO_BUFFS, false) / offense(c, m, a, a.hit, g, 10, NO_BUFFS, false)).toBeCloseTo(1.8);
    expect(modsFitting(a).some(x => x.family === 'hunter' && x.name !== 'Burn Hunter')).toBe(true);
    expect(() => applyMods(base, ['Burn Hunter', 'Bleed Hunter'])).not.toThrow(); // applyMods doesn't police limits; rollMods / fitMods do
  });
});

describe('budget rules', () => {
  it('Marked 35 a turn with no delay; Taunt 3 rounds and its 1 Block leave room for a 40% shield', () => {
    const mark = convertRow('Warfare', '1|Mark Foe|1–3|foe 1–3||Mark 3 rounds|0 cd|new');
    expect(abilityValue(mark).valueLines[0]!.pts).toBe(105);
    const taunt = convertRow('Defender', '1|Taunt and Shield|1–2|self|40% shield|Taunting 3 rounds|0 cd|new');
    expect(taunt.effects.filter(e => e.k === 'token' && e.token === 'block')).toEqual([{ k: 'token', token: 'block', copies: 1 }]);
    expect(abilityValue(taunt).ratio).toBeCloseTo(1, 1);
  });
  it('no card gains no stress or cuts cooldowns', () => {
    for (const a of Object.values(ABILITIES)) {
      const all = JSON.stringify(a.effects);
      expect(all).not.toContain('"steeled"');
      expect(all).not.toContain('"cooldowns"');
    }
  });
});
