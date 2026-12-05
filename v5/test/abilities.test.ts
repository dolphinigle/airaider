// R102 (D-1103 points 165-166), D-1109: the one ability and mod system for foes and mercs. The data (every merc pool ability priced on
// the one rule at a merc's damage × 1), each merc ability's one effect in the sim, each ability mod's one effect (both sides for the
// sim's own), the passives, the deal's limits, and the fight call's prompt for one merc of each class.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { aiRequests, newGame, P } from '../src/engine';
import { abilityCd, fightMerc, modFits, partsOf, runFight } from '../src/engine/fight';
import { attackOf, attrFrom10, attrTenths, maxHp, newMerc, rollBattleSkill } from '../src/engine/roster';
import { ABILITY_MODS, ABILITY_WORDS, ARCHETYPE, CLASS_ABILITIES, FOE_ABILITIES, PASSIVE_MODS, isPassive, type BattleSkill } from '../src/engine/data';
import { abilitiesRequest } from '../src/engine/text';
import { promptFor } from '../src/ai';
import { seedRng } from '../src/engine/rng';
import type { AbilityMod, FightEvent, FightHit, FightInput, FightMerc, Foe, GameState } from '../src/engine/types';

const PLACE = { ...P.fight.place }, FORM = P.fight.formSpread;
beforeAll(() => { P.fight.place.Melee = [0]; P.fight.place.Ranged = [0]; P.fight.formSpread = 0; });
afterAll(() => { Object.assign(P.fight.place, PLACE); P.fight.formSpread = FORM; });

const AM = P.foes.abilityMods;
/** a merc with an ability at damage 10 a second (its HPS), no crit, as fightMerc builds it */
function fm(id: string, ability: string, o: Partial<FightMerc> = {}): FightMerc {
  const cd = abilityCd(ability), cls = o.cls ?? 'Melee';
  return { id, name: id, hp: 1000, maxHp: 1000, cls, ability, moveName: FOE_ABILITIES[ability]!.name, skill: cls, level: 1, dps: 10, hit: 10 * cd, cooldown: cd,
    type: cls === 'Spirit' ? 'Spirit' : 'Physical', mods: [], crit: 0, ...o };
}
const foe = (id: string, o: Partial<Foe> = {}): Foe => ({ id, name: id, hp: 1e6, maxHp: 1e6, hit: 0.01, timer: 3, boss: false, ...o });
const fin = (mercs: FightMerc[], foes: Foe[], o: Partial<FightInput> = {}): FightInput => ({ level: 1, mercs, foes, mods: [], weak: null, resist: null, ...o });
const run = (i: FightInput, upTo = 30, seed = 1) => ({ ...runFight(i, seedRng(seed)), upTo }).events.filter(e => !('at' in e) || (e.at as number) <= upTo);
type Act = Extract<FightEvent, { t: 'act' }>;
const acts = (ev: FightEvent[], unit?: string): Act[] => ev.filter((e): e is Act => e.t === 'act' && (!unit || e.unit === unit));
const hitsOn = (ev: FightEvent[], to: string, from?: string): (FightHit & { at: number })[] =>
  acts(ev, from).flatMap(a => a.hits.filter(h => h.to === to && !h.tags.includes('thorns')).map(h => ({ ...h, at: a.at })));
const share = (id: string): [number, number] => partsOf(id, 'Merc');
const mercPool = [...new Set(Object.values(CLASS_ABILITIES).flat())];

describe('R102: the data, one ability set priced on one rule', () => {
  it('every ability in each merc pool, at a merc\'s damage × 1, has parts summing to a worth of 85-115 (D-0306); Rally 81 + 19, Inspire 73 + 27 (point 166)', () => {
    const dmgX = (arch: string): number => (1 - ARCHETYPE[arch]!.hp) / 0.5; // an archetype's damage × against the plain foe's (section 2)
    for (const id of mercPool) {
      const a = FOE_ABILITIES[id]!;
      expect(a, id).toBeDefined();
      expect(ABILITY_WORDS[id], id).toBeTruthy();
      expect(ABILITY_WORDS[id], id).not.toMatch(/\d/); // the model never sees a number
      let worth: number;
      if (a.byArch) { // priced by user: the merc's own damage part, and the effect's worth moved from the page's archetype to the merc's damage × 1
        const ref = Object.keys(a.byArch)[0]!;
        expect(a.byArch.Merc, id).toBeDefined();
        worth = a.byArch.Merc! + a.parts[1]!.worth! * dmgX(ref);
      } else worth = a.parts.reduce((s, p) => s + (p.worth ?? 0), 0);
      expect(worth, id).toBeGreaterThanOrEqual(85);
      expect(worth, id).toBeLessThanOrEqual(115);
    }
    expect(FOE_ABILITIES.rally!.byArch!.Merc).toBe(81);
    expect(FOE_ABILITIES.inspire!.byArch!.Merc).toBe(73);
    expect(share('rally')[0]).toBeCloseTo(0.81, 6);
    expect(partsOf('rally', 'Support Mage')[0]).toBeCloseTo(0.84, 6); // a foe reads its archetype's
    expect(partsOf('inspire', 'Paladin')[0]).toBeCloseTo(0.55, 6);
  });
});

describe('R102: each merc ability does its one effect, mirrored from the foes\' (Foe Archetypes section 5)', () => {
  const first = (m: FightMerc, foes: Foe[] = [foe('x'), foe('y'), foe('z')], o: Partial<FightInput> = {}): Act => acts(run(fin([m], foes, o)), m.id)[0]!;
  it('the reach and speed: the front foe; Cleave the next for half; Double the front two; Area every foe; Heavy and the Slow ones twice the cooldown, Quick half', () => {
    for (const id of mercPool) {
      const m = fm('a', id, { cls: CLASS_ABILITIES.Melee.includes(id) ? 'Melee' : 'Spirit' }), a = first(m), [p0, p1] = share(id), R = FOE_ABILITIES[id]!;
      const to = a.hits.filter(h => !h.tags.includes('thorns')).map(h => h.to);
      const reach = ['area', 'slowarea', 'areastun', 'areaweak', 'areadot'].includes(id) ? ['x', 'y', 'z'] : ['cleave', 'slowcleave', 'double'].includes(id) ? ['x', 'y'] : ['x'];
      expect(to, id).toEqual(reach);
      expect(a.hits[0]!.amount, id).toBeCloseTo(Math.round(m.hit * p0 * 10) / 10, 1);
      if (id === 'cleave' || id === 'slowcleave') expect(a.hits[1]!.amount, id).toBeCloseTo(m.hit * p1, 1);
      expect(m.cooldown, id).toBeCloseTo(P.foes.cooldown * (/^(heavy|slow)/.test(id) ? P.foes.slowCd : id === 'quick' ? P.foes.quickCd : 1), 6);
      expect(R.name).toBeTruthy();
    }
  });
  it('Stun and Area Stun knock the struck foes\' bars back 10% of its own cooldown; Weaken and Area Weaken: the struck foes deal 15% less for its cooldown', () => {
    expect(first(fm('a', 'stun')).help.filter(h => h.kind === 'push').map(h => h.to)).toEqual(['x']);
    expect(first(fm('a', 'areastun')).help.filter(h => h.kind === 'push').map(h => h.to)).toEqual(['x', 'y', 'z']);
    // a foe that hits for 10 every 3 s, after the merc's first use at 1.3 s: its hits on the merc within the weak's 2 s are 15% less
    const weak = (id: string, foes: Foe[]) => hitsOn(run(fin([fm('a', id)], foes), 4), 'a').map(h => h.amount);
    const hard = (n: string) => foe(n, { hit: 10, timer: 1.5 });
    expect(weak('attack', [hard('x')])).toContain(10);
    expect(weak('weaken', [hard('x')])).toContain(8.5);
    expect(hitsOn(run(fin([fm('a', 'areaweak')], [hard('x'), hard('y')]), 4), 'a').filter(h => h.at > 1.4 && h.at < 3.3).every(h => h.amount === 8.5)).toBe(true);
  });
  it('Guard, Shield Wall: a Block of 20% / 40% of its HPS × its cooldown off its next hit taken; Brace 10% off it; Spikes strike back 35% of its hit once a cooldown', () => {
    const after1 = (h: { at: number }): boolean => h.at > 1.35; // after the merc's first use (its cooldown × the opening)
    const taken = (id: string) => hitsOn(run(fin([fm('a', id, { hit: 0 })], [foe('x', { hit: 20, timer: 2.5 })]), 5), 'a').find(after1)!;
    expect(taken('attack').amount).toBe(20);
    expect(taken('guard').amount).toBeCloseTo(20 - 0.2 * 10 * 2, 1);
    expect(taken('guard').tags.some(t => t.startsWith('block'))).toBe(true);
    expect(taken('wall').amount).toBeCloseTo(20 - 0.4 * 10 * 2, 1);
    expect(taken('brace').amount).toBeCloseTo(20 * 0.9, 1);
    const ev = run(fin([fm('a', 'spikes')], [foe('x', { hit: 1, timer: 2.5 })]), 5), back = acts(ev, 'x').find(after1)!.hits.filter(h => h.tags.includes('spikes'));
    expect(back.map(h => [h.to, h.amount])).toEqual([['x', Math.round(0.35 * 20 * 10) / 10]]);
  });
  it('Self Heal heals itself, Heal the most hurt ally (never a Spirit merc, D-0556 item 11b), 20% of its HPS × its cooldown; Ward blocks it off the front ally\'s next hit', () => {
    const h1 = first(fm('a', 'selfheal', { cls: 'Spirit', hp: 500 })).help.find(h => h.kind === 'heal')!;
    expect(h1).toMatchObject({ to: 'a', amount: 0.2 * 10 * 2 });
    const healer = fm('s', 'heal', { cls: 'Spirit' });
    const ev = run(fin([fm('m', 'attack', { hp: 600, hit: 0 }), fm('r', 'attack', { cls: 'Ranged', hp: 400, hit: 0 }), fm('t', 'attack', { cls: 'Spirit', hp: 100, hit: 0 }), healer], [foe('x')]), 3);
    expect(acts(ev, 's')[0]!.help.find(h => h.kind === 'heal')).toMatchObject({ to: 'r', amount: 4 });
    const w = acts(run(fin([fm('m', 'attack', { hit: 0 }), fm('w', 'ward', { cls: 'Spirit' })], [foe('x')]), 3), 'w')[0]!.help.find(h => h.kind === 'ward')!;
    expect(w).toMatchObject({ to: 'm', amount: 4 });
  });
  it('Rally pushes the other allies\' bars forward 10% of its cooldown; Inspire gives every other ally +15% for its cooldown (never a Spirit merc)', () => {
    const r = acts(run(fin([fm('m', 'heavy', { hit: 1 }), fm('s', 'rally', { cls: 'Spirit' }), fm('t', 'attack', { cls: 'Spirit' })], [foe('x')]), 3), 's')[0]!;
    expect(r.help.map(h => h.to)).toEqual(['m']);
    const ins = run(fin([fm('m', 'quick'), fm('s', 'inspire', { cls: 'Spirit' })], [foe('x')]), 5), mh = acts(ins, 'm').map(a => [a.at, a.hits[0]!.amount] as const);
    const cast = acts(ins, 's')[0]!.at, q = fm('m', 'quick');
    expect(mh.find(([t]) => t < cast)![1]).toBeCloseTo(q.hit * share('quick')[0], 1);
    expect(mh.find(([t]) => t > cast)![1]).toBeCloseTo(q.hit * share('quick')[0] * 1.15, 1);
    expect(share('inspire')[0]).toBeCloseTo(0.73, 6); // a merc's own price (point 166)
  });
  it('DoT, Pure DoT, Slow Pure DoT, Area DoT: a light hit now and the rest over 3 s, a tick a second', () => {
    for (const id of ['dot', 'puredot', 'slowpuredot', 'areadot']) {
      const m = fm('a', id, { cooldown: 6 }), ev = run(fin([m], [foe('x')]), 4 + 3.2), [p0, p1] = share(id); // one use (at 4 s) in the window
      const ticks = ev.filter(e => e.t === 'hurt' && e.unit === 'x');
      expect(acts(ev, 'a')[0]!.hits[0]!.amount, id).toBeCloseTo(Math.round(m.hit * p0 * 10) / 10, 1);
      expect(ticks.length, id).toBe(3);
      expect(ticks.reduce((s, e) => s + (e.t === 'hurt' ? e.amount : 0), 0), id).toBeCloseTo(m.hit * p1, 0);
    }
  });
  it('Execute hits harder the more hurt the foe; Berserk the more hurt itself: × (1 + 0.9 × the share of HP lost)', () => {
    const ex = fm('a', 'execute'), [p0] = share('execute');
    expect(first(ex, [foe('x', { hp: 5e5 })]).hits[0]!.amount).toBeCloseTo(ex.hit * p0 * 1.45, 1);
    const be = fm('a', 'berserk', { hp: 250 });
    expect(first(be).hits[0]!.amount).toBeCloseTo(be.hit * p0 * (1 + 0.9 * 0.75), 1);
  });
});

describe('Foe Archetypes 5b: each ability mod does its one effect, one table for both sides', () => {
  const s = newGame({ seed: 5 });
  const game = (mods: AbilityMod[], ability = 'attack', cls: BattleSkill = 'Melee'): FightMerc => {
    const m = newMerc(s, { battle: 0 });
    m.attrs = { STR: 100, DEX: 100, INT: 100, CHA: 100, CON: 100 };
    m.traits = [{ kind: 'race', name: 'westerner' }, { kind: 'gender', name: 'man' }, { kind: 'background', name: 'Cook' }];
    m.skills = { [cls]: { star: 2, level: 1, xp: 0 } };
    m.battle = [{ ...rollBattleSkill(seedRng(1), cls, 2), ability, mods }]; delete m.improvised;
    return fightMerc(s, m, maxHp(m));
  };
  const plain = game([]);
  const firstHit = (m: FightMerc, foes: Foe[] = [foe('x')]) => acts(run(fin([{ ...m, crit: 0 }], foes)), m.id)[0]!.hits[0]!.amount;
  it('folded into the hit and cooldown as a foe\'s (dealLine): Potent hit × 1.1, Element × 1.1 and its type, Heavy cooldown × 1.5 and hit × 1.68, Quick cooldown × 0.917, Keen +10% crit', () => {
    expect(game([{ mod: 'Potent' }]).hit).toBe(Math.round(plain.dps * 2 * AM.Potent!.hit!));
    expect(game([{ mod: 'to', type: 'Fire' }])).toMatchObject({ hit: Math.round(plain.dps * 2 * AM.Element!.hit!), type: 'Fire' });
    expect(game([{ mod: 'Heavy' }])).toMatchObject({ hit: Math.round(plain.dps * 2 * AM.Heavy!.hit!), cooldown: 2 * AM.Heavy!.cd! });
    expect(game([{ mod: 'Quick' }]).cooldown).toBeCloseTo(2 * AM.Quick!.cd!, 6);
    expect(game([{ mod: 'Keen' }]).crit).toBeCloseTo(plain.crit + AM.Keen!.crit!, 6);
  });
  it('Guarded: a Block of 11% of its HPS × its cooldown off its next hit taken; Leeching heals itself 10.5% of it each use', () => {
    const g = fm('a', 'attack', { hit: 0, mods: [{ mod: 'Guarded' }] }), h = hitsOn(run(fin([g], [foe('x', { hit: 20, timer: 2.5 })]), 5), 'a').find(x => x.at > 1.35)!;
    expect(h.amount).toBeCloseTo(20 - 0.11 * 10 * 2, 1);
    const l = acts(run(fin([fm('a', 'attack', { hp: 500, mods: [{ mod: 'Leeching' }] })], [foe('x')]), 3), 'a')[0]!.help.find(x => x.kind === 'heal')!;
    expect(l).toMatchObject({ to: 'a', amount: Math.round(0.105 * 10 * 2 * 10) / 10 });
  });
  it('Poisonous: each hit adds a DoT of 11% of it over 3 s', () => {
    const ev = run(fin([fm('a', 'attack', { cooldown: 6, mods: [{ mod: 'Poisonous' }] })], [foe('x')]), 4 + 3.2), ticks = ev.filter(e => e.t === 'hurt' && e.unit === 'x');
    expect(Math.abs(ticks.reduce((s2, e) => s2 + (e.t === 'hurt' ? e.amount : 0), 0) - 0.11 * 20)).toBeLessThanOrEqual(0.15); // ticks shown to a tenth
  });
  it('Stunning knocks the front foe back 10% of its own cooldown; Weakening makes it Weak 15% for ¾ of a cooldown; Strengthening gives another ally +15% for ¾ of one', () => {
    expect(acts(run(fin([fm('a', 'attack', { mods: [{ mod: 'Stunning' }] })], [foe('x')]), 3), 'a')[0]!.help.filter(h => h.kind === 'push').map(h => h.to)).toEqual(['x']);
    const weak = hitsOn(run(fin([fm('a', 'attack', { hit: 0, mods: [{ mod: 'Weakening' }] })], [foe('x', { hit: 10, timer: 0.5 })]), 3), 'a');
    expect(weak.filter(h => h.at > 1.35 && h.at < 1.3 + 1.5 - 0.05).every(h => h.amount === 8.5)).toBe(true);
    expect(weak.some(h => h.at > 3 - 0.01 && h.amount === 10) || weak.some(h => h.at < 1.3 && h.amount === 10)).toBe(true);
    const st = run(fin([fm('q', 'quick'), fm('s', 'attack', { cls: 'Spirit', mods: [{ mod: 'Strengthening' }] })], [foe('x')]), 3);
    const cast = acts(st, 's')[0]!.at, after = acts(st, 'q').find(a => a.at > cast && a.at < cast + 1.5)!;
    expect(after.hits[0]!.amount).toBeCloseTo(fm('q', 'quick').hit * share('quick')[0] * 1.15, 1);
  });
  it('Berserking and Executioner: × (1 + 0.22 × the share of HP lost: its own, the target\'s)', () => {
    expect(firstHit(fm('a', 'attack', { hp: 500, mods: [{ mod: 'Berserking' }] }))).toBeCloseTo(20 * 1.11, 1);
    expect(firstHit(fm('a', 'attack', { mods: [{ mod: 'Executioner' }] }), [foe('x', { hp: 5e5 })])).toBeCloseTo(20 * 1.11, 1);
  });
  it('Slow Start: +2% a use up to +20%; Lumbering: +15% falling 2% a use to +5%', () => {
    const series = (mod: string) => acts(run(fin([fm('a', 'quick', { mods: [{ mod: mod as AbilityMod['mod'] }] })], [foe('x')]), 14), 'a').map(a => Math.round(a.hits[0]!.amount / (10 * share('quick')[0]) * 100) / 100);
    expect(series('Slow Start').slice(0, 3)).toEqual([1.02, 1.04, 1.06]);
    expect(Math.max(...series('Slow Start'))).toBe(1.2);
    expect(series('Lumbering').slice(0, 3)).toEqual([1.15, 1.13, 1.11]);
    expect(Math.min(...series('Lumbering'))).toBe(1.05);
  });
  it('the sim plays them on a foe too: a foe with Stunning knocks the front merc back, with Weakening weakens it, with Berserking hits harder hurt', () => {
    const ev = run(fin([fm('a', 'attack', { hit: 0 })], [foe('x', { hit: 10, timer: 2, mods: ['Stunning', 'Weakening'] })]), 3);
    const fa = acts(ev, 'x')[0]!;
    expect(fa.help.filter(h => h.kind === 'push').map(h => h.to)).toEqual(['a']);
    const mercHits = acts(run(fin([fm('a', 'attack')], [foe('x', { hit: 0.01, timer: 0.5, mods: ['Weakening'] })]), 3), 'a').map(a => a.hits[0]!.amount);
    expect(mercHits[0]).toBeCloseTo(20 * 0.85, 1);
    const hurt = acts(run(fin([fm('a', 'attack', { hit: 0 })], [foe('x', { hp: 500, maxHp: 1000, hit: 10, timer: 2, mods: ['Berserking'] })]), 3), 'x')[0]!.hits[0]!.amount;
    expect(hurt).toBeCloseTo(10 * 1.11, 1);
  });
  it('the passives: +1 to their attribute wherever it is read (attrTenths: Strong STR, Dexterous DEX, Clever INT, Charming CHA, Hardy CON)', () => {
    const m = newMerc(s, { battle: 1 }), b = attackOf(m)!;
    for (const [mod, attr] of Object.entries(PASSIVE_MODS)) {
      const base = { ...b, mods: b.mods.filter(x => !isPassive(x.mod)) };
      m.battle = [base]; const before = attrTenths(m, attr);
      m.battle = [{ ...base, mods: [...base.mods, { mod: mod as AbilityMod['mod'] }] }];
      expect(attrTenths(m, attr), mod).toBe(before + 10);
    }
    expect(attrFrom10({ ...m, battle: [{ ...b, mods: [{ mod: 'Hardy' }] }] }, 'CON')).toBeCloseTo(attrFrom10({ ...m, battle: [{ ...b, mods: [] }] }, 'CON') + 1, 6); // maxHp's CON (R91)
  });
});

describe('the deal (Foe Archetypes 5b "Dealt to"; D-1109)', () => {
  it('three abilities from the class pool; every dealt mod fits all three; at most one Element, at most one passive; Element to Melee and Ranged only', () => {
    const r = seedRng(3), seen = new Set<string>();
    for (let k = 0; k < 800; k++) {
      const cls = (['Melee', 'Ranged', 'Magic', 'Spirit'] as BattleSkill[])[k % 4]!, b = rollBattleSkill(r, cls, 5);
      expect(b.deal!.abilities).toHaveLength(P.roster.moveDeal);
      for (const x of [...b.mods, ...b.deal!.offer]) {
        seen.add(x.mod);
        if (x.mod !== 'to' && !isPassive(x.mod)) for (const id of b.deal!.abilities) expect(modFits(x.mod, id), `${x.mod} on ${id}`).toBe(true);
        if (x.mod === 'to') expect(cls === 'Melee' || cls === 'Ranged').toBe(true);
      }
      expect(b.mods.filter(x => x.mod === 'to').length).toBeLessThanOrEqual(1);
      expect(b.mods.filter(x => isPassive(x.mod)).length).toBeLessThanOrEqual(1);
      expect(b.mods.length).toBeLessThanOrEqual(5);
    }
    for (const m of [...ABILITY_MODS, ...Object.keys(PASSIVE_MODS), 'to']) expect(seen.has(m), m).toBe(true);
    for (const old of ['Charging', 'Focused', 'Evasive', 'Accurate', 'Cleaving', 'Warded', 'Wounding', 'Slayer']) expect(seen.has(old), old).toBe(false);
    expect(modFits('Quick', 'quick')).toBe(false); expect(modFits('Heavy', 'quick')).toBe(false); expect(modFits('Stunning', 'area')).toBe(false);
    expect(modFits('Stunning', 'stun')).toBe(true); expect(modFits('Weakening', 'areaweak')).toBe(false); expect(modFits('Strengthening', 'inspire')).toBe(false);
    expect(modFits('Berserking', 'berserk')).toBe(false); expect(modFits('Executioner', 'execute')).toBe(false); expect(modFits('Potent', 'quick')).toBe(true);
  });
  it('the foe generator still deals its seven (balanced on paper, E-0387)', () => {
    expect(P.foes.dealtMods).toEqual(['Potent', 'Keen', 'Quick', 'Heavy', 'Guarded', 'Leeching', 'Poisonous']);
    for (const m of P.foes.dealtMods) expect(AM[m], m).toBeDefined();
  });
});

describe('the fight call (D-0561 item 8, R102): the dealt abilities\' generic names and plain rules, one merc of each class', () => {
  const s: GameState = newGame({ seed: 11 });
  it('renders a short prompt with every dealt ability by its generic name and rule, no number, and no foe ability named', () => {
    for (const cls of ['Melee', 'Ranged', 'Magic', 'Spirit'] as BattleSkill[]) {
      const m = newMerc(s, { battle: 1 });
      m.skills = { ...m.skills, [cls]: { star: 3, level: 1, xp: 0 } };
      m.battle = [rollBattleSkill(seedRng(cls.length * 7), cls, 3)];
      s.roster.met.push(m); s.ai.requests = [];
      abilitiesRequest(s, m, m.battle[0]!);
      const r = aiRequests(s).at(-1)!;
      if (r.kind !== 'abilities') throw new Error('no fight request');
      const p = promptFor(r);
      for (const id of m.battle[0]!.deal!.abilities) expect(p.user, `${cls} ${id}`).toContain(`- ${FOE_ABILITIES[id]!.name}: ${ABILITY_WORDS[id]}`);
      expect(p.user, cls).not.toMatch(/\d/);
      expect(p.user.split(/\s+/).length, cls).toBeLessThan(170); // cheap models: short
    }
  });
});
