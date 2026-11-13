// D-0453: every good a production building makes has an endless, gold-only output boost there; Research holds every purchase.
// D-0455: the slot of an unlimited Job costs no Prestige. The text UI's Research outline and its views, the outline's read helpers (D-0462).
import { describe, expect, it } from 'vitest';
import { P, boostCost, boostFactor, boostGoods, boostTotals, boostView, choices, foldText, newGame, nodeCost, prestigeInUse, researchOutline, step, treeOf, treeView } from '../src/engine';
import { applyBaseCommand, runHomeWork } from '../src/engine/base';
import { activeNodes, buildingMods } from '../src/engine/base/rules';
import { BUILDINGS, GOODS } from '../src/engine/data';
import type { BaseCommand, GameEvent, GameState } from '../src/engine/types';
import { openByName, renderScreen, textChoices } from '../src/cli/screen';
import { autoPick } from '../src/cli/policy';

function run(s: GameState, cmd: BaseCommand): GameEvent[] {
  const ev: GameEvent[] = [];
  applyBaseCommand(s, cmd, ev);
  expect(ev.filter(e => e.t === 'error')).toEqual([]);
  return ev;
}
/** A new game in planning with the Library built, plenty of gold and building goods, a free hand at the Work Yard. */
function base(seed = 1): GameState {
  const s = newGame({ seed });
  s.phase = 'plan';
  s.gold = 1e6;
  for (const g of ['wood', 'planks', 'stone', 'iron', 'clay']) s.stock[g] = 1e4;
  run(s, { t: 'build', building: 'Library' });
  s.base.prestige.held = 1000;
  for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = [];
  run(s, { t: 'assign', unit: s.roster.mercs[0]!.id, building: 'Work Yard', job: 0 });
  return s;
}
const research = (s: GameState): GameState => ({ ...s, screen: { name: 'research' } });
/** Home work alone on a copy (step 3), returning what each building made. */
function made(s: GameState): Record<string, Record<string, number>> {
  const t = JSON.parse(JSON.stringify(s)) as GameState;
  runHomeWork(t, [], []);
  return t.base.made;
}

describe('D-0453: the per-good output boosts', () => {
  it('cost gold only, never Prestige or goods, each copy dearer, with no cap', () => {
    for (const g of ['wood', 'water', 'planks', 'iron', 'gems'].filter(x => GOODS[x])) {
      let last = 0;
      for (let k = 0; k < 40; k++) {
        const c = boostCost(g, k);
        expect(c.prestige).toBe(0);
        expect(c.wp).toBe(0);
        expect(c.materials).toEqual([]);
        expect(c.seed).toBeNull();
        expect(c.gold).toBeGreaterThan(last);
        last = c.gold;
      }
      expect(boostCost(g, 0).gold).toBe(P.base.boost.baseGold[GOODS[g]!.tier - 1]);
    }
    const s = base(), inUse = prestigeInUse(s), entries = s.base.prestige.entries.length, held = s.base.prestige.held, gold0 = s.gold;
    for (let k = 0; k < 30; k++) run(s, { t: 'boost', building: 'Work Yard', good: 'wood' }); // no cap
    expect(s.base.buildings['Work Yard']!.boosts).toEqual({ wood: 30 });
    expect(prestigeInUse(s)).toBe(inUse);
    expect(s.base.prestige.entries).toHaveLength(entries);
    expect(s.base.prestige.held).toBe(held);
    expect(boostView(s).find(v => v.good === 'wood')!.factor).toBeCloseTo(boostFactor(30));
    expect(boostFactor(30)).toBeCloseTo(1 + P.base.boost.pct * 30);
    const t = boostTotals(s);
    expect(t.copies).toBe(30);
    expect(t.gold).toBe(Array.from({ length: 30 }, (_, k) => boostCost('wood', k).gold).reduce((a, b) => a + b, 0));
    expect(gold0 - s.gold).toBe(t.gold); // the gold is all it cost
  });

  it('scale only that good\'s units at that building; the WP and the other goods stay', () => {
    const s = base(), wy = s.base.buildings['Work Yard']!;
    run(s, { t: 'buy', building: 'Work Yard', node: 'yield:water' });
    wy.tiles = ['wood', 'wood', 'wood'];
    const plain = made(s)['Work Yard']!.wood!;
    wy.boosts = { wood: 1 };
    expect(made(s)['Work Yard']!.wood!).toBeCloseTo(plain * boostFactor(1));
    wy.boosts = { wood: 3 };
    expect(made(s)['Work Yard']!.wood!).toBeCloseTo(plain * boostFactor(3));
    const t = JSON.parse(JSON.stringify(s)) as GameState;
    runHomeWork(t, [], []);
    const u = JSON.parse(JSON.stringify(s)) as GameState;
    u.base.buildings['Work Yard']!.boosts = {};
    runHomeWork(u, [], []);
    expect(t.base.output['Work Yard']).toBeCloseTo(u.base.output['Work Yard']!); // the building's work points are untouched
    wy.tiles = ['water', 'water', 'water']; // a wood boost leaves water as it was
    wy.boosts = {};
    const water = made(s)['Work Yard']!.water!;
    wy.boosts = { wood: 5 };
    expect(made(s)['Work Yard']!.water!).toBeCloseTo(water);
  });

  it('leave the other ticked goods\' output as it was: the WP split as unboosted, then the boosted good grows by its factor', () => {
    const s = base(), wy = s.base.buildings['Work Yard']!;
    run(s, { t: 'buy', building: 'Work Yard', node: 'yield:water' });
    wy.tiles = ['wood', 'water', 'wood', 'water'];
    s.stock.wood = 5; s.stock.water = 5; // equal stock: lowest first alternates between them
    const plain = made(s)['Work Yard']!;
    expect(plain.wood! > 0 && plain.water! > 0).toBe(true);
    for (const k of [1, 3, 10]) {
      wy.boosts = { wood: k };
      const m = made(s)['Work Yard']!;
      expect(m.water).toBeCloseTo(plain.water!);
      expect(m.wood).toBeCloseTo(plain.wood! * boostFactor(k));
    }
    wy.targets = { wood: 5 + plain.wood! * 1.1 }; // the target caps the boosted good; D-0549: its spare work moves on to the next tiles (water)
    wy.boosts = { wood: 3 };
    const t = made(s)['Work Yard']!;
    expect(t.wood).toBeCloseTo(plain.wood! * 1.1);
    expect(t.water!).toBeGreaterThan(plain.water!);
  });

  it('rebases the preview on last week\'s WP: a copy bought since last week counts at its factor', () => {
    const s = base(), wy = s.base.buildings['Work Yard']!;
    wy.tiles = ['wood', 'wood', 'wood'];
    runHomeWork(s, [], []);
    const units = s.base.made['Work Yard']!.wood!; // last week's WP, unboosted
    run(s, { t: 'boost', building: 'Work Yard', good: 'wood' });
    const v = boostView(s).find(x => x.good === 'wood')!;
    const gain = units * (boostFactor(2) - boostFactor(1)) * 1 * P.base.wpToGold; // wood's own work is 1 WP a unit
    expect(v.made).toBeCloseTo(units * boostFactor(1), 1);
    expect(v.nextMade).toBeCloseTo(units * boostFactor(2), 1);
    expect(v.payback).toBeCloseTo(boostCost('wood', 1).gold / gain, 0);
    const t = JSON.parse(JSON.stringify(s)) as GameState; // the week then makes what the preview said
    runHomeWork(t, [], []);
    expect(t.base.made['Work Yard']!.wood).toBeCloseTo(units * boostFactor(1));
    expect(boostView(t).find(x => x.good === 'wood')!.payback).toBeCloseTo(v.payback!, 0);
  });

  it('a made good\'s boost draws its recipe\'s inputs per unit as before (more units, the same inputs each)', () => {
    const s = base();
    run(s, { t: 'research', building: 'Workshop' });
    run(s, { t: 'build', building: 'Workshop' });
    run(s, { t: 'buy', building: 'Workshop', node: 't2' });
    run(s, { t: 'buy', building: 'Workshop', node: 'yield:planks' });
    const ws = s.base.buildings.Workshop!;
    for (const j of s.base.buildings['Work Yard']!.jobs) j.workers = [];
    (s.roster.mercs[0]!.skills as Record<string, unknown>).Crafting = { star: 3, level: 3, xp: 0 };
    run(s, { t: 'assign', unit: s.roster.mercs[0]!.id, building: 'Workshop', job: 0 });
    ws.tiles = ['planks', 'planks', 'planks'];
    const go = (): { planks: number; wood: number } => { const t = JSON.parse(JSON.stringify(s)) as GameState, w0 = t.stock.wood!; runHomeWork(t, [], []); return { planks: t.base.made.Workshop!.planks!, wood: w0 - t.stock.wood! }; };
    const a = go();
    ws.boosts = { planks: 2 };
    const b = go();
    expect(b.planks).toBeCloseTo(a.planks * boostFactor(2));
    expect(b.wood / b.planks).toBeCloseTo(a.wood / a.planks); // one wood a plank (its recipe), boosted or not
  });

  it('is offered only for a good the building makes now, only once the Library stands, and only with the gold', () => {
    const s = newGame({ seed: 2 });
    s.phase = 'plan';
    s.gold = 1e5;
    expect(boostView(s).every(v => v.blocked === 'build the Library first')).toBe(true);
    expect(choices(research(s)).some(c => c.cmd.t === 'boost')).toBe(false);
    run(s, { t: 'build', building: 'Library' });
    s.base.prestige.held = 100;
    const goods = boostView(s).filter(v => v.building === 'Work Yard').map(v => v.good);
    expect(goods).toEqual(['wood']); // water is a yield: not before it is bought
    expect(boostGoods('Work Yard')).toContain('water');
    run(s, { t: 'buy', building: 'Work Yard', node: 'yield:water' });
    expect(boostView(s).filter(v => v.building === 'Work Yard').map(v => v.good)).toEqual(['wood', 'water']);
    s.gold = 10;
    expect(boostView(s).find(v => v.good === 'wood')!.blocked).toMatch(/^short of gold/);
    const ev: GameEvent[] = [];
    applyBaseCommand(s, { t: 'boost', building: 'Work Yard', good: 'wood' }, ev);
    expect(ev.some(e => e.t === 'error')).toBe(true);
    expect(boostGoods('Library')).toEqual([]); // a Prestige building makes no goods
  });

  it('previews the cost, the output now and next and the payback at last week\'s making', () => {
    const s = base();
    s.base.made = { 'Work Yard': { wood: 10 } };
    const c = choices(research(s)).find(x => x.cmd.t === 'boost' && (x.cmd as { good: string }).good === 'wood')!;
    expect(c.id).toMatch(/^bo\d+g1$/);
    expect(c.preview).toMatchObject({ gold: boostCost('wood', 0).gold, prestige: 0, copies: 0, factor: 1, next: boostFactor(1), made: 10 });
    const gain = 10 * (boostFactor(1) - 1) * 1 * P.base.wpToGold; // wood's own work is 1 WP a unit
    expect(c.preview!.payback).toBeCloseTo(boostCost('wood', 0).gold / gain, 1);
    s.base.made = {};
    expect(boostView(s).find(v => v.good === 'wood')!.payback).toBeNull();
  });

  it('caps the gain where last week\'s make-until target or inputs, not WP, stopped the good', () => {
    const s = base(), wy = s.base.buildings['Work Yard']!;
    wy.tiles = ['wood', 'wood', 'wood'];
    const free = JSON.parse(JSON.stringify(s)) as GameState;
    runHomeWork(free, [], []); // WP-bound, no target: unbounded
    const fv = boostView(free).find(v => v.good === 'wood')!;
    expect(fv.capped).toBe(false);
    expect(fv.nextMade).toBeCloseTo(fv.made * boostFactor(1), 1);
    expect(fv.payback).not.toBeNull();
    wy.targets = { wood: s.stock.wood! + 0.5 }; // the target stops it after half a unit, WP left over
    runHomeWork(s, [], []);
    const v = boostView(s).find(x => x.good === 'wood')!;
    expect(v.made).toBeCloseTo(0.5, 1);
    expect(s.base.madeMore['Work Yard']!.wood).toBe(0);
    expect(v).toMatchObject({ capped: true, payback: null, nextMade: v.made });
    const c = choices(research(s)).find(x => x.cmd.t === 'boost' && (x.cmd as { good: string }).good === 'wood')!;
    expect(c.preview!.payback).toBeNull(); // the auto-player's boostAct skips it
    expect(c.label).toMatch(/make-until target or inputs, not WP/);
  });

  it('a building card links to Research (the text UI\'s `show research` from the card)', () => {
    const s = base();
    s.screen = { name: 'building', id: 'Work Yard', from: 'base' };
    const c = textChoices(s).find(x => x.cmd.t === 'open' && (x.cmd as { screen: string }).screen === 'research');
    expect(c?.id).toBe('research');
    const t = step(s, c!.cmd).state;
    expect(t.screen.name).toBe('research');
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

describe('D-0453: Research holds every purchase (choice ids ru and bo)', () => {
  it('lists every buyable tree node of every built building and every boost, with unique ids, each accepted', () => {
    const s = base();
    for (const b of ['Farm', 'Mess Hall', 'Workshop']) { run(s, { t: 'research', building: b }); run(s, { t: 'build', building: b }); }
    run(s, { t: 'buy', building: 'Work Yard', node: 'yield:water' });
    const r = research(s), cs = choices(r);
    expect(new Set(cs.map(c => c.id)).size).toBe(cs.length);
    const buys = cs.filter(c => c.cmd.t === 'buy'), boosts = cs.filter(c => c.cmd.t === 'boost');
    expect(buys.every(c => /^ru\d+n\d+$/.test(c.id))).toBe(true);
    expect(boosts.every(c => /^bo\d+g\d+$/.test(c.id))).toBe(true);
    for (const b of ['Farm', 'Mess Hall', 'Workshop', 'Work Yard']) expect(buys.some(c => (c.cmd as { building: string }).building === b), b).toBe(true);
    expect(boosts.map(c => (c.cmd as { good: string }).good).sort()).toEqual(['vegetables', 'water', 'wood', 'woodenware']);
    for (const c of [...buys, ...boosts]) expect(step(r, c.cmd).events.filter(e => e.t === 'error'), c.id).toEqual([]);
    // the ids stay put as things are bought
    const after = step(r, boosts[0]!.cmd).state;
    expect(choices(after).find(c => sameGood(c, boosts[0]!))?.id).toBe(boosts[0]!.id);
  });
});
const sameGood = (a: { cmd: unknown }, b: { cmd: unknown }): boolean => JSON.stringify(a.cmd) === JSON.stringify(b.cmd);

describe('D-0491: no Effectiveness node; the gold branch on every building that is neither production nor housing', () => {
  it('no tree holds an Effectiveness node, and buy ids keep its retired place (ru<b>n2 is still the second step)', () => {
    for (const b of Object.keys(BUILDINGS)) expect(treeOf(b).some(n => n.id === 'eff'), b).toBe(false);
    const s = base();
    run(s, { t: 'research', building: 'Farm' }); run(s, { t: 'build', building: 'Farm' });
    const t2 = choices(research(s)).find(c => c.cmd.t === 'buy' && c.cmd.building === 'Farm' && c.cmd.node === 't2')!;
    expect(t2.id).toMatch(/^ru\d+n2$/);
  });
  it('a level costs gold only (no Prestige entry), adds P.base.goldBranch.pct to the output, each next level dearer; id gb<n>', () => {
    const s = base(), lib = s.base.buildings.Library!, n = s.base.prestige.entries.length;
    const c0 = choices(research(s)).find(c => c.cmd.t === 'goldLevel' && c.cmd.building === 'Library')!;
    expect(c0.id).toMatch(/^gb\d+$/);
    expect(choices(research(s)).some(c => c.cmd.t === 'goldLevel' && ['Farm', 'Work Yard', 'Dormitory'].includes(c.cmd.building))).toBe(false);
    const before = buildingMods(s, lib, activeNodes(s, lib), 0), gold = s.gold;
    run(s, { t: 'goldLevel', building: 'Library' });
    expect(lib.goldLevels).toBe(1);
    expect(s.gold).toBe(gold - P.base.goldBranch.baseGold);
    expect(s.base.prestige.entries).toHaveLength(n);
    expect(buildingMods(s, lib, activeNodes(s, lib), 0)).toBeCloseTo(before + P.base.goldBranch.pct, 9);
    const g2 = s.gold;
    run(s, { t: 'goldLevel', building: 'Library' });
    expect(g2 - s.gold).toBe(Math.round(P.base.goldBranch.baseGold * P.base.goldBranch.growth));
  });
  it('a Prestige building is capped at P.base.goldBranch.prestigeCap levels a named step; its next step raises the cap; others have none', () => {
    const s = base(), cap = P.base.goldBranch.prestigeCap;
    for (let k = 0; k < cap; k++) run(s, { t: 'goldLevel', building: 'Library' });
    const ev: GameEvent[] = [];
    applyBaseCommand(s, { t: 'goldLevel', building: 'Library' }, ev);
    expect(ev.some(e => e.t === 'error')).toBe(true);
    run(s, { t: 'buy', building: 'Library', node: 't2' });
    run(s, { t: 'goldLevel', building: 'Library' });
    expect(s.base.buildings.Library!.goldLevels).toBe(cap + 1);
    run(s, { t: 'research', building: 'Mess Hall' }); run(s, { t: 'build', building: 'Mess Hall' });
    for (let k = 0; k < cap + 2; k++) run(s, { t: 'goldLevel', building: 'Mess Hall' });
    expect(s.base.buildings['Mess Hall']!.goldLevels).toBe(cap + 2);
  });
});

describe('D-0455: the slot of an unlimited Job costs no Prestige', () => {
  it('costs goods and gold only, holds no entry and never dims; a capped slot keeps its Prestige', () => {
    const laborer = treeOf('Work Yard').find(n => n.kind === 'slot')!, scribe = treeOf('Library').find(n => n.kind === 'slot')!;
    expect(laborer.max).toBeNull();
    for (let k = 0; k < 6; k++) { expect(nodeCost('Work Yard', laborer, k).prestige).toBe(0); expect(nodeCost('Work Yard', laborer, k).gold).toBeGreaterThan(0); }
    expect(scribe.max).not.toBeNull();
    expect(nodeCost('Library', scribe, 0).prestige).toBeGreaterThan(0);
    const s = base(), n = s.base.prestige.entries.length;
    run(s, { t: 'buy', building: 'Work Yard', node: laborer.id });
    run(s, { t: 'buy', building: 'Work Yard', node: laborer.id });
    expect(s.base.buildings['Work Yard']!.jobs[0]!.slots).toBe(3);
    expect(s.base.prestige.entries).toHaveLength(n);
  });
});

describe('the text UI\'s Research (research-screen.md "Text UI": Ready now, the buildings by lane, a building\'s tree and its views)', () => {
  /** The fixture: the Library, the Work Yard with its water yield, last week's wood made, the Farm and Mess Hall researched and built. */
  function late(): GameState {
    const s = base();
    for (const b of ['Farm', 'Mess Hall']) { run(s, { t: 'research', building: b }); run(s, { t: 'build', building: b }); }
    run(s, { t: 'buy', building: 'Work Yard', node: 'yield:water' });
    s.base.made = { 'Work Yard': { wood: 6 } };
    s.stock.wood = 5; s.stock.water = 50; // wood the lowest stock: this week's work goes to it (the gold line reads this week as planned)
    return research(s);
  }
  const show = (s: GameState, view?: string[]): string => renderScreen(s, textChoices(s), view);

  it('`show research`: the top line, I want more, Ready now with ids and previews, the buildings by lane; the buys are inline, not in the list', () => {
    const s = late(), text = show(s);
    expect(text).toMatch(/^RESEARCH · 🪙 \d+ · ◆ \d+ free of \d+ · next prize at ◆\d+/m);
    expect(text).toMatch(/^I want more: .*Morale.*Quests \(show research want <goal>\)$/m);
    expect(text).toMatch(/^READY NOW \(5 of \d+\)$/m);
    expect(text).toMatch(/^ {2}\[\^\] .+ \[(rs|bd|ru|bo)[\w]+\]$/m);
    for (const l of ['Morale', 'Captives', 'Production', 'Prestige', 'Quests']) expect(text).toMatch(new RegExp(`^ {2}\\S+ ${l}`, 'm'));
    expect(text).toMatch(/Work Yard ▲\d+/);
    expect(text).not.toMatch(/^ *\d+\. \[(ru|bo|rs\d|bd|dis|en)/m); // the buys print inline with their ids
    expect(text).toMatch(/^ *\d+\. \[back\]/m);
  });

  it('`show research <building>`: the tree by named steps (never "Tier"), each node\'s state marker, effect line, cost and id, the gold row', () => {
    const s = late(), one = show(s, ['work', 'yard']);
    expect(one).toMatch(/WORK YARD · Work Yard · Laborers cut wood here/);
    expect(one).toMatch(/^\[\^\] Timber Sheds: \+15% output effectiveness · opens Work Boots · ◆3 · 🪙 150 · .*\[ru\d+n2\]$/m);
    expect(one).toMatch(/^ {4}\[v\] .+ Dig a Well: also draws water$/m);
    expect(one).toMatch(/^ {4}\[\^\] 👤 Extra place: \+1 place \(1 → 2\) · .*\[ru\d+n\d+\]$/m);
    expect(one).toMatch(/^Gold, again and again$/m);
    expect(one).toMatch(/^ {4}\[oo Lv0\] .+ Sharper Axes: wood: \+20% wood effectiveness a level: ([1-9][\d.]*) → [1-9][\d.]* a week · 🪙 80 \[bo\d+g1\]$/m);
    expect(one).not.toMatch(/Tier|\bT[1-4]\b|seed|no ◆/);
    const mess = show(s, ['mess', 'hall']);
    expect(mess).toMatch(/^ {4}\[#\] .+ Roast Meat: \+2 base Food a merc while meat is in stock · ! no meat yet \(Pasture, Hunter's Lodge, Market 🪙\d+ each\) · after Long Tables$/m);
    expect(mess).toMatch(/^\[#\] Stone Hall: \+15% Food effectiveness · opens 3 dishes · after Long Tables$/m);
  });

  it('`look <id>` prints the side panel in its order: name, effect, the before and after, needs, costs, the buy; map, want and upkeep views; a bad word errs', () => {
    const s = late();
    const look = show(s, ['look', 'Timber', 'Sheds']);
    expect(look).toMatch(/TIMBER SHEDS · Work Yard · \[\^\]/);
    expect(look).toMatch(/^"Dry wood stacks faster\."$/m);
    expect(look).toMatch(/^After: \w+ [\d.]+ → [\d.]+ a week/m);
    expect(look).toMatch(/^Costs: ◆3 \(free \d+\) · 🪙 150 \(have \d+\)/m);
    expect(look).toMatch(/^Buy: do ru\d+n2$/m);
    const map = show(s, ['map']);
    expect(map).toMatch(/^🙂 MORALE · next research ◆\d+, each one \+3$/m);
    expect(map).toMatch(/└ \[v\] .+ Mess Hall · Food/);
    expect(map).toMatch(/Relic Shelves: every building holds a relic/);
    const want = show(s, ['want', 'morale']);
    expect(want).toMatch(/^NEEDS: 🍲 Food .* · 🎻 Entertainment: research ◆\d+/m);
    expect(want).toMatch(/^Morale a merc [\d.-]+ → [\d.-]+ after this week · \d+ of \d+ below their next level's mark$/m);
    const up = show(s, ['upkeep']);
    expect(up).toMatch(/^PRESTIGE UPKEEP · ◆ \d+ in use of \d+ · if you fall short, the newest switch off first$/m);
    expect(up).toMatch(/^ {2}◆\d+ .+ Dig a Well · Work Yard \[dis\d+\] switch off$/m);
    const bad = show(s, ['nope']);
    expect(bad).toMatch(/! No Research view "nope"/);
    expect(bad).toMatch(/^READY NOW/m);
  });

  it('before the Library: Ready now names it; the cards list no buys and point to Research', () => {
    const shut = show(research(newGame({ seed: 1 })));
    expect(shut).toMatch(/◆ closed \(build the Library\)/);
    expect(shut).toMatch(/^ {2}\[\^\] .+ Build Library · Library: Opens research and Prestige .* \[bd\d+\]$/m);
    const s = late();
    const card = { ...s, screen: { name: 'building' as const, id: 'Work Yard', from: 'base' as const } };
    expect(textChoices(card).some(c => c.cmd.t === 'buy')).toBe(false);
    expect(choices(card).some(c => c.cmd.t === 'buy')).toBe(true); // the engine still offers the card's up<n>; neither UI lists it (D-0462 item 7)
    const dorm = { ...s, screen: { name: 'dorm' as const, from: 'base' as const } };
    expect(textChoices(dorm).some(c => c.cmd.t === 'buy')).toBe(false);
    expect(renderScreen(dorm, textChoices(dorm))).toMatch(/next room: .* bought on Research \(show research Dormitory\)/);
  });

  it('the grid\'s hint works: `show research` from the Dormitory goes back to the base, then opens Research (the GUI tile\'s two choices)', async () => {
    const s = late(), dorm = { ...s, screen: { name: 'dorm' as const, from: 'base' as const } };
    expect(textChoices(dorm).some(c => c.cmd.t === 'open' && c.cmd.screen === 'research')).toBe(false);
    const sent: string[] = [];
    const t = await openByName(dorm, 'research', async (x, c) => { sent.push(c.cmd.t); return step(x, c.cmd).state; });
    expect(sent).toEqual(['back', 'open']);
    expect(t!.screen.name).toBe('research');
    expect(show(t!, ['Dormitory'])).toMatch(/DORMITORY · Dormitory · Mercs sleep here/);
    expect(await openByName(dorm, 'nowhere', async (x, c) => step(x, c.cmd).state)).toBeNull();
  });
});

describe('the Research outline (D-0462, engine read helpers)', () => {
  it('holds every building once, children after their same-group parent; a real late base\'s frame stays about 48 rows', () => {
    const s = research(newGame({ seed: 1 })), groups = researchOutline(s), rows = groups.flatMap(g => g.rows);
    expect(rows).toHaveLength(Object.keys(BUILDINGS).length);
    for (const r of rows) if (r.parent) {
      expect(rows.find(x => x.name === r.parent)!.group).toBe(r.group);
      expect(rows.findIndex(x => x.name === r.parent)).toBeLessThan(rows.findIndex(x => x.name === r.name));
      expect(r.depth).toBe(rows.find(x => x.name === r.parent)!.depth + 1);
    }
    expect(1 + groups.length + rows.length + 1).toBeLessThanOrEqual(48); // relic, groups, buildings, in use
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

describe('the auto-player sinks spare gold into boosts (D-0453)', () => {
  // D-0478 (E-0144): the new opening moved seed 2's first boost past week 120 (it spends the spare gold on its goal); seed 8's comes in week 9
  it('buys boosts within 20 weeks on seed 8 and keeps every pick legal', () => {
    let s = newGame({ seed: 8 }), guard = 0;
    while (s.week <= 20 && guard++ < 20000) {
      const c = autoPick(s, choices(s))!;
      const r = step(s, c.cmd);
      expect(r.events.filter(e => e.t === 'error'), `${c.id} week ${s.week}`).toEqual([]);
      s = r.state;
    }
    expect(boostTotals(s).copies).toBeGreaterThan(0);
  }, 120_000);
});
