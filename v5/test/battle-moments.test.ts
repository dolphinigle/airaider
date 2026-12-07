// D-1103 point 1155: a fight's one notable moment (quest/moments.ts), read off its events, dealt by hash, said as a plain fact and in
// the stock lines; FT-074 (point 1156): a foe's look and gender as its art draws it (data/foeLooks.ts).
import { describe, expect, it } from 'vitest';
import type { FightEvent, FightHit, FightResult } from '../src/engine/types';
import { dealMoment, momentWords, moments } from '../src/engine/quest/moments';
import { foeLook } from '../src/engine/data/foeLooks';

const unit = (id: string, side: 'merc' | 'foe', maxHp: number, ability = 'attack') =>
  ({ id, name: id, side, hp: maxHp, maxHp, cooldown: 1, first: 0, ability, moveName: ability === 'attack' ? 'Attack' : 'Ember Rain', type: 'Fire' as const });
const start: FightEvent = { t: 'fightStart', at: 0, units: [unit('m1', 'merc', 50, 'area'), unit('m2', 'merc', 50), unit('f1', 'foe', 20), unit('f2', 'foe', 20), unit('f3', 'foe', 20)], clockAt: 30, text: '' };
const hit = (to: string, amount: number, hp: number, x: Partial<FightHit> = {}): FightHit => ({ to, amount, hp, tags: [], ...x });
const act = (unit: string, side: 'merc' | 'foe', hits: FightHit[], help: Extract<FightEvent, { t: 'act' }>['help'] = [], move = 'Attack'): FightEvent =>
  ({ t: 'act', at: 1, unit, side, kind: 'attack', move, hits, help, next: 2, tags: [], text: '' });
const result = (events: FightEvent[], won = true): Pick<FightResult, 'events' | 'won' | 'mercs'> =>
  ({ events: [start, ...events], won, mercs: [{ id: 'm1', downed: false }, { id: 'm2', downed: false }] as FightResult['mercs'] });
const kinds = (r: ReturnType<typeof result>) => moments(r).map(m => m.kind).sort();

describe('D-1103 point 1155: battle moments', () => {
  it('one blow felling two foes, its own move named (an engine-named move never is)', () => {
    const ms = moments(result([act('m1', 'merc', [hit('f1', 20, 0, { down: true }), hit('f2', 20, 0, { down: true })], [], 'Ember Rain')]));
    expect(ms.find(m => m.kind === 'felled')).toMatchObject({ unit: 'm1', n: 2, move: 'Ember Rain' });
    const plain = moments(result([act('m2', 'merc', [hit('f1', 20, 0, { down: true }), hit('f2', 20, 0, { down: true })])]));
    expect(plain.find(m => m.kind === 'felled')?.move).toBeUndefined();
    expect(momentWords(ms.find(m => m.kind === 'felled')!, id => ({ m1: 'Sela', m2: 'Ines' }[id] ?? id))).toBe("Sela struck down two foes with one blow (Sela's Ember Rain)");
  });

  it("a ward another merc gave, taking part of a foe's blow, is that merc's (the sim's 'ward' tag); a merc's own block is not", () => {
    const warded = result([act('m1', 'merc', [], [{ kind: 'ward', to: 'm2', amount: 6 }]), act('f1', 'foe', [hit('m2', 4, 46, { tags: ['ward −6'] })])]);
    expect(moments(warded).find(m => m.kind === 'ward')).toMatchObject({ unit: 'm1', to: 'm2' });
    const own = result([act('f1', 'foe', [hit('m2', 4, 46, { tags: ['block −6'] })])]);
    expect(kinds(own)).not.toContain('ward');
  });

  it('a heal on an ally about to fall is a save; a top-up is not', () => {
    const low = result([act('f1', 'foe', [hit('m2', 40, 10)]), act('m1', 'merc', [], [{ kind: 'heal', to: 'm2', amount: 10, hp: 20 }])]);
    expect(moments(low).find(m => m.kind === 'save')).toMatchObject({ unit: 'm1', to: 'm2' });
    const topUp = result([act('f1', 'foe', [hit('m2', 10, 40)]), act('m1', 'merc', [], [{ kind: 'heal', to: 'm2', amount: 10, hp: 50 }])]);
    expect(kinds(topUp)).not.toContain('save');
  });

  it('point 1162: a win with a merc standing under 5% HP; a crit of its own that did not fell; a foe\'s crit taken and stood', () => {
    const brink = result([act('f1', 'foe', [hit('m2', 48, 2)]), act('m1', 'merc', [hit('f1', 20, 0, { down: true })])]);
    expect(moments(brink).find(m => m.kind === 'brink')).toMatchObject({ unit: 'm2' });
    expect(kinds(result([act('f1', 'foe', [hit('m2', 45, 5)])]))).not.toContain('brink'); // 10%: a close call, not the brink
    const crits = moments(result([act('m1', 'merc', [hit('f1', 12, 8, { crit: true })]), act('f2', 'foe', [hit('m2', 9, 41, { crit: true })])]));
    expect(crits.find(m => m.kind === 'crit')).toMatchObject({ unit: 'm1' });
    expect(crits.find(m => m.kind === 'crit')?.fell).toBeUndefined();
    expect(crits.find(m => m.kind === 'foecrit')).toMatchObject({ unit: 'm2' });
    const n = (id: string) => ({ m1: 'Sela', m2: 'Ines' }[id] ?? id);
    expect(momentWords(crits.find(m => m.kind === 'crit')!, n)).toBe('Sela landed a perfect blow on a foe');
    expect(momentWords({ kind: 'crit', unit: 'm1', fell: true }, n)).toBe('Sela struck a foe down with one perfect blow');
    expect(momentWords(moments(brink).find(m => m.kind === 'brink')!, n)).toBe('Ines won that fight with almost no strength left');
  });

  it('a lost fight has none (what a merc did there was undone)', () => {
    expect(moments(result([act('m1', 'merc', [hit('f1', 20, 0, { down: true }), hit('f2', 20, 0, { down: true })])], false))).toEqual([]);
  });

  it('one is dealt by hash: the same key the same moment, and every kind the fight had comes up over keys', () => {
    const all = moments(result([
      act('m1', 'merc', [hit('f1', 20, 0, { down: true }), hit('f2', 20, 0, { down: true })]),
      act('m1', 'merc', [], [{ kind: 'ward', to: 'm2', amount: 6 }]), act('f3', 'foe', [hit('m2', 4, 46, { tags: ['ward −6'] })]),
    ]));
    expect(dealMoment(all, 'k')).toEqual(dealMoment(all, 'k'));
    const seen = new Set(Array.from({ length: 60 }, (_, i) => dealMoment(all, `k${i}`)!.kind));
    expect([...seen].sort()).toEqual(all.map(m => m.kind).sort());
    expect(dealMoment([], 'k')).toBeUndefined();
  });
});

describe('FT-074 (point 1156): a foe as its art draws it', () => {
  it('the art row by type, archetype and rank (the normal sheet where the rank has none); a stand-in type its stand-in\'s', () => {
    expect(foeLook('Bandits', 'Guardian')).toEqual({ what: 'Bandit wheel-shield thug, wolfkin', gender: 'man' });
    expect(foeLook('Insects', 'Guardian')?.gender).toBe('');
    expect(foeLook('Insects', 'Guardian', 'elite')?.what).toBe('Shieldback beetle'); // its own row, the coined "of Shellbreak" off
    expect(foeLook('Unknown', 'Guardian')).toBeUndefined();
    expect(foeLook('Bandits', undefined)).toBeUndefined();
  });
});
