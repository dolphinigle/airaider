// D-0255: one coin is one point. Every number on a merc card flips its own round(power × coins) coins, each heads 1 point; ailments
// flip apart from the hit and land with potency at least 1; a hit crit turns every coin of every flip that action makes heads.
import { describe, expect, it } from 'vitest';
import { seedRng } from '../src/engine/rng';
import { useAbility } from '../src/engine/fight/resolve';
import { fightChoices } from '../src/engine/fight';
import { abilityDetails, abilityEstimate } from '../src/engine/index';
import { describe as describeAb } from '../src/cli/screen';
import type { Ability, GameEvent, Unit } from '../src/engine/types';
import { foe, merc, setup, stats, strikeAb } from './fixtures/units';

type FlipEv = Extract<GameEvent, { t: 'flip' }>;
const one = (id: string) => ({ main: id, ids: [id], shares: [1] });
const flips = (ev: GameEvent[]): FlipEv[] => ev.filter((e): e is FlipEv => e.t === 'flip');
const dealt = (ev: GameEvent[], id: string): number => ev.reduce((s, e) => s + (e.t === 'damage' && e.unit === id ? e.amount : 0), 0);
const keenPlus = (u: Unit): void => { u.tokens.push({ kind: 'keen', plus: true, copies: 1, idle: 0 }); };
/** 13 coins: STR 10 + Blade 3 (STR 10 adds no damage) */
const m13 = (abilities: Ability[], o: Partial<Unit> = {}): Unit => merc('m', { skills: { Blade: { level: 3, attrs: ['STR'] } }, abilities, ...o });
const bigFoe = (): Unit => foe('f', { maxHp: 500, hp: 500 });

describe('one coin is one point (D-0255)', () => {
  it('a 100% / 80% / 150% hit flips round(power × 13) = 13 / 10 / 20 coins and deals exactly its heads', () => {
    for (const [power, coins] of [[1, 13], [0.8, 10], [1.5, 20]] as const) {
      for (let seed = 1; seed <= 30; seed++) {
        const m = m13([strikeAb(power)]), f = bigFoe();
        const { c, ev } = setup([m], [f], seed);
        useAbility(c, m, m.abilities[0]!, one('f'));
        const [x] = flips(ev);
        expect(x).toMatchObject({ coins });
        expect(flips(ev)).toHaveLength(1);
        expect(dealt(ev, 'f')).toBe(x!.heads);
      }
    }
  });

  it('the preview and the details show the hit coins; the range is 0..coins', () => {
    const m = m13([strikeAb(0.8)]);
    const { s, c } = setup([m], [bigFoe()]);
    c.f.acting = 'm';
    const pv = fightChoices(s).find(x => x.id === 'a1')!.preview!;
    expect(pv.coins).toBe(10);
    expect(pv.dmg).toEqual([0, 10]);
    expect(pv.est).toMatchObject({ min: 0, max: 10 });
    expect(abilityDetails(m, m.abilities[0]!).power).toMatch(/^🪙10 damage/);
    expect(describeAb(m.abilities[0]!, undefined, m)).toMatch(/🪙10 Phys/);
    expect(describeAb(m.abilities[0]!)).toMatch(/80% Phys/); // no merc: the % form
  });

  it('an ailment flips its own coins, round(share × the hit\'s power × coins) (D-0259): a 60% hit with Bleed flips 8 for the hit and 2 for Bleed', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const m = m13([strikeAb(0.6, { effects: [{ k: 'stack', stack: 'bleed' }] })]), f = bigFoe();
      const { c, ev } = setup([m], [f], seed);
      useAbility(c, m, m.abilities[0]!, one('f'));
      const [hit, bleed] = flips(ev);
      expect(hit).toMatchObject({ coins: 8 });
      expect(bleed).toMatchObject({ coins: 2, for: 'Bleed' }); // 25% × 60% × 13 = 1.95 → 2
      expect(bleed!.text).toMatch(/flips [●○]+ \d\/2 for Bleed/);
      expect(f.stacks).toEqual([{ kind: 'bleed', potency: Math.max(1, bleed!.heads), count: 3, source: 'm' }]);
    }
  });

  it('an ailment that lands has potency at least 1, even on 0 heads (replaces D-0178 "0 heads, no status")', () => {
    const poison: Ability = { id: 'Blade|Venom', name: 'Venom', skill: 'Blade', from: [1, 2, 3, 4], target: { side: 'foe' }, effects: [{ k: 'stack', stack: 'poison' }] };
    let zero = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const m = merc('m', { stats: stats({ LUK: -100 }), abilities: [poison] }), f = bigFoe(); // heads chance at its floor
      const { c, ev } = setup([m], [f], seed);
      useAbility(c, m, poison, one('f'));
      const [x] = flips(ev);
      expect(x).toMatchObject({ coins: 3, for: 'Poison' }); // round(25% × 10)
      if (x!.heads === 0) zero++;
      expect(f.stacks).toEqual([{ kind: 'poison', potency: Math.max(1, x!.heads), count: 3, source: 'm' }]);
    }
    expect(zero).toBeGreaterThan(0);
  });

  it('a crit on the hit makes every coin of every flip of that action heads', () => {
    const ab = strikeAb(0.8, { effects: [{ k: 'stack', stack: 'bleed' }, { k: 'heal', power: 0.5, to: 'self' }] });
    const m = m13([ab], { maxHp: 100, hp: 50 }), f = bigFoe();
    keenPlus(m);
    const { c, ev } = setup([m], [f]);
    useAbility(c, m, ab, one('f'));
    const fs = flips(ev);
    expect(fs.map(x => [x.coins, x.heads, x.crit])).toEqual([[10, 10, true], [3, 3, true], [7, 7, true]]); // hit 10, Bleed 3, heal round(6.5) = 7
    expect(dealt(ev, 'f')).toBe(10);
    expect(f.stacks[0]).toMatchObject({ potency: 3 });
    expect(m.hp).toBe(57);
  });

  it('after a crit, the card\'s later hits are all heads too (D-0258); the estimate agrees', () => {
    const ab = strikeAb(0.5, { hit: { power: 0.5, type: 'Physical', hits: 3 } });
    const m = m13([ab]), f = bigFoe();
    keenPlus(m); // Keen+: the first hit crits
    const { c, ev } = setup([m], [f]);
    useAbility(c, m, ab, one('f'));
    expect(flips(ev).map(x => [x.coins, x.heads, x.crit])).toEqual([[7, 7, true], [7, 7, true], [7, 7, true]]);
    expect(dealt(ev, 'f')).toBe(21);
    // 7 coins at 50%, 5% crit per hit: hit k averages 3.675 until a crit, 7 after one → 3.675 + 3.841 + 3.999 = 11.5 (11.0 if hits stayed apart)
    expect(abilityEstimate(m13([ab]), ab).dmg).toMatchObject({ min: 0, max: 21, avg: 11.5 });
  });

  it('a hit-based ailment keeps the hit\'s Strength after its own flip (D-0255, D-0258); a no-hit one does not', () => {
    const ab = strikeAb(1, { effects: [{ k: 'stack', stack: 'bleed' }] });
    for (let seed = 1; seed <= 20; seed++) {
      const m = m13([ab]), f = bigFoe();
      m.tokens.push({ kind: 'strength', plus: false, copies: 1, idle: 0 });
      const { c, ev } = setup([m], [f], seed);
      useAbility(c, m, ab, one('f'));
      const bleed = flips(ev).find(x => x.for === 'Bleed')!;
      expect(f.stacks[0]).toMatchObject({ potency: Math.ceil(Math.max(1, bleed.heads) * 1.5 - 1e-9) });
    }
  });

  it('a heal heals the heads of its own flip of round(power × coins)', () => {
    const mend: Ability = { id: 'Blade|Mend', name: 'Mend', skill: 'Blade', from: [1, 2, 3, 4], target: { side: 'ally' }, effects: [{ k: 'heal', power: 0.8 }] };
    let seen = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const m = m13([mend]), t = merc('t', { maxHp: 100, hp: 10 });
      const { c, ev } = setup([m, t], [bigFoe()], seed);
      useAbility(c, m, mend, one('t'));
      const [x] = flips(ev);
      expect(x).toMatchObject({ coins: 10, for: 'heal', crit: false }); // a no-hit card never crits
      expect(t.hp).toBe(10 + x!.heads);
      seen += x!.heads;
    }
    expect(seen).toBeGreaterThan(0);
    const m = m13([mend], { maxHp: 100, hp: 100 }); // the plain receiver has the user's max HP: cap 25
    expect(abilityEstimate(m, mend).heal).toMatchObject({ min: 0, max: 10 });
    expect(describeAb(mend, undefined, m)).toMatch(/heal 🪙10/);
  });

  it('the Bleed potency estimate is the own flip, at least 1, cut by the target resistance', () => {
    const ab = strikeAb(1, { effects: [{ k: 'stack', stack: 'bleed' }] });
    const m = m13([ab]), f = bigFoe();
    f.resist.defense.Physical = 0.5;
    const { s, c } = setup([m], [f]);
    c.f.acting = 'm';
    expect(abilityDetails(m, ab).effects[0]!.text).toBe('Bleed on the target: 🪙3 damage each turn, 3 turns');
    expect(abilityDetails(m, ab, { state: s, target: 'f' }).effects[0]!.text).toBe('Bleed on the target: 🪙3 (1–2 on f) damage each turn, 3 turns'); // 1..3 × 50%, rounded up
  });

  it('a stored Riposte flips round(its power × the stored coins)', () => {
    const rip: Ability = { id: 'Blade|Riposte', name: 'Riposte', skill: 'Blade', from: [1, 2, 3, 4], target: { side: 'self' }, effects: [{ k: 'state', state: 'riposte', turns: 1 }] };
    const m = m13([rip]), f = bigFoe();
    const { c, ev } = setup([m], [f]);
    useAbility(c, m, rip, { main: null, ids: ['m'], shares: [1] });
    c.s.rng = seedRng(5);
    useAbility(c, f, { id: 'Foe|Hit', name: 'Hit', skill: 'Foe', from: [1, 2, 3, 4], target: { side: 'foe' }, hit: { power: 1, dmg: 1, type: 'Physical' }, effects: [] }, one('m'));
    const r = flips(ev).find(x => x.for === 'Riposte')!;
    expect(r.coins).toBe(8); // 60% × 13 = 7.8 → 8
  });
});
