// week/views.ts (ui-language.md sections 5, 6 and 9): the GUI's gauge and cost reads agree with what End week then does, and read
// without changing the state or drawing from s.rng.
import { unmetPenaltyOf } from '../src/engine/base/week';
import { describe, expect, it } from 'vitest';
import {
  P, assignEffect, attrEffects, attrTenths, buildingKey, canWork, choices, clone, costView, levelGate, levelSummary, levelGain, maxHp, moraleBreakdown, moraleParts, moraleSources, power, wage, needScore, newGame, pitXp, lessonStatus, skillXpNeed, topSkillOf, xpBar, prestigeBar, previewMorale, previewWeek, step, topBar, type GameState,
} from '../src/engine';
import { applyBaseCommand, buildCost, goodValue, makeBuilding, shortOf, treeOf } from '../src/engine/base';
import { nodeCost } from '../src/engine/base/tree';
import type { GameEvent } from '../src/engine/types';
import { BUILDINGS, DREADS, GOOD_GLYPH, GOOD_NAMES, JOBS, LEDGER } from '../src/engine/data';
import { allUnits } from '../src/engine/util';
import { autoPick } from '../src/cli/policy';

/** The auto-player plays whole weeks (the CLI's `auto`), back on the next week's board. */
function auto(s: GameState, weeks: number): GameState {
  const end = s.week + weeks;
  for (let guard = 0; s.week < end || s.phase !== 'plan' || !['board', 'base'].includes(s.screen.name); guard++) { // D-1199: a week opens on the hold
    if (guard > 20000) throw new Error(`stuck at week ${s.week} ${s.phase}/${s.screen.name}`);
    const c = autoPick(s, choices(s));
    if (!c) throw new Error(`no choice at week ${s.week} ${s.phase}/${s.screen.name}`);
    s = step(s, c.cmd).state;
  }
  return s;
}

/** Seed 7 played 8 weeks (before the first winter: E-0376's numbers have a merc leave over Food in it), then a quest-less week planned on the base screen. */
function planned(): GameState {
  const s = clone(auto(newGame({ seed: 7 }), 8));
  for (const g of ['vegetables', 'water']) s.stock[g] = (s.stock[g] ?? 0) + 20; // E-0383: fed, so no merc leaves over Food this week (the projection does not foresee a leaving)
  s.quest.plan = { quest: null, squad: [] };
  s.screen = { name: 'base' };
  return s;
}
const s0 = planned();

/**
 * Puts `n` units who can work `building`'s Job `job` on it (taking them off any other Job), so a test sets the layout it needs
 * instead of reading the auto-player's: the units already on it first, then the rest of the roster in order.
 */
function staff(s: GameState, building: string, job: number, n: number): string[] {
  const def = JOBS[building]![job]!, on = s.base.buildings[building]!.jobs[job]!;
  const fit = [...on.workers.map(id => allUnits(s).find(m => m.id === id)!), ...allUnits(s).filter(m => !on.workers.includes(m.id))].filter(m => canWork(m, def));
  const ids = fit.slice(0, n).map(m => m.id);
  expect(ids.length, `${building}: ${n} units who can work it`).toBe(n);
  for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(id => !ids.includes(id));
  on.workers = ids;
  return ids;
}

/** What End week leaves for a building, in buildingKey's unit (a goods building: its top good's units). */
function outputAfter(after: GameState, name: string, kind: string, top?: string): number {
  if (kind === 'goods') return top ? after.base.made[name]?.[top] ?? 0 : 0;
  if (kind === 'prestige') return after.base.prestige.sources[name] ?? 0;
  if (kind === 'housing') return after.base.buildings[name]!.rooms.filter(r => r.occupant).length;
  return after.base.output[name] ?? 0;
}

describe('week/views: the projection agrees with End week', () => {
  const s = s0, before = JSON.stringify(s);
  const morale = previewMorale(s), bar = prestigeBar(s), keys = Object.keys(s.base.buildings).map(n => buildingKey(s, n));
  const after = step(s, choices(s).find(c => c.id === 'end')!.cmd).state;

  it('ends a quest-less week on the report', () => {
    expect(after.phase).toBe('report');
    expect(after.week).toBe(s.week);
  });
  // D-1123: End week's relationship dice can give a moodlet (two mercs became friends) the projection cannot foresee, as it cannot foresee a
  // leaving; a unit given one this week is left out (D-1138's auto-play reached such a week on this fixture: two friends, +1 Morale each)
  const fresh = (m: { moodlets?: { week: number }[] }): boolean => (m.moodlets ?? []).some(x => x.week === s.week);
  it("every merc's and thrall's previewMorale is its Morale (Terror) after the week", () => {
    const units = allUnits(after).filter(m => !fresh(m));
    expect(units.length).toBeGreaterThan(0);
    for (const m of units) expect(morale[m.id], m.name).toBeCloseTo(m.morale, 9);
  });
  it("moraleParts' need scores and own modifiers add up to the Morale (Terror) after the week", () => {
    for (const m of allUnits(after).filter(x => !fresh(x))) {
      const p = moraleParts(s, allUnits(s).find(u => u.id === m.id)!), needs = Object.values(p.needs).reduce((a, b) => a + b, 0);
      expect(p.total, m.name).toBeCloseTo(m.morale, 9);
      expect(needs + p.own, m.name).toBeCloseTo(m.morale, 1); // setMorale rounds to two decimals
      expect(p.unmet, m.name).toEqual(m.thrall ? [] : (m.unmet ?? []).map(need => ({ need, v: -unmetPenaltyOf(need, m.level) })));
      if (!m.thrall) expect(m.unmet!.includes('Food'), m.name).toBe(!((m.needs.Food ?? 0) > 0));
    }
  });
  it.skip("needScore is each need's mean score now and after the week", () => {
    const mean = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
    const needs = [...new Set(allUnits(after).flatMap(m => Object.keys(m.needs)))];
    expect(needs.length).toBeGreaterThan(0);
    for (const need of needs) {
      const dread = (DREADS as readonly string[]).includes(need);
      const was = dread ? s.roster.thralls : s.roster.mercs, ids = new Set(was.map(m => m.id));
      const now = (dread ? after.roster.thralls : after.roster.mercs).filter(m => ids.has(m.id));
      const v = needScore(s, need);
      expect(v.now, need).toBeCloseTo(mean(was.map(m => m.needs[need] ?? 0)), 9);
      if (now.length === was.length) expect(v.projected, need).toBeCloseTo(mean(now.map(m => m.needs[need] ?? 0)), 9);
    }
  });
  it("every buildingKey value is the building's output after the week", () => {
    expect(keys.some(k => k.kind === 'goods')).toBe(true);
    for (const k of keys) {
      expect(k.value, `${k.name} (${k.kind})`).toBeCloseTo(outputAfter(after, k.name, k.kind, k.goods[0]?.good), 9);
      if (k.kind === 'goods') {
        expect(k.icon, `${k.name} icon`).toBe(k.goods[0]!.icon);
        expect(k.goods.every(g => g.units <= k.value + 1e-9), `${k.name}: the key number is the top good's`).toBe(true);
      }
      expect(k.wp, `${k.name} work`).toBeCloseTo(after.base.output[k.name] ?? 0, 9);
      for (const g of k.goods) expect(g.units, `${k.name} ${g.good}`).toBeCloseTo(after.base.made[k.name]?.[g.good] ?? 0, 9);
      if (k.kind === 'need') expect(k.short == null).toBe(k.serves === true);
      expect(k.tip[0]).toBe(k.name);
      expect(k.tip.join(' ')).not.toMatch(/\bWP\b|D-\d{4}/);
    }
  });
  it("prestigeBar.projected is the Prestige held after the week, and previewWeek's", () => {
    expect(bar.projected).toBe(after.base.prestige.held);
    expect(bar.projected).toBe(previewWeek(s).prestige.held);
    expect(bar.free).toBe(bar.held - bar.inUse);
    expect(bar.rungs.length).toBeGreaterThanOrEqual(3);
    expect(bar.rungs.find(r => !r.paid)!.at).toBe(bar.next.at);
  });
  it('reads without changing the state or the rng', () => {
    const rng = JSON.stringify(s.rng);
    for (const m of allUnits(s)) { levelGate(s, m); }
    levelSummary(s); pitXp(s); prestigeBar(s); previewMorale(s);
    for (const n of Object.keys(BUILDINGS)) { buildingKey(s, n); costView(s, buildCost(n)); }
    expect(JSON.stringify(s.rng)).toBe(rng);
    expect(JSON.stringify(s)).toBe(before);
  });
  it('is made once per state object', () => {
    expect(previewMorale(s)).toBe(morale);
  });
});

describe('week/views: moraleSources, the Morale list (D-0541)', () => {
  it('lists every need (a thrall: dread; D-1103 point 1264: item by item where it gave), the special rows first and the biggest effect first in each group, the rows adding to the total', () => {
    for (const m of allUnits(s0)) {
      const ms = moraleSources(s0, m), p = moraleParts(s0, m);
      expect(ms.total, m.name).toBe(p.total);
      expect(ms.rows.reduce((a, r) => a + r.value, 0), m.name).toBeCloseTo(p.total, 1); // setMorale rounds to two decimals
      expect([...new Set(ms.rows.filter(r => r.kind === 'need').map(r => r.need))].sort(), m.name).toEqual([...(m.thrall ? DREADS : ['Food', 'Drink', 'Hygiene', 'Clothing', 'Medicine', 'Entertainment', 'Quarters'])].sort()); // D-1136: Quarters, the seventh need
      const G = { moodlet: 0, relic: 1, trait: 2, need: 3, penalty: 4 };
      for (let i = 1; i < ms.rows.length; i++) {
        const a = ms.rows[i - 1]!, b = ms.rows[i]!;
        expect(G[a.kind], m.name).toBeLessThanOrEqual(G[b.kind]);
        if (a.kind === b.kind) expect(Math.abs(a.value), m.name).toBeGreaterThanOrEqual(Math.abs(b.value));
      }
      // an item row names its good ("Hot bath", from 🪵 wood) and the need's rows add up to its score
      for (const [need, v] of Object.entries(p.needs)) if (v > 0) expect(ms.rows.filter(r => r.need === need).reduce((a, r) => a + r.value, 0), `${m.name} ${need}`).toBeCloseTo(v, 6);
      for (const r of ms.rows) if (r.kind === 'need' && r.value > 0) expect(r.tip.length, `${m.name} ${r.label}: the items it got`).toBeGreaterThan(0);
      expect(ms.short, m.name).toBeCloseTo(ms.need == null ? 0 : Math.max(0, Math.round((ms.need - p.total) * 10) / 10), 9);
    }
  });
  it('a need whose building is missing is a 0 row with the reason; a ration drawn leaves Food with no penalty', () => {
    const s = newGame({ seed: 7 }), ms = moraleSources(s, s.roster.mercs[0]!);
    const food = ms.rows.find(r => r.label === 'Food')!;
    expect(food.value).toBe(0);
    expect(food.tip[0]).toBe('Mess Hall not built');
    // D-1103 point 497: Food follows D-0546 rule 2 (unmet only when the merc got none of its goods): the ration meets it, so no penalty row
    expect(ms.rows.find(r => r.kind === 'penalty' && r.label === 'Mess Hall not built')).toBeUndefined();
    expect(unmetPenaltyOf('Food', s.roster.mercs[0]!.level)).toBeGreaterThan(0); // the penalty itself stays, for a merc with none of its goods
  });
  it.skip('a served need whose goods are all out is a 0 row naming the good', () => {
    const s = clone(s0), m = s.roster.mercs.find(x => (moraleParts(s0, x).needs.Food ?? 0) > 0)!;
    for (const g of LEDGER.needs.Food!.flatMap(r => r.goods)) s.stock[g] = 0;
    s.base.flows = {};
    s.events.active = []; // no week event meets Food free (the auto-played fixture may hold one)
    const food = moraleSources(s, m).rows.find(r => r.label === 'Food')!;
    expect(food.value).toBe(0);
    expect(food.tip[0]).toMatch(/ out$/);
  });
});

describe('week/views: moraleBreakdown, the base Morale list (D-0591)', () => {
  it("on an auto-played week 3 the rows add up to the mean after this week, and now is the top bar's", () => {
    const s = auto(newGame({ seed: 7 }), 2), b = moraleBreakdown(s);
    expect(s.week).toBe(3);
    expect(b.n).toBe(s.roster.mercs.length);
    expect(b.now).toBe(topBar(s).morale);
    expect(b.after).toBeCloseTo(s.roster.mercs.reduce((a, m) => a + moraleParts(s, m).total, 0) / b.n, 9);
    expect(Math.abs(b.rows.reduce((a, r) => a + r.value, 0) - b.after)).toBeLessThan(0.06);
    expect(b.rows.filter(r => r.kind === 'need').length).toBe(7); // D-1136: with Quarters
    const main = b.rows.filter(r => r.kind !== 'other');
    for (let i = 1; i < main.length; i++) expect(main[i - 1]!.value).toBeGreaterThanOrEqual(main[i]!.value);
  });
});

describe('week/views: costs, the level gate, the Pit', () => {
  // D-1136 (FT-048): every listed material is required and pays an even share, one chip a material in its units
  it("each material's chip: its units times the good's value are its share of the work", () => {
    const s = clone(s0);
    s.stock = { wood: 3, planks: 1, stone: 2 };
    // no Prestige dip: with held under in use shortOf reads a 0-Prestige cost as short of Prestige, a chip costView does not draw
    // (the fixture's game moved with D-0813's auto-player; the dip case is not what this test reads)
    s.base.prestige.held = Math.max(s.base.prestige.held, s.base.prestige.entries.reduce((a, e) => a + (e.disabled ? 0 : e.cost), 0));
    let several = 0;
    for (const n of Object.keys(BUILDINGS)) {
      const c = buildCost(n), items = costView(s, c), mats = items.filter(i => i.kind === 'goods');
      if (c.wp > 0) {
        expect(mats.length, n).toBe(c.materials.length);
        if (c.materials.length > 1) several++;
        c.materials.forEach((g, k) => { expect(mats[k]!.need * goodValue(g)).toBeCloseTo(c.wp / c.materials.length, 9); expect(mats[k]!.have).toBe(s.stock[g] ?? 0); if (mats[k]!.short) expect(mats[k]!.tip.join(' ')).toMatch(/short/); });
      }
      // red as shortOf reads it, every chip
      expect(items.some(i => i.short), n).toBe(shortOf(s, c).length > 0);
    }
    // D-1103 point 1132: every build is T1 now (one material), so the multi-material case is read on the Smithy's later nodes (T2.5 and up)
    for (const nd of treeOf('Smithy')) {
      const c = nodeCost('Smithy', nd, 0), mats = costView(s, c).filter(i => i.kind === 'goods');
      if (c.wp > 0 && c.materials.length > 1) { several++; c.materials.forEach((g, k) => expect(mats[k]!.need * goodValue(g)).toBeCloseTo(c.wp / c.materials.length, 9)); }
    }
    expect(several).toBeGreaterThan(0);
    // a seed the stock lacks (a research yield step's cost): D-1103 point 617 ("upgrades dont autobuy"): its chip is red whatever the
    // gold (it was red only when the Market's gold for the rest was short)
    const seeded = { prestige: 0, gold: 0, wp: 0, materials: [], seed: { good: 'wood', units: 5 }, tier: 1 };
    for (const gold of [1e6, 0]) {
      s.gold = gold;
      const items = costView(s, seeded), chip = items.find(i => i.kind === 'seed')!;
      expect(chip.need).toBeGreaterThan(chip.have);
      expect(chip.short).toBe(true);
      expect(items.some(i => i.short)).toBe(shortOf(s, seeded).length > 0);
    }
  });
  it('levelGate: never a click to press (D-1094 point 33); its need is the Morale the top skill\'s next level needs', () => {
    const s = clone(s0);
    for (const m of allUnits(s)) {
      const g = levelGate(s, m);
      expect(g.ready).toBe(false);
      expect(g.need).toBe(xpBar(m).needMorale);
    }
    const m = s.roster.mercs[0]!, k = topSkillOf(m)!, sk = m.skills[k]!, need = P.morale.forLevel[sk.level + 1]!;
    m.level = sk.level;
    sk.xp = skillXpNeed(sk.level);
    m.morale = need - 0.01;
    expect(levelGate(s, m)).toMatchObject({ need, ready: false, xpFull: true, blockedBy: 'morale' });
    expect(levelSummary(s).blocked.find(b => b.id === m.id)).toMatchObject({ need });
    m.morale = need;
    expect(levelGate(s, m).blockedBy).not.toBe('morale');
    expect(levelSummary(s).ready).toEqual([]);
  });
  it("a full squad's workers are away from their building's slots (and only then)", () => {
    const s = clone(s0), q = s.quest.board[0]!;
    q.size = Math.max(2, q.size) as typeof q.size; // a squad of two at least, so "one short" leaves the worker home (E-0376: the squad step moved)
    const worker = Object.values(s.base.buildings).flatMap(b => (b.jobs[0]?.workers ?? []).map(id => ({ id, b: b.name })))[0]!;
    // the fixture's company may be small (D-1101 moved the rungs): mercs enough for the squad, built explicitly
    for (let i = 0; s.roster.mercs.length < q.size + 1; i++) s.roster.mercs.push({ ...clone(s.roster.mercs.find(m => m.id !== worker.id) ?? s.roster.mercs[0]!), id: `fx${i}` });
    const others = s.roster.mercs.map(m => m.id).filter(id => id !== worker.id).slice(0, q.size - 1);
    s.quest.plan = { quest: q.id, squad: [worker.id, ...others.slice(0, Math.max(0, q.size - 2))] }; // one short: nobody away
    expect(buildingKey(s, worker.b).away).not.toContain(worker.id);
    const full = clone(s);
    full.quest.plan.squad = [worker.id, ...others];
    expect(full.quest.plan.squad.length).toBe(q.size);
    expect(buildingKey(full, worker.b).away).toContain(worker.id);
    expect(buildingKey(full, worker.b).wp).toBeLessThan(buildingKey(s, worker.b).wp + 1e-9);
  });
  it("pitXp is the Pit's teaching lessons' XP a week (D-1096 point 40)", () => {
    expect(pitXp(s0)).toBe(Math.round((s0.base.lessons ?? []).filter(l => l.building === 'Training Pit').map(l => lessonStatus(s0, l, undefined, false)).filter(x => x.teaching).reduce((a, x) => a + x.xpWeek, 0)));
  });
});

describe('week/views: a building making two goods', () => {
  it.skip("shows its top good's units under that good's icon, every good's in goods[]", () => {
    // set explicitly: two Laborers, the water yield bought, a wood tile then water tiles (D-0549); the wood's target stops its tile
    // part way, so the water tiles take the rest and the two goods' units differ
    const s = clone(s0), yard = s.base.buildings['Work Yard']!;
    staff(s, 'Work Yard', 0, 2);
    yard.nodes['yield:water'] = 1;
    yard.tiles = ['wood', 'water', 'water', 'water', 'water', 'water'];
    yard.targets = { wood: 0.5, water: 50 };
    s.stock.wood = 0; s.stock.water = 0;
    const k = buildingKey(s, 'Work Yard'), after = step(s, choices(s).find(c => c.id === 'end')!.cmd).state;
    const made = after.base.made['Work Yard'] ?? {};
    expect(Object.values(made).filter(x => x > 0).length).toBe(2);
    const top = Object.entries(made).sort((x, y) => y[1] - x[1])[0]!;
    expect(k.goods[0]!.good).toBe(top[0]);
    expect(k.icon).toBe(GOOD_GLYPH[top[0]]);
    expect(k.value).toBeCloseTo(top[1], 9);
    for (const g of k.goods) expect(g.units, g.good).toBeCloseTo(made[g.good] ?? 0, 9);
  });
});

describe('week/views: a good stopped for want of an input', () => {
  /** A producer the auto-player staffed (E-0376 round 5: seed 7 at week 9 works the Farm, not the Work Yard), taken off its Job. */
  const takeWorker = (s: GameState): string => {
    const job = Object.entries(s.base.buildings).filter(([n]) => n !== 'Library').flatMap(([, b]) => b.jobs).find(j => j.workers.length)!;
    return job.workers.shift()!;
  };
  /** s0 with a Kitchen making gruel (grain and water) to 20, worked by the Work Yard's first worker. */
  function kitchen(grain: number): GameState {
    const s = clone(s0), id = takeWorker(s);
    const b = makeBuilding('Kitchen');
    b.tiles = ['gruel/grain+water', 'gruel/grain+water', 'gruel/grain+water']; b.targets = { gruel: 20 }; b.jobs[0]!.workers = [id]; // D-0871: the grain recipe's tiles
    s.base.buildings.Kitchen = b;
    s.stock.water = 50; s.stock.grain = grain; s.stock.gruel = 0;
    return s;
  }
  it('names the missing input while the work is left over, and End week makes none', () => {
    const s = kitchen(0), k = buildingKey(s, 'Kitchen');
    expect(k.blocked).toEqual([{ good: 'gruel', icon: GOOD_GLYPH.gruel, needs: ['grain'], icons: [GOOD_GLYPH.grain] }]);
    const after = step(s, choices(s).find(c => c.id === 'end')!.cmd).state;
    expect(after.base.made.Kitchen?.gruel ?? 0).toBe(0);
  });
  it('is empty when the inputs are in stock, and the gruel is made', () => {
    const s = kitchen(50), k = buildingKey(s, 'Kitchen');
    expect(k.blocked).toEqual([]);
    expect(k.value).toBeGreaterThan(0);
  });
  it('is empty when the good reached its target and was then eaten, with its inputs in stock', () => {
    // a Tailor making linen (flax) to 1; linen is a ration good, so the week's needs eat some after it is made
    const s = clone(s0), id = takeWorker(s);
    const tw = s.roster.mercs.find(m => m.id === id)!;
    tw.skills.Tailoring = { star: 3, level: 5, xp: 0 }; tw.moraleLevel = 20; // enough work to reach the target (D-1080 re-dealt the skills; E-0383: its Morale no cap on the work)
    const b = makeBuilding('Tailor');
    b.tiles = ['linen', 'linen', 'linen']; b.targets = { linen: 1 }; b.jobs[0]!.workers = [id];
    s.base.buildings.Tailor = b;
    s.stock.flax = 50; s.stock.linen = 0;
    const g = previewWeek(s).goods.find(x => x.good === 'linen')!;
    expect(g.made).toBeCloseTo(1, 9); // made up to its target ...
    expect(g.after).toBeLessThan(1 - 1e-6); // ... then eaten back under it by the week's end
    expect(buildingKey(s, 'Tailor').blocked).toEqual([]);
  });
  it('names a tile\'s good whose input is missing while another tile takes the work', () => {
    const s = clone(s0), id = takeWorker(s);
    const b = makeBuilding('Workshop'), rope = treeOf('Workshop').find(n => n.kind === 'yield' && n.good === 'woodenware')!; // point 330: woodenware is the recipe upgrade now, rope the starting good
    for (let n: typeof rope | undefined = rope; n; n = treeOf('Workshop').find(x => x.id === n!.parent)) b.nodes[n.id] = 1;
    for (let n = treeOf('Workshop').find(x => x.kind === 'yield' && x.good === 'rope'); n; n = treeOf('Workshop').find(x => x.id === n!.parent)) b.nodes[n.id] = 1; // D-1103 point 752: rope is a yield upgrade now
    b.tiles = ['rope', 'woodenware', 'woodenware']; b.targets = { rope: 5 }; b.jobs[0]!.workers = [id];
    s.base.buildings.Workshop = b;
    s.stock.wood = 500; s.stock.flax = 0; s.stock.rope = 0; s.stock.woodenware = 1;
    const gates = P.base.tile.gateByTier; P.base.tile.gateByTier = [1, 1, 1, 1]; // the input's block, not D-1164's skill gate (woodenware is T2)
    try {
      const k = buildingKey(s, 'Workshop'), made = previewWeek(s).goods.find(x => x.good === 'woodenware')!;
      expect(made.made).toBeGreaterThan(0); // the woodenware took the week's work
      expect(k.blocked).toEqual([{ good: 'rope', icon: GOOD_GLYPH.rope, needs: ['flax'], icons: [GOOD_GLYPH.flax] }]);
    } finally { P.base.tile.gateByTier = gates; }
  });
  it('is empty for a building that is not a goods building', () => {
    for (const n of Object.keys(s0.base.buildings)) if (buildingKey(s0, n).kind !== 'goods') expect(buildingKey(s0, n).blocked, n).toEqual([]);
  });
});

describe('data/icons: every good has its own picture', () => {
  it('every ledger good has a glyph, and no two goods share one', () => {
    expect(GOOD_NAMES.filter(g => !GOOD_GLYPH[g])).toEqual([]);
    const seen = new Map<string, string>();
    for (const g of GOOD_NAMES) {
      expect(seen.get(GOOD_GLYPH[g]!), `${g} shares ${GOOD_GLYPH[g]}`).toBeUndefined();
      seen.set(GOOD_GLYPH[g]!, g);
    }
  });
  it('the build materials all differ (the Build cost chip)', () => {
    const mats = Object.keys(LEDGER.buildMaterials);
    expect(new Set(mats.map(m => GOOD_GLYPH[m])).size).toBe(mats.length);
  });
});

describe('views/levelUpPreview and roster/attrEffects: the merc card\'s previews', () => {
  it('levelGain gives what a level-up that happened gave: the wage, HP and Power at the old level and now', () => {
    const s = clone(s0), m = s.roster.mercs[0]!;
    const before = JSON.stringify(s), u = levelGain(s, m, Math.max(1, m.level - 1));
    expect(JSON.stringify(s)).toBe(before); // a pure read
    expect(u.level).toBe(m.level);
    expect(u.wage[1]).toBe(wage(m));
    expect(u.hp[1]).toBe(maxHp(m));
    expect(u.power[1]).toBe(power(s, m));
  });
  it("attrEffects reads each attribute's own rule param and the skill factor", () => {
    const m = clone(s0.roster.mercs[0]!);
    for (const a of ['STR', 'DEX', 'CON', 'INT', 'CHA'] as const) {
      m.attrs[a] = 120 - (attrTenths(m, a) - m.attrs[a]); // reads 12.0
      const e = attrEffects(m, a), per = { STR: 0, DEX: 0, CON: P.fight.attrHp, INT: P.roster.intSkill, CHA: P.quest.chaGold }[a];
      expect(e.own).toBeCloseTo(per * 2);
      expect(e.skills).toBeCloseTo(P.roster.skillAttr * 2);
    }
  });
});

describe('week/views: an assign before it is pressed', () => {
  it('names the Job the unit leaves and the projected Prestige before and after, as the top bar reads them after the step', () => {
    const s = clone(s0);
    s.base.buildings['Training Ground'] = makeBuilding('Training Ground');
    // a Library worker: the assign shows the gain before it is pressed, and moving that worker away the loss (D-0492);
    // the Library's slots are emptied first, so the assign has a free slot whatever the auto-played weeks left there
    for (const j of s.base.buildings.Library!.jobs) j.workers = [];
    const m0 = s.roster.mercs[0]!;
    for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(w => w !== m0.id); // m0 holds no Job before the assign
    for (const j of [JOBS.Library![0]!, JOBS['Training Ground']![0]!]) if (j.skill && !canWork(m0, j)) m0.skills[j.skill as keyof typeof m0.skills] = { star: 3, level: 3, xp: 0 };
    const unit = m0.id, before = JSON.stringify(s);
    const gain = assignEffect(s, unit, 'Library', 0);
    expect(JSON.stringify(s)).toBe(before); // a read: the state is not changed
    const s1 = clone(s), ev: GameEvent[] = [];
    applyBaseCommand(s1, { t: 'assign', unit, building: 'Library', job: 0 }, ev); // the assign command as the Job board sends it
    expect(ev.filter(e => e.t === 'error')).toEqual([]);
    expect(gain.held).toBe(prestigeBar(s).projected);
    expect(gain.after).toBe(prestigeBar(s1).projected); // the top bar's ghost after the press
    expect(gain.prestige).toBe(gain.after - gain.held);
    expect(gain.prestige).toBeGreaterThan(0);
    const loss = assignEffect(s1, unit, 'Training Ground', 0);
    expect(loss.leaves).toBe('Library');
    expect(loss.held).toBe(gain.after);
    expect(loss.prestige).toBeLessThan(0);
    // a refused assign (a unit that cannot work the Job) moves nobody
    const no = [...s.roster.mercs, ...s.roster.thralls].find(m => !canWork(m, JOBS['Training Ground']![0]!));
    if (no) expect(assignEffect(s, no.id, 'Training Ground', 0)).toEqual({ leaves: null, held: gain.held, after: gain.held, prestige: 0 });
    // a unit with no Job leaves nothing
    const idle = s.roster.mercs.find(m => !Object.values(s.base.buildings).some(b => b.jobs.some(j => j.workers.includes(m.id))));
    if (idle) expect(assignEffect(s, idle.id, 'Training Ground', 0).leaves).toBeNull();
  });
});
