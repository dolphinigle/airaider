// D-1000 to D-1006: the quest mods' stars, the new mods, the Swarm's Guardian, the Melee poisons, the Spirit blessings, the item tags on
// the quest screen, the War Room ladder, easy cards' slots and the run's tally (the Quest Rework artifact v18, sections 2, 7 and 8).
import { describe, expect, it } from 'vitest';
import { P, itemLabel, newGame, rarityWord } from '../src/engine/index';
import type { FightInput, FightMerc, FightResult, Foe, GameState, Quest } from '../src/engine/types';
import { runFight } from '../src/engine/fight/sim';
import { blessingsOf, fightLine, makeFoes, modChips, questMaxHp, starValue } from '../src/engine/fight';
import { makeBoard, weeklyDiffs } from '../src/engine/quest/board';
import { answers } from '../src/engine/quest/items';
import { makeBuilding } from '../src/engine/base';
import { seedRng } from '../src/engine/rng';
import { BATTLE_ITEMS, STARRED_MODS } from '../src/engine/data';
import { tallyLine } from '../src/cli/screens/quest';
import { hardGame, mediumGame, openHard, openMedium, openNightmare } from './unlock-helpers';

const merc = (id: string, o: Partial<FightMerc> = {}): FightMerc => ({
  id, name: id, hp: 1000, maxHp: 1000, cls: 'Melee', move: 'quick-strikes', moveName: 'Strike', skill: 'Melee', level: 5, hit: 20, cooldown: 2, type: 'Physical', mods: [], dodge: 0, damageTaken: 1, crit: 0, ...o,
});
const foe = (id: string, o: Partial<Foe> = {}): Foe => ({ id, name: id, hp: 500, maxHp: 500, hit: 5, timer: 3, boss: false, ...o });
const fight = (o: Partial<FightInput>): FightInput => ({ level: 5, mercs: [merc('a')], foes: [foe('f')], mods: [], weak: null, resist: null, ...o });
const run = (o: Partial<FightInput>, seed = 3): FightResult => runFight(fight(o), seedRng(seed));
const healOf = (r: FightResult, id = 'f'): number => r.events.filter(e => e.t === 'heal' && e.unit === id).reduce((a, e) => a + (e.t === 'heal' ? e.amount : 0), 0);
const hurtOf = (r: FightResult, id: string, cause?: RegExp): number => r.events.filter(e => e.t === 'hurt' && e.unit === id && (!cause || cause.test(e.cause))).reduce((a, e) => a + (e.t === 'hurt' ? e.amount : 0), 0);
const firstHitOn = (r: FightResult, by: string, on: string) => r.events.flatMap(e => (e.t === 'act' && e.unit === by ? e.hits.filter(h => h.to === on) : []))[0];

describe('D-1000, D-1006: every starred mod has a star by difficulty', () => {
  it('the per-star tables are the artifact\'s; a half star reads halfway', () => {
    expect(P.fight.modStars.Regenerating).toEqual([0.05, 0.1, 0.2, 0.4, 0.8]);
    expect(P.fight.modStars.Resist).toEqual([0.7, 0.5, 0.3, 0.1, 0.01]);
    expect(P.fight.modStars.Swarm).toEqual([2, 3, 5, 8, 12]);
    expect(starValue('Regenerating', 1.5)).toBeCloseTo(0.075);
    expect(starValue('Ambush', 4.5)).toBeCloseTo(16);
    expect(starValue('Thorns', 9)).toBe(8);
  });
  it('easy cards deal 1★, medium 1 to 1½★, hard 2½ to 3½★, nightmare 3½ to 4½★, the Resist too; every dealt starred mod has one', () => {
    const seen: Record<string, number[]> = {};
    for (let k = 0; k < 25; k++) {
      const s = openNightmare(newGame({ seed: 40 + k }));
      for (const q of makeBoard(s)) {
        for (const [m, st] of Object.entries(q.stars ?? {})) { expect((STARRED_MODS as readonly string[]).includes(m)).toBe(true); (seen[q.difficulty] ??= []).push(st!); }
        for (const m of q.mods) if (m !== 'Single target' && m !== 'Boss') expect(q.stars?.[m as 'Swarm']).toBeDefined();
        if (q.resist) expect(q.stars?.Resist).toBeDefined();
        expect(q.immune).toBe(false); // D-1000: Immune folds into Resist's top stars
      }
    }
    expect(new Set(seen.easy)).toEqual(new Set([1]));
    expect(new Set(seen.medium)).toEqual(new Set([1, 1.5]));
    expect(new Set(seen.hard)).toEqual(new Set([2.5, 3, 3.5]));
    expect(new Set(seen.nightmare)).toEqual(new Set([3.5, 4, 4.5]));
  });
  it('the card\'s chips carry each mod\'s star and its bite in words; Single target none', () => {
    const q = { mods: ['Regenerating', 'Single target'], stars: { Regenerating: 3 } } as Pick<Quest, 'mods' | 'stars'>;
    expect(modChips(q)).toEqual([{ mod: 'Regenerating', star: 3, text: 'foes heal 20% of their max HP a second' }, { mod: 'Single target', star: null, text: 'one big foe' }]);
  });
});

describe('D-1000, D-1001: each mod bites by its star', () => {
  const lazy = merc('a', { hit: 30, cooldown: 3 }); // a slow hitter: the foe lives long enough to show its mod
  it('Regenerating: foes heal their star\'s share of max HP a second', () => {
    // 100 damage a second on a 1000 HP foe: 1★ heals 50 a second (won), 3★ 200 (it outheals the squad: the hard stop)
    const at = (star: number) => run({ mercs: [merc('a', { hit: 100, cooldown: 1, cls: 'Spirit', move: 'mending-strike' })], foes: [foe('f', { hp: 1000, maxHp: 1000, hit: 0.1 })], mods: ['Regenerating'], stars: { Regenerating: star } });
    expect(at(1).won).toBe(true);
    expect(at(1).seconds).toBeGreaterThan(run({ mercs: [merc('a', { hit: 100, cooldown: 1, cls: 'Spirit', move: 'mending-strike' })], foes: [foe('f', { hp: 1000, maxHp: 1000, hit: 0.1 })] }).seconds);
    expect(at(3).outcome).toBe('stall');
  });
  it('Vampiric: a foe drinks its star\'s share of the damage its hit deals', () => {
    const at = (star: number) => healOf(run({ mercs: [lazy], foes: [foe('f', { hp: 4000, maxHp: 4000, hit: 40 })], mods: ['Vampiric'], stars: { Vampiric: star } }));
    expect(at(1)).toBeGreaterThan(0);
    expect(at(3)).toBeGreaterThan(at(1) * 3);
  });
  it('Volatile: a slain foe bursts on the front merc for its star\'s share of its max HP', () => {
    const at = (star: number) => hurtOf(run({ mercs: [merc('a', { hit: 600 })], foes: [foe('f', { hp: 500, maxHp: 500, hit: 0 })], mods: ['Volatile'], stars: { Volatile: star } }), 'a', /Volatile/);
    expect(at(1)).toBeCloseTo(50, 0);
    expect(at(3)).toBeCloseTo(200, 0);
  });
  it('Ethereal: physical damage cut by its star\'s share; elemental damage whole', () => {
    const hit = (o: Partial<FightMerc>, star: number | null) => firstHitOn(run({ mercs: [merc('a', o)], foes: [foe('f', { hp: 1e6, maxHp: 1e6 })], ...(star ? { mods: ['Ethereal'], stars: { Ethereal: star } } : {}) }), 'a', 'f')!.amount;
    const whole = hit({}, null);
    expect(hit({}, 1)).toBeCloseTo(whole * 0.7, 0);
    expect(hit({}, 3)).toBeCloseTo(whole * 0.3, 0);
    expect(hit({ type: 'Fire' }, 3)).toBeCloseTo(whole, 1);
  });
  it('Venomous: a foe\'s hit poisons the merc for its star\'s share of max HP a second', () => {
    const tick = (star: number): number => { const e = run({ mercs: [merc('a', { hit: 1 })], foes: [foe('f', { hp: 1e6, maxHp: 1e6, hit: 1 })], mods: ['Venomous'], stars: { Venomous: star } }).events.find(x => x.t === 'hurt' && x.unit === 'a'); return e?.t === 'hurt' ? e.amount : 0; };
    expect(tick(1)).toBeCloseTo(starValue('Venomous', 1) * 1000, 1);
    expect(tick(3)).toBeCloseTo(starValue('Venomous', 3) * 1000, 1);
  });
  it('Ambush: the squad acts at half speed for its star\'s seconds', () => {
    const firstAt = (star: number) => run({ mercs: [merc('a', { cooldown: 3 })], foes: [foe('f', { hp: 1e6, maxHp: 1e6 })], mods: ['Ambush'], stars: { Ambush: star } }).events.find(e => e.t === 'act' && e.unit === 'a')!.at;
    const plain = run({ mercs: [merc('a', { cooldown: 3 })], foes: [foe('f', { hp: 1e6, maxHp: 1e6 })] }).events.find(e => e.t === 'act' && e.unit === 'a')!.at;
    expect(plain).toBeCloseTo(2, 1); // cooldown x the opening
    expect(firstAt(1)).toBeCloseTo(3.5, 1); // 1★: 3 s at half speed give 1.5 s of the squad's clock; the 2 s first swing comes at 3.5 s
    expect(firstAt(3)).toBeCloseTo(4, 1);   // 3★: 8 s at half speed: the first swing at 4 s
    expect(run({ mercs: [merc('a', { cooldown: 3 })], foes: [foe('f', { hp: 1e6, maxHp: 1e6 })], mods: ['Ambush'], stars: { Ambush: 1 } }).events.filter(e => e.t === 'act' && e.unit === 'a').map(e => e.at).slice(0, 3)).toEqual([3.5, 6.5, 9.5]);
  });
});

describe('D-1001: the Swarm\'s Guardian', () => {
  const swarm = (star: number): Quest => { const s = hardGame(5), q = s.quest.board.find(x => x.difficulty === 'hard')!; q.mods = ['Swarm']; q.stars = { Swarm: star }; q.nodes.forEach(n => { if (n.kind === 'fight') n.foes = 5; }); return q; };
  it('five foes, the first a Guardian with the star\'s times a normal foe\'s HP; the boss stands behind it', () => {
    for (const star of [1, 3, 5]) {
      const q = swarm(star);
      const fs = makeFoes(q, 0), plain = fs.find(f => !f.guard && !f.boss)!;
      expect(fs).toHaveLength(5);
      expect(fs[0]!.guard).toBe(true);
      expect(Math.abs(fs[0]!.hp / plain.hp / starValue('Swarm', star) - 1)).toBeLessThan(0.02);
      expect(fs[0]!.hit).toBeCloseTo(plain.hit, 1);
      const last = q.nodes.findIndex(n => n.kind === 'fight' && n.boss), boss = makeFoes(q, last); // D-1103 point 153: the treasure follows the boss fight
      expect(boss[0]!.guard).toBe(true);
      expect(boss.findIndex(f => f.boss)).toBeGreaterThan(0);
    }
  });
  it('a single-target hitter strikes the Guardian first; a bomb hits every foe past it; Arcana the foe with the most HP', () => {
    const fs = [foe('g', { hp: 2500, maxHp: 2500, guard: true }), foe('b1'), foe('b2'), foe('b3'), foe('b4')];
    const r = run({ mercs: [merc('a'), merc('r', { cls: 'Ranged', move: 'quick-shots', item: 'bomb-fire' }), merc('m', { cls: 'Magic', move: 'blast', type: 'Frost', item: 'arcana' })], foes: fs, mods: ['Swarm'] });
    expect(r.events.find(e => e.t === 'act' && e.unit === 'a' && e.kind === 'attack')!.t === 'act' && (r.events.find(e => e.t === 'act' && e.unit === 'a' && e.kind === 'attack') as { hits: { to: string }[] }).hits[0]!.to).toBe('g');
    const bomb = r.events.find(e => e.t === 'act' && e.unit === 'r' && e.kind === 'item') as { hits: { to: string }[] };
    expect(bomb.hits.map(h => h.to)).toEqual(['g', 'b1', 'b2', 'b3', 'b4']);
    const arc = r.events.find(e => e.t === 'act' && e.unit === 'm' && e.kind === 'item') as { hits: { to: string }[] };
    expect(arc.hits.map(h => h.to)).toEqual(['g']);
  });
});

describe('D-1001: the Melee poisons: the carrier\'s hits debuff the foe hit (its element a second, its mod off while it lasts)', () => {
  const big = (o: Partial<Foe> = {}) => foe('f', { hp: 1e5, maxHp: 1e5, ...o });
  it('each poison deals its element a second, P.items.poisonDps x the carrier\'s hit, for P.items.poisonSeconds after the last hit; a Weak element x2', () => {
    for (const d of BATTLE_ITEMS.filter(x => x.effect === 'poison')) {
      const r = run({ mercs: [merc('a', { item: d.id, cooldown: 100 })], foes: [big()] }); // one hit, then the poison alone
      const ticks = r.events.filter(e => e.t === 'hurt' && e.unit === 'f');
      expect(ticks.length, d.id).toBe(P.items.poisonSeconds);
      expect(ticks[0]!.t === 'hurt' && ticks[0]!.amount).toBeCloseTo(P.items.poisonDps * 20, 1);
      const weak = run({ mercs: [merc('a', { item: d.id, cooldown: 100 })], foes: [big()], weak: d.type! });
      expect(hurtOf(weak, 'f')).toBeCloseTo(2 * hurtOf(r, 'f'), 0);
    }
  });
  it('Venom: the foe it poisoned cannot drink life (Vampiric)', () => {
    const drink = (item?: string) => healOf(run({ mercs: [merc('a', { ...(item ? { item } : {}), cooldown: 1.5 })], foes: [big({ hit: 40 })], mods: ['Vampiric'], stars: { Vampiric: 3 } }));
    expect(drink()).toBeGreaterThan(0);
    expect(drink('venom')).toBeLessThan(drink() * 0.3);
  });
  it('Paralytic Poison: the foe it poisoned cannot evade; the first hit already lands whole', () => {
    const hits = (item?: string) => run({ mercs: [merc('a', { ...(item ? { item } : {}), cooldown: 1 })], foes: [big()], mods: ['Evasive'], stars: { Evasive: 4 } }).events.flatMap(e => (e.t === 'act' && e.unit === 'a' ? e.hits : []));
    expect(hits().some(h => h.tags.some(t => t.startsWith('evasive')))).toBe(true);
    expect(hits('paralytic').some(h => h.tags.some(t => t.startsWith('evasive')))).toBe(false);
  });
  it('Corrosive Poison: the foe it poisoned has no thorns', () => {
    const thorns = (item?: string) => run({ mercs: [merc('a', { ...(item ? { item } : {}), cooldown: 1 })], foes: [big()], mods: ['Thorns'] }).events.flatMap(e => (e.t === 'act' && e.unit === 'a' ? e.hits.filter(h => h.tags.includes('thorns')) : []));
    expect(thorns().length).toBeGreaterThan(5);
    expect(thorns('corrosive')).toEqual([]);
  });
  it('Numbing Poison: the foe it poisoned does not burst (Volatile)', () => {
    const burst = (item?: string) => hurtOf(run({ mercs: [merc('a', { hit: 300, ...(item ? { item } : {}) })], foes: [foe('f', { hp: 500, maxHp: 500 }), foe('g', { hp: 500, maxHp: 500 })], mods: ['Volatile'], stars: { Volatile: 3 } }), 'a', /Volatile/);
    expect(burst()).toBeGreaterThan(0);
    expect(burst('numbing')).toBe(0);
  });
  it('Soulbane Poison: the foe it poisoned turns solid (Ethereal off)', () => {
    const hitsOn = (item?: string, on = true) => run({ mercs: [merc('a', { ...(item ? { item } : {}), cooldown: 1 })], foes: [big()], ...(on ? { mods: ['Ethereal'], stars: { Ethereal: 3 } } : {}) }).events.flatMap(e => (e.t === 'act' && e.unit === 'a' ? e.hits : []));
    const whole = hitsOn(undefined, false)[1]!.amount;
    expect(hitsOn()[1]!.amount).toBeCloseTo(whole * 0.3, 0);
    expect(hitsOn('soulbane')[1]!.amount).toBeCloseTo(whole, 1);
  });
});

describe('D-1003: the Spirit blessings: quest-wide, the whole squad, even with the carrier down; a counter and a buff each', () => {
  const s0 = (): GameState => newGame({ seed: 3 });
  it('Withering rite: foes cannot regenerate; +10% max HP for every merc', () => {
    const regen = (bless?: string[]) => healOf(run({ mercs: [merc('a', { hit: 30, cooldown: 3 })], foes: [foe('f', { hp: 4000, maxHp: 4000, hit: 0.1 })], mods: ['Regenerating'], stars: { Regenerating: 3 }, ...(bless ? { bless } : {}) }));
    expect(regen()).toBeGreaterThan(0);
    expect(regen(['withering'])).toBe(0);
    const s = s0(), [a, b] = s.roster.mercs as [GameState['roster']['mercs'][number], GameState['roster']['mercs'][number]];
    expect(questMaxHp(a, undefined, { [b.id]: 'withering' })).toBe(Math.round(questMaxHp(a) * 1.1));
  });
  it('Purifying incense: no poison from Venomous foes; +20% Melee and Ranged damage', () => {
    const venom = (bless?: string[]) => hurtOf(run({ mercs: [merc('a', { hit: 1 })], foes: [foe('f', { hp: 1e6, maxHp: 1e6, hit: 1 })], mods: ['Venomous'], stars: { Venomous: 3 }, ...(bless ? { bless } : {}) }), 'a', /Venomous/);
    expect(venom()).toBeGreaterThan(0);
    expect(venom(['purifying'])).toBe(0);
  });
  it('Vigil charm: no Ambush slow; +10% attack speed', () => {
    const first = (bless?: string[]) => run({ mercs: [merc('a', { cooldown: 3 })], foes: [foe('f', { hp: 1e6, maxHp: 1e6 })], mods: ['Ambush'], stars: { Ambush: 3 }, ...(bless ? { bless } : {}) }).events.find(e => e.t === 'act' && e.unit === 'a')!.at;
    expect(first()).toBeCloseTo(4, 1);
    expect(first(['vigil'])).toBeCloseTo(2, 1);
  });
  it('Null ward: no magic reflection (Mirrored); +20% Magic and Spirit damage', () => {
    const mirror = (bless?: string[]) => run({ mercs: [merc('a', { cls: 'Magic', move: 'blast', type: 'Fire', cooldown: 1 })], foes: [foe('f', { hp: 1e6, maxHp: 1e6 })], mods: ['Mirrored'], ...(bless ? { bless } : {}) }).events.flatMap(e => (e.t === 'act' && e.unit === 'a' ? e.hits.filter(h => h.tags.includes('thorns')) : []));
    expect(mirror().length).toBeGreaterThan(0);
    expect(mirror(['nullward'])).toEqual([]);
  });
  it('the buffs lift every merc of the class from the whole pack, the carrier\'s blessing counted while it is out of the line', () => {
    const s = s0(), ms = s.roster.mercs, hp = Object.fromEntries(ms.map(m => [m.id, 50]));
    const carrier = ms[0]!, others = ms.slice(1);
    const bare = fightLine(s, others, hp), pack = { [carrier.id]: 'purifying' };
    const lifted = fightLine(s, others, hp, pack); // the carrier is not in the line (down): its blessing still counts
    others.forEach((m, i) => {
      const phys = bare[i]!.cls === 'Melee' || bare[i]!.cls === 'Ranged';
      expect(lifted[i]!.hit, m.name).toBeCloseTo(bare[i]!.hit * (phys ? 1 + P.items.blessPhysical : 1));
    });
    expect(fightLine(s, others, hp, { [carrier.id]: 'vigil' }).map(f => f.cooldown)).toEqual(bare.map(f => f.cooldown / (1 + P.items.blessSpeed)));
    const nw = fightLine(s, others, hp, { [carrier.id]: 'nullward' });
    others.forEach((_, i) => expect(nw[i]!.hit).toBeCloseTo(bare[i]!.hit * (bare[i]!.cls === 'Magic' || bare[i]!.cls === 'Spirit' ? 1 + P.items.blessMagic : 1)));
    expect(blessingsOf({ a: 'purifying', b: 'purifying', c: 'whetstone' })).toEqual(['purifying']); // one blessing counts once
  });
});

describe('D-1001: the quest screen tags each packable item "counters" or "helps" for the card\'s mods', () => {
  it('the direct counter of each starred mod counters it; the artifact\'s indirect help helps; the elite mod\'s softener counters it', () => {
    const s = hardGame(9), q = s.quest.board.find(x => x.difficulty === 'hard')!;
    const tag = (mod: string, id: string) => { q.mods = [mod as 'Swarm']; return answers(s, q, BATTLE_ITEMS.find(d => d.id === id)!); };
    const pairs: [string, string][] = [['Regenerating', 'withering'], ['Vampiric', 'venom'], ['Evasive', 'paralytic'], ['Thorns', 'corrosive'], ['Mirrored', 'nullward'], ['Volatile', 'numbing'], ['Ethereal', 'soulbane'], ['Venomous', 'purifying'], ['Ambush', 'vigil'], ['Swarm', 'bomb-frost'], ['Swarm', 'explosion']];
    for (const [mod, id] of pairs) expect(tag(mod, id).counters, `${id} on ${mod}`).toContain(mod);
    expect(tag('Regenerating', 'arcana')).toMatchObject({ counters: [], helps: ['Regenerating'] });
    expect(tag('Evasive', 'bomb-fire').helps).toContain('Evasive');
    expect(tag('Venomous', 'draught').helps).toContain('Venomous');
    expect(tag('Ambush', 'jack').helps).toContain('Ambush');
    expect(tag('Thorns', 'venom')).toMatchObject({ counters: [], helps: [] });
    q.mods = []; q.elite = 'Ironclad';
    expect(answers(s, q, BATTLE_ITEMS.find(d => d.id === 'melting')!).counters).toEqual(['Ironclad']);
  });
});

describe('D-1006: the War Room ladder; D-1001: easy cards carry items; D-1002: the run\'s tally', () => {
  it('tier 2 Medium quests (easy, easy, medium, medium), tier 3 Hard quests (easy, medium, medium, hard), tier 4 Nightmare quests (easy, medium, hard, hard, nightmare)', () => {
    const s = newGame({ seed: 4 });
    expect(weeklyDiffs(s)).toEqual(['easy', 'easy', 'easy']);
    openMedium(s);
    expect(weeklyDiffs(s)).toEqual(['easy', 'easy', 'medium', 'medium']);
    openHard(s);
    expect(s.base.buildings['War Room']!.tier).toBe(3);
    expect(weeklyDiffs(s)).toEqual(['easy', 'medium', 'medium', 'hard']);
    const n = openNightmare(newGame({ seed: 4 }));
    expect(makeBoard(n).map(q => q.difficulty)).toEqual(['easy', 'medium', 'hard', 'hard', 'nightmare']);
  });
  it('an easy card takes items like any other', () => {
    const s = mediumGame(6), e = s.quest.board.find(q => q.difficulty === 'easy')!;
    const a = (s.base.buildings[P.items.building] = makeBuilding(P.items.building, 90));
    a.nodes['special:Bandages'] = 1; s.stock.herbs = 99;
    s.quest.plan = { quest: e.id, squad: [s.roster.mercs[0]!.id] };
    expect(answers(s, e, BATTLE_ITEMS[0]!)).toBeDefined();
    expect(P.items.easySlots).toBe(true);
  });
  it('the text UI\'s tally line sums what the run banked so far: gold, goods, each Unknown, each consumable with its rarity', () => {
    const s = mediumGame(6);
    const run = { banked: { gold: 140, goods: { hides: 3 }, tickets: [], items: [{ kind: 'skillXp', form: 'generic', star: 1 }] } } as unknown as NonNullable<GameState['quest']['run']>;
    expect(tallyLine(run)).toBe(`== GAINED SO FAR: 140 gold + 3 hides + ${itemLabel({ kind: 'skillXp', form: 'generic', star: 1 })} (${rarityWord({ kind: 'skillXp', form: 'generic', star: 1 })}) ==`);
    expect(s.quest.board.length).toBe(4); // Medium quests at War Room tier 2 (E-0383): four cards
  });
});
