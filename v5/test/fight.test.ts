// The fight (D-0556, D-0561; docs/design/combat.md "Build checklist"): one ability and one timer per unit (R102: the one ability and mod
// system, D-1109; the abilities' and mods' own effects are test/abilities.test.ts), the clock, the events and result, foes and battle
// mods, HP and injuries with the quest run, Power and the estimate. Every merc and fight is built explicitly (no auto-played weeks).
import { forPick } from './board';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { choices, newGame, P, step } from '../src/engine';
import { stepHp } from '../src/engine/fight/steps';
import { abilityCd, attackType, balancedMerc, edgeLast, estimateFight, estimateQuest, fighterView, fightMerc, makeFoes, matchups, partsOf, power, runFight, traitWants } from '../src/engine/fight';
import { improvisedAttack, maxHp, newInjury, newMerc, rollBattleSkill } from '../src/engine/roster';
import { ARCHETYPE, CLASS_ABILITIES, DAMAGE_TYPES, ELEMENTS, ENEMY_TYPE, FOE_ABILITIES, elementType, qualityGlyph, typeLabel, type BattleSkill, type DamageType } from '../src/engine/data';
import { seedRng } from '../src/engine/rng';
import { hardGame } from './unlock-helpers';
import { eventLine } from '../src/cli/screen';
import type { AbilityMod, FightEvent, FightHit, FightInput, FightMerc, Foe, GameState, Merc, Quest } from '../src/engine/types';

// the mechanics tests read exact foe hits: the foes' form roll (E-0043 r8b) is off here, and tested on its own below
// and so is D-0583's place passive (a merc alone fights at the front), tested on its own below
const FORM = P.fight.formSpread, PLACE = { ...P.fight.place };
const placeOff = () => { P.fight.place.Melee = [0]; P.fight.place.Ranged = [0]; };
const placeOn = () => { Object.assign(P.fight.place, PLACE); };
beforeAll(() => { P.fight.formSpread = 0; placeOff(); });
afterAll(() => { P.fight.formSpread = FORM; placeOn(); });

// ------------------------------------------------------------ helpers: a bare fighter (damage 10 a second, no crit) and foes

/** A fighter with an ability and a class, at damage 10 a second, as fightMerc would build it: its 100% hit 10 × the ability's cooldown. */
function fm(id: string, ability: string, o: Partial<FightMerc> = {}): FightMerc {
  const cd = abilityCd(ability), cls = o.cls ?? 'Melee';
  return {
    id, name: id, hp: 100, maxHp: 100, cls, ability, moveName: FOE_ABILITIES[ability]!.name, skill: cls, level: 1, dps: 10,
    hit: 10 * cd, cooldown: cd, type: cls === 'Spirit' ? 'Spirit' : cls === 'Magic' ? 'Fire' : 'Physical', mods: [], crit: 0, ...o,
  };
}
/** A merc's front hit: its 100% hit × its damage part's share (R102). */
const frontHit = (m: FightMerc): number => m.hit * partsOf(m.ability, 'Merc')[0];
const foe = (id: string, hp = 1e6, hit = 1, timer = 3, boss = false): Foe => ({ id, name: id, hp, maxHp: hp, hit, timer, boss });
/** `upTo`: the test reads only the events up to that second (the fight itself plays to its end: no input cuts it, D-0730) */
type TestInput = FightInput & { upTo?: number };
const fin = (mercs: FightMerc[], foes: Foe[], o: Partial<TestInput> = {}): TestInput => ({ level: 1, mercs, foes, mods: [], weak: null, resist: null, immune: false, ...o });
const run = (i: TestInput, seed = 1) => {
  const { upTo, ...input } = i, r = runFight(input, seedRng(seed));
  return upTo === undefined ? r : { ...r, events: r.events.filter(e => !('at' in e) || (e.at as number) <= upTo) };
};
type Act = Extract<FightEvent, { t: 'act' }>;
const acts = (ev: FightEvent[], unit?: string): Act[] => ev.filter((e): e is Act => e.t === 'act' && (!unit || e.unit === unit));
/** Every hit an action dealt to `to` (thorns left out unless asked). */
const hitsOn = (ev: FightEvent[], to: string, from?: string, thorns = false): (FightHit & { at: number; from: string })[] =>
  acts(ev, from).flatMap(a => a.hits.filter(h => h.to === to && (thorns || !h.tags.includes('thorns'))).map(h => ({ ...h, at: a.at, from: a.unit })));

/** A game merc with a class and ability at a level (skills trained to it, Morale allowing it), attributes 10, no traits that move a fight. */
function gameMerc(s: GameState, cls: BattleSkill | null, ability: string | null, level = 1, mods: AbilityMod[] = []): Merc {
  const m = newMerc(s, { battle: 0 });
  m.level = level; // D-1094 point 33: the level follows the skills set just below
  m.attrs = { STR: 100, DEX: 100, INT: 100, CHA: 100, CON: 100 };
  m.traits = [{ kind: 'race', name: 'westerner' }, { kind: 'gender', name: 'man' }, { kind: 'background', name: 'Cook' }];
  m.skills = { Nature: { star: 1, level, xp: 0 }, Athletics: { star: 1, level, xp: 0 }, Mining: { star: 2, level, xp: 0 } };
  if (cls) {
    m.skills[cls] = { star: 2, level, xp: 0 };
    const b = rollBattleSkill(seedRng(1), cls, 2);
    m.battle = [{ ...b, ability: ability ?? b.ability, name: FOE_ABILITIES[ability ?? b.ability]!.name, mods }];
    delete m.improvised;
  } else { m.main = 'Mining'; m.improvised = { ...improvisedAttack(s.seed, m)!, mods }; } // D-0631: dealt from the skills set here (Mining 2★: STR, Melee); D-1103 point 1019: its main skill
  m.moraleLevel = level;
  m.hp = maxHp(m);
  return m;
}

describe('D-0556 item 2: one ability and one timer per unit', () => {
  it('no input but the squad, foes and rng: the same input + rng replays the same fight, played to its end (D-0730: no Retreat)', () => {
    const i = fin([fm('a', 'quick'), fm('b', 'area', { cls: 'Magic' })], [foe('x', 200, 2), foe('y', 200, 2)]);
    expect(run(i, 7)).toEqual(run(i, 7));
    expect(run(i).outcome).toBe('win');
  });

  it('D-0561 item 6: a fight still running at the hard stop is a lost fight', () => {
    const r = run(fin([fm('a', 'area', { cls: 'Magic', hp: 1e9, maxHp: 1e9 })], [foe('x', 1e6, 0.0001)], { resist: 'Fire' }));
    expect(r.outcome).toBe('stall');
    expect(r.won).toBe(false);
    expect(r.seconds).toBeCloseTo(P.fight.hardStop, 5);
  });

  it('a merc uses its ability once a cooldown, the first after its cooldown × P.fight.opening (D-0575: 2/3); one action a use, no queue', () => {
    for (const ab of ['attack', 'quick', 'heavy', 'area', 'slowpuredot', 'heal']) {
      const m = fm('a', ab), r = run(fin([m], [foe('x', 1e7, 0.01)], { upTo: 30 }));
      const at = acts(r.events, 'a').map(a => a.at);
      expect(at[0], ab).toBeGreaterThanOrEqual(m.cooldown * P.fight.opening - 1e-6); // the first tick at or after it (0.1 s steps)
      expect(at[0], ab).toBeLessThan(m.cooldown * P.fight.opening + P.fight.dt);
      expect(P.fight.opening).toBeCloseTo(2 / 3, 5); // D-0575: the opening keeps its share of the shorter fight
      const start = r.events.find(e => e.t === 'fightStart');
      if (start?.t === 'fightStart') expect(start.units.find(u => u.id === 'a')!.first, ab).toBeCloseTo(m.cooldown * P.fight.opening, 1); // the stage reads it
      for (let i = 1; i < at.length; i++) expect(at[i]! - at[i - 1]!, ab).toBeCloseTo(m.cooldown, 5);
      for (const a of acts(r.events, 'a')) expect(a.next).toBeCloseTo(a.at + m.cooldown, 5);
    }
  });

  it('foes hit the first living merc, then the next once it is down; each foe on its timer from a random first offset', () => {
    const r = run(fin([fm('a', 'attack', { cls: 'Ranged', hp: 10 }), fm('b', 'attack', { cls: 'Ranged', hp: 10 }), fm('c', 'attack', { cls: 'Ranged' })], [foe('x', 1e6, 4, 1)]));
    const order = acts(r.events, 'x').map(a => a.hits[0]!.to);
    const firstB = order.indexOf('b'), firstC = order.indexOf('c');
    expect(order.slice(0, firstB).every(t => t === 'a')).toBe(true);
    expect(order.slice(firstB, firstC).every(t => t === 'b')).toBe(true);
    expect(r.events.findIndex(e => e.t === 'down' && e.unit === 'a')).toBeLessThan(r.events.findIndex(e => e.t === 'act' && e.hits.some(h => h.to === 'b')));
    expect(r.outcome).toBe('wipe');
    const r2 = run(fin([fm('a', 'attack', { hp: 1e6, maxHp: 1e6, hit: 0 })], [foe('x', 1, 1, 3), foe('y', 1, 1, 3), foe('z', 1, 1, 3), foe('w', 1, 1, 3)], { upTo: 20 }));
    const firsts = ['x', 'y', 'z', 'w'].map(id => acts(r2.events, id)[0]!.at);
    for (const f of firsts) { expect(f).toBeGreaterThan(0); expect(f).toBeLessThanOrEqual(3 * P.fight.opening + P.fight.dt); } // D-0575: within the timer × opening
    expect(new Set(firsts).size).toBeGreaterThan(1);
    for (const id of ['x', 'y']) { const at = acts(r2.events, id).map(h => h.at); for (let i = 1; i < at.length; i++) expect(at[i]! - at[i - 1]!).toBeCloseTo(3, 5); }
  });
});

describe('D-0583: the class passives by place in the squad', () => {
  beforeAll(placeOn);
  afterAll(placeOff);
  const each = (ev: FightEvent[], unit: string) => acts(ev, unit).filter(a => a.kind === 'attack').map(a => ({ at: a.at, amount: a.hits[0]!.amount }));

  it('Melee +10% at the front, nothing at position 2, −10% at position 3; Ranged the opposite (D-1103 points 1035, 1042); Magic and Spirit none', () => {
    expect(['Melee', 'Ranged', 'Magic', 'Spirit'].map(c => P.fight.place[c] ?? [])).toEqual([[0.1, 0, -0.1], [-0.1, 0, 0.1], [], []]); // D-1103 points 1035, 1042: each class's bonus at one end, its penalty at the other
    const mel = fm('m', 'cleave'), rng = fm('r', 'attack', { cls: 'Ranged' });
    const ev = (ms: FightMerc[]) => run(fin(ms, [foe('x', 1e7, 0.01)], { upTo: 6 })).events;
    const melFront = ev([mel, rng]), rngFront = ev([rng, mel]);
    expect(each(melFront, 'm')[0]!.amount).toBeCloseTo(frontHit(mel) * 1.1, 1);
    expect(each(melFront, 'r')[0]!.amount).toBeCloseTo(frontHit(rng), 1); // position 2: none
    const third = ev([mel, fm('m2', 'cleave'), rng]);
    expect(each(third, 'r')[0]!.amount).toBeCloseTo(frontHit(rng) * 1.1, 1); // position 3: +10%
    expect(each(third, 'm2')[0]!.amount).toBeCloseTo(frontHit(mel), 1); // Melee at position 2: none
    expect(each(ev([rng, fm('r2', 'attack', { cls: 'Ranged' }), mel]), 'm')[0]!.amount).toBeCloseTo(frontHit(mel) * 0.9, 1); // Melee at position 3: −10%
    expect(each(rngFront, 'r')[0]!.amount).toBeCloseTo(frontHit(rng) * 0.9, 1);
    expect(each(rngFront, 'm')[0]!.amount).toBeCloseTo(frontHit(mel), 1); // Melee at position 2: none
    const mag = fm('g', 'area', { cls: 'Magic' }), spi = fm('s', 'heal', { cls: 'Spirit' });
    for (const [m, ev2] of [[mag, ev([mel, mag])], [spi, ev([mel, spi])], [mag, ev([mag, mel])]] as const) expect(each(ev2, m.id)[0]!.amount, m.id).toBeCloseTo(frontHit(m), 1);
  });

  it('alone, a merc is at the front: Melee +10%, Ranged −10%', () => {
    const alone = (m: FightMerc) => each(run(fin([m], [foe('x', 1e7, 0.01)], { upTo: 6 })).events, m.id)[0]!.amount;
    expect(alone(fm('m', 'guard'))).toBeCloseTo(frontHit(fm('m', 'guard')) * 1.1, 1);
    expect(alone(fm('r', 'heavy', { cls: 'Ranged' }))).toBeCloseTo(frontHit(fm('r', 'heavy')) * 0.9, 1);
  });

  it('read at each use: when the front merc falls, the next one fights at the front', () => {
    const a = fm('a', 'attack', { cls: 'Ranged', hp: 60, maxHp: 60, hit: 0.01 }), b = fm('b', 'attack');
    const r = run(fin([a, b], [foe('x', 1e7, 30)], { upTo: 20 }));
    const down = r.events.find(e => e.t === 'down' && e.unit === 'a')!.at;
    const before = each(r.events, 'b').filter(x => x.at < down), after = each(r.events, 'b').filter(x => x.at > down);
    expect(before.length).toBeGreaterThan(0);
    expect(after.length).toBeGreaterThan(0);
    for (const x of before) expect(x.amount).toBeCloseTo(b.hit, 1); // Melee at position 2: none (D-1103 point 1042)
    for (const x of after) expect(x.amount).toBeCloseTo(b.hit * 1.1, 1);
  });

  it('the estimate counts it: the same squad deals more with Melee in front and Ranged behind', () => {
    const foes = [foe('x', 3000, 2), foe('y', 3000, 2)];
    const ord = (ms: FightMerc[]) => estimateFight(fin(ms, foes)).seconds;
    expect(ord([fm('m', 'cleave'), fm('r', 'attack', { cls: 'Ranged' })])).toBeLessThan(ord([fm('r', 'attack', { cls: 'Ranged' }), fm('m', 'cleave')]));
  });
});

describe('D-0556 item 1, R102: the classes fight with the one ability set', () => {
  it('no dodging (D-1103 point 108), no class Tough: every foe hit lands whole on every class', () => {
    const taken = (m: FightMerc) => hitsOn(run(fin([{ ...m, hp: 1e6, maxHp: 1e6, hit: 0 }], [foe('x', 1e6, 10)], { upTo: 4 })).events, m.id, 'x')[0]!;
    for (const c of ['Melee', 'Ranged', 'Magic', 'Spirit'] as BattleSkill[]) expect(taken(fm('a', 'attack', { cls: c })).amount, c).toBeCloseTo(10, 1);
    const first = (m: FightMerc) => acts(run(fin([m], [foe('x', 1e6, 0.01)], { upTo: 9 })).events, 'a');
    for (const m of [fm('a', 'attack'), fm('a', 'quick')]) for (const x of first(m)) expect(x.hits[0]!.amount).toBeCloseTo(frontHit(m), 1);
  });

  it('R99: Thorns hurts Melee and Ranged hitters on each foe they hit, Mirrored the Magic and Spirit ones, ¾ of that foe\'s hit (no stars)', () => {
    const reflect = (m: FightMerc, mod: 'Thorns' | 'Mirrored') => acts(run(fin([m], [foe('x', 1e6, 5), foe('y', 1e6, 5)], { mods: [mod], upTo: 10 })).events, 'a')
      .flatMap(a => a.hits.filter(h => h.tags.includes('thorns')));
    const big = { hp: 1e6, maxHp: 1e6 };
    const melee = reflect(fm('a', 'attack', big), 'Thorns');
    expect(melee.length).toBeGreaterThan(0);
    expect(P.fight.counter.reflect).toBe(0.75);
    expect(melee[0]!.amount).toBeCloseTo(0.75 * 5, 1); // shown to a tenth
    expect(reflect(fm('a', 'cleave', big), 'Thorns').length).toBe(2 * melee.length); // the cleave touches the next foe too
    expect(reflect(fm('a', 'attack', { ...big, cls: 'Ranged' }), 'Thorns').length).toBeGreaterThan(0); // D-1001: Ranged hits are reflected
    for (const m of [fm('a', 'area', { cls: 'Magic' }), fm('a', 'heal', { cls: 'Spirit' })]) {
      expect(reflect(m, 'Thorns'), m.ability).toEqual([]);
      expect(reflect({ ...m, ...big }, 'Mirrored').length, m.ability).toBeGreaterThan(0);
    }
    for (const c of ['Melee', 'Ranged'] as BattleSkill[]) expect(reflect(fm('a', 'attack', { cls: c }), 'Mirrored'), c).toEqual([]);
  });

  it('types: Magic deals its element (D-1000: Weak a flat x2; D-1185: Resist a flat x0.5, no star); D-0633: Spirit\'s hit is Spirit, weak / resisted as the others; foe hits are untyped', () => {
    const first = (m: FightMerc, o: Partial<FightInput>) => acts(run(fin([m], [foe('x', 1e6, 7)], { ...o, upTo: 6 })).events, 'a')[0]!.hits[0]!.amount;
    const mage = fm('a', 'attack', { cls: 'Magic', type: 'Frost' }), base = mage.hit;
    expect(P.fight.typeWeak).toBe(2);
    expect(first(mage, { weak: 'Frost' })).toBeCloseTo(base * 2, 1);
    expect(P.fight.typeResist).toBe(0.5);
    expect(first(mage, { resist: 'Frost' })).toBeCloseTo(Math.round(base * 0.5 * 10) / 10, 1); // a resisted hit is half, shown to a tenth
    expect(first(mage, { resist: 'Physical' })).toBeCloseTo(base, 1);
    const spirit = fm('a', 'attack', { cls: 'Spirit' });
    expect(spirit.type).toBe('Spirit');
    expect(first(spirit, { weak: 'Spirit' })).toBeCloseTo(spirit.hit * P.fight.typeWeak, 1);
    expect(first(spirit, { resist: 'Spirit' })).toBeCloseTo(Math.round(spirit.hit * 0.5 * 10) / 10, 1);
    for (const t of ['Physical', 'Fire', 'Frost', 'Lightning', 'Chaos'] as DamageType[]) {
      expect(first(spirit, { weak: t })).toBeCloseTo(spirit.hit, 1);
      expect(first(spirit, { resist: t })).toBeCloseTo(spirit.hit, 1);
    }
    for (const o of [{ weak: 'Physical' as const }, { resist: 'Spirit' as const }, {}]) {
      for (const h of hitsOn(run(fin([fm('b', 'attack', { cls: 'Magic', hit: 0 })], [foe('x', 1e6, 7)], { ...o, upTo: 10 })).events, 'b', 'x')) expect(h.amount).toBe(7);
    }
  });

  it('D-0633: a Spirit merc (a fighter or an improvised one) is typed Spirit in the fight and its views, never "no type"; an Element converts a Melee hit', () => {
    const s = newGame({ seed: 5 });
    const fighter = gameMerc(s, 'Spirit', 'heal');
    const imp = gameMerc(s, null, null); imp.skills = { Negotiation: { star: 2, level: 1, xp: 0 } }; imp.improvised = { ...improvisedAttack(s.seed, imp)!, mods: [] };
    expect(imp.improvised!.skill).toBe('Spirit');
    for (const m of [fighter, imp]) {
      expect(attackType(m)).toBe('Spirit');
      expect(fightMerc(s, m, 100).type).toBe('Spirit');
      const v = fighterView(s, m);
      expect(v.type).toBe('Spirit');
      expect(JSON.stringify(v)).not.toMatch(/no type/i);
      const q = { ...s.quest.board[0]!, foeType: 'Unknown', weak: 'Spirit' as const, resist: 'Fire' as const, immune: false };
      expect(matchups(fightMerc(s, m, 100), q).map(c => c.trait)).toContain('Weak to Spirit');
      expect(traitWants(q).map(w => w.trait)).toContain('Weak to Spirit');
    }
    const conv = fightMerc(s, gameMerc(s, 'Melee', 'attack', 1, [{ mod: 'to', type: 'Lightning' }]), 100);
    expect(conv.type).toBe('Lightning');
    const a = acts(run(fin([conv], [foe('x', 1e6, 0.01)], { upTo: 4, weak: 'Lightning' })).events, conv.id)[0]!;
    expect(a.type).toBe('Lightning');
    expect(a.tags).toContain('to Lightning');
    expect(typeLabel(null)).toBe('');
  });

  it('D-1109: an Element (Fire, Frost, Lightning or Dark) is dealt to Melee and Ranged, never to Magic or Spirit; Magic\'s elements stay four; the Element quality names the six types (D-0635)', () => {
    const got = (cls: BattleSkill): Set<string> => {
      const out = new Set<string>();
      for (let i = 1; i <= 400; i++) for (const x of rollBattleSkill(seedRng(i), cls, 4).mods) if (x.mod === 'to') out.add(x.type!);
      return out;
    };
    for (const cls of ['Melee', 'Ranged'] as const) expect([...got(cls)].sort(), cls).toEqual(['Chaos', 'Fire', 'Frost', 'Lightning']);
    for (const cls of ['Magic', 'Spirit'] as const) expect(got(cls).size, cls).toBe(0);
    for (let i = 1; i <= 100; i++) for (const e of rollBattleSkill(seedRng(i), 'Magic', 2).deal!.elements!) expect(['Fire', 'Frost', 'Lightning', 'Chaos']).toContain(e);
    expect([...ELEMENTS].sort()).toEqual(DAMAGE_TYPES.map(typeLabel).sort());
    expect(qualityGlyph('Element', 'Spirit')).toBe('💫');
  });

  it('R102: each class is dealt from its merc pool (D-1103 point 166: Melee 13, Ranged 9, Magic 11, Spirit 14; Mark and Empower in none)', () => {
    expect(Object.fromEntries(Object.entries(CLASS_ABILITIES).map(([k, v]) => [k, v.length]))).toEqual({ Melee: 13, Ranged: 9, Magic: 11, Spirit: 14 });
    for (const pool of Object.values(CLASS_ABILITIES)) { expect(pool).not.toContain('mark'); expect(pool).not.toContain('empower'); }
    for (const cls of ['Melee', 'Ranged', 'Magic', 'Spirit'] as BattleSkill[]) {
      const seen = new Set<string>();
      for (let i = 1; i <= 300; i++) { const b = rollBattleSkill(seedRng(i), cls, 2); for (const id of b.deal!.abilities) seen.add(id); expect(b.deal!.abilities).toContain(b.ability); }
      expect([...seen].sort(), cls).toEqual([...CLASS_ABILITIES[cls]].sort());
    }
  });
});

describe('D-0561 items 6, 14: the clock, the events and the result', () => {
  it('the clock starts at its second (later in a boss fight): an event marks it, and every foe hit after grows each second', () => {
    const r = run(fin([fm('a', 'attack', { hp: 1e7, maxHp: 1e7, hit: 0 })], [foe('x', 1e6, 10)], { upTo: P.fight.clockAt + 20 }));
    const clock = r.events.find(e => e.t === 'clock')!;
    expect(clock.at).toBeCloseTo(P.fight.clockAt, 5);
    for (const h of hitsOn(r.events, 'a', 'x')) {
      const want = 10 * (1 + Math.max(0, h.at - P.fight.clockAt) * P.fight.clockRate);
      expect(h.amount).toBeCloseTo(want, 0);
    }
    const boss = run(fin([fm('a', 'attack', { hp: 1e7, maxHp: 1e7, hit: 0 })], [foe('x', 1e6, 10, 4, true)], { upTo: P.fight.clockBoss + 5 }));
    expect(boss.events.find(e => e.t === 'clock')!.at).toBeCloseTo(P.fight.clockBoss, 5);
    const start = boss.events.find(e => e.t === 'fightStart')!;
    if (start.t === 'fightStart') expect(start.clockAt).toBe(P.fight.clockBoss);
  });

  it('fightStart draws every unit with its HP, cooldown and first attack; the result counts dealt, taken and healed per merc', () => {
    const r = run(fin([fm('a', 'guard'), fm('s', 'heal', { cls: 'Spirit' })], [foe('x', 300, 6), foe('y', 300, 6)]), 3);
    const st = r.events[0]!;
    expect(st.t).toBe('fightStart');
    if (st.t !== 'fightStart') return;
    expect(st.units.map(u => u.id)).toEqual(['a', 's', 'x', 'y']);
    expect(st.units[0]).toMatchObject({ side: 'merc', hp: 100, maxHp: 100, cooldown: 2, first: 1.3, cls: 'Melee', ability: 'guard' });
    for (const u of st.units.slice(2)) { expect(u.side).toBe('foe'); expect(u.first).toBeGreaterThan(0); expect(u.first).toBeLessThanOrEqual(u.cooldown * P.fight.opening); }
    const end = r.events.at(-1)!;
    expect(end.t).toBe('fightEnd');
    if (end.t !== 'fightEnd') return;
    const dealt = (id: string) => Math.round(acts(r.events, id).flatMap(a => a.hits.filter(h => !h.tags.includes('thorns'))).reduce((x, h) => x + h.amount, 0));
    const taken = (id: string) => Math.round(acts(r.events).flatMap(a => a.hits.filter(h => h.to === id)).reduce((x, h) => x + h.amount, 0));
    const healed = (id: string) => Math.round(acts(r.events, id).flatMap(a => a.help).reduce((x, h) => x + (h.kind === 'heal' || (h.kind === 'ward' && h.to !== id) ? h.amount : 0), 0));
    for (const m of ['a', 's']) {
      const st2 = end.stats.find(x => x.id === m)!;
      expect(Math.abs(st2.dealt - dealt(m))).toBeLessThanOrEqual(2);
      expect(Math.abs(st2.taken - taken(m))).toBeLessThanOrEqual(2);
      expect(st2.healed).toBeLessThanOrEqual(healed(m) + 1);
      expect(r.mercs.find(x => x.id === m)).toMatchObject(st2);
    }
    expect(end.stats.find(x => x.id === 's')!.healed).toBeGreaterThan(0);
    expect(end.text.split('\n')).toHaveLength(3); // the outcome line and one line a merc
  });

  it('the text UI logs each action as one line with its reason tags; quiet runs draw no events but the end and play the same', () => {
    const i = fin([fm('a', 'cleave', { crit: 0.5 }), fm('b', 'guard', { cls: 'Ranged' })], [foe('x', 600, 2), foe('y', 600, 2)], { mods: ['Thorns'], weak: 'Physical' });
    const r = run(i), q = runFight(i, seedRng(1), { quiet: true });
    expect(q.events.map(e => e.t)).toEqual(['fightEnd']);
    expect(q.mercs).toEqual(r.mercs);
    expect(q.seconds).toBe(r.seconds);
    const lines = acts(r.events).map(a => eventLine(a));
    for (const l of lines) { expect(l).toMatch(/^\d+\.\ds /); expect(l.split('\n')).toHaveLength(1); }
    const all = lines.join('\n');
    for (const tag of ['thorns', 'weak to Physical', 'cleave', 'block', 'crit']) expect(all, tag).toContain(tag);
  });

  it('a merc at 0 HP leaves the fight downed; every merc out is a wipe', () => {
    const r = run(fin([fm('a', 'heavy', { cls: 'Ranged', hp: 5 }), fm('b', 'attack', { cls: 'Ranged', hp: 5 })], [foe('x', 1e6, 10, 1)]));
    expect(r.outcome).toBe('wipe');
    expect(r.mercs.map(m => [m.id, m.hp, m.downed])).toEqual([['a', 0, true], ['b', 0, true]]);
    const after = r.events.findIndex(e => e.t === 'down' && e.unit === 'a');
    expect(r.events.slice(after + 1).some(e => e.t === 'act' && (e.unit === 'a' || e.hits.some(h => h.to === 'a')))).toBe(false);
  });
});

describe('combat.md: foes and battle mods', () => {
  const boards = (): Quest[] => Array.from({ length: 40 }, (_, i) => hardGame(100 + i).quest.board).flat(); // D-0804: the hard quest on (its Immune, its three fights)

  it('C17, E-0387 section 4: every fight holds P.foes.count foes (1-3, D-1103 point 310); no mod moves the count (R99: the counter mods only, Swarm and Single target gone)', () => {
    for (const q of boards()) {
      expect(q.mods.length).toBe(P.quest.modsPerQuest[q.difficulty]);
      q.nodes.forEach((n, i) => {
        if (n.kind !== 'fight') return;
        expect(makeFoes(q, i).length).toBe(n.foes);
        expect(n.foes).toBeGreaterThanOrEqual(P.foes.count[0]);
        expect(n.foes).toBeLessThanOrEqual(P.foes.count[1]);
      });
    }
  });

  it('C18, E-0387 section 2, D-1218: Weak and Resist come from the enemy type (Storm = Lightning, Dark = Chaos); Unknown takes a dealt pair of the six elements (Spirit among them) or none; the six neutral types none', () => {
    for (const q of boards()) {
      const t = ENEMY_TYPE[q.foeType]!;
      expect(t).toBeTruthy();
      if (q.foeType === 'Unknown') { if (q.weak) { expect(q.resist).not.toBe(q.weak); for (const x of [q.weak, q.resist]) expect(DAMAGE_TYPES).toContain(x); } else expect(q.resist).toBeNull(); }
      else expect({ weak: q.weak, resist: q.resist }).toEqual({ weak: elementType(t.weak), resist: elementType(t.resist) });
    }
  });

  it('C22, E-0387 (R100): a fight\'s HP is its budget ÷ λ less the steps\' waste (E-0392) and its damage the plain line\'s threat (R89\'s sum) at k x λ; the boss is the card\'s', () => {
    const q = newGame({ seed: 9 }).quest.board[1]!;
    Object.assign(q, { size: 3, level: 8, difficulty: 'hard', mods: [], foeRoll: 1 });
    q.nodes = [{ kind: 'fight', foes: 4, boss: false, elite: true, gold: 0 }, { kind: 'fight', foes: 3, boss: true, gold: 0 }];
    const { X, Y } = balancedMerc('hard', 8), s0 = P.foes.fightShare;
    const normal = makeFoes(q, 0), B = 3 * Y * P.foes.length.normal!, eff = (f: Foe) => f.hp / (f.taken ?? 1);
    expect(normal.reduce((a, f) => a + eff(f), 0)).toBeCloseTo(B - stepHp(normal, 3, 3, Y, false), -1); // λ = 1 in a normal fight; E-0392: less the steps' waste
    expect(normal.filter(f => f.ver === 'elite')).toHaveLength(1);
    const bossFight = makeFoes(q, 1), boss = bossFight.find(f => f.boss)!;
    expect(bossFight.filter(f => f.boss)).toHaveLength(1);
    expect(boss.name).toBe(q.bossName);
    expect(boss.starred?.[0]?.mod).toBe('Tough');
    const [k, lam] = edgeLast(3, bossFight.length, 2, s0, P.fight.healAfterFight);
    expect(bossFight.reduce((a, f) => a + eff(f), 0)).toBeCloseTo((3 * Y * P.foes.length.boss!) / lam - stepHp(bossFight, 3, 3, Y, true), -1);
    expect(k).toBeGreaterThan(0); expect(X).toBe(P.fight.wpHp * (1 + 0.5 * 7));
  });

  it('E-0387 section 4: the lead stands in its archetype\'s strongest rank; the same quest gives the same line', () => {
    for (const q of boards()) q.nodes.forEach((n, i) => {
      if (n.kind !== 'fight') return;
      const foes = makeFoes(q, i), lead = foes.findIndex(f => f.ver === 'boss' || f.ver === 'elite');
      expect(foes.filter(f => f.boss)).toHaveLength(n.boss ? 1 : 0);
      if (lead >= 0) expect(ARCHETYPE[foes[lead]!.arch!]!.ranks.indexOf('S')).toBe(lead);
      expect(foes.map(f => f.name)).toEqual(makeFoes(q, i).map(f => f.name));
    });
  });

  it('C21: Regenerating foes heal over time', () => {
    const r = run(fin([fm('a', 'attack', { hit: 5000 })], [foe('x', 1e5, 0.01)], { mods: ['Regenerating'], upTo: 8 }));
    const heals = r.events.filter(e => e.t === 'heal' && e.unit === 'x');
    expect(heals.length).toBeGreaterThan(2);
  });
});

describe('D-0561 item 9: the matchup chips', () => {
  const q = (o: Partial<Quest>): Pick<Quest, 'mods' | 'weak' | 'resist' | 'immune' | 'difficulty'> => ({ mods: [], weak: null, resist: null, immune: false, difficulty: 'medium', ...o });
  const chips = (ab: string, cls: BattleSkill, qq: ReturnType<typeof q>, o: Partial<FightMerc> = {}) => matchups(fm('a', ab, { cls, ...o }), qq).map(c => `${c.good ? '+' : '-'}${c.trait}`);
  it('read the fight\'s own rules: Melee and Ranged hurt by Thorns and Ethereal, Magic by Mirrored, healers on Vampiric and touched foes, area on Regenerating, types on Weak and Resist (R99)', () => {
    expect(chips('attack', 'Ranged', q({ mods: ['Thorns'] }))).toEqual(['-Thorns']);
    expect(chips('area', 'Magic', q({ mods: ['Thorns'] }))).toEqual(['+Thorns']);
    expect(chips('area', 'Magic', q({ mods: ['Mirrored'] }))).toEqual(['-Mirrored']);
    expect(chips('guard', 'Melee', q({ mods: ['Ethereal'] }))).toEqual(['-Ethereal']);
    expect(chips('area', 'Magic', q({ mods: ['Ethereal'] }))).toEqual(['+Ethereal']);
    expect(chips('heal', 'Spirit', q({ mods: ['Fire-touched'] }))).toEqual(['+Fire-touched']);
    expect(chips('guard', 'Melee', q({ mods: ['Iron-skinned'] }))).toEqual([]);
    expect(chips('guard', 'Melee', q({ mods: ['Thorns'] }))).toEqual(['-Thorns']);
    expect(chips('area', 'Magic', q({ mods: ['Regenerating'] }))).toEqual(['-Regenerating']);
    expect(chips('area', 'Magic', q({ weak: 'Frost', resist: 'Fire' }), { type: 'Frost' })).toEqual(['+Weak to Frost']);
    expect(chips('area', 'Magic', q({ weak: 'Frost', resist: 'Chaos' }), { type: 'Chaos' })).toEqual(['-Resists Dark']);
    expect(chips('heal', 'Spirit', q({ difficulty: 'hard', weak: 'Physical', resist: 'Fire' }))).toEqual(['+Long quest']);
    expect(chips('guard', 'Melee', q({}))).toEqual([]);
    expect(traitWants(q({ mods: ['Thorns'], weak: 'Chaos', resist: 'Fire' })).map(w => w.trait)).toEqual(['Thorns', 'Weak to Dark', 'Resists Fire']);
    expect(traitWants(q({ mods: ['Thorns'] }))[0]!.wants).toContain('Coating: Corrosive (Melee) answers it'); // R99: the card names the counter
  });
});

describe('combat.md: HP, injuries, wipes (with the quest run)', () => {
  /** A game on its run screen: board quest 1 at squad size `size`, the squad by fill, the run's foes at `level`. `twoFights`: the
   *  board dealt with the Hard quests upgrade and its first medium card sent instead (D-1102 point 7: an easy quest has one fight, so HP
   *  carried between fights is read on a medium's two). */
  function inRun(seed: number, level: number, size: 1 | 2 = 1, twoFights = false): GameState {
    let s = twoFights ? hardGame(seed) : newGame({ seed });
    const at = twoFights ? s.quest.board.findIndex(q => q.difficulty === 'medium') : 0;
    s.quest.board[at]!.size = size;
    if (twoFights) expect(s.quest.board[at]!.nodes.filter(n => n.kind === 'fight')).toHaveLength(2);
    for (const id of [`q${at + 1}`, 'fill', 'ok', 'end']) {
      s = forPick(s, x => x.id === id);
      const c = choices(s).find(x => x.id === id);
      expect(c, `${id}: ${choices(s).map(x => x.id).join(' ')}`).toBeDefined();
      s = step(s, c!.cmd).state;
    }
    s.quest.run!.quest.level = level;
    for (const n of s.quest.run!.quest.nodes) if (n.kind === 'fight') delete n.line; // E-0387: the foes re-dealt (makeFoes' seeded line) at this level and squad
    return s;
  }
  const go = (s: GameState): { s: GameState; ev: FightEvent[] } => { const r = step(s, choices(s).find(c => c.id === 'go')!.cmd); return { s: r.state, ev: r.events as FightEvent[] }; };

  it('C25: HP carries between a quest\'s fights and is full again at the base', () => {
    let seen = 0;
    for (let seed = 1; seed <= 6; seed++) {
      let s = inRun(seed, 2, 1, true);
      const id = s.quest.run!.squad[0]!;
      let fights = 0;
      for (let k = 0; k < 12 && !s.quest.run!.result; k++) {
        const isFight = s.quest.run!.quest.nodes[s.quest.run!.at]!.kind === 'fight', before = s.quest.run!.hp[id]!;
        const r = go(s); s = r.s;
        if (!isFight) continue;
        const first = hitsOn(r.ev, id).find(h => !h.dodged);
        // E-0387: the last fight sits on the wipe edge, so an injury there is the design (R95); the carry is read on its first hit either way
        // the carried HP enters the fight capped at its max (a run's HP can sit over a max that fell, e.g. seed 2 after D-1103 point 1504
        // moved the rng: 50 carried, 48 max); the fight's start reads the capped figure
        const start = (r.ev.find(e => e.t === 'fightStart') as { units?: { id: string; hp: number }[] } | undefined)?.units?.find(u => u.id === id)?.hp ?? before;
        if (fights++ > 0 && first) { expect(start).toBe(Math.min(before, start)); expect(first.hp).toBeCloseTo(start - first.amount, -0.5); seen++; }
      }
      for (let k = 0; k < 4 && s.phase !== 'plan'; k++) s = step(s, choices(s).find(c => c.id === 'next')!.cmd).state;
      for (const m of s.roster.mercs) expect(m.hp).toBe(maxHp(m));
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('C24: a merc at 0 HP gains 1 injury and starts the next fight at 1 HP (+ D-0324\'s heal after a won fight)', () => {
    let seen = 0;
    for (let seed = 1; seed <= 30 && seen < 2; seed++) {
      let s = inRun(seed, 4, 2, true); // D-1105 moved the board's dice (a medium card's check deal reads a squad of 3): Lv 4 foes leave seeds where a downed merc's squad wins
      for (let k = 0; k < 12 && !s.quest.run!.result; k++) {
        const isFight = s.quest.run!.quest.nodes[s.quest.run!.at]!.kind === 'fight';
        const before = Object.fromEntries(s.roster.mercs.map(m => [m.id, m.injuries.length]));
        s = go(s).s;
        if (!isFight || s.quest.run!.result) continue;
        for (const [id, inj] of Object.entries(s.quest.run!.injuries)) {
          const m = s.roster.mercs.find(x => x.id === id);
          if (!m || m.injuries.length === before[id]) continue;
          expect(m.injuries.length).toBe(before[id]! + 1);
          expect(s.quest.run!.hp[id]).toBeCloseTo(Math.min(maxHp(m), 1 + Math.round(P.fight.healAfterFight * maxHp(m))));
          expect(inj.length).toBeGreaterThan(0);
          seen++;
        }
      }
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('C26/C27 (D-1112, D-1103 point 1422): no injury kills, a down past three adds none (laid up, no star rises); when every merc is out the quest ends as a wipe', () => {
    let s = inRun(12, 14);
    const id = s.quest.run!.squad[0]!;
    s.roster.mercs.find(m => m.id === id)!.injuries = (['arm', 'leg', 'chest'] as const).map((kind, i) => newInjury(kind, 1, i));
    for (let k = 0; k < 12 && !s.quest.run!.result; k++) s = go(s).s;
    expect(s.quest.run!.result).toBe('wipe');
    const m = s.roster.mercs.find(x => x.id === id)!;
    expect(m.injuries).toHaveLength(3);
    expect(m.injuries.map(i => i.star)).toEqual([1, 1, 1]); // point 1422: nothing stacks
  });

  it('D-0561 item 11: a fight trains the class skill, or a no-skill merc\'s best skill at the fight\'s rate', () => {
    const s = newGame({ seed: 4 });
    const f = gameMerc(s, 'Ranged', 'attack', 3), p = gameMerc(s, null, null, 3);
    const r = runFight(fin([fightMerc(s, f, 100), fightMerc(s, p, 100)], [foe('x', 50, 0.1)]), seedRng(1), { quiet: true });
    expect(r.skillUse[f.id]).toEqual(['Ranged']);
    expect(r.skillUse[p.id]).toEqual(['Mining']); // its highest-star skill
  });
});

describe('D-0631: an improvised attack at half effectiveness', () => {
  const s = newGame({ seed: 4 });
  /** a fighter with `ability` and a merc with no combat skill improvising the same ability, both at Lv 3 on a 2★ skill, attributes 10, no crit */
  const pair = (ability: string, cls: BattleSkill) => {
    const f = gameMerc(s, cls, ability, 3), p = gameMerc(s, null, null, 3);
    p.improvised = { ...p.improvised!, skill: cls, ability, name: FOE_ABILITIES[ability]!.name, mods: [] };
    return [{ ...fightMerc(s, f, maxHp(f)), id: 'f', crit: 0 }, { ...fightMerc(s, p, maxHp(p)), id: 'p', crit: 0 }] as const;
  };
  it('its damage a second and hit × P.fight.improvised (0.5) at the same level, class, ability and cooldown; its damage in the fight half', () => {
    expect(P.fight.improvised).toBe(0.5);
    for (const [ab, cls] of [['cleave', 'Melee'], ['attack', 'Ranged'], ['area', 'Magic'], ['heal', 'Spirit']] as const) {
      const [f, p] = pair(ab, cls);
      expect(p).toMatchObject({ improvised: true, cls: f.cls, ability: ab, cooldown: f.cooldown, skill: 'Mining', level: f.level });
      expect(f.improvised).toBeUndefined();
      expect(p.dps).toBeCloseTo(f.dps * P.fight.improvised, 6);
      expect(Math.abs(p.hit - f.hit * P.fight.improvised), ab).toBeLessThanOrEqual(0.5); // R94: whole hits
      const first = (m: FightMerc) => acts(run(fin([m], [foe('x', 1e7, 0.01)], { upTo: 8 })).events, m.id)[0]!.hits[0]!.amount;
      expect(Math.abs(first(p) - first(f) * P.fight.improvised), ab).toBeLessThanOrEqual(1); // whole hits, halved
    }
  });
  it('its heal half (its HPS is its halved damage a second), and its effects\' sizes half: a knock back pushes half as far (D-1109)', () => {
    const [f, p] = pair('heal', 'Spirit');
    const heal = (m: FightMerc) => acts(run(fin([fm('a', 'attack', { cls: 'Ranged', hp: 10, maxHp: 1000, hit: 0 }), m], [foe('x', 1e7, 0.001)], { upTo: 4 })).events, m.id)[0]!.help.find(h => h.kind === 'heal')!;
    const hf = heal(f), hp = heal(p);
    if (hf.kind !== 'heal' || hp.kind !== 'heal') throw new Error('no heal');
    expect(hp.amount).toBeCloseTo(hf.amount * P.fight.improvised, 0);
    const [g, h] = pair('stun', 'Melee');
    const pushed = (m: FightMerc): number => { // the foe's ready time after the first knock back (the same seed: the same start)
      const push = acts(run(fin([{ ...m, hp: 1e6, maxHp: 1e6 }], [foe('x', 1e7, 0.001, 30)], { upTo: 5 })).events, m.id)[0]!.help.find(y => y.kind === 'push')!;
      return push.kind === 'push' ? push.next : 0;
    };
    const nf = pushed(g), np = pushed(h); // the same foe, knocked back from the same ready time: Stun's 10% of 2 s, the improvised one half
    expect(nf - np).toBeCloseTo(P.foes.cooldown * 0.1 * (1 - P.fight.improvised), 1);
  });
});

describe('Power and the estimate', () => {
  it('Power: R94\'s damage a second at 200%/s, whatever the ability (R102), an improvised one at half (about 10 and 5 at Lv 1); grows with level and mods', () => {
    const s = newGame({ seed: 5 });
    expect(power(s, gameMerc(s, null, null))).toBe(5);
    for (const c of ['Melee', 'Ranged', 'Magic', 'Spirit'] as BattleSkill[]) expect(power(s, gameMerc(s, c, null)), c).toBe(10);
    for (const ab of ['quick', 'heavy', 'area', 'wall']) expect(power(s, gameMerc(s, 'Melee', ab)), ab).toBe(10); // R102: every ability is worth 100
    expect(power(s, gameMerc(s, 'Melee', 'guard', 8))).toBeGreaterThan(power(s, gameMerc(s, 'Melee', 'guard')) * 3);
    expect(power(s, gameMerc(s, 'Melee', 'guard', 1, [{ mod: 'Potent' }]))).toBe(11);
  });

  it('estimateFight: draws no rng, rises with the squad, falls with the foes, and tracks the sim', () => {
    const squad = (n: number) => Array.from({ length: n }, (_, i) => fm(`m${i}`, ['guard', 'attack', 'area'][i % 3]!, { cls: (['Melee', 'Ranged', 'Magic'] as BattleSkill[])[i % 3]! }));
    const foes = (hp: number) => [foe('x', hp, 3), foe('y', hp, 3)];
    const e1 = estimateFight(fin(squad(1), foes(200))), e3 = estimateFight(fin(squad(3), foes(200))); // D-0575: inside the 30 s clock
    expect(e3.win).toBeGreaterThan(e1.win);
    expect(e3.ratio).toBeGreaterThan(e1.ratio);
    expect(estimateFight(fin(squad(1), foes(800))).win).toBeLessThan(e1.win);
    expect(estimateFight(fin([fm('a', 'guard')], foes(800), { resist: 'Physical' })).note).toBe('stalls');
    const sim = (i: FightInput) => Array.from({ length: 20 }, (_, k) => run(i, k)).filter(r => r.won).length / 20;
    const easy = fin(squad(2), foes(300)), hard = fin(squad(1), [foe('x', 5000, 30), foe('y', 5000, 30)]);
    expect(estimateFight(easy).win).toBeGreaterThan(0.9);
    expect(sim(easy)).toBeGreaterThan(0.9);
    expect(estimateFight(hard).win).toBeLessThan(0.1);
    expect(sim(hard)).toBeLessThan(0.1);
  });

  it('estimateQuest: one estimate per fight node, HP carried', () => {
    const s = hardGame(6), q = s.quest.board.find(q => q.difficulty === 'hard')!, fighter = s.roster.mercs.find(m => m.battle.length)!;
    const e = estimateQuest(s, q, [fighter.id]);
    expect(e.fights.length).toBe(q.nodes.filter(n => n.kind === 'fight').length);
    expect(e.win).toBeLessThanOrEqual(Math.min(...e.fights.filter(f => (f.sims?.of ?? 0) > 0).map(f => f.win)));
  });

  it('runs cheaply: 1,000 three-merc fights well under a few seconds', () => {
    const i = fin([fm('a', 'quick'), fm('b', 'double', { cls: 'Ranged' }), fm('c', 'heal', { cls: 'Spirit' })], [foe('x', 600, 3), foe('y', 600, 3), foe('z', 600, 3), foe('w', 600, 3), foe('v', 600, 3)], { mods: ['Regenerating'] });
    const t0 = performance.now();
    for (let k = 0; k < 1000; k++) runFight(i, seedRng(k), { quiet: true });
    expect(performance.now() - t0).toBeLessThan(5000);
  });
});

describe('E-0043 r8b: the foes\' form', () => {
  it('scales every foe hit of one fight by one factor within the spread, and varies from fight to fight', () => {
    P.fight.formSpread = 0.3;
    try {
      const firsts = new Set<number>();
      for (let seed = 1; seed <= 40; seed++) {
        const r = run(fin([fm('a', 'attack', { hp: 1e6, maxHp: 1e6, hit: 0 })], [foe('x', 1e6, 10), foe('y', 1e6, 10)], { upTo: 30 }), seed);
        const taken = hitsOn(r.events, 'a').map(h => h.amount);
        expect(taken.length).toBeGreaterThan(5);
        for (const h of taken) expect(h).toBeCloseTo(taken[0]!, 1);
        const f = taken[0]! / 10, w = Math.exp(0.3 * Math.sqrt(3));
        expect(f).toBeGreaterThanOrEqual(1 / w - 0.01); expect(f).toBeLessThanOrEqual(w + 0.01);
        firsts.add(Math.round(f * 100));
      }
      expect(firsts.size).toBeGreaterThan(20);
    } finally { P.fight.formSpread = 0; }
  });
});
