// Balance pass 1, the Effectiveness sources (balance-numbers.md "The target split over the sources"): the tier-1 step (a step a tier,
// T1 to T4), a toggle's -/+ steps (D-1023), its shown Effectiveness and its draw on the base work (D-1024), the War Room's and the
// Contracts Office's toggles (D-1026), and the buildings that have none.
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, step, workW } from '../src/engine';
import { SUPPLIES_NAME, TOGGLE_LIFT, applyBaseCommand, buildingWp, goodValue, runHomeWork, squadW, toggleCap, toggleLevel, toggleNet, toggleShown, toggleText, toggleUnits, toggleWork, treeOf, nodeCost } from '../src/engine/base';
import { activeNodes } from '../src/engine/base/rules';
import { BUILDINGS } from '../src/engine/data';
import { clone } from '../src/engine/util';
import { autoPick } from '../src/cli/policy';
import type { BaseCommand, GameEvent, GameState } from '../src/engine/types';
import { roomyHold } from './unlock-helpers';

function run(s: GameState, cmd: BaseCommand): GameEvent[] {
  const ev: GameEvent[] = [];
  applyBaseCommand(s, cmd, ev);
  expect(ev.filter(e => e.t === 'error'), JSON.stringify(cmd)).toEqual([]);
  return ev;
}
const refused = (s: GameState, cmd: BaseCommand): boolean => { const ev: GameEvent[] = []; applyBaseCommand(clone(s), cmd, ev); return ev.some(e => e.t === 'error'); };
/** A new game in planning with plenty to pay with, the Library and a staffed Farm. */
function rich(seed = 1): GameState {
  const s = roomyHold(newGame({ seed }));
  s.gold = 1e7; s.phase = 'plan';
  for (const g of ['wood', 'planks', 'stone', 'hides', 'iron', 'clay', 'bricks', 'furniture', 'glassware', 'steel', 'rugs', 'velvet', 'machinery', 'luxury furniture']) s.stock[g] = 1e4; // D-1103 points 619, 622: hides for the Halls T2 step
  run(s, { t: 'build', building: 'Library' });
  s.base.prestige.held = 1e5;
  run(s, { t: 'build', building: 'Farm' });
  for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = [];
  const m = s.roster.mercs[0]!;
  m.level = 9; m.moraleLevel = 20; m.skills.Nature = { star: 5, level: 5, xp: 0 }; m.traits = m.traits.filter(t => t.kind === 'race' || t.kind === 'gender'); m.injuries = [];
  for (const a of ['STR', 'DEX', 'INT', 'CHA', 'CON'] as const) m.attrs[a] = 100;
  m.traits = [];
  run(s, { t: 'assign', unit: m.id, building: 'Farm', job: 0 });
  s.base.buildings.Farm!.tiles = Array(8).fill('vegetables');
  return s;
}
const buy = (s: GameState, building: string, ...nodes: string[]): void => { for (const node of nodes) run(s, { t: 'buy', building, node }); };
const E = (s: GameState, name: string): number => buildingWp(s, name).eff;

describe('tier steps: +10% each, T2 to T4, each bought in the tier before (D-1079)', () => {
  it('no building has a tier-1 step; the T2 step costs the T1 price (a T2 building pays its own tier), and stepping to T4 stands at +30%', () => {
    for (const name of Object.keys(BUILDINGS)) expect(treeOf(name).some(n => n.id === 'special:step1'), name).toBe(false);
    const t2 = treeOf('Farm').find(n => n.id === 't2')!, t3 = treeOf('Farm').find(n => n.id === 't3')!;
    expect(nodeCost('Farm', t2, 0).gold).toBe(Math.round(P.base.cost.tierStep![0]![1]));
    expect(nodeCost('Farm', t3, 0).gold).toBe(Math.round(P.base.cost.tierStep![1]![1]));
    const s = rich();
    expect(P.base.tierStepMod).toBeCloseTo(0.1);
    expect(E(s, 'Farm')).toBeCloseTo(1);
    buy(s, 'Farm', 't2');
    expect(E(s, 'Farm')).toBeCloseTo(1.1);
    buy(s, 'Farm', 't3', 't4');
    expect(E(s, 'Farm')).toBeCloseTo(1.3);
    expect(buildingWp(s, 'Farm').parts.find(p => p.label === 'Tier steps')!.value).toBeCloseTo(0.3);
  });
});

describe('a toggle\'s steps (D-1023) and its draw on the base work (D-1024)', () => {
  it('a step is a tier: net 25 / 37.5 / 50% (D-1238; was 25 / 35 / 45), shown at twice that; a toggle starts at its own tier\'s step', () => {
    expect([2, 3, 4].map(toggleNet)).toEqual(P.base.toggleNet);
    expect(P.base.toggleNet.map(x => Math.round(x * 1000) / 10)).toEqual([25, 37.5, 50]); // D-1103 point 711; D-1238: the relics' cut moved into the toggles
    expect([2, 3, 4].map(t => Math.round(toggleShown(t) * 100))).toEqual([50, 75, 100]);
    expect(toggleText({ consumes: ['water'] }, 2)).toBe('+50% effectiveness, costs water worth 25% of its work before effectiveness'); // D-1103 point 711
    const s = rich();
    buy(s, 'Farm', 't2', 't3', 't4', 'toggle:Fertilizing', 'toggle:Straw Hats', 'toggle:Steel Ploughs');
    const b = s.base.buildings.Farm!, act = activeNodes(s, b), node = (id: string) => treeOf('Farm').find(n => n.id === id)!;
    expect(toggleCap(act)).toBe(0);
    expect(['toggle:Fertilizing', 'toggle:Straw Hats', 'toggle:Steel Ploughs'].map(id => toggleLevel(b, node(id), act))).toEqual([2, 3, 4]);
    // each running at its own tier's step: 50 + 75 + 100 shown (D-1238) (D-1103 point 711), on top of the three steps
    for (const g of ['fertilizer', 'hats', 'steel tools']) s.stock[g] = 1e4; // D-1136: the Farm's toggles are the page's (Fertilizing, Straw Hats, Steel Ploughs)
    expect(E(s, 'Farm')).toBeCloseTo(1 + 0.3 + 0.5 + 0.75 + 1);
  });
  it('the supplies upgrade of a tier unlocks that step on every switched-on good of the building; − and + move a step; past the cap is refused', () => {
    const s = rich();
    buy(s, 'Farm', 't2', 'toggle:Fertilizing');
    s.stock.fertilizer = 1e4;
    const b = s.base.buildings.Farm!, w = treeOf('Farm').find(n => n.id === 'toggle:Fertilizing')!;
    expect(treeOf('Farm').filter(n => /^special:supplies/.test(n.id)).map(n => [n.id, n.label, n.tier, n.parent])).toEqual([[TOGGLE_LIFT(3), SUPPLIES_NAME(3), 3, 't3'], [TOGGLE_LIFT(4), SUPPLIES_NAME(4), 4, 't4']]);
    expect(refused(s, { t: 'toggleLevel', building: 'Farm', toggle: w.id, level: 3 })).toBe(true);
    s.screen = { name: 'building', id: 'Farm', from: 'base' };
    expect(choices(s).some(c => c.cmd.t === 'toggleLevel')).toBe(false);
    buy(s, 'Farm', 't3', TOGGLE_LIFT(3));
    expect(toggleCap(activeNodes(s, b))).toBe(3);
    expect(toggleLevel(b, w, activeNodes(s, b))).toBe(2); // the player raises it
    const up = choices(s).find(c => c.cmd.t === 'toggleLevel')!;
    expect(up).toMatchObject({ id: 'tgu1', cmd: { t: 'toggleLevel', building: 'Farm', toggle: w.id, level: 3 } });
    const before = E(s, 'Farm');
    let t = step(s, up.cmd).state;
    expect(toggleLevel(t.base.buildings.Farm!, w, activeNodes(t, t.base.buildings.Farm!))).toBe(3);
    expect(E(t, 'Farm') - before).toBeCloseTo(toggleShown(3) - toggleShown(2));
    expect(refused(t, { t: 'toggleLevel', building: 'Farm', toggle: w.id, level: 4 })).toBe(true);
    const down = choices(t).find(c => c.cmd.t === 'toggleLevel' && c.cmd.level === 2)!;
    expect(down.id).toBe('tgd1');
    t = step(t, down.cmd).state;
    expect(E(t, 'Farm')).toBeCloseTo(before);
    expect(refused(t, { t: 'toggleLevel', building: 'Farm', toggle: w.id, level: 1 })).toBe(true);
    // a level set past a cap that went dark falls back under it
    t.base.buildings.Farm!.toggleLevels = { [w.id]: 4 };
    expect(toggleLevel(t.base.buildings.Farm!, w, activeNodes(t, t.base.buildings.Farm!))).toBe(3);
  });
  it('draws goods worth its net × the base work, whatever the Effectiveness; adds twice that', () => {
    const s = rich();
    buy(s, 'Farm', 't2', 'toggle:Fertilizing');
    s.stock.fertilizer = 1e4;
    const W = toggleWork(s, 'Farm');
    expect(W).toBeCloseTo(workW(5)); // the work its tiles take, before Effectiveness
    const week = (x: GameState): GameState => { const t = clone(x); runHomeWork(t, [], []); return t; };
    const a = week(s);
    expect(a.base.flows.fertilizer!.drawn).toBeCloseTo((P.base.toggleNet[0]! * W) / goodValue('fertilizer'));
    expect(a.base.flows.fertilizer!.drawn).toBeCloseTo(toggleUnits('fertilizer', W, 2));
    const off = clone(s); off.base.buildings.Farm!.toggles['toggle:Fertilizing'] = false;
    expect(a.base.output.Farm! - week(off).base.output.Farm!).toBeCloseTo(2 * P.base.toggleNet[0]! * W); // adds 2 × its net × W
    // more Effectiveness (two more steps): the same draw
    buy(s, 'Farm', 't3', 't4');
    expect(E(s, 'Farm')).toBeCloseTo(1 + 0.3 + 2 * P.base.toggleNet[0]!);
    expect(week(s).base.flows.fertilizer!.drawn).toBeCloseTo((P.base.toggleNet[0]! * W) / goodValue('fertilizer'));
    // the next step draws 37.5% of W and shows +75% (D-1238: was 35 / 70)
    buy(s, 'Farm', TOGGLE_LIFT(3));
    run(s, { t: 'toggleLevel', building: 'Farm', toggle: 'toggle:Fertilizing', level: 3 });
    expect(week(s).base.flows.fertilizer!.drawn).toBeCloseTo((P.base.toggleNet[1]! * W) / goodValue('fertilizer'));
    expect(E(s, 'Farm')).toBeCloseTo(1 + 0.3 + 2 * P.base.toggleNet[1]!);
  });
  it('the auto-player raises a step the stock covers and lowers it when the stock runs short', () => {
    let s = rich();
    buy(s, 'Farm', 't2', 'toggle:Fertilizing', 't3', TOGGLE_LIFT(3));
    s.stock.fertilizer = 1e4;
    runHomeWork(s, [], []); // last week's charged work, as the auto-player reads it
    s.screen = { name: 'base' };
    const level = (x: GameState): number => toggleLevel(x.base.buildings.Farm!, treeOf('Farm').find(n => n.id === 'toggle:Fertilizing')!, activeNodes(x, x.base.buildings.Farm!));
    for (let i = 0; i < 300 && level(s) < 3 && s.phase === 'plan'; i++) { const c = autoPick(s, choices(s)); if (!c || c.cmd.t === 'endWeek') break; s = step(s, c.cmd).state; }
    expect(level(s)).toBe(3);
    s.stock.fertilizer = 0.5; s.base.flows.fertilizer = { made: 0, used: 0 };
    for (let i = 0; i < 300 && level(s) > 2 && s.phase === 'plan'; i++) { const c = autoPick(s, choices(s)); if (!c || c.cmd.t === 'endWeek') break; s = step(s, c.cmd).state; }
    expect(level(s)).toBe(2);
  });
});

describe('D-1026: the War Room and the Contracts Office get a toggle a tier; other buildings\' toggles', () => {
  const outs = (name: string): [string, number, string[]][] => treeOf(name).filter(n => n.kind === 'toggle' && !n.item).map(n => [n.label, n.tier, n.consumes ?? []]);
  it('the six toggles, each drawing a good of its own tier', () => {
    // D-1136: DEFAULT.toggles
    expect(outs('War Room')).toEqual([['Maps', 2, ['parchment']], ['War Table', 3, ['figurines']], ['Field Surgeons', 4, ['medicines']]]);
    expect(outs('Contracts Office')).toEqual([['Ink and Seals', 2, ['ink']], ['Wine', 3, ['wine']], ['Tea', 4, ['tea']]]);
  });
  it('Morale and Captive buildings (the Torture Chamber and the Captive Market aside), the Arsenal, the Forge and the Warehouse have no output toggle; every production building has some, from tier 2', () => {
    // D-1103 point 982 (the designer: "isnt it a need building now?"): the Dormitory's candles, books and mail are Quarters need items, no output toggle
    expect(outs('Dormitory')).toEqual([]);
    expect(treeOf('Dormitory').filter(n => n.kind === 'toggle' && n.item).map(n => [n.label, n.tier])).toEqual(expect.arrayContaining([['Candlelit rooms', 2], ['Bookshelves', 3], ['Armour stands', 4]]));
    for (const [name, def] of Object.entries(BUILDINGS)) {
      if (name === 'Dormitory') continue; // checked above (point 982)
      if (name === 'Torture Chamber' || name === 'Captive Market' || name === "Broker's Hall") { expect(outs(name).map(x => x[1]), name).toEqual([2, 3, 4]); continue; } // D-1094 point 35: the Hall's oil, spirits, fragrance // D-1064: Rawhide Whips, Chains, Binding Rites; D-1068: as the Inn's, Rope Lines, Cage Wagons, Binding Sigils (dark essence, the designer)
      if (def.category === 'Morale' || def.category === 'Captives' || ['Arsenal', 'Forge', 'Warehouse'].includes(name)) expect(outs(name), name).toEqual([]);
      if (def.category === 'Gatherers' || def.category === 'Workshops') { expect(outs(name).length, name).toBeGreaterThan(0); expect(Math.min(...outs(name).map(x => x[1])), name).toBeGreaterThanOrEqual(2); }
    }
  });
  it('the War Room\'s W is its squad\'s base WP: its toggle counts in its Effectiveness and draws on it, with nobody working there', () => {
    const s = rich();
    const lv = s.roster.mercs.map(m => m.level).sort((a, b) => b - a);
    expect(squadW(s, {})).toBeCloseTo(workW(lv[0]!) + workW(lv[1]!));
    expect(squadW(s, { 'special:Medium quests': 1 })).toBeCloseTo(workW(lv[0]!) + workW(lv[1]!) + workW(lv[2]!));
    buy(s, 'War Room', 't2', 'toggle:Maps');
    const W = toggleWork(s, 'War Room');
    expect(W).toBeCloseTo(squadW(s, activeNodes(s, s.base.buildings['War Room']!)));
    s.stock.parchment = 0;
    expect(E(s, 'War Room')).toBeCloseTo(1.1); // not covered: it does not run
    s.stock.parchment = 100;
    expect(E(s, 'War Room')).toBeCloseTo(1.1 + 2 * P.base.toggleNet[0]!); // net 25%
    runHomeWork(s, [], []);
    expect(s.base.flows.parchment!.drawn).toBeCloseTo((P.base.toggleNet[0]! * W) / goodValue('parchment'));
    expect(s.base.output['War Room']).toBeCloseTo(1.1 + 2 * P.base.toggleNet[0]!);
  });
  it('the Contracts Office\'s W is its side income at 0 Effectiveness by its tier (P.base.officeW)', () => {
    const s = rich();
    run(s, { t: 'build', building: 'Contracts Office' });
    expect(toggleWork(s, 'Contracts Office')).toBe(P.base.officeW[0]);
    buy(s, 'Contracts Office', 't2', 'toggle:Ink and Seals');
    expect(toggleWork(s, 'Contracts Office')).toBe(P.base.officeW[1]);
    s.stock.ink = 100;
    const before = E(s, 'Contracts Office');
    s.base.buildings['Contracts Office']!.toggles['toggle:Ink and Seals'] = false;
    expect(before - E(s, 'Contracts Office')).toBeCloseTo(2 * P.base.toggleNet[0]!);
    s.base.buildings['Contracts Office']!.toggles['toggle:Ink and Seals'] = true;
    runHomeWork(s, [], []);
    expect(s.base.flows.ink!.drawn).toBeCloseTo((P.base.toggleNet[0]! * P.base.officeW[1]!) / goodValue('ink'));
  });
});
