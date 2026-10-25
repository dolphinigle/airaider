// Regression tests for the Step 1 audit findings (one per rules bug).
import { describe, expect, it } from 'vitest';
import { P } from '../src/engine/params';
import '../src/engine/index'; // wires the data port's passives into the fight engine
import { addStress, applyDamage } from '../src/engine/fight/damage';
import { useAbility } from '../src/engine/fight/resolve';
import { endTurn, turnStart } from '../src/engine/fight/turns';
import { prepareFight, withRider } from '../src/engine/fight/setup';
import { abilityOptions } from '../src/engine/fight/choices';
import { fightChoices, fightStep } from '../src/engine/fight';
import { order } from '../src/engine/fight/core';
import { seedRng } from '../src/engine/rng';
import { ability, SKILLS } from '../src/engine/data/abilities';
import { applyMods, modsFitting } from '../src/engine/data/abilityMods';
import { areaShares, bestiary, buildFoe, buildPack, FAMILY_NAMES, foeHit } from '../src/engine/data/foes';
import { generateMerc, generateSquad } from '../src/engine/data/mercgen';
import { starWeights, traitsOf } from '../src/engine/data/traits';
import type { Ability } from '../src/engine/types';
import { foe, foeAb, merc, setup, strikeAb } from './fixtures/units';

const one = (id: string) => ({ main: id, ids: [id], shares: [1] });

describe("Death's Door: stress overflow is not a hit (D-0165 → D-0173)", () => {
  it('entering DD at 100 stress costs 1 injury, never 2 or death', () => {
    for (const prior of [[], [P.injuries[0]!, P.injuries[1]!]]) {
      const m = merc('m', { stress: 100, hp: 5, injuries: [...prior] }), f = foe('f');
      const { c } = setup([m], [f]);
      applyDamage(c, f, m, 10, { type: 'Physical', direct: true });
      expect(m.dead).toBe(false);
      expect(m.deathsDoor).toBe(true);
      expect(m.injuries).toHaveLength(prior.length + 1);
    }
  });
  it('a merc already on DD at 100 stress takes no injury from an ally going down', () => {
    const dd = merc('dd', { stress: 100, hp: 0, deathsDoor: true, injuries: [P.injuries[0]!] }), m = merc('m', { hp: 3 }), f = foe('f');
    const { c } = setup([dd, m], [f]);
    applyDamage(c, f, m, 10, { type: 'Physical', direct: true });
    expect(dd.injuries).toHaveLength(1);
    expect(dd.dead).toBe(false);
  });
});

describe('boss stun (D-0117)', () => {
  it('a stun that cancels the big move costs only that move: the other shown action stays', () => {
    const boss = foe('b', { boss: true, size: 2, abilities: [foeAb(5), foeAb(3, { id: 'Foe|Small', name: 'Small' })] });
    boss.resist.stun = 0;
    const m = merc('m', { abilities: [strikeAb(0, { effects: [{ k: 'token', token: 'stun', chance: 2 }] })] });
    const { c } = setup([m], [boss]);
    boss.intents = [{ ability: 'Foe|Hit', target: 'm', shown: true, big: true }, { ability: 'Foe|Small', target: 'm', shown: true }];
    useAbility(c, m, m.abilities[0]!, one('b'));
    expect(turnStart(c, boss)).toBe(false); // the stunned turn
    expect(boss.intents).toEqual([{ ability: 'Foe|Small', target: 'm', shown: true }]);
  });
});

describe('Guarded: forced moves and land % follow the guard (statuses.md, D-0207, D-0178)', () => {
  const hook = (effects: Ability['effects']): Ability => strikeAb(1, { id: 'Blade|Hook', name: 'Hook', effects });
  it('a push lands on the guard that took the hit, and not at all when the guard dodges', () => {
    const run = (seed: number, dodge: boolean) => {
      const m = merc('m', { abilities: [hook([{ k: 'push', n: 1, chance: 2 }])] });
      const g = foe('g', { maxHp: 100, hp: 100 }), x = foe('x'), t0 = foe('t0');
      t0.states.push({ kind: 'guarded', turns: 3, source: 'g' });
      if (dodge) g.tokens.push({ kind: 'dodge', plus: true, copies: 1, idle: 0 });
      g.resist.move = 0;
      const { c, ev } = setup([m], [g, x, t0], seed);
      useAbility(c, m, m.abilities[0]!, one('t0'));
      return { ord: order(c.f, 'foe'), dodged: ev.some(e => e.t === 'miss') };
    };
    expect(run(1, false).ord).toEqual(['x', 'g', 't0']);
    const d = Array.from({ length: 20 }, (_, i) => run(i + 1, true)).find(r => r.dodged)!;
    expect(d.ord).toEqual(['g', 'x', 't0']);
  });
  it("the land % shown is the guard's, the one the engine rolls", () => {
    const m = merc('m', { abilities: [hook([{ k: 'token', token: 'weak' }])] });
    const g = foe('g'), t0 = foe('t0');
    t0.states.push({ kind: 'guarded', turns: 3, source: 'g' });
    t0.resist.debuff = 0.1; g.resist.debuff = 0.7;
    const { s, c } = setup([m], [g, t0]);
    c.f.acting = 'm';
    const ch = fightChoices(s).find(x => x.cmd.t === 'ability' && x.cmd.target === 't0')!;
    expect(ch.preview?.land?.map(l => l.unit)).toEqual(['g']);
  });
});

describe('support rider (D-0121 → D-0173)', () => {
  const atk: Ability = strikeAb(1, { id: 'Single Weapon|Lunge', skill: 'Single Weapon', from: [1, 2], target: { side: 'foe', ranks: [1, 2] } });
  it('the support card stays usable where its attack is not: played as its support part alone', () => {
    const brace: Ability = { id: 'Defender|Brace', name: 'Brace', skill: 'Defender', from: [1, 2, 3], target: { side: 'self' }, effects: [{ k: 'token', token: 'block' }] };
    const m0 = merc('m', { abilities: [atk, brace] }), m = merc('m', { abilities: [atk, withRider(m0, brace)] });
    const { s, c, ev } = setup([merc('a'), merc('b'), m], [foe('f')]);
    c.f.acting = 'm';
    const opts = abilityOptions(c, m).filter(o => o.ab.id === brace.id);
    expect(opts).toHaveLength(1);
    expect(opts[0]!.solo).toBe(true);
    const ch = fightChoices(s).find(x => x.cmd.t === 'ability' && x.cmd.ability === brace.id)!;
    fightStep(s, ch.cmd, ev);
    expect(ev.some(e => e.t === 'status' && e.unit === 'm' && e.status === 'block' && e.change === 'gained')).toBe(true);
    expect(ev.some(e => e.t === 'damage')).toBe(false);
  });
  it("a Stealth card's own rider hit does not end the Stealth it gave", () => {
    const hide: Ability = { id: 'Stealth|Hide', name: 'Hide', skill: 'Stealth', from: [1, 2, 3, 4], target: { side: 'self' }, effects: [{ k: 'state', state: 'stealth', turns: 3 }] };
    const m0 = merc('m', { abilities: [strikeAb(1), hide] }), r = withRider(m0, hide), m = merc('m', { abilities: [strikeAb(1), r] });
    m.tokens.push({ kind: 'keen', plus: true, copies: 1, idle: 0 });
    const { c } = setup([m], [foe('f', { maxHp: 100, hp: 100 })]);
    useAbility(c, m, r, one('f'), { ally: one('m') });
    expect(m.states.map(x => x.kind)).toContain('stealth');
  });
});

describe('Move Ally (D-0215): steps either way, 2 Strength, no rider', () => {
  const atk: Ability = strikeAb(1, { id: 'Single Weapon|Lunge', skill: 'Single Weapon', from: [1, 2], target: { side: 'foe', ranks: [1, 2] } });
  it('the card has no rider: never converted, a choice per direction, usable with no foe in reach', () => {
    const mv = ability('Warfare|Move Ally');
    expect(mv.noRider).toBe(true);
    expect(mv.effects).toEqual([{ k: 'allyStep', dir: 'either' }, expect.objectContaining({ k: 'token', token: 'strength', copies: 2 })]);
    const m0 = merc('m', { abilities: [atk, mv] });
    expect(withRider(m0, mv)).toBe(mv);
    const m = merc('m', { abilities: [atk, mv], equipped: [atk.id, mv.id] });
    const { s, c, ev } = setup([merc('a'), m, merc('b')], [foe('f')]);
    prepareFight(c);
    c.f.acting = 'm';
    expect(c.f.units.m!.abilities.find(a => a.id === mv.id)!.rider).toBeUndefined();
    const chs = fightChoices(s).filter(x => x.cmd.t === 'ability' && x.cmd.ability === mv.id);
    expect(chs.map(x => x.cmd.t === 'ability' && `${x.cmd.target}${x.cmd.dir}`).sort()).toEqual(['a-1', 'b1']); // a is at rank 1 (back only), b at rank 3 (forward; nothing behind)
    const back = chs.find(x => x.cmd.t === 'ability' && x.cmd.target === 'a')!;
    fightStep(s, back.cmd, ev);
    expect(order(c.f, 'merc')).toEqual(['m', 'a', 'b']);
    expect(c.f.units.a!.tokens.find(t => t.kind === 'strength')?.copies).toBe(2);
    expect(ev.some(e => e.t === 'damage')).toBe(false);
  });
});

describe('previews match the engine (ARCHITECTURE rule 1)', () => {
  it('the heal preview includes Grievous', () => {
    const mend: Ability = { id: 'Doc|Mend', name: 'Mend', skill: 'Doc', from: [1, 2, 3, 4], target: { side: 'ally' }, effects: [{ k: 'heal', maxHpShare: 0.1 }] };
    const m = merc('m', { abilities: [mend] }), t = merc('t', { maxHp: 100, hp: 10 });
    t.tokens.push({ kind: 'grievous', plus: true, copies: 1, idle: 0 });
    const { s, c, ev } = setup([m, t], [foe('f')]);
    c.f.acting = 'm';
    const ch = fightChoices(s).find(x => x.cmd.t === 'ability' && x.cmd.target === 't')!;
    expect(ch.preview?.heal).toEqual([3, 3]); // 10 → × 0.25 → 3
    fightStep(s, ch.cmd, ev);
    expect(ev.find(e => e.t === 'heal')).toMatchObject({ unit: 't', amount: 3 });
  });
  it('any-element hits: the player picks the element (one choice each)', () => {
    const breath = strikeAb(1, { id: 'Blood|Breath', name: 'Breath', hit: { power: 1, type: 'anyElement' } });
    const m = merc('m', { abilities: [breath] });
    const { s, c, ev } = setup([m], [foe('f', { maxHp: 100, hp: 100 })]);
    c.f.acting = 'm';
    const chs = fightChoices(s).filter(x => x.cmd.t === 'ability');
    expect(chs.map(x => x.cmd.t === 'ability' && x.cmd.element)).toEqual(['Fire', 'Frost', 'Lightning', 'Chaos']);
    m.tokens.push({ kind: 'keen', plus: true, copies: 1, idle: 0 });
    fightStep(s, chs[1]!.cmd, ev);
    expect(ev.find(e => e.t === 'damage')).toMatchObject({ type: 'Frost' });
  });
});

describe('cooldowns tick once a round (E-0012)', () => {
  it('an extra turn after the last turn ticks nothing, and a cooldown paid in it is not counted twice', () => {
    const cd3 = strikeAb(1, { id: 'Blade|Big', cost: { cd: 3 } }), cd2 = strikeAb(1, { id: 'Blade|Mid', cost: { cd: 2 } });
    const m = merc('m', { abilities: [cd3, cd2] });
    const { c } = setup([m], [foe('f', { maxHp: 100, hp: 100 })]);
    c.f.queue = [];
    useAbility(c, m, cd3, one('f'));
    endTurn(c, m, true);
    expect(m.cooldowns['Blade|Big']).toBe(3);
    useAbility(c, m, cd2, one('f')); // the extra turn
    endTurn(c, m, true);
    expect(m.cooldowns).toEqual({ 'Blade|Big': 3, 'Blade|Mid': 2 });
  });
});

describe('stress multipliers (D-0082)', () => {
  it("Temperate's less multiplies Fever's increased", () => {
    const m = merc('m', { mods: ['Temperate'], injuries: ['Fever'] });
    const { c } = setup([m], [foe('f')]);
    addStress(c, m, 35);
    expect(m.stress).toBe(41); // 35 × 1.3 × 0.9 = 40.95
  });
});

describe('Consistent re-flips only a bad flip (E-0007: under 20% heads)', () => {
  it('the threshold is 20%', () => { expect(P.badFlipShare).toBe(0.2); });
});

describe('data: mercs', () => {
  it("a weapon or magic skill's first ability stays 0-cooldown (D-0104)", () => {
    const rng = seedRng(7);
    for (let i = 0; i < 1500; i++) {
      const { info } = generateMerc(rng, { id: 'm', level: 2 });
      for (const k of info.battle) {
        const kind = SKILLS[k.name]?.kind, first = k.abilities![0]!;
        if (kind === 'weapon' || kind === 'magic') expect(applyMods(ability(first.id), first.mods).cost?.cd ?? 0).toBe(0);
      }
    }
  });
  it('Potent and Lingering fit only damaging cards that inflict a status, and leave self-drawbacks alone', () => {
    const fitsOf = (id: string) => modsFitting(ability(id)).map(m => m.name);
    for (const id of ['Berserk|Self-Wounding Rage and Haste', 'Two-handed|Reckless Strike']) {
      expect(fitsOf(id)).not.toContain('Potent');
      expect(fitsOf(id)).not.toContain('Lingering');
    }
    const r = applyMods(ability('Two-handed|Reckless Strike'), ['Potent']);
    expect(r.effects).toEqual(ability('Two-handed|Reckless Strike').effects);
  });
  it('background star odds are per star, split over its traits (mercs.md Traits)', () => {
    const bgs = traitsOf('background'), w = starWeights(bgs, 1), tot = [...w.values()].reduce((a, b) => a + b, 0);
    const share = (st: number) => bgs.filter(t => t.star === st).reduce((a, t) => a + w.get(t)!, 0) / tot;
    expect(share(2)).toBeCloseTo(30 / 48);
    expect(share(4)).toBeCloseTo(5 / 48);
  });
  it('mercs in a squad never share a name', () => {
    for (let seed = 1; seed <= 80; seed++) {
      const names = generateSquad(seedRng(seed), 4, 6).map(u => u.name);
      expect(new Set(names).size).toBe(4);
    }
  });
});

describe('data: foes', () => {
  it('3-merc hallways have 3 bodies and rooms fill 4 ranks; every foe stands where its kit works (D-0119)', () => {
    const rng = seedRng(11);
    for (let i = 0; i < 60; i++) {
      for (const kind of ['hallway', 'room'] as const) {
        const p = buildPack(rng, { level: 1 + (i % 10), kind, mercs: 3, family: FAMILY_NAMES[i % FAMILY_NAMES.length] });
        if (kind === 'hallway') expect(p.units).toHaveLength(3);
        else expect(p.slots).toHaveLength(4);
        for (const u of p.units) {
          const r = p.slots.indexOf(u.id) + 1, span = Array.from({ length: u.size }, (_, k) => r + k);
          expect(u.abilities.some(a => a.hit && a.id !== 'Fallback|Flail' && a.from.some(q => span.includes(q)))).toBe(true);
        }
      }
    }
  });
  it('boss actions are regular-size hits for every family (D-0117, D-0203 → D-0205)', () => {
    for (const family of FAMILY_NAMES) {
      const boss = buildPack(seedRng(3), { level: 1, kind: 'boss', family }).units.find(u => u.boss)!;
      for (const a of boss.abilities.filter(x => x.hit && x.target.side === 'foe' && x.ai?.weight !== 0 && !x.ai?.fallback)) {
        const per = (a.target.area ?? 'one') === 'one' ? foeHit(1) / (a.hit!.hits ?? 1) : (P.foeAreaTotal / areaShares(a) / (a.hit!.hits ?? 1)) * foeHit(1);
        expect(Math.abs(a.hit!.dmg! - per)).toBeLessThan(0.11);
      }
    }
  });
  it('Shielded is sized on the 1★ body, not the starred Hulking one', () => {
    const d = bestiary('Bandits').find(x => x.role !== 'Fodder')!;
    const u = buildFoe(3, d, { id: 'f1', star: 5, mods: ['Hulking+', 'Shielded'] });
    const { c } = setup([merc('m')], [u]);
    prepareFight(c);
    expect(u.shield).toBe(Math.ceil(0.25 * u.baseHp!));
    expect(u.maxHp).toBeGreaterThan(1.5 * u.baseHp!);
  });
});

