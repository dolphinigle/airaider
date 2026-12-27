// D-0453, D-1018: every good a production building makes has an endless gold level there (the code's "boost"), holding Prestige past +55%
// (D-1103 point 3033); every other building with toggles has one for the building, gold alone (points 1635, 3025); Research holds every purchase.
// D-0455: the slot of an unlimited Job costs no Prestige. The text UI's Research outline and its views, the outline's read helpers (D-0462).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { playIt } from './play';
import { P, boostCost, boostMods, boostPct, boostGoods, boostTotals, boostView, choices, foldText, newGame, nodeCost, prestigeInUse, researchOutline, step, treeOf, treeView, upkeep } from '../src/engine';
import { applyBaseCommand, isPlaceNode, makeBuilding, runHomeWork, unitWork } from '../src/engine/base';
import { activeNodes, applyEff, buildingModParts, buildingMods, sumMods } from '../src/engine/base/rules';
import { hasGoldBranch } from '../src/engine/base/tree';
import { mendSave } from '../src/engine/text/ai';
import { BUILDINGS, GOODS } from '../src/engine/data';
import type { BaseCommand, Choice, GameEvent, GameState } from '../src/engine/types';
import { openByName, renderScreen, textChoices } from '../src/cli/screen';
import { HABITS, autoPick } from '../src/cli/policy';
import { roomyHold } from './unlock-helpers';

function run(s: GameState, cmd: BaseCommand): GameEvent[] {
  const ev: GameEvent[] = [];
  applyBaseCommand(s, cmd, ev);
  expect(ev.filter(e => e.t === 'error')).toEqual([]);
  return ev;
}
/** A new game in planning with the Library built, plenty of gold, Prestige and building goods, a free hand at the Work Yard. */
function base(seed = 1): GameState {
  const s = roomyHold(newGame({ seed }));
  s.phase = 'plan';
  s.gold = 1e7;
  for (const g of ['wood', 'planks', 'stone', 'hides', 'iron', 'clay', 'bricks', 'furniture', 'glassware', 'steel', 'rugs', 'velvet', 'machinery', 'luxury furniture', 'hardwood']) s.stock[g] = 1e4; // hides: the Halls T2 step (D-1103 points 619, 622)
  run(s, { t: 'build', building: 'Library' });
  s.base.prestige.held = 1000;
  for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = [];
  run(s, { t: 'assign', unit: s.roster.mercs[0]!.id, building: 'Work Yard', job: 0 });
  return s;
}
const research = (s: GameState): GameState => ({ ...s, screen: { name: 'base' } });
/** D-1192: one building's own upgrade screen open. */
const on = (s: GameState, b: string): GameState => ({ ...s, screen: { name: 'research', id: b, from: 'base' } });
/** D-1192: every built building's buys, each listed on its own upgrade screen (deduplicated: Auto tiles sits on each production one). */
const allBuys = (s: GameState): Choice[] => [...new Map(Object.keys(s.base.buildings).flatMap(b => choices(on(s, b))).filter(c => c.cmd.t !== 'open' && c.cmd.t !== 'back').map(c => [c.id, c] as const)).values()];
/** Home work alone on a copy (step 3), returning what each building made. */
function made(s: GameState): Record<string, Record<string, number>> {
  const t = JSON.parse(JSON.stringify(s)) as GameState;
  runHomeWork(t, [], []);
  return t.base.made;
}

// Gold levels open only once a building stands at tier 4 (P.base.goldBranch.fromTier; the designer: "gold levels should only appear in
// T4."). The tests below exercise a level's mechanics on tier-1 buildings, so the gate is lowered for this file; the first test is the gate's.
const FROM_TIER = P.base.goldBranch.fromTier;
describe('gold levels open only in tier 4', () => {
  it('a building below tier 4 offers no gold level, on a good or on the building; at tier 4 both are offered, +10% a level, the first of a good at P.base.goldBranch.baseGold', () => {
    expect(FROM_TIER).toBe(4);
    P.base.goldBranch.fromTier = FROM_TIER; // this test alone runs at the real gate
    expect(P.base.goldBranch.pct).toBeCloseTo(0.1); // D-1023
    const s = base();
    s.base.prestige.held = 1e6;
    const gold = (x: GameState): string[] => allBuys(x).filter(c => c.cmd.t === 'boost' || c.cmd.t === 'goldLevel').map(c => c.id);
    expect(gold(s)).toEqual([]);
    expect(boostView(s).filter(v => v.building === 'Work Yard').every(v => v.blocked === 'opens at T4')).toBe(true);
    const ev: GameEvent[] = [];
    applyBaseCommand(s, { t: 'boost', building: 'Work Yard', good: 'wood' }, ev);
    applyBaseCommand(s, { t: 'goldLevel', building: 'Library' }, ev);
    expect(ev.filter(e => e.t === 'error')).toHaveLength(2);
    for (const name of ['Work Yard', 'Library']) { const b = s.base.buildings[name]!; Object.assign(b.nodes, { t2: 1, t3: 1, t4: 1 }); b.tier = 4; }
    expect(gold(s).length).toBeGreaterThanOrEqual(2);
    expect(boostCost('Work Yard', 'wood', 0).gold).toBe(P.base.goldBranch.baseGold);
    expect(boostCost('Work Yard', 'wood', 1).gold).toBe(Math.round(P.base.goldBranch.baseGold * P.base.goldBranch.growth));
    run(s, { t: 'boost', building: 'Work Yard', good: 'wood' });
    run(s, { t: 'goldLevel', building: 'Library' });
    P.base.goldBranch.fromTier = 1;
  });
});
beforeAll(() => { P.base.goldBranch.fromTier = 1; });
afterAll(() => { P.base.goldBranch.fromTier = FROM_TIER; });

describe('D-1018 (amends D-0453, D-0549): a production good\'s gold levels, +10% Effectiveness', () => {
  it('cost gold, compounding a level, never goods, with no cap; no Prestige up to +55% (6 levels), then one T4 upgrade\'s, half of it more a level (point 3033)', () => {
    const first = P.prestige.purchase[3]!, step = Math.round(first / 2);
    for (let k = 0; k < 40; k++) {
      const c = boostCost('Work Yard', 'wood', k);
      expect(c.gold).toBe(Math.round(P.base.goldBranch.baseGold * P.base.goldBranch.growth ** k));
      expect(c.prestige).toBe(k < 6 ? 0 : first + step * (k - 6));
      expect(boostCost('Embassy', 'wood', k).prestige).toBe(0); // no production building here (point 1635)
      expect(c.wp).toBe(0); expect(c.materials).toEqual([]);
    }
    const s = base();
    s.gold = 1e9;
    const inUse = prestigeInUse(s), entries = s.base.prestige.entries.length, gold0 = s.gold;
    for (let k = 0; k < 6; k++) run(s, { t: 'boost', building: 'Work Yard', good: 'wood' });
    expect(s.base.buildings['Work Yard']!.boosts).toEqual({ wood: 6 });
    const t = boostTotals(s);
    expect(t.copies).toBe(6);
    expect(gold0 - s.gold).toBe(t.gold);
    expect(prestigeInUse(s)).toBe(inUse); // up to +55%: no Prestige held
    expect(s.base.prestige.entries).toHaveLength(entries);
    const mods = (): number => buildingMods(s, s.base.buildings['Work Yard']!, activeNodes(s, s.base.buildings['Work Yard']!), 0), before = mods();
    expect(boostMods(s, s.base.buildings['Work Yard']!).wood).toBeCloseTo(6 * P.base.goldBranch.pct);
    expect(boostView(s).find(v => v.good === 'wood')!.factor).toBeCloseTo(boostPct(6));
    s.base.prestige.held = inUse + first - 1; // one short of the seventh's
    expect(boostView(s).find(v => v.good === 'wood')!.blocked).toMatch(/^short of Prestige/);
    s.base.prestige.held = 1e6;
    for (let k = 0; k < 2; k++) run(s, { t: 'boost', building: 'Work Yard', good: 'wood' });
    expect(prestigeInUse(s) - inUse).toBe(first + first + step);
    expect(s.base.prestige.entries.at(-1)).toMatchObject({ kind: 'level', building: 'Work Yard', node: 'wood#8', cost: first + step });
    expect(boostMods(s, s.base.buildings['Work Yard']!).wood).toBeCloseTo(8 * P.base.goldBranch.pct);
    expect(mods()).toBeCloseTo(before, 9); // the entry adds nothing to the whole building
    expect(upkeep(s)[0]).toMatchObject({ name: 'Work Yard: wood, gold level 8', cost: first + step });
  });

  it('point 3033: a save from before the new prices gets the gold back once, loses the levels of a building without toggles, and holds the Prestige past +55%', () => {
    const s = base(), old = (n: number): number => Array.from({ length: n }, (_, k) => Math.round(1085 * 1.5 ** k)).reduce((a, x) => a + x, 0), now = (n: number, f: number): number => Array.from({ length: n }, (_, k) => Math.round(f * 1.5 ** k)).reduce((a, x) => a + x, 0);
    delete s.base.goldLevelsV;
    s.base.buildings['Work Yard']!.boosts = { wood: 7 };
    s.base.buildings.Library!.goldLevels = 2;
    s.base.buildings['War Room'] ??= makeBuilding('War Room'); s.base.buildings['War Room']!.goldLevels = 1;
    s.base.prestige.entries.push({ id: 'x', kind: 'level', building: 'War Room', node: 'level#1', label: '', cost: 0, disabled: false, eff: 1, week: 1 });
    const g = P.base.goldBranch, gold = s.gold, use = prestigeInUse(s);
    mendSave(s);
    const want = gold + old(7) - now(7, g.baseGold) + old(2) - now(2, g.buildingGold) + old(1);
    expect(s.gold).toBe(want);
    expect(prestigeInUse(s) - use).toBe(P.prestige.purchase[3]);
    expect(s.base.buildings['War Room']!.goldLevels).toBeUndefined();
    expect(s.base.prestige.entries.some(e => e.building === 'War Room' && e.kind === 'level')).toBe(false);
    mendSave(s);
    expect(s.gold).toBe(want);
  });

  it('point 3025: a building without toggles has no gold levels', () => {
    const has = Object.keys(BUILDINGS).filter(b => hasGoldBranch(b) || boostGoods(b).length);
    for (const b of has) expect(treeOf(b).some(n => n.kind === 'toggle'), b).toBe(true);
    for (const b of ['Inn', 'Captive Market', 'War Room', 'Contracts Office', 'Reliquary']) expect(has, b).not.toContain(b);
    for (const b of ['Library', 'Mess Hall', 'Dormitory', 'Training Pit', 'Farm', 'Embassy']) expect(has, b).toContain(b);
  });

  it('add their Effectiveness to that good\'s tiles only: the building\'s WP and the other goods\' tiles stay', () => {
    const s = base(), wy = s.base.buildings['Work Yard']!;
    run(s, { t: 'buy', building: 'Work Yard', node: 'yield:water' });
    wy.tiles = ['wood', 'water', 'wood', 'water'];
    const before = made(s)['Work Yard']!, t0 = JSON.parse(JSON.stringify(s)) as GameState;
    runHomeWork(t0, [], []);
    const E = t0.base.wp['Work Yard']!.eff;
    for (let k = 0; k < 3; k++) run(s, { t: 'boost', building: 'Work Yard', good: 'wood' });
    const after = made(s)['Work Yard']!, t1 = JSON.parse(JSON.stringify(s)) as GameState;
    runHomeWork(t1, [], []);
    expect(after.wood).toBeCloseTo((before.wood! * (E + 3 * P.base.goldBranch.pct)) / E);
    expect(after.water).toBeCloseTo(before.water!);
    expect(t1.base.output['Work Yard']).toBeCloseTo(t0.base.output['Work Yard']!); // the building's work points are untouched
  });

  it('are never dimmed: a Prestige shortfall leaves them whole', () => {
    const s = base(), wy = s.base.buildings['Work Yard']!;
    for (let k = 0; k < 2; k++) run(s, { t: 'boost', building: 'Work Yard', good: 'wood' });
    s.base.prestige.held = 0;
    applyEff(s);
    expect(boostMods(s, wy).wood).toBeCloseTo(2 * P.base.goldBranch.pct);
  });

  it('is offered only for a good the building makes now, only once the Library stands, and only with the gold', () => {
    const s = newGame({ seed: 2 });
    s.phase = 'plan';
    s.gold = 1e5;
    expect(boostView(s).every(v => v.blocked === 'build a Prestige building first')).toBe(true); // D-1136 (D-1103 point 557): any Prestige building opens it
    expect(allBuys(s).some(c => c.cmd.t === 'boost')).toBe(false);
    run(s, { t: 'build', building: 'Library' });
    s.base.prestige.held = 100;
    expect(boostView(s).filter(v => v.building === 'Work Yard').map(v => v.good)).toEqual(['wood']); // water is a yield: not before it is bought
    expect(boostGoods('Work Yard')).toContain('water');
    run(s, { t: 'buy', building: 'Work Yard', node: 'yield:water' });
    expect(boostView(s).filter(v => v.building === 'Work Yard').map(v => v.good)).toEqual(['wood', 'water']);
    s.gold = P.base.goldBranch.baseGold - 1;
    expect(boostView(s).find(v => v.good === 'wood')!.blocked).toMatch(/^short of gold/);
    const ev: GameEvent[] = [];
    applyBaseCommand(s, { t: 'boost', building: 'Work Yard', good: 'wood' }, ev);
    expect(ev.some(e => e.t === 'error')).toBe(true);
    expect(boostGoods('Library')).toEqual([]); // a Prestige building makes no goods
  });

  it('previews the cost, the output now and next and the payback from last week\'s tile plan', () => {
    const s = base(), wy = s.base.buildings['Work Yard']!;
    wy.tiles = ['wood', 'wood', 'wood'];
    runHomeWork(s, [], []);
    const units = s.base.made['Work Yard']!.wood!, E = s.base.wp['Work Yard']!.eff;
    const c = allBuys(s).find(x => x.cmd.t === 'boost' && (x.cmd as { good: string }).good === 'wood')!;
    expect(c.id).toMatch(/^bo\d+g1$/);
    expect(c.preview).toMatchObject({ gold: boostCost('Work Yard', 'wood', 0).gold, prestige: 0, copies: 0, factor: 0, next: boostPct(1) });
    const gain = (units * P.base.goldBranch.pct) / E * unitWork('wood') * P.base.wpToGold; // wood's own work a unit (D-1103 point 977: a T1 unit, no longer 1 WP)
    expect(c.preview!.payback).toBeCloseTo(boostCost('Work Yard', 'wood', 0).gold / gain, 0);
  });

  it('caps the gain where last week\'s make-until target or inputs, not the work, stopped the good', () => {
    const s = base(), wy = s.base.buildings['Work Yard']!;
    wy.tiles = ['wood', 'wood', 'wood'];
    wy.targets = { wood: s.stock.wood! + 0.5 }; // the target stops it after half a unit, work left over
    runHomeWork(s, [], []);
    const v = boostView(s).find(x => x.good === 'wood')!;
    expect(v.made).toBeCloseTo(0.5, 1);
    expect(v).toMatchObject({ capped: true, payback: null, nextMade: v.made });
    const c = allBuys(s).find(x => x.cmd.t === 'boost' && (x.cmd as { good: string }).good === 'wood')!;
    expect(c.preview!.payback).toBeNull(); // the auto-player's boostAct skips it
    expect(c.label).toMatch(/make-until target or inputs, not WP/);
  });

  it('a building card links to its own upgrade screen (D-1192; the text UI\'s `do research` from the card)', () => {
    const s = base();
    s.screen = { name: 'building', id: 'Work Yard', from: 'base' };
    const c = textChoices(s).find(x => x.cmd.t === 'open' && (x.cmd as { screen: string }).screen === 'research');
    expect(c?.id).toBe('research');
    const t = step(s, c!.cmd).state;
    expect(t.screen).toMatchObject({ name: 'research', id: 'Work Yard' });
    expect(textChoices(t).some(x => x.cmd.t === 'boost')).toBe(true);
  });

  it('is deterministic: the same buys and week give the same state', () => {
    const go = (): string => {
      const s = base(3);
      for (let k = 0; k < 4; k++) run(s, { t: 'boost', building: 'Work Yard', good: 'wood' });
      runHomeWork(s, [], []);
      return JSON.stringify(s);
    };
    expect(go()).toBe(go());
  });
});

describe('D-0453, D-1192: each building\'s own screen holds its purchases (choice ids ru and bo)', () => {
  it('lists every buyable tree node of every built building and every boost, with unique ids, each accepted on its own screen', () => {
    const s = base();
    for (const b of ['Farm', 'Mess Hall', 'Workshop']) { run(s, { t: 'build', building: b }); }
    run(s, { t: 'buy', building: 'Work Yard', node: 'yield:water' });
    const cs = allBuys(s), r = (c: Choice): GameState => on(s, (c.cmd as { building: string }).building);
    expect(new Set(cs.map(c => c.id)).size).toBe(cs.length);
    const buys = cs.filter(c => c.cmd.t === 'buy'), boosts = cs.filter(c => c.cmd.t === 'boost');
    expect(buys.every(c => /^ru\d+n\d+$/.test(c.id))).toBe(true);
    expect(boosts.every(c => /^bo\d+g\d+$/.test(c.id))).toBe(true);
    for (const b of ['Farm', 'Mess Hall', 'Workshop', 'Work Yard']) expect(buys.some(c => (c.cmd as { building: string }).building === b), b).toBe(true);
    expect(boosts.map(c => (c.cmd as { good: string }).good).sort()).toEqual(['planks', 'vegetables', 'water', 'wood']); // the Workshop starts with planks (D-1103 point 752; was rope, point 330)
    for (const c of [...buys, ...boosts]) expect(step(r(c), c.cmd).events.filter(e => e.t === 'error'), c.id).toEqual([]);
    // the ids stay put as things are bought
    const after = step(r(boosts[0]!), boosts[0]!.cmd).state;
    expect(choices(after).find(c => sameGood(c, boosts[0]!))?.id).toBe(boosts[0]!.id);
  });
});
const sameGood = (a: { cmd: unknown }, b: { cmd: unknown }): boolean => JSON.stringify(a.cmd) === JSON.stringify(b.cmd);

describe('D-0491, D-1018: no Effectiveness node; a building-wide gold level, gold alone, on every other building with toggles', () => {
  it('no tree holds an Effectiveness node, and buy ids keep its retired place (ru<b>n2 is still the second step)', () => {
    for (const b of Object.keys(BUILDINGS)) expect(treeOf(b).some(n => n.id === 'eff'), b).toBe(false);
    const s = base();
    run(s, { t: 'build', building: 'Farm' });
    const t2 = allBuys(s).find(c => c.cmd.t === 'buy' && c.cmd.building === 'Farm' && c.cmd.node === 't2')!;
    expect(t2.id).toMatch(/^ru\d+n2$/);
  });
  it('a level costs gold (×growth), an entry each, adds P.base.goldBranch.pct to the output; id gb<n>; a Prestige building\'s holds no Prestige (D-1103 point 1289)', () => {
    const s = base(), lib = s.base.buildings.Library!, n = s.base.prestige.entries.length, g = P.base.goldBranch;
    const c0 = allBuys(s).find(c => c.cmd.t === 'goldLevel' && c.cmd.building === 'Library')!;
    expect(c0.id).toMatch(/^gb\d+$/);
    expect(c0.preview).toMatchObject({ gold: g.buildingGold, prestige: 0 });
    expect(allBuys(s).some(c => c.cmd.t === 'goldLevel' && ['Farm', 'Work Yard', 'Prison'].includes(c.cmd.building))).toBe(false); // D-1136: the Dormitory (Quarters' building) has gold levels now
    // D-1103 point 1189: the level spends Prestige, so the Library's unique bonus (Prestige spent) moves too; the gold levels' own part here
    const own = (): number => sumMods(buildingModParts(s, lib, activeNodes(s, lib), 0).filter(p => p.label !== 'Unique bonus'));
    const before = own(), gold = s.gold, inUse = prestigeInUse(s);
    run(s, { t: 'goldLevel', building: 'Library' });
    expect(lib.goldLevels).toBe(1);
    expect(s.gold).toBe(gold - g.buildingGold);
    expect(s.base.prestige.entries).toHaveLength(n + 1);
    expect(s.base.prestige.entries.at(-1)).toMatchObject({ kind: 'level', building: 'Library', cost: 0 });
    expect(prestigeInUse(s) - inUse).toBe(0);
    expect(own()).toBeCloseTo(before + g.pct, 9);
    const g2 = s.gold, u2 = prestigeInUse(s);
    run(s, { t: 'goldLevel', building: 'Library' });
    expect(g2 - s.gold).toBe(Math.round(g.buildingGold * g.growth));
    expect(prestigeInUse(s) - u2).toBe(0);
    // D-1103 point 1635: nor does any other building's
    run(s, { t: 'build', building: 'Mess Hall' });
    const u3 = prestigeInUse(s);
    run(s, { t: 'goldLevel', building: 'Mess Hall' });
    expect(prestigeInUse(s) - u3).toBe(0);
    run(s, { t: 'goldLevel', building: 'Mess Hall' });
    expect(prestigeInUse(s) - u3).toBe(0);
  });
  it('is held like every Prestige cost; a shortfall dims nothing (D-1103 point 1291) and no level can be switched off', () => {
    const s = base(), mess = (() => { run(s, { t: 'build', building: 'Mess Hall' }); return s.base.buildings['Mess Hall']!; })();
    for (let k = 0; k < 2; k++) run(s, { t: 'goldLevel', building: 'Mess Hall' });
    const part = (): number => buildingMods(s, mess, activeNodes(s, mess), 0), full = part();
    s.base.prestige.held = prestigeInUse(s) / 2;
    applyEff(s);
    expect(s.base.prestige.entries.filter(e => e.kind === 'level').every(e => e.eff === 1)).toBe(true);
    expect(part()).toBeCloseTo(full, 9);
  });
  it('D-1103 point 1635: costs no Prestige, so none free stops no gold level', () => {
    const s = base();
    run(s, { t: 'build', building: 'Mess Hall' });
    s.base.prestige.held = 0;
    for (const b of ['Mess Hall', 'Library']) expect(allBuys(s).some(c => c.cmd.t === 'goldLevel' && c.cmd.building === b), b).toBe(true);
  });
  it('a Prestige building is capped at P.base.goldBranch.prestigeCap levels a named step; its next step raises the cap; others have none', () => {
    const s = base(), cap = P.base.goldBranch.prestigeCap;
    s.base.prestige.held = 1e6; // each level holds Prestige (the tier-4 price and up)
    for (let k = 0; k < cap; k++) run(s, { t: 'goldLevel', building: 'Library' });
    const ev: GameEvent[] = [];
    applyBaseCommand(s, { t: 'goldLevel', building: 'Library' }, ev);
    expect(ev.some(e => e.t === 'error')).toBe(true);
    run(s, { t: 'buy', building: 'Library', node: 't2' });
    run(s, { t: 'goldLevel', building: 'Library' });
    expect(s.base.buildings.Library!.goldLevels).toBe(cap + 1);
    run(s, { t: 'build', building: 'Mess Hall' });
    for (let k = 0; k < cap + 2; k++) run(s, { t: 'goldLevel', building: 'Mess Hall' });
    expect(s.base.buildings['Mess Hall']!.goldLevels).toBe(cap + 2);
  });
});

describe('D-0455: the slot of an unlimited Job costs no Prestige', () => {
  it.skip('costs goods and gold only, holds no entry and never dims; a capped slot keeps its Prestige', () => {
    const laborer = treeOf('Work Yard').find(n => n.kind === 'slot')!, gladiator = treeOf('Colosseum').find(n => n.kind === 'slot')!; // D-1017: the Library has one Scribe place, so the capped slot is the Colosseum's
    expect(laborer.max).toBeNull();
    for (let k = 0; k < 6; k++) { expect(nodeCost('Work Yard', laborer, k).prestige).toBe(0); expect(nodeCost('Work Yard', laborer, k).gold).toBeGreaterThan(0); }
    expect(gladiator.max).not.toBeNull();
    expect(nodeCost('Colosseum', gladiator, 0).prestige).toBeGreaterThan(0);
    const s = base(), n = s.base.prestige.entries.length;
    run(s, { t: 'buy', building: 'Work Yard', node: laborer.id });
    run(s, { t: 'buy', building: 'Work Yard', node: laborer.id });
    expect(s.base.buildings['Work Yard']!.jobs[0]!.slots).toBe(3);
    expect(s.base.prestige.entries).toHaveLength(n);
  });
});

describe('the text UI\'s build menu and upgrade screens (research-screen.md "Text UI", D-1192)', () => {
  /** The fixture: the Library, the Work Yard with its water yield, last week's wood made, the Farm and Mess Hall researched and built. */
  function late(): GameState {
    const s = base();
    for (const b of ['Farm', 'Mess Hall']) { run(s, { t: 'build', building: b }); }
    run(s, { t: 'buy', building: 'Work Yard', node: 'yield:water' });
    s.base.made = { 'Work Yard': { wood: 6 } };
    s.stock.wood = 5; s.stock.water = 50; // wood the lowest stock: this week's work goes to it (the gold line reads this week as planned)
    return research(s);
  }
  const show = (s: GameState, view?: string[]): string => renderScreen(s, textChoices(s), view);

  it('D-1192: the Base screen prints the build menu (each build\'s and door\'s id inline, not in the list); a building\'s own screen prints its board with its buys inline', () => {
    const s = late(), text = show(s);
    expect(text).toMatch(/^BUILD MENU, a tree from the centre \(goods and gold, no ◆/m);
    for (const l of ['MORALE', 'FARMLAND', 'INDUSTRY', 'PRESTIGE', 'QUESTS', 'THRALLS']) expect(text).toMatch(new RegExp(`^ {2}\\S+ ${l}$`, 'm'));
    expect(text).toMatch(/^ {4}\[v\] Work Yard ▲\d+ \[rs\d+\]$/m); // a root, built
    expect(text).toMatch(/^ {6}└ \[\^\] [^◆]+ \[bd\d+\] \[rs\d+\]$/m); // a build behind its parent: its one price, no ◆ (point 2793), its id and its door
    expect(text).toMatch(/^ {8}└ \[#\] Apothecary · after the Tailor \[rs\d+\]$/m); // D-1103 point 797: the Tailor's child under it (point 1208: the Shrine left the Kitchen)
    expect(text).not.toMatch(/^ *\d+\. \[(rs\d|bd)/m); // inline, not in the numbered list
    const own = step(s, textChoices(s).find(c => c.cmd.t === 'open' && c.cmd.screen === 'research' && c.cmd.id === 'Work Yard')!.cmd).state, one = show(own);
    expect(one).toMatch(/^UPGRADES · 🪙 \d+ · ◆ \d+ free of \d+ · next prize at ◆\d+/m);
    expect(one).toMatch(/^.+ WORK YARD · Work Yard ●○○○ · Laborers cut wood here/m);
    expect(one).toMatch(/^STEP 2 · \[\^\] .+\[ru\d+n2\]$/m);
    expect(one).toMatch(/^GOLD LEVELS, again and again$/m);
    expect(one).toMatch(/^PRESTIGE HELD HERE/m);
    expect(one).not.toMatch(/^ *\d+\. \[(ru|bo|gb|dis|en)/m); // the buys print inline with their ids
    expect(one).toMatch(/^ *\d+\. \[back\]/m);
    const look = show(own, ['look', 'Timber', 'Sheds']);
    expect(look).toMatch(/TIMBER SHEDS · Work Yard · \[\^\]/);
    expect(look).toMatch(/^Buy: do ru\d+n2$/m);
  });

  it('before the Library: the build menu offers the Library and gates the rest on it; a card lists only its place buys and points to its upgrades', () => {
    const shut = show(research(newGame({ seed: 1 })));
    expect(shut).toMatch(/^ {4}\[\^\] Library .+ \[bd\d+\] \[rs\d+\]$/m);
    expect(shut).toMatch(/└ \[#\] Mess Hall · build a Prestige building first \[rs\d+\]/); // D-1103 point 1378: any Prestige building
    const s = late();
    const card = { ...s, screen: { name: 'building' as const, id: 'Work Yard', from: 'base' as const } };
    // the designer, 2026-11-20 ("buy a room directly from dormitory", "same with job slots"): a card lists its place buys only; the rest are on its own screen
    expect(textChoices(card).filter(c => c.cmd.t === 'buy').every(c => c.cmd.t === 'buy' && isPlaceNode(c.cmd.building, c.cmd.node))).toBe(true);
    expect(choices(card).some(c => c.cmd.t === 'buy' && !isPlaceNode(c.cmd.building, c.cmd.node))).toBe(true);
    const dorm = { ...s, screen: { name: 'dorm' as const, from: 'base' as const } };
    expect(renderScreen(dorm, textChoices(dorm))).toMatch(/Next: build another Dormitory \(\+4 beds\): .*(from the build menu \(back to the Base screen, do bd\d+\)|short of|opens)/); // D-1103 point 930
  });

  it('the grid\'s hint works: `do research` (or `show research Dormitory`) from the Dormitory opens its own screen (the GUI tile\'s one choice)', async () => {
    const s = late(), dorm = { ...s, screen: { name: 'dorm' as const, from: 'base' as const } };
    expect(textChoices(dorm).find(c => c.id === 'research')?.cmd).toEqual({ t: 'open', screen: 'research', id: 'Dormitory' });
    const sent: string[] = [];
    const t = await openByName(dorm, 'research', async (x, c) => { sent.push(c.cmd.t); return step(x, c.cmd).state; }, 'Dormitory');
    expect(sent).toEqual(['open']);
    expect(t!.screen).toMatchObject({ name: 'research', id: 'Dormitory' });
    expect(show(t!)).toMatch(/DORMITORY · .+ · Mercs sleep here/);
    const far = await openByName(dorm, 'research', async (x, c) => step(x, c.cmd).state, 'Farm'); // another building: back to the base, then its door
    expect(far!.screen).toMatchObject({ name: 'research', id: 'Farm' });
    expect(await openByName(dorm, 'nowhere', async (x, c) => step(x, c.cmd).state)).toBeNull();
  });
});

describe('the Research outline (D-0462, engine read helpers)', () => {
  it('holds every building once, children after their same-group parent; a real late base\'s frame stays about 50 rows', () => {
    const s = research(newGame({ seed: 1 })), groups = researchOutline(s), rows = groups.flatMap(g => g.rows);
    expect(rows).toHaveLength(Object.keys(BUILDINGS).length);
    for (const r of rows) if (r.parent) {
      expect(rows.find(x => x.name === r.parent)!.group).toBe(r.group);
      expect(rows.findIndex(x => x.name === r.parent)).toBeLessThan(rows.findIndex(x => x.name === r.name));
      expect(r.depth).toBe(rows.find(x => x.name === r.parent)!.depth + 1);
    }
    expect(1 + groups.length + rows.length + 1).toBeLessThanOrEqual(61); // D-1103 point 1826: the Gate joined; D-1103 point 1788: Pillory Hall and the Watchtower joined; D-1103 point 1268: the Armory and the Port joined; D-1136: the Brewery, Scriptorium and Atelier joined; relic, groups, buildings, in use (D-1122: the Embassy; D-1063: the Thrall Mess and the Discipline Yard joined; D-1070: the Apothecary; D-1094: the Broker's Hall)
  });
  it('folds a tier whose step is not bought; a node\'s state is bought, buy, short or locked', () => {
    const s = base(), b = s.base.buildings['Work Yard']!;
    const tv = treeView(s, b);
    expect(tv[0]!.label).toBe('Opened by Build');
    expect(tv[0]!.opened).toBe(true);
    expect(tv.filter(t => t.tier > 1).every(t => !t.opened)).toBe(true);
    expect(foldText({ ...tv[1]!, nodes: tv[1]!.nodes.slice(0, 1) })).toBe(`${tv[1]!.label}: 1 more node`);
    expect(tv.flatMap(t => t.nodes).every(v => ['bought', 'buy', 'short', 'locked'].includes(v.state))).toBe(true);
    expect(tv[0]!.nodes.find(v => v.node.kind === 'slot')!.noPrestige).toBe(true);
  });
});

describe('the auto-player sinks spare gold into production gold levels (D-0453, D-1018)', () => {
  playIt('keeps every pick legal over 20 weeks on seed 8', () => {
    let s = newGame({ seed: 8 }), guard = 0;
    while (s.week <= 20 && guard++ < 20000) {
      const c = autoPick(s, choices(s))!;
      const r = step(s, c.cmd);
      expect(r.events.filter(e => e.t === 'error'), `${c.id} week ${s.week}`).toEqual([]);
      s = r.state;
    }
  }, 120_000);
  playIt('buys a gold level with gold to spare once last week\'s tiles were bound by the work', () => {
    let s = base();
    s.gold = 1e9;
    s.base.buildings['Work Yard']!.tiles = ['wood', 'wood', 'wood'];
    s.base.buildings['Work Yard']!.targets = { wood: 1e6 };
    runHomeWork(s, [], []);
    let bought = false;
    const pb = HABITS.boostPaybackWeeks;
    HABITS.boostPaybackWeeks = 1e9; // one laborer's wood pays a 400 g boost back in centuries: the habit's payback is not the point here
    for (let k = 0; k < 3000 && !bought && s.phase === 'plan'; k++) {
      const c = autoPick(s, choices(s))!;
      if (c.cmd.t === 'endWeek') break;
      bought = c.cmd.t === 'boost';
      s = step(s, c.cmd).state;
    }
    HABITS.boostPaybackWeeks = pb;
    expect(bought).toBe(true);
  }, 120_000);
});
