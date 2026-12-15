// R99 (Enemy Mods sections 3-6, D-1103 points 121-134; E-0387 build spec section 8): the quest mods are the counter mods only, on every
// foe, no stars: hard one T3, nightmare one T3 and one T4, easy and medium none. Each bites at its fixed number left on; its counter
// (squad-wide, all quest, carrier down or not, only on a quest with its mod) disables a T3 and the squad deals +20% (the ward scroll cuts
// its element instead, the bomb breaks the skin and hits every foe), a T4 is mitigated to × 1.3 and the squad deals +69%. Also: the item
// tags on the quest screen, the War Room ladder, easy cards' slots and the run's tally.
import { describe, expect, it } from 'vitest';
import { P, itemLabel, newGame, rarityWord } from '../src/engine/index';
import type { FightInput, FightMerc, FightResult, Foe, GameState, Quest } from '../src/engine/types';
import { runFight } from '../src/engine/fight/sim';
import { balancedMerc, effectiveness, modChips, modText } from '../src/engine/fight';
import { makeBoard, weeklyDiffs } from '../src/engine/quest/board';
import { answers } from '../src/engine/quest/items';
import { makeBuilding } from '../src/engine/base';
import { seedRng } from '../src/engine/rng';
import { BATTLE_ITEMS, BATTLE_MODS, ELITE_MODS, MOD_ANSWERS } from '../src/engine/data';
import { tallyLine } from '../src/cli/screens/quest';
import { hardGame, mediumGame, openHard, openMedium, openNightmare } from './unlock-helpers';

/** R102: an Attack (its whole hit on the front foe); its damage a second (its HPS) the hit ÷ the cooldown unless given */
const merc = (id: string, o: Partial<FightMerc> = {}): FightMerc => {
  const m: FightMerc = {
  id, name: id, hp: 1000, maxHp: 1000, cls: 'Melee', ability: 'attack', moveName: 'Strike', skill: 'Melee', level: 5, hit: 20, cooldown: 2, type: 'Physical', mods: [], crit: 0, dps: 0, ...o };
  return o.dps === undefined ? { ...m, dps: m.hit / m.cooldown } : m;
};
const foe = (id: string, o: Partial<Foe> = {}): Foe => ({ id, name: id, hp: 500, maxHp: 500, hit: 5, timer: 3, boss: false, ...o });
const fight = (o: Partial<FightInput>): FightInput => ({ level: 5, mercs: [merc('a')], foes: [foe('f')], mods: [], weak: null, resist: null, ...o });
const run = (o: Partial<FightInput>, seed = 3): FightResult => runFight(fight(o), seedRng(seed));
const healOf = (r: FightResult, id = 'f'): number => r.events.filter(e => e.t === 'heal' && e.unit === id).reduce((a, e) => a + (e.t === 'heal' ? e.amount : 0), 0);
const hitsBy = (r: FightResult, by: string, on?: string) => r.events.flatMap(e => (e.t === 'act' && e.unit === by && e.kind !== 'item' ? e.hits.filter(h => (on ? h.to === on : !h.tags.includes('thorns'))) : []));
const hitsOn = (r: FightResult, id: string) => r.events.flatMap(e => (e.t === 'act' && e.side === 'foe' ? e.hits.filter(h => h.to === id) : []));
const big = (o: Partial<Foe> = {}): Foe => foe('f', { hp: 1e6, maxHp: 1e6, hit: 0.01, ...o });
/** A pack carried by somebody not in the fight: the counters are squad-wide, carrier down or not. */
const away = (item: string): Record<string, string> => ({ elsewhere: item });

describe('R99: the quest mods are the counter mods, on every foe, no stars', () => {
  it('easy and medium none, hard one T3, nightmare one T3 and one T4; D-1185: no card deals a star, the Resist\'s included', () => {
    let resists = 0;
    for (let k = 0; k < 20; k++) {
      for (const q of makeBoard(openNightmare(newGame({ seed: 40 + k })))) {
        expect(q.mods.length, q.difficulty).toBe({ easy: 0, medium: 0, hard: 1, nightmare: 1 }[q.difficulty]);
        for (const m of q.mods) expect(BATTLE_MODS).toContain(m);
        expect(!!q.elite).toBe(q.difficulty === 'nightmare');
        if (q.elite) expect(ELITE_MODS).toContain(q.elite);
        expect('stars' in q, q.id).toBe(false); // D-1185 (D-1103 point 746): the Resist has no star
        expect(q.immune).toBe(false);
        if (q.resist) resists++;
      }
    }
    expect(resists).toBeGreaterThan(0);
    expect(P.fight.typeResist).toBe(0.5);
    expect(modText('Resist')).toBe('damage of that element x0.5');
    expect('modStars' in P.fight).toBe(false);
    expect('modStar' in P.quest).toBe(false);
  });
  it('the T3 list: Regenerating, Vampiric, Thorns, Mirrored, Ethereal, Ambush, the three touched and the three skinned; every one has its one counter', () => {
    expect(BATTLE_MODS).toEqual(['Regenerating', 'Vampiric', 'Thorns', 'Mirrored', 'Ethereal', 'Ambush', 'Fire-touched', 'Frost-touched', 'Storm-touched', 'Iron-skinned', 'Hex-skinned', 'Radiant-skinned']);
    for (const m of BATTLE_MODS) expect(MOD_ANSWERS[m]!.counters, m).toHaveLength(1);
    expect(ELITE_MODS.map(e => BATTLE_ITEMS.find(d => d.elite === e)!.id)).toEqual(['turn-undead', 'melting', 'incense', 'smoke']);
  });
  it('the card\'s chips carry no star and the bite in whole numbers at the card (Regenerating from the balanced merc, Vampiric (1 + E) ÷ 3)', () => {
    const q = { mods: ['Regenerating', 'Vampiric'], difficulty: 'hard', level: 16 } as Pick<Quest, 'mods' | 'difficulty' | 'level'>;
    const [rg, vp] = modChips(q);
    expect(rg).toEqual({ mod: 'Regenerating', text: rg!.text });
    expect(rg!.text).toContain(`about ${Math.round(balancedMerc('hard', 16).Y)} a second`);
    expect(vp!.text).toContain(`${Math.round((1 + effectiveness('hard', 16)) / 3 * 100)}%`); // Enemy Mods section 4: (1 + E) ÷ 3 at hard Lv 16 (68% since the pack follows the items, D-1103 point 321; was 63%)
  });
});

describe('R99: each T3 counter mod left on, at its number', () => {
  it('Regenerating: each foe heals by itself the squad\'s mean merc damage a second', () => {
    const r = run({ mercs: [merc('a', { hit: 30, cooldown: 3 }), merc('b', { hit: 60, cooldown: 3 })], foes: [big()], mods: ['Regenerating'] });
    const first = r.events.find(e => e.t === 'heal' && e.unit === 'f');
    expect(first && first.t === 'heal' && first.amount).toBe(15); // (10 + 20) ÷ 2 a second
    expect(run({ mercs: [merc('a', { hit: 30, cooldown: 3 })], foes: [big()] }).events.some(e => e.t === 'heal')).toBe(false);
  });
  it('Vampiric: the damage the foes deal heals the most hurt foe (1 + E) ÷ 3 of it, E the balanced squad\'s at the card', () => {
    // the merc hits the front foe f; g hits the merc for 30: f, the hurt one, drinks
    const at = (difficulty?: string) => run({ mercs: [merc('a', { hit: 50, cooldown: 1.5 })], foes: [big({ id: 'f' }), big({ id: 'g', name: 'g', hit: 30, timer: 2 })], mods: ['Vampiric'], ...(difficulty ? { difficulty } : {}) });
    const r = at(), drinks = r.events.filter(e => e.t === 'heal' && e.unit === 'f');
    expect(drinks.length).toBeGreaterThan(0);
    expect(drinks[0]!.t === 'heal' && drinks[0]!.amount).toBe(10); // 30 ÷ 3 (no card: E 0)
    expect(healOf(r, 'g')).toBe(0); // pooled to the most hurt foe
    const hard = at('hard').events.find(e => e.t === 'heal' && e.unit === 'f');
    expect(hard && hard.t === 'heal' && hard.amount).toBe(Math.round(30 * (1 + effectiveness('hard', 5)) / 3));
  });
  it('Ethereal: the foes take half from Melee and Ranged; Magic and Spirit whole', () => {
    const first = (o: Partial<FightMerc>, on: boolean) => hitsBy(run({ mercs: [merc('a', o)], foes: [big()], ...(on ? { mods: ['Ethereal'] } : {}) }), 'a')[0]!.amount;
    expect(first({}, true)).toBeCloseTo(first({}, false) * 0.5, 1);
    expect(first({ cls: 'Ranged', ability: 'attack' }, true)).toBeCloseTo(first({ cls: 'Ranged', ability: 'attack' }, false) * 0.5, 1);
    expect(first({ cls: 'Magic', ability: 'attack', type: 'Fire' }, true)).toBeCloseTo(first({ cls: 'Magic', ability: 'attack', type: 'Fire' }, false), 1);
  });
  it('Ambush: the squad at half speed for the first 10 s of each fight, 20 s in the boss fight', () => {
    const acts = (o: Partial<FightInput>) => run({ mercs: [merc('a', { cooldown: 3 })], foes: [big()], ...o }).events.filter(e => e.t === 'act' && e.unit === 'a').map(e => e.at).slice(0, 4);
    expect(acts({})[0]).toBeCloseTo(2, 1); // cooldown × the opening
    acts({ mods: ['Ambush'] }).slice(0, 3).forEach((t, i) => expect(t).toBeCloseTo([4, 10, 13][i]!, 1)); // 2 s of the squad's clock take 4 s; 10 s give 5
    acts({ mods: ['Ambush'], foes: [big({ boss: true })] }).forEach((t, i) => expect(t).toBeCloseTo([4, 10, 16, 21][i]!, 1));
  });
  it('Fire-touched: the foes\' damage × 1.5; the Fire ward scroll packed: × 1.5 × 5/9 (1 ÷ 1.2)', () => {
    const taken = (o: Partial<FightInput>) => hitsOn(run({ mercs: [merc('a', { hit: 1, cooldown: 100 })], foes: [big({ hit: 18 })], ...o }), 'a')[0]!.amount;
    expect(taken({})).toBe(18);
    expect(taken({ mods: ['Fire-touched'] })).toBe(27);
    expect(taken({ mods: ['Fire-touched'], pack: away('ward-fire') })).toBeCloseTo(18 * 1.5 * P.items.ward, 1); // 1 ÷ 1.25 (point 321)
    expect(taken({ mods: ['Fire-touched'], pack: away('ward-frost') })).toBe(27); // another element's scroll does nothing
  });
  it('Iron-skinned: each foe takes ⅔ of all damage until its bomb breaks it; the Shrapnel Bomb breaks every skin as the fight opens, then hits every foe every 2 s, × 2 on the broken skin', () => {
    const r0 = run({ mercs: [merc('a', { hit: 30 })], foes: [big()] }), whole = hitsBy(r0, 'a')[0]!.amount;
    expect(hitsBy(run({ mercs: [merc('a', { hit: 30 })], foes: [big()], mods: ['Iron-skinned'] }), 'a')[0]!.amount).toBeCloseTo(whole * 2 / 3, 1);
    const r = run({ mercs: [merc('a', { hit: 30 }), merc('b', { cls: 'Ranged', ability: 'attack', hit: 30, cooldown: 1.5 })], foes: [big(), big({ id: 'g', name: 'g' })], mods: ['Iron-skinned'], pack: { b: 'bomb-physical' } });
    expect(hitsBy(r, 'a')[0]!.amount).toBeCloseTo(whole, 1); // the skin broke at the start
    const throws = r.events.filter(e => e.t === 'act' && e.kind === 'item');
    expect(throws[0]!.at).toBe(0);
    expect(throws[0]!.t === 'act' && throws[0]!.hits).toEqual([]); // the first throw breaks the skins
    const second = throws[1]!;
    expect(second.at).toBeCloseTo(2, 5);
    // 5% × the squad's damage a second (15 + 20) × 2 s, a whole 4 (3.5 rounded), × 2 on the broken skin, on every foe
    expect(second.t === 'act' && second.hits.map(h => [h.to, h.amount])).toEqual([['f', 8], ['g', 8]]);
    // a bomb of another element breaks nothing and does nothing
    expect(run({ mercs: [merc('a', { hit: 30 })], foes: [big()], mods: ['Iron-skinned'], pack: away('bomb-spirit') }).events.some(e => e.t === 'act' && e.kind === 'item')).toBe(false);
  });
});

describe('R99: a T3 counter disables its mod and the squad deals +20% to the foes with it; squad-wide, carrier down or not', () => {
  it('each coating and charm switches its own mod off, packed by a merc not in the fight', () => {
    const mirror = (pack?: Record<string, string>) => hitsBy(run({ mercs: [merc('a', { cls: 'Magic', ability: 'attack', type: 'Fire', cooldown: 1 })], foes: [big()], mods: ['Mirrored'], ...(pack ? { pack } : {}) }), 'a', 'a');
    expect(mirror().length).toBeGreaterThan(0);
    expect(mirror(away('nullward'))).toEqual([]);
    const thorns = (pack?: Record<string, string>) => hitsBy(run({ mercs: [merc('a', { cooldown: 1 })], foes: [big()], mods: ['Thorns'], ...(pack ? { pack } : {}) }), 'a', 'a');
    expect(thorns().length).toBeGreaterThan(0);
    expect(thorns(away('corrosive'))).toEqual([]);
    const regen = (pack?: Record<string, string>) => healOf(run({ mercs: [merc('a', { hit: 30, cooldown: 3 })], foes: [big()], mods: ['Regenerating'], ...(pack ? { pack } : {}) }));
    expect(regen()).toBeGreaterThan(0);
    expect(regen(away('withering'))).toBe(0);
    const drink = (pack?: Record<string, string>) => healOf(run({ mercs: [merc('a', { hit: 50, cooldown: 1.5 })], foes: [big(), big({ id: 'g', name: 'g', hit: 30, timer: 2 })], mods: ['Vampiric'], ...(pack ? { pack } : {}) }));
    expect(drink()).toBeGreaterThan(0);
    expect(drink(away('venom'))).toBe(0);
    const slow = (pack?: Record<string, string>) => run({ mercs: [merc('a', { cooldown: 3 })], foes: [big()], mods: ['Ambush'], ...(pack ? { pack } : {}) }).events.find(e => e.t === 'act' && e.unit === 'a')!.at;
    expect(slow()).toBeCloseTo(4, 1);
    expect(slow(away('vigil'))).toBeCloseTo(2, 1);
  });
  it('the squad deals +20% to the foes with the countered mod (Soulbane: Ethereal off and × 1.2); packed against another mod it does nothing', () => {
    const first = (o: Partial<FightInput>) => hitsBy(run({ mercs: [merc('a', { hit: 50 })], foes: [big()], ...o }), 'a')[0]!.amount;
    const whole = first({});
    expect(first({ mods: ['Ethereal'], pack: away('soulbane') })).toBeCloseTo(whole * (1 + P.items.t3Gain), 1);
    expect(first({ mods: ['Thorns'], pack: away('corrosive') })).toBeCloseTo(whole * (1 + P.items.t3Gain), 1);
    expect(first({ mods: ['Thorns'], pack: away('soulbane') })).toBeCloseTo(whole, 1);
    expect(first({ pack: away('soulbane') })).toBeCloseTo(whole, 1);
  });
});

describe('R99: a T4 counter mitigates its elite mod to × 1.3 and the squad deals +69% (worth +30%)', () => {
  it('Ironclad: the foes take ½, mitigated 1 ÷ 1.3, and +69% on top (× 1.3 in all); Herculean and Frenzied × 2, mitigated × 1.3; Undying rises at full HP, mitigated at 30%', () => {
    const first = (o: Partial<FightInput>) => hitsBy(run({ mercs: [merc('a', { hit: 100 })], foes: [big()], ...o }), 'a')[0]!.amount;
    const whole = first({});
    expect(first({ elite: 'Ironclad' })).toBeCloseTo(whole * 0.5, 1);
    expect(first({ elite: 'Ironclad', soft: true })).toBeCloseTo(whole / 1.35 * (1 + P.items.t4Gain), 1); // point 321: × 1.35
    expect(first({ elite: 'Herculean', soft: true })).toBeCloseTo(whole * (1 + P.items.t4Gain), 1);
    const taken = (o: Partial<FightInput>) => hitsOn(run({ mercs: [merc('a', { hit: 1, cooldown: 100 })], foes: [big({ hit: 20 })], ...o }), 'a')[0]!.amount;
    expect(taken({ elite: 'Herculean' })).toBe(40);
    expect(taken({ elite: 'Herculean', soft: true })).toBe(27); // × 1.35 (point 321; was 26 at × 1.3)
    const timer = (o: Partial<FightInput>) => { const r = run({ mercs: [merc('a', { hit: 1, cooldown: 100 })], foes: [big({ hit: 20, timer: 2.6 })], ...o }); const [x, y] = r.events.filter(e => e.t === 'act' && e.side === 'foe').map(e => e.at); return y! - x!; };
    expect(timer({ elite: 'Frenzied' })).toBeCloseTo(1.3, 1);
    expect(timer({ elite: 'Frenzied', soft: true })).toBeCloseTo(2.6 / 1.35, 1);
    const rise = (soft: boolean): number => { const e = run({ mercs: [merc('a', { hit: 600 })], foes: [foe('f', { hp: 500, maxHp: 500, hit: 0 })], elite: 'Undying', soft }).events.find(x => x.t === 'heal' && /rises again/.test(x.text)); return e?.t === 'heal' ? e.hp : 0; };
    expect(rise(false)).toBe(500);
    expect(rise(true)).toBe(175); // 35% (point 321; was 30%)
  });
});

describe('R99: the quest screen tags each packable item "counters" for the card\'s mod', () => {
  it('each T3 item counters its own mod only; the T4 item counters its elite mod', () => {
    const s = hardGame(9), q = s.quest.board.find(x => x.difficulty === 'hard')!;
    for (const d of BATTLE_ITEMS.filter(x => x.mod)) {
      q.mods = [d.mod!];
      expect(answers(s, q, d).counters, d.id).toEqual([d.mod]);
      for (const o of BATTLE_ITEMS.filter(x => x.mod && x.mod !== d.mod)) expect(answers(s, q, o).counters, `${o.id} on ${d.mod}`).toEqual([]);
    }
    q.mods = []; q.elite = 'Ironclad';
    expect(answers(s, q, BATTLE_ITEMS.find(d => d.id === 'melting')!).counters).toEqual(['Ironclad']);
    expect(answers(s, q, BATTLE_ITEMS.find(d => d.id === 'smoke')!).counters).toEqual([]);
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
    const a = (s.base.buildings[P.items.building] = makeBuilding(P.items.building));
    a.nodes['special:Climbing rope'] = 1; s.stock.rope = 99; // D-1103 point 1583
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
