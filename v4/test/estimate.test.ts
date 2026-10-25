// D-0212: damage / heal / shield estimates (min, max, average) and ability details. The average is the expected value of the real
// resolution, computed without the game's rng; checked by hand and against simulated rolls through useAbility.
import { describe, expect, it } from 'vitest';
import { seedRng } from '../src/engine/rng';
import { useAbility } from '../src/engine/fight/resolve';
import { fightChoices } from '../src/engine/fight';
import { abilityDetails, abilityEstimate, estText } from '../src/engine/index';
import type { Ability, GameEvent, Unit } from '../src/engine/types';
import { foe, foeAb, merc, setup, stats, strikeAb } from './fixtures/units';

const one = (id: string) => ({ main: id, ids: [id], shares: [1] });
const dealt = (ev: GameEvent[], id: string): number => ev.reduce((s, e) => s + (e.t === 'damage' && e.unit === id ? e.amount : 0), 0);

/** 2 coins (CHA 2 + Blade Lv 0; STR 10 = no STR bonus), heads 50%, crit 5%; Twin Strike: 2 hits at 100% */
const twin: Ability = strikeAb(1, { hit: { power: 1, type: 'Physical', hits: 2 } });
const twoCoinMerc = (): Unit => merc('m', { stats: stats({ CHA: 2 }), skills: { Blade: { level: 0, attrs: ['CHA'] } }, abilities: [twin] });
/** the target: Block (−50% on the hits) and Shocked 3 (the first hit that lands > 0 deals +3) */
function blockedShocked(): { m: Unit; f: Unit; s: ReturnType<typeof setup>['s']; c: ReturnType<typeof setup>['c'] } {
  const m = twoCoinMerc(), f = foe('f');
  const { s, c } = setup([m], [f]);
  f.tokens.push({ kind: 'block', plus: false, copies: 1, idle: 0 });
  f.stacks.push({ kind: 'shocked', potency: 3, count: null, source: 'm' } as never);
  c.f.acting = 'm';
  return { m, f, s, c };
}

describe('estimates (D-0212)', () => {
  it('a 10-coin 100% strike on a plain foe: 0–10, average 0.95 × 5 + 0.05 × 10 = 5.25', () => {
    const m = merc('m', { abilities: [strikeAb(1)] });
    const { s, c } = setup([m], [foe('f')]);
    c.f.acting = 'm';
    const pv = fightChoices(s).find(x => x.id === 'a1')!.preview!;
    expect(pv.est).toEqual({ min: 0, max: 10, avg: 5.3 }); // 5.25 shown to one decimal
    expect(abilityEstimate(m, m.abilities[0]!, s).dmg).toEqual({ min: 0, max: 10, avg: 5.3 });
    expect(estText(pv.est!)).toBe('0–10 · avg 5.3');
  });

  it('two hits vs Block and Shocked: min, max and the average match a hand computation', () => {
    // per hit: P(0 heads) = .95·.25 = .2375, P(1) = .95·.5 = .475, P(2) = .95·.25 + .05 (crit) = .2875
    // damage per hit: ceil(h × 0.5) = 0, 1, 1; with Shocked (the first hit that lands): 0, 4, 4
    // E[no shock] = .7625, E[shock] = 3.05; hit 1: 3.05; hit 2: .2375·3.05 + .7625·.7625 = 1.30578125 → 4.35578125
    const { s } = blockedShocked();
    const pv = fightChoices(s).find(x => x.cmd.t === 'ability')!.preview!;
    expect(pv.est!.min).toBe(0);
    expect(pv.est!.max).toBe(5); // 4 + 1
    expect(pv.est!.avg).toBe(4.4);
  });

  it('the average matches simulated rolls through the real resolution', () => {
    let sum = 0;
    const N = 20000;
    for (let i = 0; i < N; i++) {
      const { s, c, m } = blockedShocked();
      s.rng = seedRng(1000 + i);
      useAbility(c, m, twin, one('f'));
      sum += dealt(c.ev, 'f');
    }
    expect(sum / N).toBeCloseTo(4.3558, 1);
  });

  it('computing an estimate never draws from the rng or changes the state', () => {
    const { s, m } = blockedShocked();
    const before = JSON.stringify(s);
    fightChoices(s);
    abilityDetails(m, twin, { state: s, target: 'f' });
    abilityEstimate(m, twin, s);
    expect(JSON.stringify(s)).toBe(before);
  });

  it('a foe hit: no crit 10, crit ×1.5 = 15 capped at 40% of 30 HP = 12; average 10.1', () => {
    const f = foe('f', { abilities: [foeAb(10)] });
    const t = merc('m');
    const { s } = setup([t], [f]);
    expect(abilityEstimate(f, f.abilities[0]!, s).dmg).toEqual({ min: 10, max: 12, avg: 10.1 });
  });

  it('heal and shield estimates follow the caps', () => {
    const heal: Ability = { id: 'Holy|Mend', name: 'Mend', skill: 'Blade', from: [1, 2, 3, 4], target: { side: 'self' }, effects: [{ k: 'heal', power: 1 }] };
    const m = merc('m', { abilities: [heal], maxHp: 100, hp: 100 });
    const e = abilityEstimate(m, heal); // out of a fight: the plain number, capped at 15% of 100 HP
    expect(e.heal!.max).toBe(10);
    expect(e.heal!.avg).toBe(5); // no crit on a no-hit card: 10 coins × 50%
    expect(e.dmg).toBeUndefined();
  });
});

describe('ability details (D-0212)', () => {
  it('lists coins, power, type, effects with land % vs a target, cooldown and the estimate', () => {
    const ab = strikeAb(1, { cost: { cd: 2 }, effects: [{ k: 'token', token: 'weak' }, { k: 'stack', stack: 'bleed' }] });
    const m = merc('m', { abilities: [ab] });
    const f = foe('f');
    const { s, c } = setup([m], [f]);
    c.f.acting = 'm';
    const d = abilityDetails(m, ab, { state: s, target: 'f' });
    expect(d.coins!.n).toBe(10);
    expect(d.coins!.text).toBe('STR 10 + Blade 0 = 10 coins'); // D-0218
    expect(d.power).toBe('🪙10 damage (100% of 10 coins, each heads 1 damage)'); // D-0255
    expect(d.type).toBe('Physical');
    expect(d.cooldown).toBe(2);
    expect(d.effects[0]).toMatchObject({ status: 'weak', pct: 0.9 });
    expect(d.effects[1]!.text).toBe('Bleed on the target: 🪙3 damage each turn, 3 turns'); // D-0255: round(25% × 10) coins
    expect(d.estimate.dmg).toEqual({ min: 0, max: 10, avg: 5.3 });
    expect(d.estimate.vsDmg).toEqual({ min: 0, max: 10, avg: 5.3 });
    expect(d.summary).toMatch(/Hits one foe in any rank for 0–10 Physical damage \(avg 5\.3\)/);
  });

  it('works out of a fight (a merc sheet) without a state', () => {
    const m = merc('m', { abilities: [strikeAb(1.5)] });
    const d = abilityDetails(m, m.abilities[0]!);
    expect(d.estimate.dmg).toEqual({ min: 0, max: 15, avg: 7.9 }); // D-0255: 15 coins, 1 damage a heads: 0.95 × 7.5 + 0.05 × 15 = 7.875
  });
});
