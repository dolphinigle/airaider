// The base system against the Build checklists of docs/design/base.md (B#) and prestige.md (P#).
import { ALL_SKILLS } from '../src/engine/data/content';
import { earnGold } from '../src/engine/util';
import { toBoard } from './board';
import balanceJson from '../src/engine/data/balance.json';
import { describe, expect, it } from 'vitest';
import { unmetPenaltyOf } from '../src/engine/base/week';
import { openBeds, roomyHold } from './unlock-helpers';
import { makeBuilding as mkBuilding } from '../src/engine/base/actions';
import { FOOD_GOODS, MAP_BIO, choices, effLevel, newGame, P, rung, rungFor, step, workW } from '../src/engine';
import {
  activeNodes, applyBaseCommand, baseChoices, buildCost, buildingOutput, consumeNeeds, freeRooms, goodValue, moraleLevelFor, needItems, nodeCost,
  noFed, prestigeFree, prestigeInUse, projectDims, recountPrestige, researchCost, runHomeWork, setMorale, toggleUnits, toggleWork, treeOf, unitWork,
} from '../src/engine/base';
import { BUILDINGS, GOODS, JOBS, LEDGER, RESEARCH, RESEARCH_NODES } from '../src/engine/data';
import { injuryFee, newInjury, sellables } from '../src/engine/roster';
import { stallCost, stallGoods, stallUnit } from '../src/engine/base';
import { healFee } from '../src/engine/base/week';
import { clone } from '../src/engine/util';
import { applyEff, buildingMods, entryEffs, shortOf } from '../src/engine/base/rules';
import { toggleShown } from '../src/engine/base/wp';
import { housingCapAt, inputUnits, itemDrawShare as itemDrawAt100, itemPoints, rationDraw as rationAt100, stallGold } from '../src/engine/base/tree';
import { P as PH, rowPay } from '../src/engine/params';
// D-1103 point 975: a new game is Hard, whose needs draw P.difficulty.needs.hard of the rule's goods (the rule itself is the 100% the paper counts)
const itemDrawShare = (...a: Parameters<typeof itemDrawAt100>): number => itemDrawAt100(...a) * PH.difficulty.needs.hard!;
const rationDraw = (...a: Parameters<typeof rationAt100>): number => rationAt100(...a) * PH.difficulty.needs.hard!;
import { servicePoints } from '../src/engine/base/wp';
import { questBudget, questWp } from '../src/engine/quest/board';
import type { BaseCommand, GameEvent, GameState, Merc, Relic } from '../src/engine/types';

// D-0760 (E-0340): these tests read rules from before a Morale building's worker place moved to tier 2 and its standing work
// (they put a worker in a tier-1 Mess Hall or Infirmary); D-0760's own rules are tested in need-places.test.ts
P.base.placeTier = {}; P.base.needStanding = 0; // each test file runs in its own module scope


const RICH = new WeakSet<GameState>(), PLAIN = new WeakSet<Merc>();
/** A new game with plenty of gold, building goods and Prestige (kept through weeks), the Library built. */
function rich(seed = 1): GameState {
  const s = roomyHold(newGame({ seed }));
  s.map = { base: MAP_BIO.indexOf('plains'), moved: null }; // D-1125: a Plains base (no biome effect), so the tile sums read their own formula (the biome's: world-map.test.ts)
  s.gold = 1e6;
  s.phase = 'plan';
  for (const g of ['wood', 'planks', 'stone', 'hides', 'iron', 'clay', 'bricks', 'furniture', 'glassware', 'steel', 'rugs', 'velvet', 'machinery', 'luxury furniture', 'water', 'herbs', 'linen']) s.stock[g] = 1e4; // D-1049: the basics a test's weeks draw (the opening holds little); hides: the Halls T2 step (D-1103 points 619, 622)
  run(s, { t: 'build', building: 'Library' });
  s.base.prestige.held = 1000;
  for (const building of ['Farm', 'Inn']) { run(s, { t: 'build', building }); }
  RICH.add(s);
  return s;
}
function run(s: GameState, cmd: BaseCommand): GameEvent[] {
  const ev: GameEvent[] = [];
  applyBaseCommand(s, cmd, ev);
  expect(ev.filter(e => e.t === 'error')).toEqual([]);
  return ev;
}
function refused(s: GameState, cmd: BaseCommand): boolean {
  const ev: GameEvent[] = [], before = JSON.stringify(s);
  applyBaseCommand(s, cmd, ev);
  const bad = ev.some(e => e.t === 'error');
  if (bad) Object.assign(s, JSON.parse(before)); // step() drops a refused command's changes
  return bad;
}
/** Steps 3–5 of the week (no quest away unless given). */
function week(s: GameState, away: string[] = []): GameEvent[] {
  const ev: GameEvent[] = [];
  runHomeWork(s, away, ev);
  recountPrestige(s, ev);
  if (RICH.has(s)) { s.base.prestige.held = Math.max(s.base.prestige.held, 1000); applyEff(s); }
  consumeNeeds(s, ev);
  setMorale(s, ev);
  for (const m of [...s.roster.mercs, ...s.roster.thralls]) if (PLAIN.has(m)) m.moraleLevel = 20; // keep skills uncapped in work tests
  return ev;
}
/** A plain worker: no traits that change work or Morale, attributes 10, the given skills at a level. */
function plain(m: Merc, skills: Record<string, number> = {}): Merc {
  m.traits = m.traits.filter(t => t.kind === 'race' || t.kind === 'gender');
  m.traits = m.traits.map(t => (t.kind === 'race' ? { ...t, name: 'westerner' } : t));
  for (const a of Object.keys(m.attrs) as (keyof Merc['attrs'])[]) m.attrs[a] = 100;
  for (const [k, lv] of Object.entries(skills)) (m.skills as Record<string, unknown>)[k] = { star: 3, level: lv, xp: 0 };
  m.level = Math.max(m.level, ...Object.values(skills));
  m.moraleLevel = 20;
  PLAIN.add(m);
  return m;
}

// D-1192: its research's Prestige and its build in one purchase; D-1103 point 1029: its research parents researched first (the Laundry, Infirmary and Common Room stand behind the three mandatory needs)
const build = (s: GameState, b: string): void => { for (const p of RESEARCH_NODES[b]?.parents ?? []) if (!s.base.research.includes(p)) s.base.research.push(p); run(s, { t: 'build', building: b }); };
const relic = (id: string, star: number, extra: Partial<Relic> = {}): Relic => ({
  id, name: `Relic ${id}`, type: 'Artwork', star, value: 0, mods: [], holder: null, text: '', ...extra,
});

describe('buildings and the card (base.md B1–B8, B33)', () => {
  it('B1: all 50 buildings exist with the table\'s Job, skill and max', () => {
    expect(LEDGER.buildings).toHaveLength(50); // D-1103 point 1268: the Armory back, the Port joined; D-1179: the Reliquary joined; D-1178: the Forge left; D-1136: the Brewery, Scriptorium and Atelier joined (D-1103 points 553, 558-562); // D-1122: the Embassy joined, last; D-1094 point 34: the Broker's Hall joined; D-1070: the Apothecary joined; D-1068: the Captive Market joined; D-1063: the Thrall Mess and the Discipline Yard joined; // D-0978: the Arsenal joined; D-0968: the Warehouse joined; D-0802: the Forge joined; D-0405: the Contracts Office joined the 38; D-0574: the Icehouse, Pyre and Ritual Site merged into the Laboratory
    const job = (b: string, k = 0) => JOBS[b]![k]!;
    expect([job('Library').name, job('Library').skill, job('Library').max]).toEqual(['Librarian', 'Lore', 1]); // D-1017; D-1103 pt 562: Librarian
    expect([job('Apothecary').name, job('Apothecary').skill, job('Apothecary').max]).toEqual(['Apothecary', 'Doctor', null]); // D-1070: the Doctor skill's workshop
    expect([job('Colosseum').skill, job('Colosseum').max, job('Colosseum').who]).toEqual(['Melee', 1, 'thrall']); // D-0866; D-1134: 1 (was 2, D-1017)
    expect(job('Torture Chamber').who).toBe('merc');
    expect([job('Armory').name, job('Armory').skill, job('Armory').max]).toEqual(['Quartermaster', 'Smithing', 1]); // D-1103 point 1268
    expect([job('Port').name, job('Port').skill, job('Port').max]).toEqual(['Shipwright', 'Crafting', 1]);
    expect(job('Museum').name).toBe('Archaeologist');
    expect([job('Farm').skill, job('Farm').max]).toEqual(['Nature', null]);
    expect(job('Infirmary', 1).kind).toBe('patient');
    expect([job('Mage Tower').name, job('Mage Tower').skill]).toEqual(['Mage', 'Magic']); // D-0574: the one Magic building
    expect([job('Shrine').name, job('Shrine').skill]).toEqual(['Priest', 'Spirit']);
    expect(BUILDINGS['Mage Tower']!.upgrades.filter(u => u.kind === 'yield').map(u => u.good)).toEqual(['runestones', 'magic scrolls', 'lightning essence', 'frost essence', 'fire essence', 'dark essence']); // D-0992: magic scrolls first, every essence a tier-4 recipe; D-1103 point 583: strong fertilizer removed; point 977: glassware and bombs moved in
    for (const b of ['Icehouse', 'Pyre', 'Ritual Site']) expect(BUILDINGS[b], b).toBeUndefined();
    for (const b of ['War Room', 'Prison', 'Thrall Mess', 'Discipline Yard', "Broker's Hall", 'Contracts Office', 'Market']) expect(JOBS[b]).toEqual([]); // D-1094 point 35, D-1096 point 38: no Job; D-1122 (D-1103 point 356): the Market's Trader is gone
    expect([job('Embassy').name, job('Embassy').skill, job('Embassy').max]).toEqual(['Envoy', 'Negotiation', null]); // D-1122: Negotiation's Job, capped at half the factions in its tree
    expect([job('Torture Chamber').name, job('Torture Chamber').max]).toEqual(['Thrall master', null]); // D-1063: unlimited places
    expect([job('Captive Market').name, job('Captive Market').skill, job('Captive Market').max, job('Captive Market').who]).toEqual(['Trafficker', 'Leadership', 2, 'merc']); // D-1068: the Inn for captives; D-1103 point 561: Leadership; point 1251: a second at T3
    expect([job('Dormitory').name, job('Dormitory').skill, job('Dormitory').max]).toEqual(['Maid', 'Athletics', 1]); // D-1103 point 542
    expect([job('Common Room').max, job('Brewery').skill, job('Scriptorium').name, job('Atelier').skill]).toEqual([1, 'Roguery', 'Scribe', 'Artistry']); // points 532, 559, 562, 553
    expect(JOBS['Captive Yard']).toEqual([]); // D-1188: no Job (its Warden went to the Training Pit; D-1244: a conversion lesson of its own)
  });
  it('B2, B3, D-1192: Build pays its research\'s Prestige and its goods and gold in one purchase, and is instant; an upgrade costs Prestige + goods + gold', () => {
    const s = rich();
    const gold = s.gold, wood = s.stock.wood!, inUse = prestigeInUse(s);
    run(s, { t: 'build', building: 'Mess Hall' });
    expect(s.base.buildings['Mess Hall']).toBeDefined();
    expect(s.base.research).toContain('Mess Hall');
    expect(s.gold).toBe(gold - buildCost('Mess Hall').gold);
    expect(buildCost('Mess Hall').materials).toEqual(['wood']); // D-1165: a build is a T1 purchase, the Halls line's T1 row wood alone
    expect(s.stock.wood).toBeCloseTo(wood - buildCost('Mess Hall').wp / goodValue('wood')); // D-1103 point 977: the WP in wood's units (a unit is no longer 1 WP)
    expect(prestigeInUse(s)).toBe(inUse + researchCost(s, 'Mess Hall')); // held by its entry, as the research's was
    const g2 = s.gold;
    s.stock.flax = 10; // its seed (D-0305)
    run(s, { t: 'buy', building: 'Farm', node: 'yield:flax' });
    expect(prestigeInUse(s)).toBe(inUse + researchCost(s, 'Mess Hall') + P.prestige.purchase[0]!);
    expect(s.gold).toBeLessThan(g2);
  });
  it('D-0352: Farm and Inn require Library research before construction', () => {
    const s = newGame({ seed: 1 });
    for (const building of ['Farm', 'Inn']) {
      expect(s.base.research).not.toContain(building);
      expect(refused(s, { t: 'build', building })).toBe(true);
      expect(refused(s, { t: 'research', building })).toBe(true); // D-1192: no research step of its own
    }
    run(s, { t: 'build', building: 'Library' });
    s.gold = 1000; s.stock.wood = 100;
    expect(refused(s, { t: 'build', building: 'Farm' })).toBe(true); // D-0363: a standing base holds no Prestige, so its Prestige is short
    s.base.prestige.held = 40;
    for (const building of ['Farm', 'Inn']) {
      run(s, { t: 'build', building });
      expect(s.base.buildings[building]).toBeDefined();
    }
    expect(s.base.buildings.Inn!.jobs[0]!.slots).toBe(1);
  });
  it('B4, D-1192: a building is built only once its research parent stands', () => {
    const s = rich();
    expect(refused(s, { t: 'build', building: 'Apothecary' })).toBe(true); // needs the Tailor (D-1103 point 1208: the Shrine follows the Work Yard now)
    build(s, 'Tailor');
    build(s, 'Apothecary');
  });
  it('B5: Build gives the first Job slot and the one starting good; other yields are tiered upgrades', () => {
    const s = rich();
    build(s, 'Mine'); build(s, 'Smithy'); // D-1136: the Smithy's research follows the Mine (its first input, ore)
    expect(s.base.buildings.Smithy!.jobs[0]!.slots).toBe(1);
    expect(s.base.buildings.Smithy!.tiles).toEqual(['iron/ore+wood', 'iron/ore+wood']); // D-0549, D-0555: P.base.tile.start (2) tiles, painted with its starting good (D-1136: BLD's iron)
    expect(s.base.buildings.Farm!.tiles).toEqual(['vegetables', 'vegetables']);
    const ys = treeOf('Farm').filter(n => n.kind === 'yield');
    expect(ys.map(n => [n.good, n.tier])).toEqual([['grain', 1], ['flax', 1], ['fruit', 1], ['flowers', 1], ['smokeleaf', 1]]); // D-1136: the whole Farm is T1 (point 567)
  });
  it('D-0349: building the Inn includes its Recruiter slot at T1; D-1103 point 1251: a second at T3', () => {
    const s = rich(), inn = s.base.buildings.Inn!, m = s.roster.mercs.find(m => m.skills.Leadership)!;
    expect(inn.tier).toBe(1);
    expect(inn.jobs[0]!.slots).toBe(1);
    expect(treeOf('Inn').filter(n => n.kind === 'slot').map(n => [n.tier, n.max])).toEqual([[3, 1]]);
    run(s, { t: 'assign', building: 'Inn', job: 0, unit: m.id });
    week(s);
    expect(s.base.output.Inn).toBeGreaterThan(0);
  });
  it.skip('B6: unlimited Jobs buy slots without cap, each costlier; capped Jobs stop at their max', () => {
    const s = rich();
    const slot = treeOf('Farm').find(n => n.kind === 'slot')!;
    expect(slot.max).toBeNull();
    let last = 0;
    for (let i = 0; i < 6; i++) {
      const c = nodeCost('Farm', slot, s.base.buildings.Farm!.nodes[slot.id] ?? 0);
      expect(c.gold).toBeGreaterThan(last);
      last = c.gold;
      run(s, { t: 'buy', building: 'Farm', node: slot.id });
    }
    expect(s.base.buildings.Farm!.jobs[0]!.slots).toBe(7);
    build(s, 'Common Room'); // D-1015: Entertainer max 2, the second slot at T2
    run(s, { t: 'buy', building: 'Common Room', node: 't2' });
    run(s, { t: 'buy', building: 'Common Room', node: 'slot0' });
    expect(s.base.buildings['Common Room']!.jobs[0]!.slots).toBe(2);
    expect(refused(s, { t: 'buy', building: 'Common Room', node: 'slot0' })).toBe(true);
  });
  it('D-1019, D-1103 point 1014: a War Room tier step raises the quest budget (a merc\'s WP on a quest = BASE WP at its level x rowPay: the row\'s Effectiveness target x (1 + the War Room\'s) / (1 + the row\'s tier steps))', () => {
    const s = rich();
    expect(questWp(s, 5)).toBeCloseTo((P.base.wpBase + P.quest.wpPerLevel * 4) * rowPay(5, 0));
    const before = questBudget(s, 2, 'easy', questWp(s, 5));
    run(s, { t: 'buy', building: 'War Room', node: 't2' });
    week(s);
    const eff = buildingOutput(s, 'War Room') - 1;
    expect(eff).toBeGreaterThan(0);
    expect(questWp(s, 5)).toBeCloseTo((P.base.wpBase + P.quest.wpPerLevel * 4) * rowPay(5, eff));
    expect(questBudget(s, 2, 'easy', questWp(s, 5))).toBeGreaterThan(before);
  });
  it('B7, B8: a Job building without a worker makes nothing; the War Room, Dormitory and Yard run without one', () => {
    const s = rich();
    week(s);
    expect(s.base.output.Farm).toBe(0);
    expect(s.base.flows.vegetables?.made ?? 0).toBe(0); // (the Food ration still draws vegetables, D-0451)
    expect(buildingOutput(s, 'War Room')).toBe(1);
    expect(buildingOutput(s, 'Dormitory')).toBe(0); // D-1136: the Dormitory has a Job now (the Maid, point 542): unstaffed it makes no work, as a Mess Hall
    expect(s.base.buildings.Dormitory!.eff).toBeGreaterThan(0); // and still serves Quarters, built and lit (D-0495)
    build(s, 'Prison');
    build(s, 'Training Pit'); // D-1103 point 1225: the Torture Chamber follows the Pit
    build(s, 'Torture Chamber'); // D-1063: the Captive Yard comes after it
    build(s, 'Captive Yard');
    week(s);
    expect(buildingOutput(s, 'Captive Yard')).toBe(1);
  });
  it('B8 / P2: the Library opens Prestige and research once built, unstaffed', () => {
    const s = newGame({ seed: 1 });
    s.base.prestige.held = 100; s.gold = 1000; s.stock.wood = 100;
    expect(refused(s, { t: 'build', building: 'Mess Hall' })).toBe(true); // D-1192: its Prestige needs the Library
    run(s, { t: 'build', building: 'Library' });
    run(s, { t: 'build', building: 'Mess Hall' });
  });
  it('B33: a specific or battle skill Job takes only holders; a common-skill Job takes anyone', () => {
    const s = rich(), [a, b] = s.roster.mercs;
    plain(a!); plain(b!, { Cooking: 1 });
    delete a!.skills.Cooking;
    build(s, 'Mess Hall');
    expect(refused(s, { t: 'assign', unit: a!.id, building: 'Mess Hall', job: 0 })).toBe(true);
    run(s, { t: 'assign', unit: b!.id, building: 'Mess Hall', job: 0 });
    run(s, { t: 'assign', unit: a!.id, building: 'Farm', job: 0 });
    build(s, 'Mine'); build(s, 'Mage Tower'); // D-1103 point 1169: the Mage Tower follows the Work Yard (was the Mine, point 1132)
    delete a!.skills.Magic; // D-0574: the Mage Tower's Mage needs the Magic class
    expect(refused(s, { t: 'assign', unit: a!.id, building: 'Mage Tower', job: 0 })).toBe(true);
    delete a!.skills.Athletics; // a common skill: anyone, even without the entry
    run(s, { t: 'assign', unit: a!.id, building: 'Work Yard', job: 0 });
  });
});

describe('work and production (B9–B14, B28)', () => {
  it.skip('B10: output = Σ[W × (1 + worker mods)] × (1 + building mods), W = 1 + 0.35(skill − 1)', () => {
    const s = rich(), [a, b] = s.roster.mercs.map(m => plain(m, { Nature: 5 }));
    a!.traits.push({ kind: 'personality', name: 'Diligent' });
    a!.attrs.INT = 130; // Nature's attribute: D-0325, level 5 works at 5 × 1.15 = 5.75, × 1.03 for INT's own 1% a point (D-0334)
    s.base.buildings.Farm!.tiles = Array(8).fill('vegetables'); // D-0549: tiles enough for all the work
    run(s, { t: 'buy', building: 'Farm', node: 'slot0' });
    run(s, { t: 'assign', unit: a!.id, building: 'Farm', job: 0 });
    run(s, { t: 'assign', unit: b!.id, building: 'Farm', job: 0 });
    week(s);
    const W = workW(5);
    expect(W).toBeCloseTo(2.4);
    expect(s.base.output.Farm).toBeCloseTo((workW(5 * (1 + 3 * P.roster.skillAttr) * (1 + 3 * P.roster.intSkill)) * (1 + P.base.diligentMod) + W));
  });
  it('B9: a merc on the quest produces nothing that week and keeps its slot', () => {
    const s = rich(), m = plain(s.roster.mercs[0]!, { Nature: 1 });
    run(s, { t: 'assign', unit: m.id, building: 'Farm', job: 0 });
    week(s, [m.id]);
    expect(s.base.output.Farm).toBe(0);
    expect(s.base.buildings.Farm!.jobs[0]!.workers).toEqual([m.id]);
    week(s);
    expect(s.base.output.Farm).toBeGreaterThan(0);
  });
  it('B11, D-0549: the work fills the tiles in grid order, a WP a tile; a tile with no hands idles', () => {
    const s = rich(), m = plain(s.roster.mercs[0]!, { Athletics: 9 }), wy = s.base.buildings['Work Yard']!;
    s.stock.water = P.base.seedUnits; // a raw gatherable's yield takes a seed (B13)
    run(s, { t: 'buy', building: 'Work Yard', node: 'yield:water' });
    run(s, { t: 'assign', unit: m.id, building: 'Work Yard', job: 0 });
    wy.tiles = [null, null, null]; // three tiles (D-0555 builds with two)
    run(s, { t: 'paint', building: 'Work Yard', tile: 0, good: 'water' });
    run(s, { t: 'paint', building: 'Work Yard', tile: 1, good: 'wood' });
    run(s, { t: 'paint', building: 'Work Yard', tile: 2, good: 'water' });
    s.stock.water = 0;
    week(s); // W 3.8 fills all three tiles (3 WP), the rest is unused: water 2 tiles, wood 1
    const out = s.base.output['Work Yard']!;
    expect(s.base.wp['Work Yard']!.base).toBeCloseTo(3);
    expect(s.base.flows.water!.made).toBeCloseTo((2 * out) / 3 / unitWork('water'));
    expect(s.base.flows.wood!.made).toBeCloseTo(out / 3 / unitWork('wood'));
    wy.tiles = ['wood', null, 'wood'];
    week(s);
    expect(s.base.flows.water?.made ?? 0).toBe(0); // no water tile, no water
    expect(refused(s, { t: 'paint', building: 'Work Yard', tile: 3, good: 'wood' })).toBe(true); // tiles 1 to 3
    expect(refused(s, { t: 'paint', building: 'Work Yard', tile: 0, good: 'iron' })).toBe(true); // not made here
  });
  it('D-0324, D-0549: a tile whose good is at its target is skipped and its work moves on', () => {
    const s = rich(), m = plain(s.roster.mercs[0]!, { Athletics: 9 }), wy = s.base.buildings['Work Yard']!;
    s.stock.water = P.base.seedUnits;
    run(s, { t: 'buy', building: 'Work Yard', node: 'yield:water' });
    run(s, { t: 'assign', unit: m.id, building: 'Work Yard', job: 0 });
    wy.tiles = ['water', 'water', 'wood', 'wood', 'wood'];
    s.stock.wood = 0; s.stock.water = 0;
    run(s, { t: 'makeUntil', building: 'Work Yard', good: 'water', n: 1 });
    week(s); // water stops at 1; the rest of the work goes to the wood tiles (no target); then the Drink ration takes some (D-0451)
    expect(s.base.flows.water!.made).toBeCloseTo(1);
    expect(s.base.flows.wood!.made).toBeCloseTo((s.base.output['Work Yard']! - unitWork('water')) / unitWork('wood'));
    run(s, { t: 'makeUntil', building: 'Work Yard', good: 'wood', n: Math.floor(s.stock.wood!) });
    run(s, { t: 'makeUntil', building: 'Work Yard', good: 'water', n: Math.floor(s.stock.water!) });
    week(s); // both at their targets: nothing is made
    expect(s.base.flows.wood?.made ?? 0).toBeCloseTo(0);
    expect(s.base.flows.water?.made ?? 0).toBeCloseTo(0);
    run(s, { t: 'makeUntil', building: 'Work Yard', good: 'wood', n: null });
    week(s); // cleared: wood is made again, water still held at its target
    expect(s.base.flows.wood!.made).toBeGreaterThan(0);
    expect(s.base.flows.water?.made ?? 0).toBeCloseTo(0);
    expect(refused(s, { t: 'makeUntil', building: 'Work Yard', good: 'iron', n: 5 })).toBe(true);
    expect(refused(s, { t: 'makeUntil', building: 'Work Yard', good: 'wood', n: -1 })).toBe(true);
  });
  it('D-0324: the Building card lists "make until" (raise a step) on each good it makes and "clear" once a target is set', () => {
    const s = rich();
    s.screen = { name: 'building', id: 'Work Yard' };
    const mk = baseChoices(s).filter(c => c.cmd.t === 'makeUntil');
    expect(mk.length).toBe(1); // wood (water is a yield not bought)
    const wood = mk.find(c => (c.cmd as { good: string }).good === 'wood')!;
    expect((wood.cmd as { n: number }).n).toBeGreaterThan(s.stock.wood!);
    run(s, wood.cmd as BaseCommand);
    expect(baseChoices(s).some(c => c.cmd.t === 'makeUntil' && (c.cmd as { n: number | null }).n === null)).toBe(true);
  });
  it.skip('D-0346: a Job\'s skill works at its level × (1 + 5% a point of its attribute from 10), in W and the assign preview', () => {
    const s = rich(), m = plain(s.roster.mercs[0]!, { Athletics: 5 });
    m.attrs.CON = 120; // Athletics' attribute (D-0298), +10% at CON 12 (D-0346)
    expect(effLevel(m, 'Athletics')).toBeCloseTo(5.5);
    run(s, { t: 'assign', unit: m.id, building: 'Work Yard', job: 0 });
    s.base.buildings['Work Yard']!.tiles = ['wood', 'wood', 'wood']; // enough tiles for the work (D-0555 builds with two)
    week(s);
    expect(s.base.output['Work Yard']).toBeCloseTo(workW(5.5) * (1 + buildingMods(s, s.base.buildings['Work Yard']!, activeNodes(s, s.base.buildings['Work Yard']!), 0)));
    m.attrs.CON = 80; // below 10 lowers it the same way
    expect(effLevel(m, 'Athletics')).toBeCloseTo(4.5);
    // D-0332: a combat skill reads its attribute the same way (Melee: STR)
    m.skills.Melee = { star: 2, level: 5, xp: 0 };
    m.attrs.STR = 150;
    expect(effLevel(m, 'Melee')).toBeCloseTo(5 * (1 + 5 * P.roster.skillAttr));
  });
  it('B12: making a unit consumes its recipe; a good whose inputs are missing is not made', () => {
    const s = rich(), m = plain(s.roster.mercs[0]!, { Tailoring: 3 });
    build(s, 'Tailor');
    run(s, { t: 'assign', unit: m.id, building: 'Tailor', job: 0 });
    s.stock.flax = 0;
    week(s);
    expect(s.base.flows.linen?.made ?? 0).toBe(0); // (the Clothing ration still draws linen, D-0451)
    s.stock.flax = 10;
    week(s);
    const made = s.base.flows.linen!.made;
    expect(made).toBeGreaterThan(0);
    expect(s.base.flows.flax!.used).toBeCloseTo(made * inputUnits('linen', ['flax'], 'flax')); // D-0915 (E-0368): an input at the recipe's share
  });
  it('B13: a raw gatherable\'s yield upgrade of tier 2 or above costs some of that good; a workshop recipe and a tier-1 good do not (D-0644)', () => {
    const grain = nodeCost('Farm', treeOf('Farm').find(n => n.id === 'yield:grain')!, 0);
    expect(grain.seed).toEqual({ good: 'grain', units: P.base.seedUnits });
    expect(nodeCost('Tailor', treeOf('Tailor').find(n => n.id === 'yield:leather')!, 0).seed).toBeNull();
    // D-0644: the first water (and flax) never costs itself: a base at zero water can always start it
    expect(nodeCost('Work Yard', treeOf('Work Yard').find(n => n.id === 'yield:water')!, 0).seed).toBeNull();
    expect(nodeCost('Farm', treeOf('Farm').find(n => n.id === 'yield:flax')!, 0).seed).toBeNull();
    const s = rich();
    run(s, { t: 'buy', building: 'Farm', node: 't2' });
    const g0 = s.gold;
    s.gold = 0; // no grain and no gold for it
    expect(refused(s, { t: 'buy', building: 'Farm', node: 'yield:grain' })).toBe(true);
    s.gold = g0;
    s.stock.grain = P.base.seedUnits; // D-1103 point 977: the seed is 8 units now (was 3)
    run(s, { t: 'buy', building: 'Farm', node: 'yield:grain' });
    expect(s.stock.grain).toBe(0);
    expect(g0 - s.gold).toBe(grain.gold);
    // D-1103 point 617 ("game should not autobuy missing resoures when upgrading"): a seed the stock lacks is short, never bought in
    // gold (it was paid at the Market price): refused with all the gold in the world, nothing spent
    const t = rich();
    run(t, { t: 'buy', building: 'Farm', node: 't2' });
    const before = t.gold;
    t.stock.grain = 1;
    expect(refused(t, { t: 'buy', building: 'Farm', node: 'yield:grain' })).toBe(true);
    expect(t.gold).toBe(before);
    expect(t.stock.grain).toBe(1);
    expect(shortOf(t, grain)).toEqual([`${P.base.seedUnits - 1} grain (the seed)`]); // D-1103 point 977: seedUnits 8 (was 3)
  });
  it('D-0644: a new game at zero water can buy the water yield with what it starts with', () => {
    const s = newGame({ seed: 3 });
    s.phase = 'plan'; s.stock.water = 0;
    run(s, { t: 'build', building: 'Library' });
    s.base.prestige.held = Math.max(s.base.prestige.held, 5);
    const wood = s.stock.wood!, gold = s.gold;
    run(s, { t: 'buy', building: 'Work Yard', node: 'yield:water' });
    expect(s.base.buildings['Work Yard']!.nodes['yield:water']).toBe(1);
    expect(s.stock.water).toBe(0);
    expect(gold - s.gold).toBe(P.base.cost.half![0]![1]); // D-1165: a yield is a T1 purchase
    expect(wood - s.stock.wood!).toBeGreaterThan(0);
  });
  it('B14: toggles exist only from tier 2, take goods of their tier or lower, and do not run uncovered', () => {
    for (const b of LEDGER.buildings) for (const u of b.upgrades) if (u.kind === 'toggle') {
      expect(u.tier).toBeGreaterThanOrEqual(2);
      for (const g of u.consumes) expect(GOODS[g]!.tier, `${b.name} ${u.name} ${g}`).toBeLessThanOrEqual(u.tier);
    }
    const s = rich(), m = plain(s.roster.mercs[0]!, { Nature: 5 });
    run(s, { t: 'assign', unit: m.id, building: 'Farm', job: 0 });
    run(s, { t: 'buy', building: 'Farm', node: 't2' });
    run(s, { t: 'buy', building: 'Farm', node: 'toggle:Fertilizing' }); // D-1136: the Farm's T2 toggle (DEFAULT)
    s.stock.fertilizer = 0;
    const ev = week(s);
    expect(ev.some(e => e.t === 'shortage' && /Fertilizing did not run/.test(e.text))).toBe(true);
    const off = s.base.output.Farm!;
    s.stock.fertilizer = 10;
    week(s);
    // D-1024: the toggle adds the Effectiveness it shows (twice its net: +50% at its first step) ...
    expect(toggleShown(2)).toBeCloseTo(2 * P.base.toggleNet[0]!); // D-1179: net 27.5% at its first step (was 25%), shown twice
    expect(s.base.output.Farm! / off).toBeCloseTo((1 + P.base.tierStepMod + toggleShown(2)) / (1 + P.base.tierStepMod));
    // ... and draws goods worth its net of the base work, never x the Effectiveness (the Drink ration takes the rest of `used`), on the work the Farm's tiles take (D-0800)
    expect(s.base.flows.fertilizer!.drawn).toBeCloseTo((P.base.toggleNet[0]! * Math.min(workW(5), s.base.buildings.Farm!.tiles.filter(Boolean).length)) / goodValue('fertilizer'));
  });
  it('B28: grid position never changes a number', () => {
    const play = (flip: boolean): GameState => {
      const s = rich(), [a, b] = s.roster.mercs.map(m => plain(m, { Nature: 3, Athletics: 3 }));
      run(s, { t: 'assign', unit: a!.id, building: 'Farm', job: 0 });
      run(s, { t: 'assign', unit: b!.id, building: 'Work Yard', job: 0 });
      if (flip) { const h = s.base.hold.slots, g = [0, 1, 2, 3, 4].map(c => h[`${c},0`]!); g.forEach((v, c) => { h[`${4 - c},0`] = v; }); } // D-1200: the ground floor reversed
      week(s);
      return s;
    };
    expect(play(true).stock).toEqual(play(false).stock);
  });
});

describe('Morale and Terror (B21–B26)', () => {
  function fed(): { s: GameState; ms: Merc[] } {
    const s = rich(), ms = s.roster.mercs.map(m => plain(m, { Cooking: 1 }));
    build(s, 'Mess Hall');
    run(s, { t: 'assign', unit: ms[0]!.id, building: 'Mess Hall', job: 0 });
    s.stock.vegetables = 100; s.stock.linen = 100; s.stock.herbs = 100; s.stock.water = 100; // D-1046: the opening has no linen, no herbs; D-1049: little water
    return { s, ms };
  }
  it('B21: mercs start with no needs; a need opens only through research of its core building', () => {
    const s = newGame({ seed: 2 });
    expect(s.base.research.filter(r => ['Mess Hall', 'Tavern', 'Bathhouse', 'Laundry', 'Infirmary', 'Common Room'].includes(r))).toEqual([]);
    week(s);
    for (const m of s.roster.mercs) expect(m.needs).toEqual({ Quarters: 0 }); // D-1136: the starting Dormitory serves Quarters, with no hides yet (point 531)
  });
  it('B22, B25, D-0495: Food Morale comes from the goods once the Mess Hall stands, a worker adds its service points; zero Food gives the penalty, other needs none', () => {
    const { s, ms } = fed();
    s.stock.hides = 0; // rich()'s hides (the Halls T2 step's, D-1103 points 619, 622) would serve Quarters: Food alone here
    week(s);
    const f = itemPoints('Food', 1) + servicePoints(s, 'Mess Hall');
    for (const m of ms) expect(m.morale).toBeCloseTo(f - unmetPenaltyOf('Clothing', m.level));
    run(s, { t: 'unassign', unit: ms[0]!.id });
    week(s);
    for (const m of ms) expect(m.morale).toBeCloseTo(itemPoints('Food', 1) - unmetPenaltyOf('Clothing', m.level)); // unstaffed: the goods alone (D-0490, D-0492), no service points
    expect(s.stock.vegetables).toBeCloseTo(100 - 2 * ms.length * itemDrawShare('Food', 'vegetables', 1));
    s.stock.vegetables = 0; week(s);
    for (const m of ms) expect(m.morale).toBeCloseTo(-unmetPenaltyOf('Food', m.level) - unmetPenaltyOf('Clothing', m.level)); // neither Food nor Clothing served
  });
  it('B23, D-0927: each item draws its own tier\'s X whatever else is on; a new good raises Morale and adds only its own draw', () => {
    const { s, ms } = fed();
    run(s, { t: 'buy', building: 'Mess Hall', node: 't2' });
    run(s, { t: 'buy', building: 'Mess Hall', node: 'toggle:Meat' });
    s.stock.meat = 100;
    week(s);
    // D-0791, D-0927: each item draws its tier's X over its good's value, the vegetables as much as before the meat came on
    expect(s.stock.vegetables).toBeCloseTo(100 - ms.length * itemDrawShare('Food', 'vegetables', 1));
    expect(s.stock.meat).toBeCloseTo(100 - ms.length * itemDrawShare('Food', 'meat', 2));
    expect(ms[1]!.needs.Food).toBeCloseTo((itemPoints('Food', 1) + itemPoints('Food', 2)) + servicePoints(s, 'Mess Hall'));
  });
  it.skip('P8, D-0292: a dimmed upgrade scales only what it unlocked; at 0% it goes dark as Disable does, and its building keeps serving', () => {
    // a squad away took the Library's Scribe, 42 short dimmed a Mess Hall: Tier 3 to 0%, and that switched the whole Mess Hall
    // off: no Food, every merc's Morale to about 0 (seed 3, week 31). The research's own unlocks must keep running.
    const at = (short: (e: Record<string, { cost: number; id: string }>) => number, disable?: string): { food: number; eff: number; act: Record<string, number>; morale: number } => {
      const { s, ms } = fed();
      run(s, { t: 'buy', building: 'Mess Hall', node: 't2' });
      run(s, { t: 'buy', building: 'Mess Hall', node: 'toggle:Meat' });
      s.stock.meat = 100;
      const e = Object.fromEntries(s.base.prestige.entries.filter(x => x.building === 'Mess Hall').map(x => [x.node ?? 'research', x]));
      if (disable) run(s, { t: 'disable', entry: e[disable]!.id });
      s.base.prestige.held = prestigeInUse(s) - short(e);
      applyEff(s);
      const ev: GameEvent[] = [];
      runHomeWork(s, [], ev); consumeNeeds(s, ev); setMorale(s, ev);
      const mh = s.base.buildings['Mess Hall']!;
      return { food: ms[1]!.needs.Food ?? 0, eff: mh.eff, act: activeNodes(s, mh), morale: ms[1]!.morale };
    };
    const T1 = itemPoints('Food', 1), T2 = itemPoints('Food', 2);
    const full = at(() => 0), half = at(e => e['toggle:Meat']!.cost / 2), none = at(e => e['toggle:Meat']!.cost);
    const offed = at(() => 0, 'toggle:Meat'), t2gone = at(e => e['toggle:Meat']!.cost + e.t2!.cost);
    for (const r of [full, half, none, offed, t2gone]) {
      expect(r.eff).toBe(1); // the research entry is whole: the building runs and serves
      expect(r.morale).toBeGreaterThan(0); // Food served: no penalty
    }
    const service = (r: typeof full): number => r.food - (r === full ? T1 + T2 : r === half ? T1 + T2 / 2 : T1);
    expect(service(full)).toBeGreaterThan(0);
    expect(service(half)).toBeCloseTo(service(full)); // the Meat item counts for its half
    expect(none.act['toggle:Meat']).toBeUndefined(); // dark at 0%
    expect(none.food).toBeCloseTo(offed.food); // 0% is Disable
    expect(t2gone.act.t2).toBeUndefined();
    expect(service(t2gone)).toBeGreaterThan(0); // tier 1 serves on, without the tier step's mod
    expect(t2gone.food).toBeLessThan(none.food);
    expect(none.food).toBeLessThan(half.food);
    expect(half.food).toBeLessThan(full.food);
  });
  it('B24: unticking a good in a merc\'s access stops it consuming and scoring that good; its last Food good stays on (D-0450)', () => {
    const { s, ms } = fed();
    expect(refused(s, { t: 'access', unit: ms[1]!.id, good: 'vegetables', on: false })).toBe(true); // the last Food good
    run(s, { t: 'buy', building: 'Mess Hall', node: 't2' });
    run(s, { t: 'buy', building: 'Mess Hall', node: 'toggle:Meat' });
    s.stock.meat = 100;
    run(s, { t: 'access', unit: ms[1]!.id, good: 'vegetables', on: false });
    expect(refused(s, { t: 'access', unit: ms[1]!.id, good: 'meat', on: false })).toBe(true); // now meat is its last Food good
    week(s);
    const m1 = s.roster.mercs.find(x => x.id === ms[1]!.id)!; // `refused` restores the state into new objects
    expect(m1.needs.Food).toBeCloseTo(itemPoints('Food', 2) + servicePoints(s, 'Mess Hall')); // the Meat item alone
    const sm = itemDrawShare('Food', 'meat', 2); // D-0791
    expect(s.stock.vegetables).toBeCloseTo(100 - (ms.length - 1) * itemDrawShare('Food', 'vegetables', 1)); // D-0927: each item its own X
    expect(s.stock.meat).toBeCloseTo(100 - ms.length * sm);
  });
  it('shortage: a good the stock can\'t cover for everyone is shared out, each item counting for its part (base.md Open details, E-0043 r8b)', () => {
    const { s, ms } = fed();
    const full = ms.length * itemDrawShare('Food', 'vegetables', 1);
    s.stock.vegetables = full / 2;
    const ev = week(s);
    expect(ev.some(e => e.t === 'shortage' && e.good === 'vegetables' && /50%/.test(e.text))).toBe(true);
    expect(s.stock.vegetables).toBeCloseTo(0);
    const service = servicePoints(s, 'Mess Hall');
    for (const m of ms) expect(m.needs.Food).toBeCloseTo(itemPoints('Food', 1) * 0.5 + service, 1);
  });
  describe('D-0531, D-0927: an item with none in stock leaves the basket; the fed share is read on the stocked goods', () => {
    /** The Mess Hall serving vegetables, meat, soup and meal (four Food items; D-1136: the page's Food T2, was mushrooms, fish and fruit); then one consumption step with the fed shares. */
    const four = (stock: Record<string, number>, items = ['Meat', 'Soup', 'Meal']) => {
      const { s, ms } = fed();
      run(s, { t: 'buy', building: 'Mess Hall', node: 't2' });
      for (const i of items) run(s, { t: 'buy', building: 'Mess Hall', node: `toggle:${i}` });
      Object.assign(s.stock, { vegetables: 0, meat: 0, soup: 0, meal: 0 }, stock);
      const ev: GameEvent[] = [], f = noFed(), before = { ...s.stock };
      consumeNeeds(s, ev, f);
      const used = (g: string): number => (before[g] ?? 0) - (s.stock[g] ?? 0);
      return { s, ms, ev, f, used };
    };
    it('four Food items, only vegetables in stock: every merc eats its vegetables and is fed', () => {
      const r = four({ vegetables: 100 });
      for (const m of r.ms) expect(r.f.Food[m.id]).toBeCloseTo(1);
      expect(r.used('vegetables')).toBeCloseTo(r.ms.length * itemDrawShare('Food', 'vegetables', 1)); // D-0927: its own X, nothing moved onto it
      expect(r.ev.some(e => e.t === 'shortage' && e.good !== 'water')).toBe(false); // nothing is shared out thin: the out goods are not eaten
    });
    it('Morale: the served item scores as before and the out items score nothing (the same as a Mess Hall serving vegetables alone)', () => {
      const r = four({ vegetables: 100 }), alone = four({ vegetables: 100 }, []);
      for (const m of r.ms) expect(m.needs.Food).toBeCloseTo(alone.ms.find(x => x.id === m.id)!.needs.Food!);
      const all = four({ vegetables: 100, meat: 100, soup: 100, meal: 100 });
      for (const m of all.ms) expect(m.needs.Food!).toBeCloseTo(r.ms.find(x => x.id === m.id)!.needs.Food! + 3 * itemPoints('Food', 2) * all.s.base.buildings['Mess Hall']!.eff);
    });
    it('every Food good out: the need is out as before (fed 0, nothing drawn, the shortage named)', () => {
      const r = four({});
      for (const m of r.ms) expect(r.f.Food[m.id]).toBe(0);
      for (const g of ['vegetables', 'meat', 'soup', 'meal']) expect(r.used(g)).toBe(0);
      expect(r.ev.some(e => e.t === 'shortage' && e.good === 'vegetables' && /0%/.test(e.text))).toBe(true);
    });
    it('the stock draw adds up: a thin item is shared out, the out items draw nothing', () => {
      const k = four({ vegetables: 100 }).ms.length;
      const hv = k * itemDrawShare('Food', 'vegetables', 1), hm = k * itemDrawShare('Food', 'meat', 2); // D-0791, D-0927: each item its own X in its good's units
      const r = four({ vegetables: 100, meat: hm / 4 }); // soup and meal out; meat covers a quarter of its draw
      expect(r.used('vegetables')).toBeCloseTo(hv);
      expect(r.used('meat')).toBeCloseTo(hm / 4);
      expect(r.s.stock.meat).toBeCloseTo(0);
      expect(r.used('vegetables') + r.used('meat') + r.used('soup') + r.used('meal')).toBeCloseTo(hv + hm / 4);
      for (const m of r.ms) expect(r.f.Food[m.id]).toBeCloseTo((1 + 0.25) / 2);
      expect(r.ev.some(e => e.t === 'shortage' && e.good === 'meat' && /25%/.test(e.text))).toBe(true);
    });
  });
  it('B26: thralls have no needs of their own; Terror comes from Food, Discipline and Wellbeing goods (D-1063); a dread item draws its X like a merc\'s (D-0927)', () => {
    const s = rich(), c = plain(s.roster.mercs.pop()!);
    c.thrall = true;
    s.roster.thralls.push(c);
    build(s, 'Prison'); build(s, 'Torture Chamber'); build(s, 'Captive Yard'); build(s, 'Mess Hall');
    s.stock.water = 100; s.stock.vegetables = 100; s.stock.herbs = 0; s.stock.rags = 100; // D-1136: Wellbeing's T1 is herbs and rags
    week(s);
    expect(Object.keys(c.needs)).toEqual(['Wellbeing']); // D-0903: Food's and Discipline's tier-1 goods are drawn as a ration with no Thrall Mess or Discipline Yard, no Terror
    expect(c.needs.Wellbeing).toBeCloseTo(itemPoints('Wellbeing', 1)); // herbs out: one of the two items scores; no service (D-1063)
    expect(100 - s.stock.water!).toBeCloseTo(rationDraw('water', 'ThrallFood') + s.roster.mercs.length * rationDraw('water')); // the thrall's Food water as a ration (its tier-1 dread item, E-0378) and the mercs' Drink ration (D-0451)
    expect(needItems('Discipline').filter(i => i.tier === 1).map(i => i.goods)).toEqual([['wood'], ['flax']]); // D-1064
  });
  it.skip('Morale level gate: the level a score supports follows P.morale.forLevel', () => {
    expect(moraleLevelFor(0)).toBe(2);
    expect(moraleLevelFor(-2)).toBe(1);
    expect(moraleLevelFor(7.6)).toBe(9); // D-0936 (E-0368): the climbing requirement
    expect(moraleLevelFor(49.9)).toBe(13);
    expect(moraleLevelFor(219)).toBe(19);
    expect(moraleLevelFor(220)).toBe(20);
  });
});

describe('housing, relics, theme (B15–B17, B27)', () => {
  it('B27: each room adds its beds to max mercs (D-1200); housing has no Job, consumption or effectiveness node', () => {
    const s = rich(), free = freeRooms(s);
    run(s, { t: 'buy', building: 'Dormitory', node: 'room' });
    expect(freeRooms(s)).toBe(free + P.base.housing.beds);
    expect(treeOf('Dormitory').some(n => n.id === 'eff')).toBe(false);
    expect(JOBS.Prison).toEqual([]); // D-1136: the Prison is housing only; the Dormitory serves Quarters with its Maid (point 542)
    expect(JOBS.Dormitory!.map(j => j.name)).toEqual(['Maid']);
    while (s.base.buildings.Dormitory!.rooms.length < housingCapAt(1)) run(s, { t: 'buy', building: 'Dormitory', node: 'room' }); // the T1 max
    expect(refused(s, { t: 'buy', building: 'Dormitory', node: 'room' })).toBe(true);
    run(s, { t: 'buy', building: 'Dormitory', node: 't2' });
    run(s, { t: 'buy', building: 'Dormitory', node: 'room' });
  });
  it('B17: a theme changes only the theme fields; skill, slots and output stay; the Dormitory cannot be themed', () => {
    const s = rich(), m = plain(s.roster.mercs[0]!, { Nature: 4 });
    run(s, { t: 'assign', unit: m.id, building: 'Farm', job: 0 });
    week(s);
    const out = s.base.output.Farm, jobs = JSON.stringify(s.base.buildings.Farm!.jobs);
    run(s, { t: 'theme', building: 'Farm', text: 'a moonlit herb garden' });
    week(s);
    expect(s.base.output.Farm).toBe(out);
    expect(JSON.stringify(s.base.buildings.Farm!.jobs)).toBe(jobs);
    expect(s.base.buildings.Farm!.theme?.text).toBe('a moonlit herb garden');
    expect(refused(s, { t: 'theme', building: 'Dormitory', text: 'x' })).toBe(true);
  });
});

describe('the Infirmary: one injury a week, the worst first, for its fee (D-0671, D-1112)', () => {
  const setup = (level: number, injuries: number, doctor: boolean) => {
    const s = rich(), [doc, pat] = s.roster.mercs;
    plain(doc!, { Doctor: 9 }); plain(pat!);
    pat!.level = level;
    pat!.injuries = [newInjury('chest', 1, 1), newInjury('face', 2, 1), newInjury('arm', 1.5, 1)].slice(0, injuries);
    build(s, 'Infirmary'); openBeds(s.base.buildings.Infirmary!); // D-0799: the beds are an upgrade
    if (doctor) run(s, { t: 'assign', unit: doc!.id, building: 'Infirmary', job: 0 });
    run(s, { t: 'assign', unit: pat!.id, building: 'Infirmary', job: 1 });
    return { s, pat: pat!, fee: healFee(pat!) };
  };
  it('a Patient heals its worst injury a week, whole, and pays its fee; two injuries take two weeks; a healed merc leaves the bed', () => {
    const { s, pat, fee } = setup(4, 2, true);
    s.gold = 1000;
    expect(fee).toBe(injuryFee(2));
    const ev = week(s);
    expect(ev.filter(e => e.t === 'injury' && e.healed).map(e => (e as { injury: string }).injury)).toEqual(['Split Lip 2★']);
    expect(s.gold).toBe(1000 - fee);
    expect(pat.injuries.map(i => i.name)).toEqual(['Bruised Ribs']);
    expect(s.base.buildings.Infirmary!.jobs[1]!.workers).toEqual([pat.id]);
    week(s);
    expect(pat.injuries).toEqual([]);
    expect(s.gold).toBe(1000 - fee - injuryFee(1));
    expect(s.base.buildings.Infirmary!.jobs[1]!.workers).toEqual([]);
  });
  it('one injury a week even with three', () => {
    const { s, pat } = setup(2, 3, true);
    week(s);
    expect(pat.injuries).toHaveLength(2);
  });
  it('short of the fee the injury waits in the bed and heals the first week the fee is paid', () => {
    const { s, pat, fee } = setup(4, 1, true);
    s.gold = fee - 1;
    const ev = week(s);
    expect(s.gold).toBe(fee - 1);
    expect(pat.injuries).toHaveLength(1);
    expect(s.base.buildings.Infirmary!.jobs[1]!.workers).toEqual([pat.id]);
    expect(ev.find(e => e.t === 'injury')).toMatchObject({ healed: false, short: 1, fee, text: expect.stringContaining('ready to heal: 1 gold short') });
    s.gold = fee + 5;
    const ev2 = week(s);
    expect(s.gold).toBe(5);
    expect(pat.injuries).toEqual([]);
    expect(ev2.find(e => e.t === 'injury')).toMatchObject({ healed: true, fee, text: expect.stringContaining(`treatment ${fee} gold`) });
  });
  it('no Doctor is needed, and the Doctor changes neither the speed nor the fee', () => {
    const a = setup(5, 1, false), b = setup(5, 1, true);
    a.s.gold = b.s.gold = 1000;
    week(a.s); week(b.s);
    expect(a.pat.injuries).toEqual([]);
    expect(b.pat.injuries).toEqual([]);
    expect(a.s.gold).toBe(1000 - a.fee);
    expect(b.s.gold).toBe(1000 - b.fee);
  });
});

describe('Prestige and research (prestige.md P1–P26)', () => {
  it('P1, P16: held is a level recomputed each week; the opening holds P.prestige.perBuilding per building', () => {
    const s = newGame({ seed: 1 });
    expect(s.base.prestige.held).toBe(3 * P.prestige.perBuilding);
    week(s); week(s);
    expect(s.base.prestige.held).toBe(3 * P.prestige.perBuilding);
    expect(Object.keys(s.base.buildings).sort()).toEqual(['Dormitory', 'War Room', 'Work Yard']);
  });
  it('P3, P4, D-1192: a building\'s research is no buy of its own (it comes with its build); a node needs its parent', () => {
    const s = rich(), gold = s.gold;
    expect(refused(s, { t: 'research', building: 'Prison' })).toBe(true);
    expect(s.gold).toBe(gold);
    expect(refused(s, { t: 'build', building: 'Apothecary' })).toBe(true); // needs the Tailor (D-1103 point 1208: the Shrine follows the Work Yard now)
    build(s, 'Tailor');
    build(s, 'Apothecary');
  });
  it.skip('P6: research and upgrades need free Prestige', () => {
    const s = rich();
    s.base.prestige.held = prestigeInUse(s) + 2;
    expect(prestigeFree(s)).toBe(2);
    expect(refused(s, { t: 'research', building: 'Mess Hall' })).toBe(true);
    expect(refused(s, { t: 'buy', building: 'Farm', node: 't2' })).toBe(true);
    s.stock.flax = 10; // its seed (D-0305)
    run(s, { t: 'buy', building: 'Farm', node: 'yield:flax' });
  });
  it('P8, P9: the newest entry dims in proportion to the shortfall; past its cost the rest carries back', () => {
    const s = rich();
    const baseline = prestigeInUse(s);
    const cM = P.prestige.purchase[0]!, cT = cM; // one Prestige price a tier (balance-numbers.md "Time")
    build(s, 'Mess Hall'); build(s, 'Tavern');
    s.base.prestige.held = baseline + cM / 2; // cT + cM / 2 short: Tavern to 0%, Mess Hall at half (D-1049: a T1 purchase may hold 1)
    applyEff(s);
    const [a, b] = s.base.prestige.entries.filter(e => ['Mess Hall', 'Tavern'].includes(e.building));
    expect(b!.eff).toBe(0);
    expect(a!.eff).toBeCloseTo(0.5);
    expect(s.base.buildings.Tavern!.eff).toBe(0);
    s.base.prestige.held = baseline + cM + cT / 2; // half the Tavern short
    applyEff(s);
    expect(s.base.buildings.Tavern!.eff).toBeCloseTo(0.5);
    expect(s.base.prestige.entries[0]!.eff).toBe(1);
  });
  it('P8: 6 short on a 30 entry leaves it at 80%', () => {
    const e = (cost: number) => ({ id: '', kind: 'upgrade' as const, building: '', node: null, label: '', cost, disabled: false, eff: 1, week: 1 });
    expect(entryEffs([e(10), e(30)], 34)).toEqual([1, 0.8]);
    expect(entryEffs([e(10), e(30)], 5)).toEqual([0.5, 0]);
  });
  it('D-1103 point 1037: short, a Prestige building\'s entries cost nothing and never dim; the rest carries the shortfall', () => {
    const e = (cost: number, building = '') => ({ id: '', kind: 'upgrade' as const, building, node: null, label: '', cost, disabled: false, eff: 1, week: 1 });
    // a Library entry newest: it would have dimmed first; now it runs at full and the shortfall counts without it
    expect(entryEffs([e(10), e(30), e(20, 'Library')], 34)).toEqual([1, 0.8, 1]); // 40 that can dim, 6 short: the Library's 20 counts for nothing
    expect(entryEffs([e(10), e(30), e(20, 'Library')], 45)).toEqual([1, 1, 1]);   // 60 in use over 45 held, but the 40 that can dim fit
    expect(entryEffs([e(20, 'Museum'), e(10), e(30)], 5)).toEqual([1, 0.5, 0]);
    expect(entryEffs([e(10), e(20, 'Library')], 50)).toEqual([1, 1]);            // within: as before
  });
  it('P10, P11, P12: Disable frees Prestige and darkens the subtree, no refund; Enable re-holds it as the newest', () => {
    const s = rich(), m = plain(s.roster.mercs[0]!, { Nature: 3 });
    run(s, { t: 'assign', unit: m.id, building: 'Farm', job: 0 });
    run(s, { t: 'buy', building: 'Farm', node: 't2' });
    run(s, { t: 'buy', building: 'Farm', node: 'toggle:Fertilizing' }); // D-1136: the Farm's T2 toggle
    s.stock.flax = 10; // its seed (D-0305)
    run(s, { t: 'buy', building: 'Farm', node: 'yield:flax' });
    const t2 = s.base.prestige.entries.find(e => e.node === 't2')!, inUse = prestigeInUse(s), gold = s.gold;
    run(s, { t: 'disable', entry: t2.id });
    expect(prestigeInUse(s)).toBe(inUse - t2.cost);
    expect(s.gold).toBe(gold);
    const act = activeNodes(s, s.base.buildings.Farm!);
    expect(act.t2).toBeUndefined();
    expect(act['toggle:Fertilizing']).toBeUndefined(); // after t2 in the tree: dark
    expect(act['yield:flax']).toBe(1); // under Build, not t2: lit
    expect(s.base.buildings.Farm!.tier).toBe(2); // stays built
    run(s, { t: 'enable', entry: t2.id });
    expect(s.gold).toBe(gold);
    expect(s.base.prestige.entries.at(-1)!.id).toBe(t2.id);
    expect(activeNodes(s, s.base.buildings.Farm!)['toggle:Fertilizing']).toBe(1);
    build(s, 'Mess Hall');
    run(s, { t: 'disable', entry: s.base.prestige.entries.find(e => e.building === 'Mess Hall')!.id });
    expect(s.base.buildings['Mess Hall']!.eff).toBe(0); // disabled research darkens its building
  });
  it('P11: disabling a tier darkens the slot copies that opened at it', () => {
    const s = rich();
    build(s, 'Smithy'); // Smith copies open at T1 T1 T1 T2 T2 T3 (D-1066: P.base.slotCopyTiers); D-1103 point 1267: a Captives building's tiers hold no Prestige, so no entry to disable
    s.gold = 1e6;
    for (const t of ['t2', 't3']) run(s, { t: 'buy', building: 'Smithy', node: t });
    for (let i = 0; i < 6; i++) run(s, { t: 'buy', building: 'Smithy', node: 'slot0' });
    const cr = s.base.buildings['Smithy']!;
    expect(activeNodes(s, cr).slot0).toBe(6);
    run(s, { t: 'disable', entry: s.base.prestige.entries.find(e => e.building === 'Smithy' && e.node === 't3')!.id });
    expect(activeNodes(s, cr).slot0).toBe(5);
    run(s, { t: 'disable', entry: s.base.prestige.entries.find(e => e.building === 'Smithy' && e.node === 't2')!.id });
    expect(activeNodes(s, cr).slot0).toBe(3);
  });
  it.skip('P13: repeatable nodes buy up to max and cost only the next copy (D-0809 point 3: a room has no max, the price past the cap is the cap)', () => {
    const s = rich(), room = treeOf('Dormitory').find(n => n.id === 'room')!;
    expect(room.max).toBeNull();
    expect(room.copyTiers).toHaveLength(P.base.housing.band * 4 - 1);
    const c0 = nodeCost('Dormitory', room, 0), c1 = nodeCost('Dormitory', room, 1);
    expect(c1.prestige).toBe(P.prestige.roomPrestige); expect(c0.prestige).toBe(P.prestige.roomPrestige); // E-0357 (D-0854): a room holds a flat P.prestige.roomPrestige (0), not 1 + copies
    expect(c1.gold).toBeGreaterThan(c0.gold);
    run(s, { t: 'buy', building: 'Dormitory', node: 'room' });
    expect(s.base.buildings.Dormitory!.nodes.room).toBe(1);
  });
  it('P14: a research holds its tier\'s one Prestige price (its building\'s build tier), with no ramp', () => {
    const s = rich();
    expect(researchCost(s, 'Tavern')).toBe(P.prestige.purchase[0]);
    build(s, 'Laundry');
    expect(researchCost(s, 'Tavern')).toBe(P.prestige.purchase[0]);
    expect(researchCost(s, 'Mess Hall')).toBe(researchCost(s, 'Tavern'));
    expect(researchCost(s, 'Mage Tower')).toBe(P.prestige.purchase[0]); // a tier-1 building (D-1103 point 1132: the Mage Tower opens at T1)
  });
  it('P15, P17: research edges match the section table', () => {
    const parent = (id: string) => RESEARCH.sections.flatMap(s => s.nodes).find(n => n.id === id)!.parents;
    for (const n of ['Mess Hall', 'Tavern', 'Bathhouse']) expect(parent(n)).toEqual(['Dormitory']);
    for (const n of ['Laundry', 'Infirmary', 'Common Room']) expect([...parent(n)].sort()).toEqual(['Bathhouse', 'Mess Hall', 'Tavern']); // D-1103 point 1029: behind the three mandatory needs, all of them
    expect(parent('Shrine')).toEqual(['Work Yard']); // D-1103 point 1208
    expect(parent('Mage Tower')).toEqual(['Work Yard']); // D-1103 point 1169
    expect(parent('Training Pit')).toEqual(['Prison']);
    expect(parent('Training Ground')).toEqual(['Inn']);
    expect(parent('Colosseum')).toEqual(['Library']);
    // the whole section table (prestige.md "Section edges")
    const EDGES: Record<string, string[]> = {
      Prison: ['Training Pit'], 'Training Pit': ['Torture Chamber'], 'Torture Chamber': ['Captive Yard', 'Thrall Mess', 'Discipline Yard'], // D-1063; D-1103 point 1225: the Pit, then the Chamber, then the needs
      Farm: ['Tailor', 'Kitchen', 'Brewery', 'Pasture', 'Alchemy Lab', 'Scriptorium'], Scriptorium: ['Atelier'], // D-1136: the new workshops
      'Work Yard': ['Hunter\'s Lodge', 'Mage Tower', 'Shrine', 'Workshop', 'Mine'], Mine: ['Smithy'], // D-1136: the Smithy follows the Mine (ore); D-1103 point 1169: the Mage Tower the Work Yard (stone)
      Library: ['Garden', 'Guild Hall', 'Museum', 'Tournament Grounds', 'Salon', 'Zoo', 'Colosseum'], 'War Room': ['Market'], Inn: ['Training Ground'],
    };
    for (const [p, kids] of Object.entries(EDGES)) for (const k of kids) expect(parent(k), k).toEqual([p]);
    const roots = RESEARCH.sections.flatMap(x => x.nodes).filter(n => !n.parents.length).map(n => n.id).sort();
    expect(roots).toEqual(['Contracts Office', 'Dormitory', 'Farm', 'Inn', 'Library', 'Prison', 'Reliquary', 'War Room', 'Warehouse', 'Work Yard']); // D-1179: the Reliquary, a root beside the Inn // D-0968: the Warehouse too; D-0803: the Forge is a root of the Prestige tab; D-0409: the Contracts Office is a root of the Quest tab like the Farm and the Inn
    expect(newGame({ seed: 1 }).base.research.sort()).toEqual(['Dormitory', 'Library', 'War Room', 'Work Yard']);
  });
  it.skip('P18, P19: Prestige buildings: toggles at T2–T4 only; unstaffed, nothing (D-0666); staffed, per W × output (D-0665)', () => {
    for (const b of LEDGER.buildings.filter(x => x.category === 'Prestige')) {
      expect(b.upgrades.filter(u => u.kind === 'toggle').map(u => u.tier)).toEqual([2, 3, 4]);
      expect(BUILDINGS[b.name]!.jobs).toHaveLength(1);
    }
    // prestige.md's table: Job (skill, max slots, slot tiers) and the T2–T4 toggles with their goods (D-1017, D-1134: every Prestige Job max 1; 8 places in all)
    const TABLE: Record<string, [string, string, number, number[], string[]]> = {
      Library: ['Scribe', 'Lore', 1, [], ['Lamplight:oil', 'Copying:parchment', 'Annals:ink']],
      Colosseum: ['Gladiator', 'Melee', 1, [], ['Cutmen:bandages', 'Armed Bouts:practice weapons', 'Beast Fights:beasts']],
      Salon: ['Courtier', 'Roguery', 1, [], ['Gaming Tables:games', 'Wine Service:wine', 'Perfumed Rooms:fragrance']],
      'Tournament Grounds': ['Marksman', 'Ranged', 1, [], ['Wagering Booths:games', 'Steel-Tipped Arrows:steel', "Champions' Mail:armour"]], // D-1103 point 1189
      Museum: ['Curator', 'Mining', 1, [], ['Draping:linen', 'Talismans:charms', 'Vitrines:glassware']], // D-1009: Talismans (charms) replaced Preserving (soap); D-1103 point 1266: the Curator on Mining (an archaeologist)
      Garden: ['Gardener', 'Nature', 1, [], ['Running Water:water', 'Fertilizing:fertilizer', 'Rich Soil:strong fertilizer']],
      Zoo: ['Keeper', 'Animal Handling', 1, [], ['Grazing:vegetables', 'Feeding:meat', 'New Stock:beasts']],
      'Guild Hall': ['Steward', 'Leadership', 1, [], ['Carpets:linen', 'Guest Ale:beer', 'Sweetmeats:sweets']],
    };
    for (const [name, [job, skill, max, slotTiers, toggles]] of Object.entries(TABLE)) {
      const j = JOBS[name]![0]!;
      expect([j.name, j.skill, j.max], name).toEqual([job, skill, max]);
      expect(treeOf(name).find(n => n.kind === 'slot')?.copyTiers ?? [], name).toEqual(slotTiers);
      expect(treeOf(name).filter(n => n.kind === 'toggle').map(n => `${n.label}:${n.consumes!.join('/')}`), name).toEqual(toggles);
    }
    expect(JOBS.Colosseum![0]!.who).toBe('thrall');
    const s = rich(), m = plain(s.roster.mercs[0]!, { Nature: 5 });
    build(s, 'Garden');
    week(s);
    // D-0666: unstaffed it holds no work and no Prestige
    expect(s.base.output.Garden ?? 0).toBe(0);
    expect(s.base.prestige.sources.Garden ?? 0).toBe(0);
    run(s, { t: 'assign', unit: m.id, building: 'Garden', job: 0 });
    week(s);
    const out = s.base.output.Garden!;
    expect(out).toBeCloseTo(workW(5));
    expect(s.base.prestige.sources.Garden).toBeCloseTo(P.prestige.buildingPerW * out, 1); // D-0665, D-0666: no tier part, no division by places
  });
  it('P20: a Prestige toggle the stock can\'t cover does not run and adds nothing', () => {
    const s = rich(), m = plain(s.roster.mercs[0]!, { Nature: 5 });
    build(s, 'Garden');
    run(s, { t: 'assign', unit: m.id, building: 'Garden', job: 0 });
    run(s, { t: 'buy', building: 'Garden', node: 't2' });
    run(s, { t: 'buy', building: 'Garden', node: 'toggle:Compost' }); // D-1136: the Garden's T2 toggle (fertilizer)
    s.stock.fertilizer = 0;
    week(s);
    const dry = s.base.prestige.sources.Garden!;
    s.stock.fertilizer = 50;
    week(s);
    expect(s.base.prestige.sources.Garden!).toBeGreaterThan(dry);
  });
  it('P21, P22 (D-1103 point 1189): a Prestige building\'s unique bonus is Effectiveness, bonusEff x its share against the end of the game; the Guild Hall and Colosseum split bonusPairEff', async () => {
    const { uniqueBonus, endPrestige, endManpower } = await import('../src/engine/base/bonus');
    const { buildingWp } = await import('../src/engine/base');
    const s = rich(), m = plain(s.roster.mercs[0]!, { Lore: 1 });
    run(s, { t: 'assign', unit: m.id, building: 'Library', job: 0 });
    s.base.prestige.entries = [];
    s.base.prestige.entries.push({ id: 'half', kind: 'upgrade', building: '', node: 'x', label: 'x', cost: endPrestige() / 2, disabled: false, eff: 1, week: 1 });
    expect(uniqueBonus(s, 'Library')!.eff).toBeCloseTo(P.prestige.bonusEff / 2, 9);
    expect(buildingWp(s, 'Library').parts.find(x => x.label === 'Unique bonus')?.value).toBeCloseTo(P.prestige.bonusEff / 2, 9); // in the Effectiveness
    s.base.prestige.entries.push({ id: 'all', kind: 'upgrade', building: '', node: 'x', label: 'x', cost: 10 * endPrestige(), disabled: false, eff: 1, week: 1 });
    expect(uniqueBonus(s, 'Library')!.share).toBe(1); // never past the end's
    const gh = uniqueBonus(s, 'Guild Hall')!, co = uniqueBonus(s, 'Colosseum')!;
    expect(gh.share).toBeCloseTo(s.roster.mercs.length / endManpower(), 9);
    expect(gh.share + co.share).toBeLessThanOrEqual(1 + 1e-9);
    expect(gh.eff).toBeCloseTo(gh.share * P.prestige.bonusPairEff, 9);
    // D-1103 point 1262 (the designer: "guild hall AND colosseum combined will never exceed 60% right? thats the principle"): a roster far over the
    // end's manpower (over the limit, or a difficulty's extra) still sums to the pair's top
    const big = clone(s), m0 = big.roster.mercs[0]!;
    for (let i = 0; i < 40; i++) big.roster.mercs.push({ ...clone(m0), id: `xm${i}` });
    for (let i = 0; i < 30; i++) big.roster.thralls.push({ ...clone(m0), id: `xt${i}`, thrall: true } as typeof m0);
    const gh2 = uniqueBonus(big, 'Guild Hall')!, co2 = uniqueBonus(big, 'Colosseum')!;
    expect(gh2.eff + co2.eff).toBeLessThanOrEqual(P.prestige.bonusPairEff + 1e-9);
    expect(gh2.eff + co2.eff).toBeCloseTo(P.prestige.bonusPairEff, 9); // a full roster gets the whole pair
    for (const name of ['Library', 'Garden', 'Guild Hall', 'Colosseum', 'Museum', 'Salon', 'Zoo', 'Tournament Grounds', 'Armory', 'Port']) expect(uniqueBonus(s, name), name).not.toBeNull();
    // D-1103 point 1279: the Armory reads the skills held at 5★, of every skill; the Port the gold earned, 1 - 10^(-earned / X): 90% at X, never 100%
    const five = clone(s), m5 = five.roster.mercs[0]!;
    for (const k of Object.keys(m5.skills) as (keyof typeof m5.skills)[]) m5.skills[k]!.star = 1;
    expect(uniqueBonus(five, 'Armory')!.share).toBe(0);
    m5.skills.Melee = { star: 5, level: 1, xp: 0 }; m5.skills.Lore = { star: 5, level: 1, xp: 0 };
    expect(uniqueBonus(five, 'Armory')!.share).toBeCloseTo(2 / ALL_SKILLS.length, 9);
    const port = clone(s); port.goldEarned = 0;
    expect(uniqueBonus(port, 'Port')!.share).toBe(0);
    port.goldEarned = P.prestige.bonusGold; expect(uniqueBonus(port, 'Port')!.share).toBeCloseTo(0.9, 9);
    port.goldEarned = 10 * P.prestige.bonusGold; expect(uniqueBonus(port, 'Port')!.share).toBeLessThan(1);
    const g0 = port.goldEarned; earnGold(port, 50); earnGold(port, -20);
    expect(port.goldEarned).toBe(g0 + 50); // spending never counts
  });
  it('P23 (D-0606): buying an upgrade changes Prestige held by nothing; P25 (D-1103 point 1260; was a star each, D-1179): a held relic adds no Prestige', () => {
    // the relics' source only: a Prestige building's share moves with its own dimming
    const s = rich(), raw = (x: GameState) => x.base.prestige.sources.relics ?? 0;
    week(s);
    const h0 = raw(s), plain = clone(s);
    run(s, { t: 'buy', building: 'Farm', node: 't2' });
    run(s, { t: 'buy', building: 'Dormitory', node: 'room' });
    week(s); week(plain);
    expect(s.base.prestige.sources.upgrades).toBeUndefined(); // D-0606: the blanket Prestige an upgrade is removed
    // the week's Prestige with and without the two buys, the Library's own share left out
    const rest = (x: GameState) => Object.entries(x.base.prestige.sources).reduce((a, [k, v]) => a + (k === 'Library' ? 0 : v), 0);
    expect(rest(s)).toBe(rest(plain));
    expect(Object.keys(s.base.prestige.sources).sort()).toEqual(Object.keys(plain.base.prestige.sources).sort());
    expect(raw(s)).toBe(h0);
    build(s, 'Reliquary');
    const [a, b] = s.roster.mercs;
    s.roster.relics.push(relic('r1', 3));
    run(s, { t: 'giveRelic', relic: 'r1', unit: a!.id });
    week(s); // D-1103 point 1033: given, it works at once
    expect(raw(s)).toBe(0); // point 1260 (the designer: "yes remove it wtf."): no relic source
    expect(s.base.prestige.sources.relics).toBeUndefined();
    run(s, { t: 'giveRelic', relic: 'r1', unit: b!.id });
    expect(s.tally.place).toBe(1);
  });
  it('P24 (D-1179): before a relic comes off, the Relic menu\'s choice lists the entries it would dim; the preview is next week\'s held', () => {
    const s = rich(), m = s.roster.mercs[0]!;
    build(s, 'Reliquary');
    s.roster.relics.push(relic('r1', 5));
    run(s, { t: 'giveRelic', relic: 'r1', unit: m.id });
    RICH.delete(s);
    s.week++; // it works from the next week
    week(s);
    const held = s.base.prestige.held; // pad the in-use list to exactly the held level
    s.base.prestige.entries.push({ id: 'pad', kind: 'upgrade', building: '', node: 'pad', label: 'pad', cost: held - prestigeInUse(s), disabled: false, eff: 1, week: 1 });
    applyEff(s);
    s.screen = { name: 'relics', from: 'base' };
    const c = baseChoices(s).find(x => x.cmd.t === 'takeRelic')!;
    // D-1103 point 1260: a relic gives no Prestige, so taking it off holds the held level and dims nothing (no Museum here)
    expect((c.preview as { dims: unknown[] }).dims).toEqual([]);
    expect((c.preview as { held: number }).held).toBe(projectDims(s, 0).held);
  });
  it('P24: next week\'s projection reads the Jobs as they stand now: moving the Scribe off drops it before End week (E-0039 playtest)', () => {
    const s = rich(), m = plain(s.roster.mercs[0]!, { Lore: 5 });
    run(s, { t: 'assign', unit: m.id, building: 'Library', job: 0 });
    RICH.delete(s);
    week(s);
    const staffed = projectDims(s, 0).held;
    expect(staffed).toBe(s.base.prestige.held); // same staff, same held
    run(s, { t: 'unassign', unit: m.id });
    expect(projectDims(s, 0).held).toBeLessThan(staffed); // last week's output said otherwise
    run(s, { t: 'assign', unit: m.id, building: 'Library', job: 0 });
    s.quest.plan.squad = [m.id]; // the squad's slots idle (D-0320)
    expect(projectDims(s, 0).held).toBeLessThan(staffed);
  });
  it('P21 (D-1103 point 1189): the Guild Hall\'s bonus grows with the mercs in the company', () => {
    const s = rich(), m = plain(s.roster.mercs[0]!, { Leadership: 5 });
    build(s, 'Guild Hall');
    run(s, { t: 'assign', unit: m.id, building: 'Guild Hall', job: 0 });
    week(s);
    const before = s.base.prestige.sources['Guild Hall']!;
    s.roster.mercs.push({ ...clone(s.roster.mercs[1]!), id: 'extra' });
    week(s);
    expect(s.base.prestige.sources['Guild Hall']!).toBeGreaterThan(before);
  });
  it('P26, D-1192: the build menu opens each building\'s own upgrade screen, and that screen its card', () => {
    let s = toBoard(newGame({ seed: 4 }));
    s = step(s, choices(s).find(c => c.id === 'skip')!.cmd).state;
    s = step(s, choices(s).find(c => c.cmd.t === 'build' && c.cmd.building === 'Library')!.cmd).state; // the Library
    s.base.prestige.held = 40; // D-0363: a standing base holds no Prestige; the tree's buys need a held level
    s.gold = 1000; // D-0491: its first buy is its next named step now (no ◆1 Effectiveness node)
    s.stock.hides = 5; // D-1103 points 619, 622: the Halls T2 step pays wood + hides (the opening holds no hides)
    s = step(s, choices(s).find(c => c.cmd.t === 'open' && c.cmd.screen === 'research' && c.cmd.id === 'Library')!.cmd).state;
    expect(s.screen).toMatchObject({ name: 'research', id: 'Library' });
    expect(choices(s).some(c => c.cmd.t === 'buy' && c.cmd.building === 'Library')).toBe(true);
    const open = choices(s).find(c => c.cmd.t === 'open' && c.cmd.screen === 'building' && c.cmd.id === 'Library')!;
    expect(open.id).toBe('card');
    s = step(s, open.cmd).state;
    expect(s.screen).toMatchObject({ name: 'building', id: 'Library' });
    expect(choices(s).some(c => c.cmd.t === 'buy')).toBe(true);
  });
  it('P26 / B32: the base screens play as text: every listed base choice steps without an error', () => {
    let s = toBoard(newGame({ seed: 4 }));
    s = step(s, choices(s).find(c => c.id === 'skip')!.cmd).state;
    expect(s.screen.name).toBe('base');
    s.gold = 5000; s.stock.wood = 500;
    for (const screen of ['base', 'research', 'jobs', 'dorm', 'needs', 'stock'] as const) {
      s.screen = { name: screen, from: 'base' };
      for (const c of choices(s).filter(x => !['open', 'back', 'endWeek'].includes(x.cmd.t))) {
        const r = step(s, c.cmd);
        expect(r.events.filter(e => e.t === 'error'), `${screen} ${c.id}`).toEqual([]);
      }
    }
  });
});

describe('goods (B19, B20, B31)', () => {
  it('balance-numbers.md "goods": a gathered unit is its work; a made good is its inputs + its work (D-1103 point 972: no 5% chain bonus)', () => {
    expect(balanceJson.productionBonus).toBe(0); // D-1103 point 972: "you can ditch the 5%"
    expect(goodValue('vegetables')).toBeCloseTo(unitWork('vegetables', []), 3); // gathered from nothing
    expect(goodValue('vegetables')).toBe(P.morale.levelWp[0]); // D-1103 points 974, 977: a T1 need good's unit is a merc-week of the T1 item (was 1 WP)
    expect(goodValue('linen')).toBeCloseTo(inputUnits('linen', ['flax'], 'flax') * goodValue('flax') + unitWork('linen', ['flax']), 2); // flax -> linen
    expect(goodValue('feast')).toBeGreaterThan(goodValue('vegetables'));
  });
  it('B19: goods never sell for gold; the Market prices a goods ware at the markup', () => {
    const s = rich();
    s.stock.vegetables = 500;
    expect(sellables(s).map(x => String(x.kind))).not.toContain('goods');
    expect(sellables(s).some(x => x.name.includes('vegetables') || x.name.includes('wood'))).toBe(false);
    s.base.buildings.Market ??= mkBuilding('Market');
    expect(stallGoods(s)).toContain('wood'); // D-1138: T1 Materials come with the Market
    expect(stallCost(s, 'wood', 5)).toBe(Math.round(P.quest.goodsMarkup[0]! * 5 * goodValue('wood') * P.base.wpToGold)); // D-0800: the one value; D-1085: wood's tier-1 markup
  });
  it('B20: stock has no cap and never spoils', () => {
    const s = rich();
    s.stock['spirit essence'] = 1e6; // far past any sane stock; nothing here makes or uses it
    for (let i = 0; i < 5; i++) week(s);
    expect(s.stock['spirit essence']).toBe(1e6);
  });
});

describe('D-0800: one value for every price, the cheapest recipe, toggles charged on the work used', () => {
  // every recipe of a good turns its inputs and its work into the same value: inputs at their units + work = the good's value (D-1103 point 972: the x 1.05 gone)
  const recipeAt = (g: string, r: string[]): number => r.reduce((a, x) => a + goodValue(x) * inputUnits(g, r, x), 0) + unitWork(g, r);
  it('balance-numbers.md "goods": every recipe of a good is equally effective', () => {
    for (const g of Object.keys(GOODS)) for (const src of GOODS[g]!.sources) for (const r of src.recipes) expect(recipeAt(g, r) * (1 + balanceJson.productionBonus), `${g} <- ${r.join('+')}`).toBeCloseTo(goodValue(g), 1);
  });
  it('the Market prices every goods ware at the markup over its value, so the stall never sells at or below the making cost', () => {
    const s = rich();
    for (const b of ['Mine', 'Smithy', 'Mage Tower', 'Workshop']) if (!s.base.buildings[b]) { run(s, { t: 'build', building: b }); }
    s.base.buildings.Market ??= mkBuilding('Market'); // D-1122: the Market's own tier is the top tier of the goods it sells
    for (const b of Object.values(s.base.buildings)) b.tier = 4; // every tier's goods on the stall
    const m = s.base.buildings.Market!; // D-1138: every family's upgrade bought
    for (const n of treeOf('Market')) m.nodes[n.id] = 1;
    const seen = new Set<string>();
    for (const g of stallGoods(s)) if (!FOOD_GOODS.has(g)) {
      seen.add(g);
      expect(stallCost(s, g, 10), g).toBe(Math.round(10 * stallGold(g))); // D-1025: the markup by the good's tier
      expect(stallUnit(s, g) / P.base.wpToGold / goodValue(g), g).toBeGreaterThan(P.quest.goodsMarkup[GOODS[g]!.tier - 1]! * 0.97); // D-1085: by the good's tier
    }
    expect(seen.size).toBeGreaterThan(5);
  });
  it('a production toggle is charged on the work its tiles take: 2 WP for 1 at 1 and 2 tiles, under and over the cap', () => {
    const cases: { tiles: number; levels: number[]; lazy?: boolean }[] = [
      { tiles: 1, levels: [1], lazy: true }, // 0.9 work on 1 tile: under
      { tiles: 1, levels: [5] },             // 2.4 work on 1 tile: over
      { tiles: 2, levels: [3] },             // 1.7 work on 2 tiles: under
      { tiles: 2, levels: [7, 7] },          // 6.2 work on 2 tiles: over (E-0352 point 6)
    ];
    for (const c of cases) {
      const s = rich(), farm = s.base.buildings.Farm!;
      run(s, { t: 'buy', building: 'Farm', node: 't2' });
      run(s, { t: 'buy', building: 'Farm', node: 'toggle:Fertilizing' }); // D-1136: the Farm's T2 toggle
      if (c.levels.length > 1) run(s, { t: 'buy', building: 'Farm', node: 'slot0' });
      c.levels.forEach((lv, i) => { const m = plain(s.roster.mercs[i]!, { Nature: lv }); if (c.lazy) m.traits.push({ kind: 'personality', name: 'Lazy' }); run(s, { t: 'assign', unit: m.id, building: 'Farm', job: 0 }); });
      farm.tiles = Array(c.tiles).fill('vegetables');
      s.stock.fertilizer = 1e3;
      const raw = c.levels.reduce((a, lv) => a + workW(lv) * (c.lazy ? 1 + P.base.lazyMod : 1), 0), used = Math.min(raw, c.tiles);
      expect(toggleWork(s, 'Farm'), JSON.stringify(c)).toBeCloseTo(used, 9);
      const at = (on: boolean): GameState => { const t = clone(s); t.base.buildings.Farm!.toggles['toggle:Fertilizing'] = on; week(t); return t; };
      const off = at(false), on = at(true);
      const gain = on.base.output.Farm! - off.base.output.Farm!, cost = on.base.flows.fertilizer!.drawn! * goodValue('fertilizer');
      expect(gain / cost, JSON.stringify(c)).toBeCloseTo(P.base.toggleShown, 9); // D-0302, D-1024: it pays 2x its input
      expect(on.base.flows.fertilizer!.drawn!).toBeCloseTo(toggleUnits('fertilizer', used, 2), 9);
      expect(on.base.wp.Farm!.toggleWork).toBeCloseTo(used, 9); // what the auto-player's toggleDraws reads
      // the goods made say the same: the extra vegetables at their own work
      const madeGain = (on.base.flows.vegetables!.made - off.base.flows.vegetables!.made) * unitWork('vegetables');
      expect(madeGain / cost, JSON.stringify(c)).toBeCloseTo(P.base.toggleShown, 9);
    }
  });
  it('a toggle on a building without tiles keeps its charge on the workers\' work', () => {
    const s = rich(), m = plain(s.roster.mercs[0]!, { Lore: 4 });
    run(s, { t: 'assign', unit: m.id, building: 'Library', job: 0 });
    expect(toggleWork(s, 'Library')).toBeCloseTo(workW(4), 9);
  });
});
