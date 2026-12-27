// Gold levels (D-0491, D-1018, D-1103 points 3056, 3057): one a building with toggles, production too; Research holds every purchase.
// D-0455: the slot of an unlimited Job costs no Prestige. The text UI's Research outline and its views, the outline's read helpers (D-0462).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { playIt } from './play';
import { P, choices, foldText, newGame, nodeCost, prestigeInUse, researchOutline, step, treeOf, treeView, upkeep } from '../src/engine';
import { applyBaseCommand, isPlaceNode, makeBuilding, runHomeWork, unitWork } from '../src/engine/base';
import { goldLevelView } from '../src/engine/base/actions';
import { activeNodes, applyEff, buildingModParts, buildingMods, sumMods } from '../src/engine/base/rules';
import { goldLevelCost, hasGoldBranch } from '../src/engine/base/tree';
import { mendSave } from '../src/engine/text/ai';
import { BUILDINGS, GOODS } from '../src/engine/data';
import type { BaseCommand, Choice, GameEvent, GameState } from '../src/engine/types';
import { openByName, renderScreen, textChoices } from '../src/cli/screen';
import { autoPick } from '../src/cli/policy';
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
  it('a building below tier 4 offers none; at tier 4 production and the rest both do, +10% a level', () => {
    expect(FROM_TIER).toBe(4);
    P.base.goldBranch.fromTier = FROM_TIER; // this test alone runs at the real gate
    expect(P.base.goldBranch.pct).toBeCloseTo(0.1); // D-1023
    const s = base();
    s.base.prestige.held = 1e6;
    const gold = (): string[] => allBuys(s).filter(c => c.cmd.t === 'goldLevel').map(c => (c.cmd as { building: string }).building).sort();
    expect(gold()).toEqual([]);
    const ev: GameEvent[] = [];
    for (const building of ['Work Yard', 'Library']) applyBaseCommand(s, { t: 'goldLevel', building }, ev);
    expect(ev.filter(e => e.t === 'error')).toHaveLength(2);
    for (const name of ['Work Yard', 'Library']) { const b = s.base.buildings[name]!; Object.assign(b.nodes, { t2: 1, t3: 1, t4: 1 }); b.tier = 4; }
    expect(gold()).toEqual(['Library', 'Work Yard']);
    P.base.goldBranch.fromTier = 1;
  });
});
beforeAll(() => { P.base.goldBranch.fromTier = 1; });
afterAll(() => { P.base.goldBranch.fromTier = FROM_TIER; });

describe('D-1103 points 3056, 3057: one gold level a building, production too, at the designer\'s prices' , () => {
  it('100, 200, 300, 400, 500, then 1000 + 10 Prestige, 2000 + 20, 4000 + 30, ... at production; the same gold and no Prestige elsewhere', () => {
    const at = (b: string): number[][] => Array.from({ length: 10 }, (_, k) => { const c = goldLevelCost(b, k); expect(c.wp).toBe(0); expect(c.materials).toEqual([]); return [c.gold, c.prestige]; });
    const gold = [100, 200, 300, 400, 500, 1000, 2000, 4000, 8000, 16000];
    for (const b of ['Farm', 'Work Yard', 'Smithy']) expect(at(b)).toEqual(gold.map((g, k) => [g, Math.max(0, k - 4) * 10]));
    for (const b of ['Library', 'Mess Hall', 'Training Pit', 'Embassy']) expect(at(b)).toEqual(gold.map(g => [g, 0]));
    expect(P.base.goldBranch.free * P.base.goldBranch.pct).toBeCloseTo(0.5);
  });

  it('raises every good the building makes; past the free levels it holds Prestige and is refused without it', () => {
    const s = base(), wy = s.base.buildings['Work Yard']!;
    run(s, { t: 'buy', building: 'Work Yard', node: 'yield:water' });
    wy.tiles = ['wood', 'water', 'wood', 'water'];
    const before = made(s)['Work Yard']!, t0 = JSON.parse(JSON.stringify(s)) as GameState;
    runHomeWork(t0, [], []);
    const E = t0.base.wp['Work Yard']!.eff, use = prestigeInUse(s), gold = s.gold;
    for (let k = 0; k < 5; k++) run(s, { t: 'goldLevel', building: 'Work Yard' });
    expect(gold - s.gold).toBe(1500);
    expect(prestigeInUse(s)).toBe(use);
    const after = made(s)['Work Yard']!;
    for (const g of ['wood', 'water']) expect(after[g]).toBeCloseTo((before[g]! * (E + 0.5)) / E);
    s.base.prestige.held = use + 9;
    expect(goldLevelView(s).find(v => v.building === 'Work Yard')!.blocked).toMatch(/^short of Prestige/);
    s.base.prestige.held = 1e6;
    for (let k = 0; k < 2; k++) run(s, { t: 'goldLevel', building: 'Work Yard' });
    expect(prestigeInUse(s) - use).toBe(30);
    expect(upkeep(s)[0]).toMatchObject({ name: 'Work Yard: gold level 7', cost: 20 });
  });

  it('a save from before is mended once: a good\'s levels and those of a building without toggles are paid back whole, the others the difference', () => {
    const sum = (n: number, f: (k: number) => number): number => Array.from({ length: n }, (_, k) => f(k)).reduce((a, x) => a + x, 0), old = (k: number): number => Math.round(1085 * 1.5 ** k);
    const make = (v?: number): GameState => {
      const s = base();
      if (v) s.base.goldLevelsV = v; else delete s.base.goldLevelsV;
      s.base.buildings['Work Yard']!.boosts = { wood: 7 };
      s.base.buildings.Library!.goldLevels = 2;
      s.base.prestige.entries.push({ id: 'y', kind: 'level', building: 'Work Yard', node: 'wood#7', label: '', cost: 49, disabled: false, eff: 1, week: 1 });
      return s;
    };
    const s = make(), gold = s.gold, use = prestigeInUse(s);
    s.base.buildings['War Room'] ??= makeBuilding('War Room'); s.base.buildings['War Room']!.goldLevels = 1;
    s.base.prestige.entries.push({ id: 'x', kind: 'level', building: 'War Room', node: 'level#1', label: '', cost: 0, disabled: false, eff: 1, week: 1 });
    for (let k = 0; k < 2; k++) mendSave(s); // the second changes nothing
    expect(s.gold).toBe(gold + sum(7, old) + sum(2, old) - 300 + old(0));
    expect(use - prestigeInUse(s)).toBe(49);
    expect(s.base.buildings['Work Yard']!.boosts).toBeUndefined();
    expect(s.base.buildings['War Room']!.goldLevels).toBeUndefined();
    expect(s.base.prestige.entries.some(e => ['War Room', 'Work Yard'].includes(e.building) && e.kind === 'level')).toBe(false);
    const u = make(1), g1 = u.gold; // saved while a good's levels cost 10 gold
    mendSave(u);
    expect(u.gold).toBe(g1 + 10 + 15 + 23 + 34 + 51 + 76 + 114);
    expect(u.base.buildings.Library!.goldLevels).toBe(2);
  });

  it('point 3025: a building without toggles has none, every other has one', () => {
    for (const b of Object.keys(BUILDINGS)) expect(hasGoldBranch(b), b).toBe(treeOf(b).some(n => n.kind === 'toggle'));
    for (const b of ['Inn', 'Captive Market', 'War Room', 'Contracts Office', 'Reliquary', 'Prison']) expect(hasGoldBranch(b), b).toBe(false);
  });

  it('a building card links to its own upgrade screen (D-1192; the text UI\'s `do research` from the card)', () => {
    const s = base();
    s.screen = { name: 'building', id: 'Work Yard', from: 'base' };
    const c = textChoices(s).find(x => x.cmd.t === 'open' && (x.cmd as { screen: string }).screen === 'research');
    expect(c?.id).toBe('research');
    const t = step(s, c!.cmd).state;
    expect(t.screen).toMatchObject({ name: 'research', id: 'Work Yard' });
    expect(textChoices(t).some(x => x.cmd.t === 'goldLevel')).toBe(true);
  });

});

describe('D-0453, D-1192: each building\'s own screen holds its purchases (choice ids ru and gb)', () => {
  it('lists every buyable tree node of every built building and every gold level, with unique ids, each accepted on its own screen', () => {
    const s = base();
    for (const b of ['Farm', 'Mess Hall', 'Workshop']) { run(s, { t: 'build', building: b }); }
    run(s, { t: 'buy', building: 'Work Yard', node: 'yield:water' });
    const cs = allBuys(s), r = (c: Choice): GameState => on(s, (c.cmd as { building: string }).building);
    expect(new Set(cs.map(c => c.id)).size).toBe(cs.length);
    const buys = cs.filter(c => c.cmd.t === 'buy'), levels = cs.filter(c => c.cmd.t === 'goldLevel');
    expect(buys.every(c => /^ru\d+n\d+$/.test(c.id))).toBe(true);
    expect(levels.every(c => /^gb\d+$/.test(c.id))).toBe(true);
    for (const b of ['Farm', 'Mess Hall', 'Workshop', 'Work Yard']) expect(buys.some(c => (c.cmd as { building: string }).building === b), b).toBe(true);
    expect(levels.map(c => (c.cmd as { building: string }).building).sort()).toEqual(expect.arrayContaining(['Farm', 'Library', 'Mess Hall', 'Work Yard', 'Workshop']));
    for (const c of [...buys, ...levels]) expect(step(r(c), c.cmd).events.filter(e => e.t === 'error'), c.id).toEqual([]);
    // the ids stay put as things are bought
    const after = step(r(levels[0]!), levels[0]!.cmd).state;
    expect(choices(after).find(c => sameGood(c, levels[0]!))?.id).toBe(levels[0]!.id);
  });
});
const sameGood = (a: { cmd: unknown }, b: { cmd: unknown }): boolean => JSON.stringify(a.cmd) === JSON.stringify(b.cmd);

describe('D-0491, D-1018: no Effectiveness node; a gold level on every building with toggles', () => {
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
    expect(c0.preview).toMatchObject({ gold: 100, prestige: 0 });
    expect(allBuys(s).some(c => c.cmd.t === 'goldLevel' && ['Prison', 'Gate'].includes(c.cmd.building))).toBe(false); // D-1136: the Dormitory (Quarters' building) has gold levels now
    // D-1103 point 1189: the level spends Prestige, so the Library's unique bonus (Prestige spent) moves too; the gold levels' own part here
    const own = (): number => sumMods(buildingModParts(s, lib, activeNodes(s, lib), 0).filter(p => p.label !== 'Unique bonus'));
    const before = own(), gold = s.gold, inUse = prestigeInUse(s);
    run(s, { t: 'goldLevel', building: 'Library' });
    expect(lib.goldLevels).toBe(1);
    expect(s.gold).toBe(gold - 100);
    expect(s.base.prestige.entries).toHaveLength(n + 1);
    expect(s.base.prestige.entries.at(-1)).toMatchObject({ kind: 'level', building: 'Library', cost: 0 });
    expect(prestigeInUse(s) - inUse).toBe(0);
    expect(own()).toBeCloseTo(before + g.pct, 9);
    const g2 = s.gold, u2 = prestigeInUse(s);
    run(s, { t: 'goldLevel', building: 'Library' });
    expect(g2 - s.gold).toBe(200);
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

describe('the auto-player plays on with gold levels open', () => {
  playIt('keeps every pick legal over 20 weeks on seed 8', () => {
    let s = newGame({ seed: 8 }), guard = 0;
    while (s.week <= 20 && guard++ < 20000) {
      const c = autoPick(s, choices(s))!;
      const r = step(s, c.cmd);
      expect(r.events.filter(e => e.t === 'error'), `${c.id} week ${s.week}`).toEqual([]);
      s = r.state;
    }
  }, 120_000);
});
