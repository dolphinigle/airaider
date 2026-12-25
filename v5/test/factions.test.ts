// D-1122: factions, part 1, the favour economy (docs/design/factions.artifact.html; D-1103 points 342-431). Golden tests on fixed
// seeds: the ladder's fixed decay and its floor at 10, debt that stays, the Embassy's 2 favour a WP, the value lane paying once its
// meter fills, the free lane's weeks and star, saved and carried rewards, a race blueprint opening the Inn's race tick, the T5
// upgrade's +10%, a faction loot table's weights, a merc's origin, and the Market without a Trader.
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, step } from '../src/engine';
import type { GameState, LaneReward } from '../src/engine/types';
import { makeBuilding, nodeState, treeOf, KIN_NODE, STALL_BASICS } from '../src/engine/base';
import { buildingModParts, activeNodes } from '../src/engine/base/rules';
import { goodValue } from '../src/engine/base/tree';
import { tileYield } from '../src/engine/base/tiles';
import { GOODS, RACES } from '../src/engine/data';
import { bestStarOdds, lootTable, factionOnlyRows } from '../src/engine/loot';
import { goodFamily, stallGoods } from '../src/engine/base';
import {
  EMBASSY, FACTION, FACTIONS, freeRolls, T5_NODE, addFavour, decayAt, deliverReward, giftRate, factionGoldChance, factionLoot, factionLootRows, factionWeek, favour, favourKey,
  blueprintNews, embassyView, isFavourKey, originOf, raceBlueprint, stepAt, t5Blueprint,
} from '../src/engine/factions';

/** A game with the Embassy built (factions open). */
function withEmbassy(seed = 5): GameState {
  const s = newGame({ seed });
  s.base.buildings[EMBASSY] = makeBuilding(EMBASSY);
  return s;
}
/** Every first-time event of a faction already had (D-1103 point 1657), so a lane's reward lands at once. */
const hadFirsts = (s: GameState, id: string): void => { (s.factions ??= { lanes: {}, blueprints: [] }).firsts = ['quests', 'race', 't5', ...[20, 80, 320, 1000].map(n => `recruit${n}`), ...[40, 160, 640].map(n => `gift${n}`)].map(w => `faction.${id}.${w}`); };
/** One faction week with `add` favour made first (the Embassy's work, as the week's home work adds it). */
function week(s: GameState, id: string, add: number): string[] {
  s.stock[favourKey(id)] = (s.stock[favourKey(id)] ?? 0) + add;
  return factionWeek(s, []);
}

/** D-1103 point 1239: what to add a week to hold favour at `fav` (the decay is read after the gain: fav + d − decayAt(fav + d) = fav). */
const holdAdd = (fav: number): number => { let d = decayAt(fav); for (let i = 0; i < 60; i++) d = decayAt(fav + d); return d; };

describe('favour and the ladder (D-1103 points 375-382, 425)', () => {
  it('decays on the curve (D-1103 points 1239, 1252), never below 20 (point 1248); a debt and favour at 20 or under stay', () => {
    const s = withEmbassy(), k = favourKey('woods');
    const after = (fav: number): number => { s.stock[k] = fav; s.factions = { lanes: {}, blueprints: [] }; factionWeek(s, []); return Math.round(s.stock[k]! * 1000) / 1000; };
    // D-1103 point 1239: straight lines through (20, 0) (point 1248; was 10), (40, 19), (160, 38), (640, 81), (1000, 100) (was the step's own: 0, 1, 19, 20, 39, 41, 81, 85; points 1348-1355's paper: 160's was 39)
    expect(P.factions.decayCurve).toEqual([[20, 1], [40, 1], [40, 19], [160, 38], [640, 81], [1000, 100]]); // point 1252: 1 from 20 to 40, the free lane's 0.385 WP / 0.5
    expect(P.factions.ladder.map(after)).toEqual([10, 20, 21, 54.667, 122, 267.667, 559, 900]); // points 1348-1355: 160's decay 38 (was 54.333, 121, 267)
    expect(after(30)).toBe(29);      // between 20 and 40: the free lane's 1 a week
    expect(after(20.5)).toBe(20);    // just above 20: never below 20
    expect(after(39.9)).toBe(38.9);  // just under 40: still 1
    expect(decayAt(40)).toBe(19);    // at 40 the value lane opens: 19
    expect(after(15)).toBe(15);      // at 20 or under: no decay (point 1248)
    expect(after(45)).toBe(25.208);  // past 40 the curve goes on rising (19 + 19 x 5/120; points 1348-1355: was 20 x 5/120, 25.167)
    expect(after(5)).toBe(5);
    expect(after(-30)).toBe(-30);    // a debt never recovers on its own (point 380)
    expect(stepAt(39.9)).toBe(20);
    expect(decayAt(1000)).toBe(100); // D-1103 point 1239: the designer's 100 at 1000 (was 85: (38.5 + 3.85) WP over 0.5)
    expect(decayAt(2000)).toBe(100); // held past the last point
    expect(decayAt(20)).toBe(0);
  });
  it('the gift fills by what the decay is worth, less the unit lane\'s share (D-1103 point 1239: "the progress for gift is equivalent to the decay")', () => {
    for (const fav of [40, 55, 80, 120, 160, 300, 640, 1000]) expect(giftRate(fav)).toBeCloseTo(decayAt(fav) * P.factions.favourWp - P.factions.free.filter(f => fav >= f.step).at(-1)!.share, 9);
    expect(giftRate(39)).toBe(0); // under 40, the first tier of real gifts: none
  });
  it('is a good worth 0.5 WP that the Embassy makes 2 a WP; shown as favour, never a goods line', () => {
    expect(goodValue(favourKey('kingdom'))).toBe(0.5);
    expect(tileYield(favourKey('kingdom'), 1)).toBe(2);
    expect(isFavourKey('Western Kingdom favour')).toBe(true);
    expect(isFavourKey('wood')).toBe(false);
  });
  it('moves only once the Embassy stands (point 349: "no faction" before it)', () => {
    const s = newGame({ seed: 5 });
    expect(addFavour(s, 'horde', 12, 'a quest')).toBeNull();
    expect(favour(s, 'horde')).toBe(0);
    expect(factionWeek(s, [])).toEqual([]);
    const t = withEmbassy();
    expect(addFavour(t, 'horde', 12, 'a quest')).toBe('Orc Horde favour +12 (a quest): 0 → 12.');
    expect(favour(t, 'horde')).toBe(12);
  });
});

describe('the Embassy (D-1103 points 351-355, 364, 379)', () => {
  it('is a T2 production building: an Envoy (Negotiation), empty tiles set to a faction, at most half the factions in workers', () => {
    const s = withEmbassy(), b = s.base.buildings[EMBASSY]!;
    expect(b.tiles).toEqual([null, null]);
    const slot = treeOf(EMBASSY).find(n => n.kind === 'slot')!;
    expect(1 + slot.max!).toBe(Math.floor(FACTIONS.length / 2)); // 4 of 9
    s.screen = { name: 'building', id: EMBASSY };
    expect(choices(s).filter(c => c.cmd.t === 'makeUntil').length).toBe(FACTIONS.length);
  });
  it('makes 2 favour a WP on the tile set to the faction it lobbies, through the week', () => {
    let s = withEmbassy(7);
    const m = s.roster.mercs[2]!;
    for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(id => id !== m.id);
    s.base.buildings[EMBASSY]!.jobs[0]!.workers = [m.id];
    s = step(s, { t: 'paint', building: EMBASSY, tile: 0, good: favourKey('woods') }).state;
    s.screen = { name: 'base' };
    const r = step(s, { t: 'endWeek' });
    const made = r.state.report!.made[favourKey('woods')] ?? 0, w = r.state.base.wp[EMBASSY]!;
    expect(made).toBeCloseTo(2 * w.tiles!.used * w.eff, 9); // 2 favour a WP on the tile (this worker's 0.93 WP, Effectiveness 1 at tier 1)
    expect(made).toBeCloseTo(2, 7); // D-1237: the RNG stream moved again (no wanted Type), was 1.8; D-1179: seed 7's third merc moved with the RNG stream (was 1.8637425)
    expect(favour(r.state, 'woods')).toBeCloseTo(made, 9); // under 10: no decay
    expect(r.state.report!.net?.[favourKey('woods')]).toBeUndefined(); // not a goods line
  });
  // D-1132 (D-1103 points 500, 503, 506): a toggle a tier like every production building, so one worker runs the full row (balance.md R106)
  it('has a toggle a tier, ink / wine / jewelry (D-1136: DEFAULT.toggles, D-1103 points 592-593), each paying twice the goods it draws in favour', () => {
    expect(treeOf(EMBASSY).filter(n => n.kind === 'toggle').map(n => [n.label, n.tier, n.consumes])).toEqual([
      ['Sealed Letters', 2, ['ink']], ['Diplomatic Wine', 3, ['wine']], ['Gifts of State', 4, ['jewelry']],
    ]);
    expect(treeOf(EMBASSY).filter(n => /^special:supplies/.test(n.id)).map(n => n.label)).toEqual(['Fine supplies', 'Lavish supplies']); // its -/+ steps (D-1023)
    let s = withEmbassy(7);
    const m = s.roster.mercs[2]!, b = s.base.buildings[EMBASSY]!;
    for (const x of Object.values(s.base.buildings)) for (const j of x.jobs) j.workers = j.workers.filter(id => id !== m.id);
    b.jobs[0]!.workers = [m.id];
    b.nodes['t2'] = 1; b.nodes['toggle:Sealed Letters'] = 1;
    s.stock.ink = 50;
    s = step(s, { t: 'paint', building: EMBASSY, tile: 0, good: favourKey('woods') }).state;
    s.screen = { name: 'base' };
    const at = (on: boolean): GameState => { const t = structuredClone(s); t.base.buildings[EMBASSY]!.toggles['toggle:Sealed Letters'] = on; return step(t, { t: 'endWeek' }).state; };
    const off = at(false), on = at(true), k = favourKey('woods');
    const gain = (on.report!.made[k]! - off.report!.made[k]!) * goodValue(k), cost = (on.base.flows.ink!.drawn! - (off.base.flows.ink?.drawn ?? 0)) * goodValue('ink');
    expect(cost).toBeGreaterThan(0);
    expect(gain / cost).toBeCloseTo(P.base.toggleShown, 6); // +50% Effectiveness for ink worth 25% of its work (R18)
  });
});

/** Both lanes of a faction past their first reward, so a test reads the usual rhythm (point 1299: the first starts half full). */
function begun(s: GameState, id: string): void {
  (s.factions ??= { lanes: {}, blueprints: [] }).lanes[id] = { value: { cur: null, saved: [], begun: true }, free: { cur: null, saved: [], begun: true } };
}

describe('the head start (D-1103 point 1299)', () => {
  it('each lane\'s first reward starts P.factions.headStart full, the next from empty; the Embassy shows it before favour opens the lane', () => {
    const s = withEmbassy(5);
    expect(embassyView(s, []).rows.find(r => r.def.id === 'woods')!.gift).toMatchObject({ fill: 0.5, need: 1, text: 'Starts at 40' });
    s.stock[favourKey('woods')] = 40;
    week(s, 'woods', holdAdd(40));
    const v = s.factions!.lanes.woods!.value.cur!, f = s.factions!.lanes.woods!.free.cur!;
    expect(v.fill).toBeCloseTo(v.need * P.factions.headStart + giftRate(40), 6);
    expect(f.fill).toBeCloseTo(f.need * P.factions.headStart + 1, 6);
    expect(s.factions!.lanes.woods!.value.begun).toBe(true);
  });
});

describe('the value lane (points 375, 381-382, 427)', () => {
  it('fills by the step\'s WP a week toward a pull worth 8 weeks of it (±10%), then pays from the faction\'s table', () => {
    const s = withEmbassy(5), lines: string[] = [];
    begun(s, 'woods'); hadFirsts(s, 'woods');
    s.stock[favourKey('woods')] = 40;
    for (let w = 1; w <= 16; w++) lines.push(...week(s, 'woods', holdAdd(40)).map(l => `week ${w}: ${l}`)); // favour held at 40 by its decay
    const gifts = lines.filter(l => l.includes('sends a gift'));
    expect(gifts).toEqual([
      // D-1136: the seed's draws moved with the goods rework (the goods pool and the faction goods by goodsFrom)
      'week 8: Elven Woods sends a gift (favour 40): Ranged XP 2★ (Uncommon) + 102 gold.', // D-1103 point 1823: chains and elixir joined the goods, so the draw moved (was practice weapons); D-1103 point 1348: one goods size, ink a 0.201 WP unit (was 1.239), so the same worth is more ink (was 73 ink); D-1103 point 1000: goods at the source level's tier (T2 here), the same worth (was 238 juice + 3 gold); D-1237: the RNG stream moved (no wanted Type, no relic leans), was 230 vegetables + 2 gold, then a Healing potion 3½★ + 219 gold at week 16; D-1103 points 972/977: the goods' values and the loot weights re-derived, so the pulls moved (was 678 gold, then Ranged XP 2★ + 94 gold); D-1212: the RNG stream moved (two fewer body axes), so the pulls moved (was Lore XP 2★ + 69 gold, then 46 pottery + 3 gold); D-1185: the board draws no Resist star, so the pulls moved (was 678 gold, then Ranged XP 2★ + 94 gold); D-1179: the weights refitted moved the pulls (was Lore XP 2★ + 97 gold, then 46 pottery + 3 gold); point 399: its own Skill XP at Uncommon; D-1139: the Skill XP scale fell (3.24), so more of the pull is gold (was 147)
      'week 16: Elven Woods sends a gift (favour 40): 430 meat (Common) + 1 gold.', // D-1103 point 1239: 9.115 a week at 40 (the decay's 19 x 0.5 less the unit share 0.385; was 9), so the second gift lands by week 16
    ]);
    const v = s.factions!.lanes.woods!.value.cur!;
    expect(v.step).toBe(40);
    expect(v.need).toBeGreaterThanOrEqual(72 * 0.9); // D-1132: 8 weeks of the row's Merc WP at Lv 11, 9 (D-1128 had 60)
    expect(v.need).toBeLessThanOrEqual(72 * 1.1);
    // the free lane ran beside it (40 is past 20): the race blueprint at week 12, then a unit in 12 weeks, its star rolled as an easy
    // quest's unit ticket at Lv 6 (D-1103 points 1572, 1574, 1577: the best of 12 rolls; was the step's fixed 2½★ in 10½ weeks)
    expect(s.factions!.lanes.woods!.free.cur).toEqual({ step: 20, need: 12, fill: 4, kind: 'unit', star: 3 }); // D-1103 point 2459: the loot weights moved the dice (was 2.5)
  });
});

describe('the free lane (points 383, 399, 428-430)', () => {
  it('counts weeks: the race blueprint first (90% while not owned), then a unit of the race every 12 weeks, its star rolled (D-1103 point 1572)', () => {
    const s = withEmbassy(5), lines: string[] = [];
    begun(s, 'woods'); hadFirsts(s, 'woods');
    s.stock[favourKey('woods')] = 20;
    for (let w = 1; w <= 40; w++) lines.push(...week(s, 'woods', holdAdd(20)).map(l => `week ${w}: ${l}`)); // favour held at 20
    expect(lines).toEqual([
      'week 12: Elven Woods sends the Elf search blueprint: the Inn\'s and the Captive Market\'s Kin notices can now tick Elf.',
      'week 24: Elven Woods sends a 2½★ elf recruit Unknown (favour 20): it waits on Unknowns.', // D-1103 point 1572: 12 weeks after the blueprint, rolled (points 1572, 1574; the floor 2★ one time in 10) (was the fixed 2½★, or 3★ in 16½ weeks)
      'week 36: Elven Woods sends a 3½★ elf recruit Unknown (favour 20): it waits on Unknowns.',
    ]);
    const t = s.roster.tickets.at(-1)!;
    expect(t.star).toBe(3.5); // the best of 12 rolls (D-1103 point 1577)
    expect(t.from).toBe('faction');
    expect(t.leans.some(l => l.kind === 'race' && l.name === 'elf' && l.strength === 'guaranteed')).toBe(true);
    expect(s.factions!.blueprints).toEqual([raceBlueprint('elf')]);
  });
  it('a unit takes 12 weeks; its star is the Inn\'s best of n, n the step\'s favour in WP x 1.2: 12 / 48 / 192 / 600 (D-1103 points 1572, 1574, 1576, 1577)', () => {
    expect(P.factions.freeWeeks).toEqual({ unit: 12, blueprint: 12 });
    expect(P.factions.free.map(r => freeRolls(r.step))).toEqual([12, 48, 192, 600]); // 20 favour = 10 WP, x 1.2 (point 1577)
    const at = (o: [number, number][], x: number) => o.filter(([st]) => st >= x).reduce((a, [, p]) => a + p, 0);
    P.factions.free.forEach(row => {
      const odds = bestStarOdds(freeRolls(row.step), 0, 5), mean = odds.reduce((a, [x, p]) => a + x * p, 0);
      expect(at(odds, 4.5)).toBeLessThan(0.25); // "the 4.5* chance is way too high": rare, if above the Inn's
      if (row.step >= 80) expect(at(odds, 4.5)).toBeGreaterThan(0.005); // "80 should have a hcance of 4.5"
      if (row.step >= 320) { expect(at(odds, 5)).toBeGreaterThan(0.005); expect(at(odds, 5)).toBeLessThan(0.06); } // "320 and 1000 should have a chance for 5*"
      // the stars the lane sends follow those odds
      const s = withEmbassy(7), got: number[] = [];
      for (let k = 0; k < 2000; k++) {
        const ev: Parameters<typeof deliverReward>[3] = [];
        deliverReward(s, FACTION.woods!, { step: row.step, need: 12, fill: 12, kind: 'unit' } as LaneReward, ev);
        got.push(s.roster.tickets.pop()!.star);
      }
      expect(got.every(x => odds.some(([st]) => st === x))).toBe(true);
      expect(Math.abs(got.reduce((a, x) => a + x, 0) / got.length - mean)).toBeLessThan(0.05);
    });
  });
});

describe('saved rewards and leftover fill (point 382)', () => {
  it('a reward is saved when favour falls below its step, resumed on the climb back; a climb finishes the one in progress first', () => {
    const s = withEmbassy(5), k = favourKey('throne');
    s.factions = { lanes: { throne: { value: { cur: { step: 40, need: 70, fill: 30, kind: 'pull' }, saved: [] }, free: { cur: null, saved: [] } } }, blueprints: [raceBlueprint('dragonkin')] };
    s.stock[k] = 30; factionWeek(s, []);                 // below 40: saved, no fill
    const ln = s.factions.lanes.throne!;
    expect(ln.value.cur).toBeNull();
    expect(ln.value.saved).toEqual([{ step: 40, need: 70, fill: 30, kind: 'pull' }]);
    const g40 = giftRate(40), g160 = giftRate(160); // D-1103 point 1239: the decay's worth less the unit share, 9.115 and 18.6
    s.stock[k] = 40 + holdAdd(40); factionWeek(s, []);          // back at 40: resumed
    expect(ln.value.cur!.fill).toBeCloseTo(30 + g40, 9);
    expect(ln.value.saved).toEqual([]);
    s.stock[k] = 160 + holdAdd(160); factionWeek(s, []);        // climbed to 160: the 40 reward goes on, at 160's speed
    expect(ln.value.cur).toMatchObject({ step: 40, need: 70 } satisfies Partial<LaneReward>);
    expect(ln.value.cur!.fill).toBeCloseTo(30 + g40 + g160, 9);
    s.stock[k] = 160 + holdAdd(160); const lines = factionWeek(s, []); // full: it pays, the left over carries into the 160 reward
    expect(lines.length).toBe(1);
    expect(ln.value.cur!.step).toBe(160);
    expect(ln.value.cur!.fill).toBeCloseTo(30 + g40 + 2 * g160 - 70, 9);
  });
});

describe('blueprints (points 368, 385, 399, 409)', () => {
  it('the race blueprint unlocks the race at once: the Inn\'s Kin notice can tick it (point 1306)', () => {
    let s = withEmbassy(41);
    s.base.buildings.Inn = makeBuilding('Inn');
    Object.assign(s.base.buildings.Inn.nodes, { t2: 1, [KIN_NODE]: 1 }); // a tier-2 node runs under its tier step
    s.screen = { name: 'building', id: 'Inn' };
    const raceTicks = (x: GameState): string[] => choices(x).filter(c => c.cmd.t === 'kinTick' && c.cmd.axis === 'race').map(c => (c.cmd as { value: string }).value);
    expect(raceTicks(s)).toEqual([]);
    expect(step(s, { t: 'kinTick', building: 'Inn', axis: 'race', value: 'elf', on: true }).events.some(e => e.t === 'error')).toBe(true);
    deliverReward(s, FACTION.woods!, { step: 20, need: 12, fill: 12, kind: 'race' }, []);
    expect(raceTicks(s)).toEqual(['elf']); // D-1103 point 1306: the blueprint unlocks the race at once, no upgrade to click
    expect(step(s, { t: 'kinTick', building: 'Inn', axis: 'race', value: 'elf', on: true }).events.some(e => e.t === 'error')).toBe(false);
  });
  it('the T5 upgrade: blocked without its blueprint; bought, +10% Effectiveness flat', () => {
    const s = withEmbassy(5), b = makeBuilding('Library');
    s.base.buildings.Library = b;
    Object.assign(b.nodes, { t2: 1, t3: 1, t4: 1 }); b.tier = 4;
    const n = treeOf('Library').find(x => x.id === T5_NODE)!;
    expect(nodeState(s, b, n).blocked).toBe('needs the Library T5 blueprint (a faction\'s gift at favour 1000)');
    deliverReward(s, FACTION.woods!, { step: 1000, need: 12, fill: 12, kind: 't5' }, []);
    expect(s.factions!.blueprints).toEqual([t5Blueprint('Library')]);
    expect(nodeState(s, b, n).blocked === null || nodeState(s, b, n).blocked!.startsWith('short of')).toBe(true);
    b.nodes[T5_NODE] = 1;
    const part = buildingModParts(s, b, activeNodes(s, b), 0).find(p => p.label === 'T5 upgrade')!;
    expect(part.value).toBeCloseTo(0.1, 9);
  });
  it('a blueprint is the report\'s popup (D-1103 point 1305): its event carries it, its words say how to use it; a gift of goods carries none', () => {
    const s = withEmbassy(41), ev: Parameters<typeof deliverReward>[3] = [];
    deliverReward(s, FACTION.woods!, { step: 20, need: 12, fill: 12, kind: 'race' }, ev);
    deliverReward(s, FACTION.woods!, { step: 1000, need: 12, fill: 12, kind: 't5' }, ev);
    deliverReward(s, FACTION.woods!, { step: 20, need: 12, fill: 12, kind: 'pull' }, ev);
    const got = ev.flatMap(e => (e.t === 'info' && e.blueprint ? [e.blueprint] : []));
    expect(got).toEqual([{ kind: 'race', faction: 'woods', name: 'elf' }, { kind: 't5', faction: 'woods', name: 'Library' }]);
    const race = blueprintNews(got[0]!), t5 = blueprintNews(got[1]!);
    expect(race.headline).toBe('The Elf search');
    expect(race.lines.join(' ')).toMatch(/Kin notices can now tick Elf/);
    expect(t5.headline).toBe('The Library T5 upgrade');
    expect(t5.lines.join(' ')).toMatch(/\+10% Effectiveness.*tier 4/);
  });
  it('D-1103 point 1528: every gift carries its faction, kind and pieces for the report\'s gift box (and the week collects them)', () => {
    const s = withEmbassy(41), ev: Parameters<typeof deliverReward>[3] = [];
    deliverReward(s, FACTION.woods!, { step: 20, need: 12, fill: 12, kind: 'race' }, ev);
    deliverReward(s, FACTION.woods!, { step: 20, need: 12, fill: 12, kind: 'pull' }, ev);
    deliverReward(s, FACTION.woods!, { step: 20, need: 12, fill: 12, kind: 'unit', star: 2 } as LaneReward, ev);
    const gifts = ev.flatMap(e => (e.t === 'info' && e.gift ? [e.gift] : []));
    expect(gifts.map(g => [g.faction, g.kind])).toEqual([['woods', 'race'], ['woods', 'pull'], ['woods', 'unit']]);
    expect(gifts[0]!.items).toEqual(['the Elf search blueprint']);
    expect(gifts[1]!.items.length).toBeGreaterThan(0);
    expect(gifts[2]!.items[0]).toMatch(/^a 2★ .* Unknown$/);
  });
});

describe('each faction\'s loot table (points 397-399, 426-430)', () => {
  it('the specific raise and Skill XP leave the general table; a faction deals them in its skills; a lean weighs 5 x the row own weight', () => {
    const forms = (rows: ReturnType<typeof lootTable>) => rows.flatMap(r => Object.values(r.cells).flat()).filter(o => o.thing === 'item' && o.item.form === 'specific');
    expect(forms(lootTable())).toEqual([]);
    expect(factionOnlyRows().map(r => [r.row, r.weight])).toEqual([['itsRaise', 13], ['itsXp', 20]]);
    const woods = factionLootRows(FACTION.woods!), w = (row: string) => woods.find(r => r.row === row)!.weight;
    expect(woods.find(r => r.row === 'itsRaise')!.skills).toEqual(['Nature', 'Lore', 'Ranged']);
    const plain = (row: string) => lootTable().find(r => r.row === row)!.weight; // D-1103 point 2454: x5 its own weight, never under it
    for (const r of ['skillXp', 'anyXp']) expect(w(r)).toBe(5 * plain(r)); // XP items: both Skill XP rows
    expect(w('raise')).toBe(plain('raise'));
    expect(factionLootRows(FACTION.throne!).find(r => r.row === 'relic')!.weight).toBe(5 * plain('relic')); // it was a flat 5, under the plain row
    expect(factionLootRows(FACTION.jarldom!).find(r => r.row === 'recruit')!.weight).toBe(5 * plain('recruit'));
    const empire = factionLootRows(FACTION.empire!);
    for (const r of ['raise', 'raiseAny', 'raiseVolatile', 'addCraft', 'addMartial', 'addVolatile', 'heal', 'attrTrade', 'rerollAttack', 'annul']) expect(empire.find(x => x.row === r)!.weight).toBe(5 * plain(r)); // Items
    expect(factionLootRows(FACTION.horde!).find(r => r.row === 'captive')!.weight).toBe(5 * plain('captive'));
    expect(factionLootRows(FACTION.tribes!).map(r => r.weight)).toEqual([...lootTable().map(r => r.weight), 13, 20]); // no loot lean
    expect(Math.round(factionGoldChance(FACTION.kingdom!, 'medium') * 1000) / 1000).toBe(0.769); // Gold: 40% → 77% (point 429)
    expect(factionGoldChance(FACTION.woods!, 'medium')).toBe(0.4);
  });
  it('a pull from it names the faction\'s skills and its race', () => {
    const s = withEmbassy(11), got: string[] = [];
    for (let i = 0; i < 160; i++) for (const d of factionLoot(s, 'woods', 1500, { difficulty: 'hard', level: 16 }).drops) { // D-1103 point 1504: 40 pulls drew no specific item once tickets cost a token (the rng moved)
      if (d.kind === 'item' && d.item.form === 'specific') got.push(`${d.item.kind}:${d.item.skill}`);
      if (d.kind === 'ticket' && d.ticket.kind !== 'relic') expect(d.ticket.leans.some(l => l.kind === 'race' && l.name === 'elf')).toBe(true);
    }
    expect(got.length).toBeGreaterThan(0);
    expect(got.every(g => /:(Nature|Lore|Ranged)$/.test(g))).toBe(true);
  });
});

describe('a merc\'s origin (point 425) and the Market without a Trader (point 356)', () => {
  it('origin: the race\'s faction or the factionless, read from the seed and id (no rng draw)', () => {
    const s = newGame({ seed: 3 }), rng = [...s.rng];
    const o = s.roster.mercs.map(m => originOf(s, m)?.name ?? null);
    expect(s.rng).toEqual(rng);
    expect(o).toEqual(s.roster.mercs.map(m => originOf(s, m)?.name ?? null));
    let none = 0;
    for (let i = 0; i < 1000; i++) if (!originOf(s, { id: `m${i}`, traits: [{ kind: 'race', name: 'orc' }] })) none++;
    expect(Math.abs(none / 1000 - P.factions.factionless)).toBeLessThan(0.04);
  });
  // D-1138 (FT-049) replaces "its tier + 1 is the top tier of its goods": building it opens T1 Food and Drink and T1 Materials, upgrades the rest
  it('the Market has no Job and no toggles; built, it sells the basics (D-1103 point 1294)', () => {
    const s = newGame({ seed: 9 });
    s.base.buildings.Market = makeBuilding('Market');
    expect(s.base.buildings.Market.jobs).toEqual([]);
    expect(treeOf('Market').some(n => n.kind === 'toggle')).toBe(false);
    const gs = stallGoods(s);
    expect(gs.every(g => GOODS[g]!.tier === 1 && STALL_BASICS.includes(g))).toBe(true);
    expect(gs).toContain('wood');
  });
});
