// Balance pass 1, the Effectiveness sources (balance-numbers.md "The target split over the sources"): the tier-1 step (a step a tier,
// T1 to T4), a toggle's -/+ steps (D-1023), its shown Effectiveness and its draw on the base work (D-1024), the War Room's and the
// Contracts Office's toggles (D-1026), and the buildings that have none.
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, step, workW } from '../src/engine';
import { STEP1_NODE, SUPPLIES_NAME, TOGGLE_LIFT, applyBaseCommand, buildingWp, goodValue, hasStep1, runHomeWork, squadW, toggleCap, toggleLevel, toggleNet, toggleShown, toggleText, toggleUnits, toggleWork, treeOf } from '../src/engine/base';
import { activeNodes } from '../src/engine/base/rules';
import { BUILDINGS } from '../src/engine/data';
import { clone } from '../src/engine/util';
import { autoPick } from '../src/cli/policy';
import type { BaseCommand, GameEvent, GameState } from '../src/engine/types';

function run(s: GameState, cmd: BaseCommand): GameEvent[] {
  const ev: GameEvent[] = [];
  applyBaseCommand(s, cmd, ev);
  expect(ev.filter(e => e.t === 'error'), JSON.stringify(cmd)).toEqual([]);
  return ev;
}
const refused = (s: GameState, cmd: BaseCommand): boolean => { const ev: GameEvent[] = []; applyBaseCommand(clone(s), cmd, ev); return ev.some(e => e.t === 'error'); };
/** A new game in planning with plenty to pay with, the Library and a staffed Farm. */
function rich(seed = 1): GameState {
  const s = newGame({ seed });
  s.gold = 1e7; s.phase = 'plan';
  for (const g of ['wood', 'planks', 'stone', 'iron', 'clay']) s.stock[g] = 1e4;
  run(s, { t: 'build', building: 'Library' });
  s.base.prestige.held = 1e5;
  run(s, { t: 'research', building: 'Farm' }); run(s, { t: 'build', building: 'Farm' });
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

describe('tier steps: +10% each, T1 to T4', () => {
  it('every building whose Effectiveness is its mods has the tier-1 step; housing, the Warehouse, the Arsenal and the Forge do not', () => {
    for (const name of Object.keys(BUILDINGS)) expect(treeOf(name).some(n => n.id === STEP1_NODE), name).toBe(hasStep1(name));
    for (const name of ['Dormitory', 'Prison', 'Warehouse', 'Arsenal', 'Forge']) expect(hasStep1(name), name).toBe(false);
    for (const name of ['Farm', 'Mess Hall', 'War Room', 'Contracts Office', 'Library', 'Torture Chamber']) expect(hasStep1(name), name).toBe(true);
    const n = treeOf('Farm').find(x => x.id === STEP1_NODE)!;
    expect(n).toMatchObject({ kind: 'special', tier: 1, parent: 'b', max: 1 });
    expect(treeOf('Farm').at(-1)!.id).toBe(STEP1_NODE); // last, so the other nodes keep their places (their choice ids)
  });
  it('the step is bought at tier 1 and adds a tier step; with the steps to tier 4 a building stands at +40%', () => {
    const s = rich();
    expect(P.base.tierStepMod).toBeCloseTo(0.1);
    expect(E(s, 'Farm')).toBeCloseTo(1);
    buy(s, 'Farm', STEP1_NODE);
    expect(s.base.buildings.Farm!.tier).toBe(1);
    expect(E(s, 'Farm')).toBeCloseTo(1.1);
    buy(s, 'Farm', 't2', 't3', 't4');
    expect(E(s, 'Farm')).toBeCloseTo(1.4);
    expect(buildingWp(s, 'Farm').parts.find(p => p.label === 'Tier steps')!.value).toBeCloseTo(0.4);
  });
});

describe('a toggle\'s steps (D-1023) and its draw on the base work (D-1024)', () => {
  it('a step is a tier: net 25 / 35 / 45%, shown at twice that; a toggle starts at its own tier\'s step', () => {
    expect([2, 3, 4].map(toggleNet)).toEqual(P.base.toggleNet);
    expect(P.base.toggleNet.map(x => Math.round(x * 100))).toEqual([25, 35, 45]);
    expect([2, 3, 4].map(t => Math.round(toggleShown(t) * 100))).toEqual([50, 70, 90]);
    expect(toggleText({ consumes: ['water'] }, 2)).toBe('+50% effectiveness, costs water worth 25% of its work before effectiveness');
    const s = rich();
    buy(s, 'Farm', 't2', 't3', 't4', 'toggle:Watering', 'toggle:Fertilizing', 'toggle:Rich Soil');
    const b = s.base.buildings.Farm!, act = activeNodes(s, b), node = (id: string) => treeOf('Farm').find(n => n.id === id)!;
    expect(toggleCap(act)).toBe(0);
    expect(['toggle:Watering', 'toggle:Fertilizing', 'toggle:Rich Soil'].map(id => toggleLevel(b, node(id), act))).toEqual([2, 3, 4]);
    // each running at its own tier's step: 50 + 70 + 90 shown, on top of the three steps
    for (const g of ['water', 'fertilizer', 'strong fertilizer']) s.stock[g] = 1e4;
    expect(E(s, 'Farm')).toBeCloseTo(1 + 0.3 + 0.5 + 0.7 + 0.9);
  });
  it('the supplies upgrade of a tier unlocks that step on every switched-on good of the building; − and + move a step; past the cap is refused', () => {
    const s = rich();
    buy(s, 'Farm', 't2', 'toggle:Watering');
    s.stock.water = 1e4;
    const b = s.base.buildings.Farm!, w = treeOf('Farm').find(n => n.id === 'toggle:Watering')!;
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
    buy(s, 'Farm', 't2', 'toggle:Watering');
    s.stock.water = 1e4;
    const W = toggleWork(s, 'Farm');
    expect(W).toBeCloseTo(workW(5)); // the work its tiles take, before Effectiveness
    const week = (x: GameState): GameState => { const t = clone(x); runHomeWork(t, [], []); return t; };
    const a = week(s);
    expect(a.base.flows.water!.drawn).toBeCloseTo((0.25 * W) / goodValue('water'));
    expect(a.base.flows.water!.drawn).toBeCloseTo(toggleUnits('water', W, 2));
    const off = clone(s); off.base.buildings.Farm!.toggles['toggle:Watering'] = false;
    expect(a.base.output.Farm! - week(off).base.output.Farm!).toBeCloseTo(0.5 * W); // adds 2 × its net × W
    // more Effectiveness (the tier-1 step, two more steps): the same draw
    buy(s, 'Farm', STEP1_NODE, 't3', 't4');
    expect(E(s, 'Farm')).toBeCloseTo(1 + 0.4 + 0.5);
    expect(week(s).base.flows.water!.drawn).toBeCloseTo((0.25 * W) / goodValue('water'));
    // the next step draws 35% of W and shows +70%
    buy(s, 'Farm', TOGGLE_LIFT(3));
    run(s, { t: 'toggleLevel', building: 'Farm', toggle: 'toggle:Watering', level: 3 });
    expect(week(s).base.flows.water!.drawn).toBeCloseTo((0.35 * W) / goodValue('water'));
    expect(E(s, 'Farm')).toBeCloseTo(1 + 0.4 + 0.7);
  });
  it('the auto-player raises a step the stock covers and lowers it when the stock runs short', () => {
    let s = rich();
    buy(s, 'Farm', 't2', 'toggle:Watering', 't3', TOGGLE_LIFT(3));
    s.stock.water = 1e4;
    runHomeWork(s, [], []); // last week's charged work, as the auto-player reads it
    s.screen = { name: 'base' };
    const level = (x: GameState): number => toggleLevel(x.base.buildings.Farm!, treeOf('Farm').find(n => n.id === 'toggle:Watering')!, activeNodes(x, x.base.buildings.Farm!));
    for (let i = 0; i < 300 && level(s) < 3 && s.phase === 'plan'; i++) { const c = autoPick(s, choices(s)); if (!c || c.cmd.t === 'endWeek') break; s = step(s, c.cmd).state; }
    expect(level(s)).toBe(3);
    s.stock.water = 0.5; s.base.flows.water = { made: 0, used: 0 };
    for (let i = 0; i < 300 && level(s) > 2 && s.phase === 'plan'; i++) { const c = autoPick(s, choices(s)); if (!c || c.cmd.t === 'endWeek') break; s = step(s, c.cmd).state; }
    expect(level(s)).toBe(2);
  });
});

describe('D-1026: the War Room and the Contracts Office get a toggle a tier; other buildings\' toggles', () => {
  const outs = (name: string): [string, number, string[]][] => treeOf(name).filter(n => n.kind === 'toggle' && !n.item).map(n => [n.label, n.tier, n.consumes ?? []]);
  it('the six toggles, each drawing a good of its own tier', () => {
    expect(outs('War Room')).toEqual([['Climbing gear', 2, ['rope']], ['Blade poison', 3, ['poison']], ['Field medicine', 4, ['medicines']]]);
    expect(outs('Contracts Office')).toEqual([['Hospitality', 2, ['juice']], ['Client wine', 3, ['wine']], ['Tea service', 4, ['tea']]]);
  });
  it('Morale and Captive buildings (the Torture Chamber and the Captive Market aside), the Arsenal, the Forge and the Warehouse have no output toggle; every production building has some, from tier 2', () => {
    for (const [name, def] of Object.entries(BUILDINGS)) {
      if (name === 'Torture Chamber' || name === 'Captive Market') { expect(outs(name).map(x => x[1]), name).toEqual([2, 3, 4]); continue; } // D-1064: Rawhide Whips, Chains, Binding Rites; D-1068: as the Inn's, Rope Lines, Cage Wagons, Binding Sigils (dark essence, the designer)
      if (def.category === 'Morale' || def.category === 'Captives' || ['Arsenal', 'Forge', 'Warehouse'].includes(name)) expect(outs(name), name).toEqual([]);
      if (def.category === 'Gatherers' || def.category === 'Workshops') { expect(outs(name).length, name).toBeGreaterThan(0); expect(Math.min(...outs(name).map(x => x[1])), name).toBeGreaterThanOrEqual(2); }
    }
  });
  it('the War Room\'s W is its squad\'s base WP: its toggle counts in its Effectiveness and draws on it, with nobody working there', () => {
    const s = rich();
    const lv = s.roster.mercs.map(m => m.level).sort((a, b) => b - a);
    expect(squadW(s, {})).toBeCloseTo(workW(lv[0]!) + workW(lv[1]!));
    expect(squadW(s, { 'special:Squads of three': 1 })).toBeCloseTo(workW(lv[0]!) + workW(lv[1]!) + workW(lv[2]!));
    buy(s, 'War Room', 't2', 'toggle:Climbing gear');
    const W = toggleWork(s, 'War Room');
    expect(W).toBeCloseTo(squadW(s, activeNodes(s, s.base.buildings['War Room']!)));
    s.stock.rope = 0;
    expect(E(s, 'War Room')).toBeCloseTo(1.1); // not covered: it does not run
    s.stock.rope = 100;
    expect(E(s, 'War Room')).toBeCloseTo(1.1 + 0.5);
    runHomeWork(s, [], []);
    expect(s.base.flows.rope!.drawn).toBeCloseTo((0.25 * W) / goodValue('rope'));
    expect(s.base.output['War Room']).toBeCloseTo(1.6);
  });
  it('the Contracts Office\'s W is its side income at 0 Effectiveness by its tier (P.base.officeW)', () => {
    const s = rich();
    run(s, { t: 'research', building: 'Contracts Office' }); run(s, { t: 'build', building: 'Contracts Office' });
    expect(toggleWork(s, 'Contracts Office')).toBe(P.base.officeW[0]);
    buy(s, 'Contracts Office', 't2', 'toggle:Hospitality');
    expect(toggleWork(s, 'Contracts Office')).toBe(P.base.officeW[1]);
    s.stock.juice = 100;
    const before = E(s, 'Contracts Office');
    s.base.buildings['Contracts Office']!.toggles['toggle:Hospitality'] = false;
    expect(before - E(s, 'Contracts Office')).toBeCloseTo(0.5);
    s.base.buildings['Contracts Office']!.toggles['toggle:Hospitality'] = true;
    runHomeWork(s, [], []);
    expect(s.base.flows.juice!.drawn).toBeCloseTo((0.25 * P.base.officeW[1]!) / goodValue('juice'));
  });
});
