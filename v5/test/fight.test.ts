// The fight (D-0556, D-0561; docs/design/combat.md "Build checklist"): one attack and one timer per unit, the four classes and
// their moves (the toy docs/mocks/combat-overhaul/core.js), mods, the clock, the events and result, foes and battle mods, HP
// and injuries with the quest run, Power and the estimate. Every merc and fight is built explicitly (no auto-played weeks).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { choices, newGame, P, step } from '../src/engine';
import { attackType, balancedMerc, edgeLast, estimateFight, estimateQuest, fighterView, fightMerc, makeFoes, matchups, power, rulesFor, rulesOf, runFight, starValue, traitWants } from '../src/engine/fight';
import { improvisedAttack, maxHp, newMerc, rollBattleSkill } from '../src/engine/roster';
import { ARCHETYPE, DAMAGE_TYPES, ELEMENTS, ENEMY_TYPE, MOVES, artFamily, elementType, classMoves, qualityGlyph, typeLabel, type BattleSkill, type DamageType } from '../src/engine/data';
import { seedRng } from '../src/engine/rng';
import { hardGame } from './unlock-helpers';
import { eventLine } from '../src/cli/screen';
import type { AbilityMod, FightEvent, FightHit, FightInput, FightMerc, Foe, GameState, Merc, Quest } from '../src/engine/types';

// the mechanics tests read exact foe hits: the foes' form roll (E-0043 r8b) is off here, and tested on its own below
// and so is D-0583's place passive (a merc alone fights at the front), tested on its own below
const FORM = P.fight.formSpread, FRONT = { Melee: P.fight.classes.Melee!.front, Ranged: P.fight.classes.Ranged!.front };
const placeOff = () => { P.fight.classes.Melee!.front = 0; P.fight.classes.Ranged!.front = 0; };
const placeOn = () => { P.fight.classes.Melee!.front = FRONT.Melee; P.fight.classes.Ranged!.front = FRONT.Ranged; };
beforeAll(() => { P.fight.formSpread = 0; placeOff(); });
afterAll(() => { P.fight.formSpread = FORM; placeOn(); });

// ------------------------------------------------------------ helpers: a bare fighter (base damage 10 a second, no crit) and foes

/** A fighter with a move (its class from MOVES), at base damage 10, as fightMerc would build it. */
function fm(id: string, move: string, o: Partial<FightMerc> = {}): FightMerc {
  const R = rulesOf(move), cls = MOVES[move]!.cls;
  return {
    id, name: id, hp: 100, maxHp: 100, cls, move, moveName: MOVES[move]!.name, skill: cls, level: 1,
    hit: (R.pct / 100) * R.cd * 10, cooldown: R.cd, type: cls === 'Spirit' ? 'Spirit' : cls === 'Magic' ? 'Fire' : 'Physical', mods: [],
    dodge: 0, damageTaken: 1 - (R.tough ?? 0), crit: 0, ...o,
  };
}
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

/** A game merc with a class and move at a level (skills trained to it, Morale allowing it), attributes 10, no traits that move a fight. */
function gameMerc(s: GameState, cls: BattleSkill | null, move: string | null, level = 1, mods: AbilityMod[] = []): Merc {
  const m = newMerc(s, { battle: 0 });
  m.level = level; // D-1094 point 33: the level follows the skills set just below
  m.attrs = { STR: 100, DEX: 100, INT: 100, CHA: 100, CON: 100 };
  m.traits = [{ kind: 'race', name: 'westerner' }, { kind: 'gender', name: 'man' }, { kind: 'background', name: 'Cook' }];
  m.skills = { Nature: { star: 1, level, xp: 0 }, Athletics: { star: 1, level, xp: 0 }, Mining: { star: 2, level, xp: 0 } };
  if (cls) {
    m.skills[cls] = { star: 2, level, xp: 0 };
    const b = rollBattleSkill(seedRng(1), cls, 2);
    m.battle = [{ ...b, move: move ?? b.move, name: MOVES[move ?? b.move]!.name, mods }];
    delete m.improvised;
  } else m.improvised = { ...improvisedAttack(s.seed, m)!, mods }; // D-0631: dealt from the skills set here (Mining 2★: STR, Melee)
  m.moraleLevel = level;
  m.hp = maxHp(m);
  return m;
}

describe('D-0556 item 2: one attack and one timer per unit', () => {
  it('no input but the squad, foes and rng: the same input + rng replays the same fight, played to its end (D-0730: no Retreat)', () => {
    const i = fin([fm('a', 'quick-strikes'), fm('b', 'blast')], [foe('x', 200, 2), foe('y', 200, 2)]);
    expect(run(i, 7)).toEqual(run(i, 7));
    expect(run(i).outcome).toBe('win');
  });

  it('D-0561 item 6: a fight still running at the hard stop is a lost fight', () => {
    const r = run(fin([fm('a', 'blast', { hp: 1e9, maxHp: 1e9 })], [foe('x', 1e6, 0.0001)], { resist: 'Fire', immune: true }));
    expect(r.outcome).toBe('stall');
    expect(r.won).toBe(false);
    expect(r.seconds).toBeCloseTo(P.fight.hardStop, 5);
  });

  it('a merc attacks once a cooldown, the first after its cooldown × P.fight.opening (D-0575: 2/3); one action an attack, no queue', () => {
    for (const move of ['guarded-strike', 'quick-shots', 'heavy-shot', 'blast', 'quick-blasts', 'mending-strike']) {
      const m = fm('a', move), r = run(fin([m], [foe('x', 1e7, 0.01)], { upTo: 30 }));
      const at = acts(r.events, 'a').map(a => a.at);
      expect(at[0], move).toBeGreaterThanOrEqual(m.cooldown * P.fight.opening - 1e-6); // the first tick at or after it (0.1 s steps)
      expect(at[0], move).toBeLessThan(m.cooldown * P.fight.opening + P.fight.dt);
      expect(P.fight.opening).toBeCloseTo(2 / 3, 5); // D-0575: the opening keeps its share of the shorter fight
      const start = r.events.find(e => e.t === 'fightStart');
      if (start?.t === 'fightStart') expect(start.units.find(u => u.id === 'a')!.first, move).toBeCloseTo(m.cooldown * P.fight.opening, 1); // the stage reads it
      for (let i = 1; i < at.length; i++) expect(at[i]! - at[i - 1]!, move).toBeCloseTo(m.cooldown, 5);
      for (const a of acts(r.events, 'a')) expect(a.next).toBeCloseTo(a.at + m.cooldown, 5);
    }
  });

  it('foes hit the first living merc, then the next once it is down; each foe on its timer from a random first offset', () => {
    const r = run(fin([fm('a', 'quick-shots', { hp: 10 }), fm('b', 'quick-shots', { hp: 10 }), fm('c', 'quick-shots')], [foe('x', 1e6, 4, 1)]));
    const order = acts(r.events, 'x').map(a => a.hits[0]!.to);
    const firstB = order.indexOf('b'), firstC = order.indexOf('c');
    expect(order.slice(0, firstB).every(t => t === 'a')).toBe(true);
    expect(order.slice(firstB, firstC).every(t => t === 'b')).toBe(true);
    expect(r.events.findIndex(e => e.t === 'down' && e.unit === 'a')).toBeLessThan(r.events.findIndex(e => e.t === 'act' && e.hits.some(h => h.to === 'b')));
    expect(r.outcome).toBe('wipe');
    const r2 = run(fin([fm('a', 'quick-shots', { hp: 1e6, maxHp: 1e6, hit: 0 })], [foe('x', 1, 1, 3), foe('y', 1, 1, 3), foe('z', 1, 1, 3), foe('w', 1, 1, 3)], { upTo: 20 }));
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
  const front = (cls: string) => P.fight.classes[cls]!.front ?? 0;

  it('Melee +10% at the front and −10% behind, Ranged the opposite; Magic and Spirit none', () => {
    expect([front('Melee'), front('Ranged'), front('Magic'), front('Spirit')]).toEqual([0.1, -0.1, 0, 0]);
    const mel = fm('m', 'cleaving-strike'), rng = fm('r', 'quick-shots');
    const ev = (ms: FightMerc[]) => run(fin(ms, [foe('x', 1e7, 0.01)], { upTo: 6 })).events;
    const melFront = ev([mel, rng]), rngFront = ev([rng, mel]);
    expect(each(melFront, 'm')[0]!.amount).toBeCloseTo(mel.hit * 1.1, 1);
    expect(each(melFront, 'r')[0]!.amount).toBeCloseTo(rng.hit * 1.1, 1);
    expect(each(rngFront, 'r')[0]!.amount).toBeCloseTo(rng.hit * 0.9, 1);
    expect(each(rngFront, 'm')[0]!.amount).toBeCloseTo(mel.hit * 0.9, 1);
    const mag = fm('g', 'blast'), spi = fm('s', 'mending-strike');
    for (const [m, ev2] of [[mag, ev([mel, mag])], [spi, ev([mel, spi])], [mag, ev([mag, mel])]] as const) expect(each(ev2, m.id)[0]!.amount, m.id).toBeCloseTo(m.hit, 1);
  });

  it('alone, a merc is at the front: Melee +10%, Ranged −10%', () => {
    const alone = (m: FightMerc) => each(run(fin([m], [foe('x', 1e7, 0.01)], { upTo: 6 })).events, m.id)[0]!.amount;
    expect(alone(fm('m', 'guarded-strike'))).toBeCloseTo(fm('m', 'guarded-strike').hit * 1.1, 1);
    expect(alone(fm('r', 'heavy-shot'))).toBeCloseTo(fm('r', 'heavy-shot').hit * 0.9, 1);
  });

  it('read at each attack: when the front merc falls, the next one fights at the front', () => {
    const a = fm('a', 'quick-shots', { hp: 60, maxHp: 60, hit: 0.01 }), b = fm('b', 'cleaving-strike');
    const r = run(fin([a, b], [foe('x', 1e7, 30)], { upTo: 20 }));
    const down = r.events.find(e => e.t === 'down' && e.unit === 'a')!.at;
    const before = each(r.events, 'b').filter(x => x.at < down), after = each(r.events, 'b').filter(x => x.at > down);
    expect(before.length).toBeGreaterThan(0);
    expect(after.length).toBeGreaterThan(0);
    for (const x of before) expect(x.amount).toBeCloseTo(b.hit * 0.9, 1);
    for (const x of after) expect(x.amount).toBeCloseTo(b.hit * 1.1, 1);
  });

  it('the estimate counts it: the same squad deals more with Melee in front and Ranged behind', () => {
    const foes = [foe('x', 3000, 2), foe('y', 3000, 2)];
    const ord = (ms: FightMerc[]) => estimateFight(fin(ms, foes)).seconds;
    expect(ord([fm('m', 'cleaving-strike'), fm('r', 'quick-shots')])).toBeLessThan(ord([fm('r', 'quick-shots'), fm('m', 'cleaving-strike')]));
  });
});

describe('D-0556 item 1: the classes', () => {
  it('a hit = %/s × the move\'s cooldown × base damage; Quick Strikes half the hit twice as often', () => {
    for (const move of Object.keys(MOVES)) {
      const R = rulesOf(move), m = fm('a', move), r = run(fin([m], [foe('x', 1e7, 0.01)], { upTo: 12, weak: null }));
      const first = acts(r.events, 'a').find(a => a.kind === 'attack')!.hits[0]!;
      expect(Math.abs(first.amount - (R.pct / 100) * R.cd * 10), move).toBeLessThanOrEqual(0.051); // amounts are shown to a tenth
    }
    expect(rulesOf('quick-strikes').cd).toBeCloseTo(rulesOf('guarded-strike').cd / 2, 5);
    expect(rulesOf('quick-strikes').pct).toBe(P.fight.classes.Melee!.pct);
  });

  it('single-target attacks hit the front foe; Magic every foe; Double Shot the front two; Finishing Shot the weakest', () => {
    const foes = () => [foe('x', 1000, 0.01), foe('y', 500, 0.01), foe('z', 800, 0.01)];
    const targets = (move: string) => acts(run(fin([fm('a', move)], foes(), { upTo: 6 })).events, 'a')[0]!.hits.map(h => h.to);
    for (const move of ['guarded-strike', 'quick-strikes', 'counter-strike', 'furious-strike', 'quick-shots', 'heavy-shot', 'staggering-shot', 'mending-strike']) expect(targets(move), move).toEqual(['x']);
    for (const move of classMoves('Magic')) expect(targets(move), move).toEqual(['x', 'y', 'z']);
    expect(targets('double-shot')).toEqual(['x', 'y']);
    expect(targets('finishing-shot')).toEqual(['y']);
  });

  it('Guarded Strike takes less; Melee has no class Tough (D-1103 point 22); other classes take it whole', () => {
    const taken = (move: string) => hitsOn(run(fin([fm('a', move, { hp: 1e6, maxHp: 1e6, hit: 0 })], [foe('x', 1e6, 10)], { upTo: 4 })).events, 'a', 'x')[0]!;
    expect(taken('cleaving-strike').amount).toBeCloseTo(10, 1);
    expect(taken('guarded-strike').amount).toBeCloseTo(10 * (1 - P.fight.moves['guarded-strike']!.tough!), 1);
    expect(taken('guarded-strike').tags.some(t => t.startsWith('tough'))).toBe(true);
    for (const m of ['quick-shots', 'blast', 'mending-strike']) expect(taken(m).amount, m).toBeCloseTo(10, 1);
  });

  it('Ranged is never dodged: Evasive\'s cut takes a plain hit, never a Ranged one, and renews on its clock (D-1000: both by its star)', () => {
    const at = (star: number) => (m: FightMerc) => acts(run(fin([m], [foe('x', 1e6, 0.01)], { mods: ['Evasive'], stars: { Evasive: star }, upTo: 9 })).events, 'a');
    const first = at(4), cut = starValue('Evasive cut', 4);
    expect([cut, starValue('Evasive every', 4)]).toEqual([0.9, 2]);
    const melee = first(fm('a', 'cleaving-strike')), full = fm('a', 'cleaving-strike').hit;
    // a 2.4 s Melee swing at 1.6 / 4.0 / 6.4 s: each meets a shield (4★: renewed every 2 s)
    for (const k of [0, 1, 2]) expect(melee[k]!.hits[0]!.amount).toBeCloseTo(full * (1 - cut), 1);
    // 1★: a 40% cut, back every 5 s: the 4.0 s swing lands whole
    const one = at(1)(fm('a', 'cleaving-strike'));
    expect(one[0]!.hits[0]!.amount).toBeCloseTo(full * (1 - starValue('Evasive cut', 1)), 1);
    expect(one[1]!.hits[0]!.amount).toBeCloseTo(full, 1);
    // a fast striker spends the shield and lands the next hit before the renewal
    const quick = first(fm('a', 'quick-strikes')), qfull = fm('a', 'quick-strikes').hit;
    expect(quick.some(a => Math.abs(a.hits[0]!.amount - qfull) < 0.2)).toBe(true);
    expect(melee.some(a => a.hits[0]!.tags.some(t => t.startsWith('evasive')))).toBe(true);
    for (const a of first(fm('a', 'quick-shots'))) expect(a.hits[0]!.amount).toBeCloseTo(Math.round(fm('a', 'quick-shots').hit * 10) / 10, 1); // shown to a tenth (29.25 → 29.3)
    // Accurate makes a plain hit sure
    for (const a of first(fm('a', 'cleaving-strike', { mods: [{ mod: 'Accurate' }] }))) expect(a.hits[0]!.amount).toBeCloseTo(full, 1);
  });

  it('D-1001: Thorns hurts Melee and Ranged hitters on each foe they hit, Mirrored the Magic and Spirit ones; Warded never; both by star', () => {
    const reflect = (m: FightMerc, mod: 'Thorns' | 'Mirrored', star = 1) => acts(run(fin([m], [foe('x', 1e6, 5), foe('y', 1e6, 5)], { mods: [mod], stars: { [mod]: star }, upTo: 10 })).events, 'a')
      .flatMap(a => a.hits.filter(h => h.tags.includes('thorns')));
    const melee = reflect(fm('a', 'guarded-strike', { hp: 1e6, maxHp: 1e6 }), 'Thorns');
    expect(melee.length).toBeGreaterThan(0);
    expect(melee[0]!.amount).toBeCloseTo(starValue('Thorns', 1) * 5 * (1 - P.fight.moves['guarded-strike']!.tough!), 2);
    expect(reflect(fm('a', 'guarded-strike', { hp: 1e6, maxHp: 1e6 }), 'Thorns', 3)[0]!.amount).toBeCloseTo(starValue('Thorns', 3) * 5 * (1 - P.fight.moves['guarded-strike']!.tough!), 2);
    expect(reflect(fm('a', 'cleaving-strike', { hp: 1e6, maxHp: 1e6 }), 'Thorns').length).toBe(2 * reflect(fm('a', 'guarded-strike', { hp: 1e6, maxHp: 1e6 }), 'Thorns').length); // the cleave touches the next foe too
    expect(reflect(fm('a', 'quick-shots', { hp: 1e6, maxHp: 1e6 }), 'Thorns').length).toBeGreaterThan(0); // D-1001: Ranged hits are reflected now
    for (const m of ['blast', 'mending-strike']) expect(reflect(fm('a', m), 'Thorns'), m).toEqual([]);
    for (const m of ['blast', 'mending-strike']) expect(reflect(fm('a', m, { hp: 1e6, maxHp: 1e6 }), 'Mirrored').length, m).toBeGreaterThan(0);
    for (const m of ['guarded-strike', 'quick-shots']) expect(reflect(fm('a', m), 'Mirrored'), m).toEqual([]);
    expect(reflect(fm('a', 'guarded-strike', { mods: [{ mod: 'Warded' }] }), 'Thorns')).toEqual([]);
  });

  it('types: Magic deals its element (D-1000: Weak a flat x2, Resist by its star); D-0633: Spirit\'s hit is Spirit, weak / resisted as the others; foe hits are untyped', () => {
    const first = (m: FightMerc, o: Partial<FightInput>) => acts(run(fin([m], [foe('x', 1e6, 7)], { ...o, upTo: 6 })).events, 'a')[0]!.hits[0]!.amount;
    const mage = fm('a', 'blast', { type: 'Frost' }), base = mage.hit;
    expect(P.fight.typeWeak).toBe(2);
    expect(first(mage, { weak: 'Frost' })).toBeCloseTo(base * 2, 1);
    expect(first(mage, { resist: 'Frost' })).toBeCloseTo(base * starValue('Resist', 1), 1);
    expect(first(mage, { resist: 'Frost', stars: { Resist: 3 } })).toBeCloseTo(Math.round(base * 0.3 * 10) / 10, 1); // shown to a tenth
    expect(first(mage, { resist: 'Frost', stars: { Resist: 5 } })).toBeCloseTo(Math.round(base * 0.01 * 10) / 10, 1);
    expect(first(mage, { resist: 'Physical' })).toBeCloseTo(base, 1);
    const spirit = fm('a', 'warding-strike');
    expect(spirit.type).toBe('Spirit');
    expect(first(spirit, { weak: 'Spirit' })).toBeCloseTo(spirit.hit * P.fight.typeWeak, 1);
    expect(first(spirit, { resist: 'Spirit' })).toBeCloseTo(spirit.hit * starValue('Resist', 1), 1);
    for (const t of ['Physical', 'Fire', 'Frost', 'Lightning', 'Chaos'] as DamageType[]) {
      expect(first(spirit, { weak: t })).toBeCloseTo(spirit.hit, 1);
      expect(first(spirit, { resist: t, stars: { Resist: 5 } })).toBeCloseTo(spirit.hit, 1);
    }
    for (const o of [{ weak: 'Physical' as const }, { resist: 'Spirit' as const, stars: { Resist: 5 } }, {}]) {
      for (const h of hitsOn(run(fin([fm('b', 'blast', { hit: 0 })], [foe('x', 1e6, 7)], { ...o, upTo: 10 })).events, 'b', 'x')) expect(h.amount).toBe(7);
    }
  });

  it('D-0633: a Spirit merc (a fighter or an improvised one) is typed Spirit in the fight and its views, never "no type"; "to Spirit" converts a Melee hit', () => {
    const s = newGame({ seed: 5 });
    const fighter = gameMerc(s, 'Spirit', 'mending-strike');
    const imp = gameMerc(s, null, null); imp.skills = { Negotiation: { star: 2, level: 1, xp: 0 } }; imp.improvised = { ...improvisedAttack(s.seed, imp)!, mods: [] };
    expect(imp.improvised!.skill).toBe('Spirit');
    for (const m of [fighter, imp]) {
      expect(attackType(m)).toBe('Spirit');
      expect(fightMerc(s, m, 100).type).toBe('Spirit');
      const v = fighterView(s, m);
      expect(v.type).toBe('Spirit');
      expect(JSON.stringify(v)).not.toMatch(/no type/i);
      const q = { ...s.quest.board[0]!, family: 'Unknown' as const, weak: 'Spirit' as const, resist: 'Fire' as const, immune: false };
      expect(matchups(fightMerc(s, m, 100), q).map(c => c.trait)).toContain('Weak to Spirit');
      expect(traitWants(q).map(w => w.trait)).toContain('Weak to Spirit');
    }
    const conv = fightMerc(s, gameMerc(s, 'Melee', 'guarded-strike', 1, [{ mod: 'to', type: 'Spirit' }]), 100);
    expect(conv.type).toBe('Spirit');
    const a = acts(run(fin([conv], [foe('x', 1e6, 0.01)], { upTo: 4, weak: 'Spirit' })).events, conv.id)[0]!;
    expect(a.type).toBe('Spirit');
    expect(a.tags).toContain('to Spirit');
    expect(typeLabel(null)).toBe('');
  });

  it('D-0633: "to Spirit" is dealt to Melee and Ranged, never to Magic or Spirit; Magic\'s elements stay four; the Element quality names the six types (D-0635)', () => {
    const got = (cls: BattleSkill): Set<string> => {
      const out = new Set<string>();
      for (let i = 1; i <= 400; i++) for (const x of rollBattleSkill(seedRng(i), cls, 4).mods) if (x.mod === 'to') out.add(x.type!);
      return out;
    };
    for (const cls of ['Melee', 'Ranged'] as const) expect(got(cls).has('Spirit'), cls).toBe(true);
    for (const cls of ['Magic', 'Spirit'] as const) expect(got(cls).size, cls).toBe(0);
    for (let i = 1; i <= 100; i++) for (const e of rollBattleSkill(seedRng(i), 'Magic', 2).deal!.elements!) expect(['Fire', 'Frost', 'Lightning', 'Chaos']).toContain(e);
    expect([...ELEMENTS].sort()).toEqual(DAMAGE_TYPES.map(typeLabel).sort());
    expect(qualityGlyph('Element', 'Spirit')).toBe('💫');
  });
});

describe('D-0556 item 13a: the moves', () => {
  const big = { hp: 1e6, maxHp: 1e6 };
  it('Cleaving Strike: the swing also hits the next foe for half', () => {
    const a = acts(run(fin([fm('a', 'cleaving-strike')], [foe('x', 1e6, 0.01), foe('y', 1e6, 0.01), foe('z', 1e6, 0.01)], { upTo: 3 })).events, 'a')[0]!;
    expect(a.hits.map(h => h.to)).toEqual(['x', 'y']);
    expect(a.hits[1]!.amount).toBeCloseTo(a.hits[0]!.amount * P.fight.moves['cleaving-strike']!.cleave!, 1);
    expect(a.hits[1]!.tags).toContain('cleave');
  });

  it('Counter Strike: struck by a foe, it strikes that foe back for a share of its hit', () => {
    const m = fm('a', 'counter-strike', big), r = run(fin([m], [foe('x', 1e6, 1, 3), foe('y', 1e6, 1, 3)], { upTo: 10 }));
    const counters = acts(r.events, 'a').filter(a => a.kind === 'counter');
    expect(counters.length).toBe(acts(r.events, 'x').length + acts(r.events, 'y').length);
    for (const c of counters) {
      const struck = r.events.filter((e): e is Act => e.t === 'act' && e.side === 'foe' && e.at === c.at).map(e => e.unit);
      expect(struck).toContain(c.hits[0]!.to);
      expect(c.hits[0]!.amount).toBeCloseTo(m.hit * P.fight.moves['counter-strike']!.counter!, 1);
    }
    expect(acts(run(fin([fm('a', 'guarded-strike', big)], [foe('x', 1e6, 1)], { upTo: 10 })).events, 'a').some(a => a.kind === 'counter')).toBe(false);
  });

  it('Furious Strike: hits harder the more hurt it is', () => {
    const m = fm('a', 'furious-strike'), hit = (hp: number) => acts(run(fin([{ ...m, hp }], [foe('x', 1e6, 0.001)], { upTo: 3 })).events, 'a')[0]!.hits[0]!.amount;
    expect(hit(100)).toBeCloseTo(m.hit, 1);
    expect(hit(50)).toBeCloseTo(m.hit * (1 + P.fight.moves['furious-strike']!.rage! * 0.5), 1);
    expect(hit(10)).toBeGreaterThan(hit(50));
  });

  it("Staggering Shot and Staggering Blast knock the struck foes' attack bars back (never past a full timer)", () => {
    const r = run(fin([fm('a', 'staggering-shot', big)], [foe('x', 1e6, 1, 3), foe('y', 1e6, 1, 3)], { upTo: 20 }));
    const pushes = acts(r.events, 'a').flatMap(a => a.help.filter(h => h.kind === 'push').map(h => ({ ...h, at: a.at })));
    expect(pushes.length).toBeGreaterThan(0);
    for (const p of pushes) { expect(p.to).toBe('x'); if (p.kind === 'push') expect(p.next).toBeLessThanOrEqual(p.at + 3 + 1e-6); }
    const xAttacks = acts(r.events, 'x').length, yAttacks = acts(r.events, 'y').length;
    expect(xAttacks).toBeLessThan(yAttacks); // the pushed foe attacks less often
    const blast = acts(run(fin([fm('a', 'staggering-blast', big)], [foe('x', 1e6, 1, 3), foe('y', 1e6, 1, 3)], { upTo: 6 })).events, 'a')[0]!;
    expect(blast.help.filter(h => h.kind === 'push').map(h => h.to)).toEqual(['x', 'y']);
  });

  it('Withering Blast: the foes it hits cannot heal for a while (Regenerating)', () => {
    const cast = 5 * P.fight.opening; // D-0575: the first cast at its cooldown × opening
    const regen = (m: FightMerc) => run(fin([m], [foe('x', 1e6, 0.01)], { mods: ['Regenerating'], upTo: 9 })).events.filter(e => e.t === 'heal' && e.at > cast + 0.5 && e.at < cast + P.fight.moves['withering-blast']!.noHeal!);
    expect(regen(fm('a', 'blast', { hit: 50000 })).length).toBeGreaterThan(0);
    expect(regen(fm('a', 'withering-blast', { hit: 50000 }))).toEqual([]);
  });

  it('Spirit: Mending Strike heals the most hurt fighter by a share of its hit, never a Spirit merc; no heal without an attack', () => {
    const sp = fm('s', 'mending-strike'), r = run(fin([fm('a', 'quick-shots', { hp: 60, hit: 0 }), fm('b', 'quick-shots', { hp: 40, hit: 0 }), { ...sp, hp: 10 }], [foe('x', 1e6, 0.001)], { upTo: 4 }));
    const a = acts(r.events, 's')[0]!, heal = a.help.find(h => h.kind === 'heal')!;
    expect(heal.to).toBe('b');
    if (heal.kind === 'heal') expect(heal.amount).toBeCloseTo(sp.hit * P.fight.moves['mending-strike']!.heal!, 1);
    // two Spirits, both hurt: neither heals the other
    const two = run(fin([fm('s1', 'mending-strike', { hp: 30 }), fm('s2', 'soothing-strike', { hp: 30 })], [foe('x', 1e6, 0.001)], { upTo: 12 }));
    expect(acts(two.events).flatMap(e => e.help)).toEqual([]);
    expect(r.events.filter(e => e.t === 'heal')).toEqual([]); // every heal rides on an action
  });

  it('Spirit: Soothing Strike heals every hurt fighter a little; Warding Strike blocks part of the front fighter\'s next foe hit', () => {
    const sp = fm('s', 'soothing-strike'), r = run(fin([fm('a', 'quick-shots', { hp: 60, hit: 0 }), fm('b', 'quick-shots', { hp: 40, hit: 0 }), fm('c', 'quick-shots', { hit: 0 }), sp], [foe('x', 1e6, 0.001)], { upTo: 4 }));
    const heals = acts(r.events, 's')[0]!.help.filter(h => h.kind === 'heal');
    expect(heals.map(h => h.to).sort()).toEqual(['a', 'b']);
    const ward = fm('w', 'warding-strike'), r2 = run(fin([fm('a', 'quick-shots', { hit: 0, hp: 1e6, maxHp: 1e6 }), ward], [foe('x', 1e6, 20, 5)], { upTo: 11 }));
    const wa = acts(r2.events, 'w')[0]!.help.find(h => h.kind === 'ward')!;
    expect(wa.to).toBe('a');
    const next = hitsOn(r2.events, 'a', 'x').find(h => h.at > acts(r2.events, 'w')[0]!.at)!;
    expect(next.amount).toBeCloseTo(20 - ward.hit * P.fight.moves['warding-strike']!.ward!, 1);
    expect(next.tags.some(t => t.startsWith('ward'))).toBe(true);
  });

  it("Spirit: Rallying Strike pushes the others' attack bars forward (never a Spirit merc's)", () => {
    const r = run(fin([fm('a', 'heavy-shot', { hit: 1 }), fm('r', 'rallying-strike'), fm('s', 'mending-strike')], [foe('x', 1e6, 0.001)], { upTo: 30 }));
    const rally = acts(r.events, 'r')[0]!.help;
    expect(rally.map(h => h.to)).toEqual(['a']);
    const base = run(fin([fm('a', 'heavy-shot', { hit: 1 })], [foe('x', 1e6, 0.001)], { upTo: 30 }));
    expect(acts(r.events, 'a').length).toBeGreaterThan(acts(base.events, 'a').length);
  });
});

describe('D-0294, D-0561 item 4: mods on the one attack', () => {
  it('a conversion changes the type (+8%); Potent +10%; Heavy slows it and enlarges the hit; each names itself on the action', () => {
    const s = newGame({ seed: 5 });
    const plain = fightMerc(s, gameMerc(s, 'Melee', 'guarded-strike'), 100);
    const conv = fightMerc(s, gameMerc(s, 'Melee', 'guarded-strike', 1, [{ mod: 'to', type: 'Fire' }]), 100);
    expect(conv.type).toBe('Fire');
    const first = (m: FightMerc, o: Partial<FightInput> = {}) => acts(run(fin([m], [foe('x', 1e6, 0.01)], { upTo: 4, ...o })).events, m.id)[0]!;
    expect(first(conv).hits[0]!.amount).toBeCloseTo(plain.hit * (1 + P.fight.mods.convert), 1);
    expect(first(conv).tags).toContain('to Fire');
    expect(first(conv, { weak: 'Fire' }).hits[0]!.amount).toBeCloseTo(plain.hit * (1 + P.fight.mods.convert) * P.fight.typeWeak, 1);
    const heavy = fightMerc(s, gameMerc(s, 'Melee', 'guarded-strike', 1, [{ mod: 'Heavy' }]), 100);
    expect(heavy.cooldown).toBeCloseTo(plain.cooldown * (1 + P.fight.mods.heavyCd), 5);
    expect(acts(run(fin([heavy], [foe('x', 1e6, 0.01)], { upTo: 5 })).events, heavy.id)[0]!.hits[0]!.amount).toBeCloseTo(plain.hit * (1 + P.fight.mods.heavyDmg), 1);
  });

  it('Cleaving sends 10% of the hit to every foe the attack missed (never cut by Evasive); Wounding stops healing', () => {
    const m = fm('a', 'guarded-strike', { mods: [{ mod: 'Cleaving' }] });
    const a = acts(run(fin([m], [foe('x', 1e6, 0.01), foe('y', 1e6, 0.01), foe('z', 1e6, 0.01)], { mods: ['Evasive'], upTo: 3 })).events, 'a')[0]!;
    expect(a.hits.map(h => h.to)).toEqual(['x', 'y', 'z']);
    for (const h of a.hits.slice(1)) expect(h.amount).toBeCloseTo(m.hit * P.fight.mods.cleaving, 1);
    const w = run(fin([fm('a', 'quick-strikes', { mods: [{ mod: 'Wounding' }], hit: 30000 })], [foe('x', 1e6, 0.01)], { mods: ['Regenerating'], upTo: 9 }));
    expect(w.events.filter(e => e.t === 'heal' && e.at > 2)).toEqual([]);
  });

  it('the deal: no Leech; Accurate never to Ranged, Cleaving never to Magic, Warded only to Melee, no conversion for Magic or Spirit, at most one conversion', () => {
    const r = seedRng(3);
    for (let k = 0; k < 400; k++) {
      const cls = (['Melee', 'Ranged', 'Magic', 'Spirit'] as BattleSkill[])[k % 4]!, b = rollBattleSkill(r, cls, 5);
      const all = [...b.mods, ...b.deal!.offer].map(x => x.mod);
      expect(all).not.toContain('Leech');
      if (cls === 'Ranged') expect(all).not.toContain('Accurate');
      if (cls === 'Magic') expect(all).not.toContain('Cleaving');
      if (cls !== 'Melee') expect(all).not.toContain('Warded');
      if (cls === 'Magic' || cls === 'Spirit') expect(all).not.toContain('to');
      if (b.deal!.moves.includes('withering-blast')) expect(all).not.toContain('Wounding');
      expect(b.mods.filter(x => x.mod === 'to').length).toBeLessThanOrEqual(1);
      for (const x of b.mods) if (x.mod === 'to') expect(x.type).not.toBe('Physical');
      expect(b.mods.length).toBeLessThanOrEqual(5);
    }
  });
});

describe('D-0561 items 6, 14: the clock, the events and the result', () => {
  it('the clock starts at its second (later in a boss fight): an event marks it, and every foe hit after grows each second', () => {
    const r = run(fin([fm('a', 'quick-shots', { hp: 1e7, maxHp: 1e7, hit: 0 })], [foe('x', 1e6, 10)], { upTo: P.fight.clockAt + 20 }));
    const clock = r.events.find(e => e.t === 'clock')!;
    expect(clock.at).toBeCloseTo(P.fight.clockAt, 5);
    for (const h of hitsOn(r.events, 'a', 'x')) {
      const want = 10 * (1 + Math.max(0, h.at - P.fight.clockAt) * P.fight.clockRate);
      expect(h.amount).toBeCloseTo(want, 0);
    }
    const boss = run(fin([fm('a', 'quick-shots', { hp: 1e7, maxHp: 1e7, hit: 0 })], [foe('x', 1e6, 10, 4, true)], { upTo: P.fight.clockBoss + 5 }));
    expect(boss.events.find(e => e.t === 'clock')!.at).toBeCloseTo(P.fight.clockBoss, 5);
    const start = boss.events.find(e => e.t === 'fightStart')!;
    if (start.t === 'fightStart') expect(start.clockAt).toBe(P.fight.clockBoss);
  });

  it('fightStart draws every unit with its HP, cooldown and first attack; the result counts dealt, taken and healed per merc', () => {
    const r = run(fin([fm('a', 'guarded-strike'), fm('s', 'mending-strike')], [foe('x', 300, 6), foe('y', 300, 6)]), 3);
    const st = r.events[0]!;
    expect(st.t).toBe('fightStart');
    if (st.t !== 'fightStart') return;
    expect(st.units.map(u => u.id)).toEqual(['a', 's', 'x', 'y']);
    expect(st.units[0]).toMatchObject({ side: 'merc', hp: 100, maxHp: 100, cooldown: 2.4, first: 1.6, cls: 'Melee', move: 'guarded-strike' });
    for (const u of st.units.slice(2)) { expect(u.side).toBe('foe'); expect(u.first).toBeGreaterThan(0); expect(u.first).toBeLessThanOrEqual(u.cooldown * P.fight.opening); }
    const end = r.events.at(-1)!;
    expect(end.t).toBe('fightEnd');
    if (end.t !== 'fightEnd') return;
    const dealt = (id: string) => Math.round(acts(r.events, id).flatMap(a => a.hits.filter(h => !h.tags.includes('thorns'))).reduce((x, h) => x + h.amount, 0));
    const taken = (id: string) => Math.round(acts(r.events).flatMap(a => a.hits.filter(h => h.to === id)).reduce((x, h) => x + h.amount, 0));
    const healed = (id: string) => Math.round(acts(r.events, id).flatMap(a => a.help).reduce((x, h) => x + (h.kind === 'heal' || h.kind === 'ward' ? h.amount : 0), 0));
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
    const i = fin([fm('a', 'cleaving-strike', { crit: 0.5, damageTaken: 0.8 }), fm('b', 'quick-shots')], [foe('x', 600, 2), foe('y', 600, 2)], { mods: ['Thorns', 'Evasive'], weak: 'Physical' });
    const r = run(i), q = runFight(i, seedRng(1), { quiet: true });
    expect(q.events.map(e => e.t)).toEqual(['fightEnd']);
    expect(q.mercs).toEqual(r.mercs);
    expect(q.seconds).toBe(r.seconds);
    const lines = acts(r.events).map(a => eventLine(a));
    for (const l of lines) { expect(l).toMatch(/^\d+\.\ds /); expect(l.split('\n')).toHaveLength(1); }
    const all = lines.join('\n');
    for (const tag of ['thorns', 'evasive', 'weak to Physical', 'cleave', 'guarded', 'crit']) expect(all, tag).toContain(tag);
  });

  it('a merc at 0 HP leaves the fight downed; every merc out is a wipe', () => {
    const r = run(fin([fm('a', 'heavy-shot', { hp: 5 }), fm('b', 'quick-shots', { hp: 5 })], [foe('x', 1e6, 10, 1)]));
    expect(r.outcome).toBe('wipe');
    expect(r.mercs.map(m => [m.id, m.hp, m.downed])).toEqual([['a', 0, true], ['b', 0, true]]);
    const after = r.events.findIndex(e => e.t === 'down' && e.unit === 'a');
    expect(r.events.slice(after + 1).some(e => e.t === 'act' && (e.unit === 'a' || e.hits.some(h => h.to === 'a')))).toBe(false);
  });
});

describe('combat.md: foes and battle mods', () => {
  const boards = (): Quest[] => Array.from({ length: 40 }, (_, i) => hardGame(100 + i).quest.board).flat(); // D-0804: the hard quest on (its Immune, its three fights)

  it('C17, E-0387 section 4: every fight holds 2-4 foes; no mod moves the count (Swarm and Single target are not dealt)', () => {
    for (const q of boards()) {
      expect(q.mods).not.toContain('Swarm');
      expect(q.mods).not.toContain('Single target');
      q.nodes.forEach((n, i) => {
        if (n.kind !== 'fight') return;
        expect(makeFoes(q, i).length).toBe(n.foes);
        expect(n.foes).toBeGreaterThanOrEqual(P.foes.count[0]);
        expect(n.foes).toBeLessThanOrEqual(P.foes.count[1]);
      });
    }
  });

  it('C18, E-0387 section 2: Weak and Resist come from the enemy type (Storm = Lightning, Dark = Chaos); Unknown takes a dealt pair (never Spirit) or none; Bandits none', () => {
    for (const q of boards()) {
      const t = ENEMY_TYPE[q.foeType]!;
      expect(t).toBeTruthy();
      expect(q.family).toBe(artFamily(q.foeType));
      if (q.foeType === 'Unknown') { if (q.weak) { expect(q.resist).not.toBe(q.weak); expect([q.weak, q.resist]).not.toContain('Spirit'); } else expect(q.resist).toBeNull(); }
      else expect({ weak: q.weak, resist: q.resist }).toEqual({ weak: elementType(t.weak), resist: elementType(t.resist) });
    }
  });

  it('C22, E-0387 (R100): a fight\'s HP is its budget ÷ λ and its damage the plain line\'s threat (R89\'s sum) at k x λ; the boss is the card\'s', () => {
    const q = newGame({ seed: 9 }).quest.board[1]!;
    Object.assign(q, { size: 3, level: 8, difficulty: 'hard', mods: [], foeRoll: 1 });
    q.nodes = [{ kind: 'fight', foes: 4, boss: false, elite: true, gold: 0, drop: null }, { kind: 'fight', foes: 3, boss: true, gold: 0, drop: null }];
    const { X, Y } = balancedMerc('hard', 8), s0 = P.foes.fightShare;
    const normal = makeFoes(q, 0), B = 3 * Y * P.foes.length.normal!, eff = (f: Foe) => f.hp / (f.taken ?? 1);
    expect(normal.reduce((a, f) => a + eff(f), 0)).toBeCloseTo(B, -1); // λ = 1 in a normal fight
    expect(normal.filter(f => f.ver === 'elite')).toHaveLength(1);
    const bossFight = makeFoes(q, 1), boss = bossFight.find(f => f.boss)!;
    expect(bossFight.filter(f => f.boss)).toHaveLength(1);
    expect(boss.name).toBe(q.bossName);
    expect(boss.starred?.[0]?.mod).toBe('Tough');
    const [k, lam] = edgeLast(3, bossFight.length, 2, s0, P.fight.healAfterFight);
    expect(bossFight.reduce((a, f) => a + eff(f), 0)).toBeCloseTo((3 * Y * P.foes.length.boss!) / lam, -1);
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
    const r = run(fin([fm('a', 'guarded-strike', { hit: 5000 })], [foe('x', 1e5, 0.01)], { mods: ['Regenerating'], upTo: 8 }));
    const heals = r.events.filter(e => e.t === 'heal' && e.unit === 'x');
    expect(heals.length).toBeGreaterThan(2);
  });
});

describe('D-0561 item 9: the matchup chips', () => {
  const q = (o: Partial<Quest>): Pick<Quest, 'mods' | 'weak' | 'resist' | 'immune' | 'difficulty'> => ({ mods: [], weak: null, resist: null, immune: false, difficulty: 'medium', ...o });
  const chips = (move: string, qq: ReturnType<typeof q>, o: Partial<FightMerc> = {}) => matchups(fm('a', move, o), qq).map(c => `${c.good ? '+' : '-'}${c.trait}`);
  it('read the fight\'s own rules: Magic on Swarm, Ranged on Evasive, Melee and Ranged hurt by Thorns, Magic by Mirrored, types on Weak and Resist (D-1001)', () => {
    expect(chips('blast', q({ mods: ['Swarm'] }))).toEqual(['+Swarm']);
    expect(chips('blast', q({ mods: ['Single target'] }))).toEqual(['-Single target']);
    expect(chips('blast', q({ mods: ['Evasive'] }))).toEqual(['-Evasive']);
    expect(chips('quick-shots', q({ mods: ['Evasive', 'Thorns'] }))).toEqual(['+Evasive', '-Thorns']);
    expect(chips('blast', q({ mods: ['Thorns'] }))).toEqual(['+Thorns']);
    expect(chips('blast', q({ mods: ['Mirrored'] }))).toEqual(['-Mirrored']);
    expect(chips('guarded-strike', q({ mods: ['Ethereal'] }))).toEqual(['-Ethereal']);
    expect(chips('blast', q({ mods: ['Swarm'] }), { type: 'Fire' })).toEqual(['+Swarm']);
    expect(chips('guarded-strike', q({ mods: ['Swarm'] }))).toEqual(['-Swarm']);
    expect(chips('guarded-strike', q({ mods: ['Thorns'] }))).toEqual(['-Thorns']);
    expect(chips('guarded-strike', q({ mods: ['Thorns'] }), { mods: [{ mod: 'Warded' }] })).toEqual(['+Thorns']);
    expect(chips('withering-blast', q({ mods: ['Regenerating'] }))).toEqual(['+Regenerating']);
    expect(chips('blast', q({ weak: 'Frost', resist: 'Fire' }), { type: 'Frost' })).toEqual(['+Weak to Frost']);
    expect(chips('blast', q({ weak: 'Frost', resist: 'Chaos' }), { type: 'Chaos' })).toEqual(['-Resists Dark']);
    expect(chips('mending-strike', q({ difficulty: 'hard', weak: 'Physical', resist: 'Fire' }))).toEqual(['+Long quest']);
    expect(chips('guarded-strike', q({}))).toEqual([]);
    expect(traitWants(q({ mods: ['Swarm', 'Evasive'], weak: 'Chaos', resist: 'Fire' })).map(w => w.trait)).toEqual(['Swarm', 'Evasive', 'Weak to Dark', 'Resists Fire']);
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
        if (fights++ > 0 && first) { expect(first.hp).toBeCloseTo(before - first.amount, -0.5); seen++; }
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

  it('C26/C27: the 4th injury kills; when every merc is out the quest ends as a wipe', () => {
    let s = inRun(12, 14);
    const id = s.quest.run!.squad[0]!;
    s.roster.mercs.find(m => m.id === id)!.injuries = [0, 1, 2].map(i => ({ name: 'Fever', attr: 'CON' as const, week: i }));
    for (let k = 0; k < 12 && !s.quest.run!.result; k++) s = go(s).s;
    expect(s.quest.run!.result).toBe('wipe');
    expect(s.roster.mercs.some(m => m.id === id)).toBe(false);
  });

  it('D-0561 item 11: a fight trains the class skill, or a no-skill merc\'s best skill at the fight\'s rate', () => {
    const s = newGame({ seed: 4 });
    const f = gameMerc(s, 'Ranged', 'quick-shots', 3), p = gameMerc(s, null, null, 3);
    const r = runFight(fin([fightMerc(s, f, 100), fightMerc(s, p, 100)], [foe('x', 50, 0.1)]), seedRng(1), { quiet: true });
    expect(r.skillUse[f.id]).toEqual(['Ranged']);
    expect(r.skillUse[p.id]).toEqual(['Mining']); // its highest-star skill
  });
});

describe('D-0631: an improvised attack at half effectiveness', () => {
  const s = newGame({ seed: 4 });
  /** a fighter with `move` and a merc with no combat skill improvising the same move, both at Lv 3 on a 2★ skill, attributes 10, no crit */
  const pair = (move: string) => {
    const cls = MOVES[move]!.cls, f = gameMerc(s, cls, move, 3), p = gameMerc(s, null, null, 3);
    p.improvised = { ...p.improvised!, skill: cls, move, name: MOVES[move]!.name, mods: [] };
    return [{ ...fightMerc(s, f, maxHp(f)), id: 'f', crit: 0 }, { ...fightMerc(s, p, maxHp(p)), id: 'p', crit: 0 }] as const;
  };
  it('its hit × P.fight.improvised (0.5) at the same level, class, move and cooldown; its damage in the fight half', () => {
    expect(P.fight.improvised).toBe(0.5);
    for (const move of ['cleaving-strike', 'quick-shots', 'blast', 'mending-strike']) {
      const [f, p] = pair(move);
      expect(p).toMatchObject({ improvised: true, cls: f.cls, move, cooldown: f.cooldown, skill: 'Mining', level: f.level });
      expect(f.improvised).toBeUndefined();
      expect(Math.abs(p.hit - f.hit * P.fight.improvised), move).toBeLessThanOrEqual(0.5); // R94: whole hits
      const first = (m: FightMerc) => acts(run(fin([m], [foe('x', 1e7, 0.01)], { upTo: 8 })).events, m.id)[0]!.hits[0]!.amount;
      expect(Math.abs(first(p) - first(f) * P.fight.improvised), move).toBeLessThanOrEqual(1); // whole hits, halved
    }
  });
  it('its heal half, and its tough, push, rally and no-heal time (rulesFor)', () => {
    const [f, p] = pair('mending-strike');
    const heal = (m: FightMerc) => acts(run(fin([fm('a', 'quick-shots', { hp: 10, maxHp: 1000, hit: 0 }), m], [foe('x', 1e7, 0.001)], { upTo: 4 })).events, m.id)[0]!.help.find(h => h.kind === 'heal')!;
    const hf = heal(f), hp = heal(p);
    if (hf.kind !== 'heal' || hp.kind !== 'heal') throw new Error('no heal');
    expect(hp.amount).toBeCloseTo(hf.amount * P.fight.improvised, 0);
    const [g, q] = pair('guarded-strike');
    expect(1 - q.damageTaken).toBeCloseTo((1 - g.damageTaken) * P.fight.improvised, 6);
    for (const [move, k] of [['staggering-shot', 'push'], ['rallying-strike', 'rally'], ['withering-blast', 'noHeal'], ['warding-strike', 'ward']] as const) {
      const R = rulesOf(move), I = rulesFor({ move, improvised: true });
      expect(I[k], move).toBeCloseTo(k === 'ward' ? R[k]! : R[k]! * P.fight.improvised, 6); // a ward is a share of the (halved) hit
      expect(I.cd).toBe(R.cd);
    }
  });
});

describe('Power and the estimate', () => {
  it('Power: an attack at 200%/s of R94\'s damage a second, an improvised one at half (about 10 and 5 at Lv 1); grows with level and mods', () => {
    const s = newGame({ seed: 5 });
    expect(power(s, gameMerc(s, null, null))).toBe(5);
    for (const c of ['Melee', 'Ranged', 'Magic', 'Spirit'] as BattleSkill[]) expect(power(s, gameMerc(s, c, null)), c).toBe(10);
    expect(power(s, gameMerc(s, 'Melee', 'guarded-strike', 8))).toBeGreaterThan(power(s, gameMerc(s, 'Melee', 'guarded-strike')) * 3);
    expect(power(s, gameMerc(s, 'Melee', 'guarded-strike', 1, [{ mod: 'Potent' }]))).toBe(11);
  });

  it('estimateFight: draws no rng, rises with the squad, falls with the foes, and tracks the sim', () => {
    const squad = (n: number) => Array.from({ length: n }, (_, i) => fm(`m${i}`, ['guarded-strike', 'quick-shots', 'blast'][i % 3]!));
    const foes = (hp: number) => [foe('x', hp, 3), foe('y', hp, 3)];
    const e1 = estimateFight(fin(squad(1), foes(200))), e3 = estimateFight(fin(squad(3), foes(200))); // D-0575: inside the 30 s clock
    expect(e3.win).toBeGreaterThan(e1.win);
    expect(e3.ratio).toBeGreaterThan(e1.ratio);
    expect(estimateFight(fin(squad(1), foes(800))).win).toBeLessThan(e1.win);
    expect(estimateFight(fin([fm('a', 'guarded-strike')], foes(800), { resist: 'Physical', stars: { Resist: 5 } })).note).toBe('stalls');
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
    const i = fin([fm('a', 'quick-strikes'), fm('b', 'double-shot'), fm('c', 'soothing-strike')], [foe('x', 600, 3), foe('y', 600, 3), foe('z', 600, 3), foe('w', 600, 3), foe('v', 600, 3)], { mods: ['Evasive', 'Regenerating'] });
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
        const r = run(fin([fm('a', 'quick-shots', { hp: 1e6, maxHp: 1e6, hit: 0 })], [foe('x', 1e6, 10), foe('y', 1e6, 10)], { upTo: 30 }), seed);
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
