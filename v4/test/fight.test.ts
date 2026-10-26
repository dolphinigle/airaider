import { describe, expect, it } from 'vitest';
import { P } from '../src/engine/params';
import { choices, newGame, step } from '../src/engine/index';
import { NO_BUFFS, addStress, applyDamage, finish, healUnit, offense } from '../src/engine/fight/damage';
import { addTok, ageTokens, landPct, rollLand } from '../src/engine/fight/statuses';
import { useAbility } from '../src/engine/fight/resolve';
import { startRound, tickStacks } from '../src/engine/fight/turns';
import { withRider } from '../src/engine/fight/setup';
import { fightChoices, fightStep } from '../src/engine/fight';
import { order } from '../src/engine/fight/core';
import type { Ability, GameEvent, Unit } from '../src/engine/types';
import { foe, foeAb, merc, setup, stats, strikeAb } from './fixtures/units';

const keenPlus = (u: Unit): void => { u.tokens.push({ kind: 'keen', plus: true, copies: 1, idle: 0 }); }; // the attack crits: every coin heads
const one = (id: string) => ({ main: id, ids: [id], shares: [1] });
const dmgEvents = (ev: GameEvent[]) => ev.filter((e): e is Extract<GameEvent, { t: 'damage' }> => e.t === 'damage');

describe('damage order (D-0203 → D-0205)', () => {
  it('coins × increased × more → Defense → Block → − Chilled → + Shocked → round up', () => {
    const a = merc('a', { stats: stats({ STR: 15 }) }), t = foe('t');
    t.resist.defense.Physical = 0.25;
    const { c } = setup([a], [t]);
    a.stacks.push({ kind: 'chilled', potency: 2, count: 3, source: 't' });
    t.stacks.push({ kind: 'shocked', potency: 3, count: null, source: 'a' });
    const pre = offense(c, a, { skill: 'Blade' }, { power: 1, type: 'Physical' }, t, 10, { ...NO_BUFFS, str: 0.5 }, false);
    expect(pre).toBeCloseTo(15.75); // 10 × (1 + 5% STR) × 1.5 Strength
    expect(finish(a, t, 'Physical', pre, { shown: false, gmult: 0.5, shock: true })).toEqual({ dmg: 7, shocked: 3 }); // 15.75 × .75 × .5 − 2 + 3 = 6.9
  });
  it('foe hits on mercs cap at 40% hidden / 50% shown of max HP; a foe crit is ×1.5 more', () => {
    const m = merc('m'), f = foe('f');
    const { c } = setup([m], [f]);
    const pre = offense(c, f, { skill: 'Foe' }, undefined, m, 20, NO_BUFFS, false);
    expect(finish(f, m, 'Physical', pre, { shown: false, gmult: 1, shock: false }).dmg).toBe(12);
    expect(finish(f, m, 'Physical', pre, { shown: true, gmult: 1, shock: false }).dmg).toBe(15);
    expect(offense(c, f, { skill: 'Foe' }, undefined, m, 10, NO_BUFFS, true)).toBeCloseTo(15);
  });
  it("Death's Door deals 25% less; rounding up gives at least 1", () => {
    const a = merc('a', { deathsDoor: true, hp: 0 }), t = foe('t');
    const { c } = setup([a], [t]);
    expect(offense(c, a, { skill: 'Blade' }, undefined, t, 10, NO_BUFFS, false)).toBeCloseTo(7.5);
    expect(finish(a, t, 'Physical', 0.2, { shown: false, gmult: 1, shock: false }).dmg).toBe(1);
  });
  it('a full strike: crit flips all heads, action tokens and Block spent once, every Shocked instance cashed as part of the hit', () => {
    const a = merc('a', { abilities: [strikeAb(1)] }), t = foe('t', { maxHp: 100, hp: 100 });
    keenPlus(a);
    a.tokens.push({ kind: 'strength', plus: false, copies: 2, idle: 0 });
    t.tokens.push({ kind: 'block', plus: false, copies: 1, idle: 0 });
    t.stacks.push({ kind: 'shocked', potency: 3, count: null, source: 'a' }, { kind: 'shocked', potency: 2, count: null, source: 'a' });
    const { c, ev } = setup([a], [t]);
    useAbility(c, a, a.abilities[0]!, one('t'));
    const d = dmgEvents(ev);
    expect(d).toHaveLength(1);
    expect(d[0]).toMatchObject({ amount: 13, shocked: 5, crit: true }); // 10 × 1.5 × 0.5 + 5 = 12.5
    expect(a.tokens).toEqual([expect.objectContaining({ kind: 'strength', copies: 1 })]);
    expect(t.tokens).toEqual([]);
    expect(t.stacks).toEqual([]);
  });
  it('multi-hit: Block covers the whole action, Shocked only the first hit', () => {
    const a = merc('a', { abilities: [strikeAb(0.5, { hit: { power: 0.5, type: 'Physical', hits: 2 } })] }), t = foe('t', { maxHp: 100, hp: 100 });
    keenPlus(a);
    t.tokens.push({ kind: 'block', plus: false, copies: 1, idle: 0 });
    t.stacks.push({ kind: 'shocked', potency: 5, count: null, source: 'a' });
    const { c, ev } = setup([a], [t]);
    useAbility(c, a, a.abilities[0]!, one('t'));
    expect(dmgEvents(ev).map(e => e.amount)).toEqual([8, 3]); // 5 × .5 + 5 = 7.5 → 8; 2.5 → 3
  });
  it('multi-hit area (Twin Sweep): every hit lands on every foe in the area, hit by hit', () => {
    const sweep = strikeAb(0.5, { target: { side: 'foe', ranks: [1, 2], area: 'all' }, hit: { power: 0.5, type: 'Physical', hits: 2 } });
    const a = merc('a', { abilities: [sweep] }), t1 = foe('t1', { maxHp: 100, hp: 100 }), t2 = foe('t2', { maxHp: 100, hp: 100 });
    keenPlus(a);
    const { c, ev } = setup([a], [t1, t2]);
    useAbility(c, a, sweep, { main: 't1', ids: ['t1', 't2'], shares: [1, 1] });
    expect(dmgEvents(ev).map(e => e.unit)).toEqual(['t1', 't2', 't1', 't2']);
    expect(t1.hp).toBe(t2.hp);
    expect(t1.hp).toBeLessThan(100);
  });
});

describe('tokens (D-0182 to D-0187)', () => {
  it('copies cap at 3 per tier; opposites cancel 1 for 1, plus tier first; Stun caps at 1', () => {
    const u = merc('u');
    const { c } = setup([u], [foe('f')]);
    addTok(c, u, 'strength', false, 5);
    addTok(c, u, 'strength', true, 1);
    expect(u.tokens.map(t => [t.plus, t.copies])).toEqual([[false, 3], [true, 1]]);
    addTok(c, u, 'weak', false, 2);
    expect(u.tokens.map(t => [t.kind, t.plus, t.copies])).toEqual([['strength', false, 2]]);
    addTok(c, u, 'stun', false, 2);
    expect(u.tokens.find(t => t.kind === 'stun')!.copies).toBe(1);
  });
  it('expires after 3 untouched holder turns; a new copy restarts the count', () => {
    const u = merc('u');
    const { c } = setup([u], [foe('f')]);
    addTok(c, u, 'block', false, 1);
    ageTokens(c, u); ageTokens(c, u);
    addTok(c, u, 'block', false, 1);
    ageTokens(c, u); ageTokens(c, u); ageTokens(c, u);
    expect(u.tokens).toHaveLength(1);
    ageTokens(c, u);
    expect(u.tokens).toHaveLength(0);
  });
  it("Deathward can't be gained on Death's Door; Ward stops the next bad token", () => {
    const u = merc('u', { deathsDoor: true, hp: 0 }), f = foe('f');
    const { c } = setup([u], [f]);
    expect(addTok(c, u, 'deathward', false, 1)).toBe(0);
    f.resist.debuff = 0;
    addTok(c, f, 'ward', false, 1);
    expect(rollLand(c, u, f, { token: 'weak' }, 'weak')).toBe(false);
    expect(f.tokens).toEqual([]);
  });
});

describe('landing % (D-0178, D-0204 F1, D-0207)', () => {
  it('card chance minus the resistance', () => {
    const m = merc('m'), f = foe('f');
    expect(landPct(m, f, { token: 'weak' })).toBeCloseTo(0.9);
    expect(landPct(f, m, { token: 'weak' })).toBeCloseTo(0.5);
    f.stunBonus = 0.5;
    expect(landPct(m, f, { token: 'stun' })).toBeCloseTo(0.4); // consecutive stuns get harder
    expect(landPct(m, f, { move: true })).toBeCloseTo(0.9);
    f.tokens.push({ kind: 'grappled', plus: false, copies: 1, idle: 0 });
    expect(landPct(m, f, { move: true })).toBe(0);
    f.resist.debuff = 0.95;
    expect(landPct(m, f, { token: 'weak' })).toBeCloseTo(0.25); // Debuff resistance caps at 75%
    const g = foe('g', { mods: ['Unshakable'] });
    const { c } = setup([m], [g]);
    expect(landPct(m, g, { token: 'stun' })).toBe(0);
    void c;
  });
});

describe('stacks (D-0188 → D-0196)', () => {
  it('instances never merge; potency = heads of its own round(25% × coins) flip, then cut by Defense (D-0255)', () => {
    const a = merc('a', { abilities: [strikeAb(1, { effects: [{ k: 'stack', stack: 'bleed' }] })] }), t = foe('t', { maxHp: 100, hp: 100 });
    t.resist.defense.Physical = 0.5;
    const { c } = setup([a], [t]);
    keenPlus(a); useAbility(c, a, a.abilities[0]!, one('t'));
    keenPlus(a); useAbility(c, a, a.abilities[0]!, one('t'));
    expect(t.stacks).toEqual([
      { kind: 'bleed', potency: 2, count: 3, source: 'a' }, // round(25% × 10) = 3 coins, all heads on the crit, × (1 − 50%) = 1.5 → 2
      { kind: 'bleed', potency: 2, count: 3, source: 'a' },
    ]);
  });
  it('tick when the holder acts: Regen heals first, then every ailment as one sum; counts go down', () => {
    const u = merc('u', { hp: 20 });
    u.stacks.push(
      { kind: 'regen', potency: 4, count: 3, source: 'u' }, { kind: 'bleed', potency: 3, count: 3, source: 'f' },
      { kind: 'bleed', potency: 2, count: 1, source: 'f' }, { kind: 'burn', potency: 1, count: 2, source: 'f' },
    );
    const { c, ev } = setup([u], [foe('f')]);
    tickStacks(c, u);
    expect(u.hp).toBe(18);
    const order2 = ev.filter(e => e.t === 'heal' || e.t === 'damage').map(e => e.t);
    expect(order2).toEqual(['heal', 'damage']);
    expect(dmgEvents(ev)[0]!.amount).toBe(6);
    expect(u.stacks.map(s => [s.kind, s.potency, s.count])).toEqual([['regen', 4, 2], ['bleed', 3, 2], ['burn', 1, 1]]);
  });
  it('a DoT kill leaves no corpse; Shocked is not cashed by a tick', () => {
    const f = foe('f', { hp: 2 }), g = foe('g');
    f.stacks.push({ kind: 'bleed', potency: 5, count: 3, source: 'm' });
    g.stacks.push({ kind: 'poison', potency: 1, count: 3, source: 'm' }, { kind: 'shocked', potency: 4, count: null, source: 'm' });
    const { c } = setup([merc('m')], [f, g]);
    tickStacks(c, f); tickStacks(c, g);
    expect(f.dead).toBe(true);
    expect(f.corpse).toBe(false);
    expect(order(c.f, 'foe')).toEqual(['g']);
    expect(g.stacks.some(s => s.kind === 'shocked')).toBe(true);
  });
  it("Chilled cuts each hit of the holder's damaging action, then count −1", () => {
    const a = merc('a', { abilities: [strikeAb(1, { target: { side: 'foe', area: 'all' } })] });
    const t1 = foe('t1', { maxHp: 50, hp: 50 }), t2 = foe('t2', { maxHp: 50, hp: 50 });
    a.stacks.push({ kind: 'chilled', potency: 3, count: 2, source: 't1' });
    const { c, ev } = setup([a], [t1, t2]);
    keenPlus(a);
    useAbility(c, a, a.abilities[0]!, { main: null, ids: ['t1', 't2'], shares: [1, 1] });
    expect(dmgEvents(ev).map(e => e.amount)).toEqual([7, 7]);
    expect(a.stacks[0]!.count).toBe(1);
  });
});

describe("Death's Door and injuries (D-0165 → D-0173, D-0196, D-0203 → D-0205)", () => {
  it('0 HP → Death\'s Door with 1 injury and stress; each hit on it another injury; at 3 the next hit kills', () => {
    const m = merc('m', { hp: 5 }), m2 = merc('m2'), f = foe('f');
    const { c } = setup([m, m2], [f]);
    applyDamage(c, f, m, 10, { type: 'Physical', direct: true });
    expect([m.deathsDoor, m.hp, m.injuries.length, m.stress, m2.stress]).toEqual([true, 0, 1, P.stressDowned, P.stressAllyDowned]);
    applyDamage(c, f, m, 1, { type: 'Physical', direct: true });
    applyDamage(c, f, m, 1, { type: 'Physical', direct: true });
    expect(m.injuries.length).toBe(3);
    expect(m.dead).toBe(false);
    applyDamage(c, f, m, 1, { type: 'Physical', direct: true });
    expect(m.dead).toBe(true);
    expect(order(c.f, 'merc')).toEqual(['m2']);
  });
  it('reaching 0 with 3 injuries kills; Deathward prevents the entry injury; a full shield block is no injury', () => {
    const a = merc('a', { hp: 5, injuries: ['Fever', 'Shaken', 'Black Eye'] }), b = merc('b', { hp: 5 }), f = foe('f');
    b.tokens.push({ kind: 'deathward', plus: false, copies: 1, idle: 0 });
    const { c } = setup([a, b], [f]);
    applyDamage(c, f, a, 9, { type: 'Physical', direct: true });
    expect(a.dead).toBe(true);
    applyDamage(c, f, b, 9, { type: 'Physical', direct: true });
    expect([b.deathsDoor, b.injuries.length, b.tokens.length]).toEqual([true, 0, 0]);
    b.shield = 10;
    applyDamage(c, f, b, 4, { type: 'Physical', direct: true });
    expect(b.injuries.length).toBe(0);
  });
  it('all ailments tick together on Death\'s Door: one injury; a heal above 0 leaves it', () => {
    const m = merc('m', { hp: 0, deathsDoor: true });
    m.stacks.push({ kind: 'bleed', potency: 2, count: 3, source: 'f' }, { kind: 'poison', potency: 1, count: 3, source: 'f' }, { kind: 'burn', potency: 1, count: 3, source: 'f' });
    const { c } = setup([m], [foe('f')]);
    tickStacks(c, m);
    expect(m.injuries.length).toBe(1);
    healUnit(c, null, m, 3);
    expect([m.hp, m.deathsDoor]).toEqual([3, false]);
  });
  it('at 100 stress, further stress hits HP: 1% of max HP per point', () => {
    const m = merc('m', { stress: 95 });
    const { c } = setup([m], [foe('f')]);
    addStress(c, m, 10);
    expect([m.stress, m.hp]).toEqual([100, 28]); // 5 over → 1.5 → 2 HP
  });
});

describe('corpses (D-0171 → D-0174)', () => {
  it('a direct kill leaves a corpse at 25% max HP holding the rank; area hits strike it; at 0 the line closes up', () => {
    const a = merc('a', { abilities: [strikeAb(2), strikeAb(1, { id: 'Blade|Sweep', target: { side: 'foe', area: 'all' } })] });
    const f1 = foe('f1', { maxHp: 10, hp: 10 }), f2 = foe('f2', { maxHp: 50, hp: 50 }), f3 = foe('f3', { maxHp: 50, hp: 50 });
    const { c } = setup([a], [f1, f2, f3]);
    keenPlus(a); useAbility(c, a, a.abilities[0]!, one('f1'));
    expect([f1.corpse, f1.hp]).toEqual([true, 3]);
    expect(order(c.f, 'foe')).toEqual(['f1', 'f2', 'f3']);
    keenPlus(a); useAbility(c, a, a.abilities[1]!, { main: null, ids: ['f1', 'f2', 'f3'], shares: [1, 1, 1] });
    expect(f1.corpse).toBe(false);
    expect(order(c.f, 'foe')).toEqual(['f2', 'f3']);
  });
  it('push and pull move corpses', () => {
    const a = merc('a', { abilities: [strikeAb(0, { effects: [{ k: 'push', n: 1 }] })] });
    const f1 = foe('f1'), f2 = foe('f2');
    const { c } = setup([a], [f1, f2]);
    Object.assign(f1, { corpse: true, dead: true, hp: 3 });
    useAbility(c, a, a.abilities[0]!, one('f1'));
    expect(order(c.f, 'foe')).toEqual(['f2', 'f1']);
  });
});

describe('turns', () => {
  it('Haste first, Slow last; ties go to the merc; a two-action boss acts again 3 speed lower', () => {
    const m1 = merc('m1', { stats: stats({ DEX: 0 }) }), m2 = merc('m2', { stats: stats({ DEX: 30 }) });
    const f1 = foe('f1', { speed: 0 }), f2 = foe('f2', { speed: 1 }), boss = foe('b', { speed: 10, boss: true, size: 2, abilities: [foeAb(5)] });
    m2.tokens.push({ kind: 'slow', plus: false, copies: 1, idle: 0 });
    f2.tokens.push({ kind: 'haste', plus: false, copies: 1, idle: 0 });
    const { c } = setup([m1, m2], [f1, f2, boss]);
    c.f.round = 0;
    startRound(c);
    expect(c.f.queue).toEqual(['f2', 'b', 'b', 'm1', 'f1', 'm2']);
    expect(boss.intents).toHaveLength(2);
    expect(boss.intents!.every(i => i.shown)).toBe(true);
  });
  it('choices offer swaps with adjacent allies (not a Grappled one); a swap is the turn (D-0205)', () => {
    const m1 = merc('m1', { abilities: [strikeAb(1)] }), m2 = merc('m2'), m3 = merc('m3');
    const { s, c, ev } = setup([m1, m2, m3], [foe('f')]);
    c.f.acting = 'm2';
    expect(fightChoices(s).filter(x => x.cmd.t === 'swap').map(x => x.id)).toEqual(['swap1', 'swap3']);
    m3.tokens.push({ kind: 'grappled', plus: false, copies: 1, idle: 0 });
    expect(fightChoices(s).filter(x => x.cmd.t === 'swap').map(x => x.id)).toEqual(['swap1']);
    fightStep(s, { t: 'swap', unit: 'm2', with: 'm1' }, ev);
    expect(order(c.f, 'merc')).toEqual(['m2', 'm1', 'm3']);
  });
  it('the ability preview shows coins, the damage range and land %', () => {
    const m = merc('m', { abilities: [strikeAb(1, { effects: [{ k: 'token', token: 'weak' }] })] });
    const { s, c } = setup([m], [foe('f')]);
    c.f.acting = 'm';
    const a1 = fightChoices(s).find(x => x.id === 'a1')!;
    expect(a1.preview).toMatchObject({ coins: 10, dmg: [0, 10], land: [{ unit: 'f', what: 'weak', pct: 0.9 }] });
  });
});

describe('bosses (D-0117)', () => {
  const bigShot: Ability = { id: 'Boss|Big Shot', name: 'Big Shot', skill: 'Boss', from: [1, 2, 3, 4], target: { side: 'foe', area: 'all' }, hit: { power: 1.5, dmg: 10, type: 'Physical' }, effects: [], ai: { weight: 0, big: true } };
  it('the crew load the gun each round; a loaded gun replaces the first shown action with the big move', () => {
    const boss = foe('b', { boss: true, size: 2, speed: 4, mods: ['Loaded Gun'], abilities: [foeAb(5), bigShot] });
    const c1 = foe('c1', { mods: ['Crew'] }), c2 = foe('c2', { mods: ['Crew'] });
    const { c } = setup([merc('m')], [c1, c2, boss]);
    c.f.round = 0;
    startRound(c);
    expect([boss.load, boss.intents![0]!.ability]).toEqual([2, 'Foe|Hit']);
    startRound(c);
    expect(boss.intents![0]).toMatchObject({ ability: 'Boss|Big Shot', shown: true, big: true });
    expect(boss.load).toBe(0);
  });
  it('a landed stun cancels the shown big move', () => {
    const boss = foe('b', { boss: true, size: 2, abilities: [foeAb(5)] });
    boss.resist.stun = 0;
    const m = merc('m', { abilities: [strikeAb(0, { effects: [{ k: 'token', token: 'stun', chance: 2 }] })] });
    const { c } = setup([m], [boss]);
    boss.intents = [{ ability: 'Foe|Hit', target: 'm', shown: true, big: true }, { ability: 'Foe|Hit', target: 'm', shown: true }];
    useAbility(c, m, m.abilities[0]!, one('b'));
    expect(boss.intents).toEqual([{ ability: 'Foe|Hit', target: 'm', shown: true }]);
  });
});

describe('support rider and heal caps (D-0121 → D-0173, D-0115 → D-0178)', () => {
  it("a support card also makes the merc's best 0-cd weapon attack at 0.7 power", () => {
    const atk: Ability = strikeAb(1.2, { id: 'Single Weapon|Lunge', skill: 'Single Weapon', from: [1, 2], target: { side: 'foe', ranks: [1, 2] } });
    const brace: Ability = { id: 'Defender|Brace', name: 'Brace', skill: 'Defender', from: [1, 2, 3], target: { side: 'self' }, effects: [{ k: 'token', token: 'block' }] };
    const m = merc('m', { abilities: [atk, brace] });
    const r = withRider(m, brace);
    expect(r.hit?.power).toBeCloseTo(0.84);
    expect(r.target).toEqual(atk.target);
    expect(r.from).toEqual([1, 2, 3]); // the support keeps its own ranks; the attack joins from its own
    expect(r.rider).toEqual({ target: { side: 'self' }, effects: brace.effects, atkFrom: [1, 2], skill: 'Defender', atkName: atk.name });
  });
  it('merc heals cap at 25% of max HP (area half, E-0021); the ally ×0.8 is baked into the cards by the data port', () => {
    const heal: Ability = { id: 'Doc|Mend', name: 'Mend', skill: 'Doc', from: [1, 2, 3, 4], target: { side: 'ally' }, effects: [{ k: 'heal', maxHpShare: 0.5 }] };
    const healAll: Ability = { ...heal, id: 'Doc|All', target: { side: 'ally', area: 'all' } };
    const m = merc('m', { abilities: [heal, healAll] }), t = merc('t', { hp: 10 }), t2 = merc('t2', { hp: 10 });
    const { c } = setup([m, t, t2], [foe('f')]);
    useAbility(c, m, heal, one('t'));
    expect(t.hp).toBe(18); // 15, cap 7.5 → 8
    useAbility(c, m, healAll, { main: null, ids: ['t2'], shares: [1] });
    expect(t2.hp).toBe(14); // area cap 3.75 → 4
  });
});

describe('public API', () => {
  it('a full skirmish plays to an end through choices only', () => {
    let s = newGame({ seed: 3 });
    for (let i = 0; i < 300 && !s.fight?.result; i++) {
      const cs = choices(s);
      const pick = cs.find(x => x.cmd.t === 'ability') ?? cs.find(x => x.id === 'pass') ?? cs.find(x => x.cmd.t === 'begin')!;
      const r = step(s, pick.cmd);
      expect(r.events.some(e => e.t === 'error')).toBe(false);
      s = r.state;
    }
    expect(s.fight?.result).toMatch(/win|loss/);
    expect(JSON.parse(JSON.stringify(s))).toEqual(s);
  });
});
