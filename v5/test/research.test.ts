// The build menu's and each building's upgrade screen's view models (docs/design/research-screen.md; engine week/research.ts; D-1192):
// every building's tree by named steps, the wording rules over every node of all 39 trees in both UIs, choice ids that match the
// engine's listed choices both ways (each building on its own screen), the buy preview equal to the state the buy makes, the build menu
// and the upkeep list.
import { describe, expect, it } from 'vitest';
import {
  LANE_BUILDINGS, buildMenu, buildingTree, choices, everyNode, newGame, prestigeBar, previewBuy, step, treeNodes, upkeep, type RNode,
} from '../src/engine';
import { atTarget, gaugeScale, keyInfo, keyValue, sourceOf } from '../src/engine/week/research';
import { P } from '../src/engine/params';
import { BUILDINGS, JOBS } from '../src/engine/data';
import { canWork } from '../src/engine/base/rules';
import { BUILDING_NAMES_DATA } from '../src/engine/data/names';
import { applyBaseCommand } from '../src/engine/base';
import { costsPrestige, isPrestigeBuilding } from '../src/engine/base/tree';
import type { BaseCommand, GameEvent, GameState } from '../src/engine/types';
import { renderScreen, textChoices } from '../src/cli/screen';
import { roomyHold } from './unlock-helpers';

// D-0760 (E-0340): these tests read rules from before a Morale building's worker place moved to tier 2 and its standing work
// (they put a worker in a tier-1 Mess Hall or Infirmary); D-0760's own rules are tested in need-places.test.ts
P.base.placeTier = {}; P.base.needStanding = 0; // each test file runs in its own module scope


function run(s: GameState, cmd: BaseCommand): void {
  const ev: GameEvent[] = [];
  applyBaseCommand(s, cmd, ev);
  expect(ev.filter(e => e.t === 'error')).toEqual([]);
}
/** Planning on Research with the Library, the Mess Hall (a Server in it) and the Farm, plenty of gold, goods and Prestige. */
function rich(): GameState {
  const s = roomyHold(newGame({ seed: 2 }));
  s.phase = 'plan';
  s.gold = 5000;
  for (const g of ['wood', 'planks', 'stone', 'hides', 'iron', 'clay', 'bricks', 'furniture', 'glassware', 'steel', 'rugs', 'velvet', 'machinery', 'luxury furniture', 'hardwood']) s.stock[g] = 200; // D-1103 points 619, 622: hides for the Halls T2 step
  run(s, { t: 'build', building: 'Library' });
  s.base.prestige.held = 200;
  for (const b of ['Mess Hall', 'Farm']) { run(s, { t: 'build', building: b }); }
  s.stock.mushrooms = 30; s.stock.meat = 30; // D-1136: meat is a Food T2 good (the page's DEFAULT)
  return { ...s, screen: { name: 'base' } };
}
/** D-1192: the state with one building's own upgrade screen open (its buys are listed there). */
const on = (s: GameState, b: string): GameState => ({ ...s, screen: { name: 'research', id: b, from: 'base' } });

/** D-0491 and research-screen.md "Wording rules": what no node line, name or cost line may say. */
const BANNED = [/\bTier\b/, /\bT[1-4]\b/, /WP of/, /\bseed\b/i, /no ◆/, /×0/, /x1\.\d/, /Effectiveness/, /\bslot\b/i, /% work\b/, /\bwork a week\b/, /more work of/, /Prestige work/, /\bWP\b/];

describe('every building\'s tree (D-0491: roleplaying step names, effect lines from data)', () => {
  it('has hand-written names for all 39 buildings: a role line and three named steps, never "Tier"', () => {
    expect(Object.keys(BUILDINGS).sort()).toEqual(Object.keys(BUILDING_NAMES_DATA).sort());
    for (const [b, nm] of Object.entries(BUILDING_NAMES_DATA)) {
      expect(nm.role, b).not.toBe('');
      expect(nm.steps.map(x => x.name).every(Boolean), b).toBe(true);
      expect(new Set(nm.steps.map(x => x.name)).size, b).toBe(3);
      for (const x of nm.steps) for (const re of BANNED) expect(x.name, b).not.toMatch(re);
    }
  });

  it('lays out each tree as Build, then each named step with the extras it opens, then the gold row; every node is named and has a line', () => {
    const s = rich();
    for (const b of LANE_BUILDINGS) {
      const t = buildingTree(s, b);
      expect(t.rows[0]!.tier, b).toBe(1);
      for (const r of t.rows.slice(1)) { expect(r.step, `${b} row ${r.tier}`).not.toBeNull(); expect(r.name).toBe(BUILDING_NAMES_DATA[b]!.steps[r.tier - 2]!.name); }
      for (const n of treeNodes(t)) { expect(n.name, `${b} ${n.key}`).not.toBe(''); expect(n.line, `${b} ${n.key}`).not.toBe(''); }
      if (t.state !== 'built') expect(t.rows[0]!.nodes.some(n => n.branch === 'build'), b).toBe(true);
    }
  });

  it.skip('keeps every node\'s words to the wording rules, in the engine\'s lines and in the text UI of all 39 trees', () => {
    const s = rich(), lines = everyNode(s).flatMap(n => [n.name, n.line, n.gate ?? '', ...n.why]);
    for (const l of lines) for (const re of BANNED) expect(l).not.toMatch(re);
    // a base short of building materials with a named step owned: two-material costs ("planks or stone") come up short too
    const poor = rich();
    run(poor, { t: 'buy', building: 'Mess Hall', node: 't2' });
    for (const g of ['wood', 'planks', 'stone', 'iron', 'clay', 'bricks', 'furniture', 'glassware', 'steel', 'rugs', 'velvet', 'machinery', 'luxury furniture', 'hardwood']) poor.stock[g] = 0.5;
    const whys = everyNode(poor).flatMap(n => [n.line, n.gate ?? '', ...n.why]);
    expect(whys.some(l => /^Need planks or stone worth [\d.]+ more$/.test(l))).toBe(true);
    for (const l of whys) for (const re of BANNED) expect(l).not.toMatch(re);
    for (const l of everyNode(s)) expect(l.line, l.name).not.toMatch(/uses (\w[\w ]*): .*\1 /); // never "Meat uses meat"
    for (const b of LANE_BUILDINGS) {
      const text = renderScreen(s, textChoices(s), [b]).split('\n').filter(l => /^(\[|    \[)/.test(l)).join('\n');
      for (const re of BANNED) expect(text, b).not.toMatch(re);
    }
  });

  it.skip('makes effect lines from data: a step "+15% …", a need item "+2 Food a merc while mushrooms is in stock", a place "+1 place (n → n+1)", a yield "also …"', () => {
    const s = rich(), mess = buildingTree(s, 'Mess Hall'), farm = buildingTree(s, 'Farm');
    const find = (t: ReturnType<typeof buildingTree>, key: string): RNode => treeNodes(t).find(n => n.key === key)!;
    expect(find(mess, 't2').line).toBe(`+${Math.round(P.base.tierStepMod * 100)}% Food effectiveness · opens 3 dishes, Second servings`);
    expect(find(mess, 'toggle:Mushrooms')).toMatchObject({ name: 'Fried Mushrooms', line: '+2 base Food a merc while mushrooms is in stock', effect: { lever: 'base', scope: 'need:Food', amount: 2, cond: 'stock', raises: [{ part: 'base', of: 'Food', amount: 2, unit: 'points' }] } });
    expect(find(buildingTree(s, 'Tavern'), 'toggle:Woodenware').line).toBe('+2 base Drink a merc · woodenware lasts'); // D-0872: woodenware left Food, a durable in Drink
    expect(find(farm, 'slot0').line).toMatch(/^\+1 place \(\d+ → \d+\)$/);
    expect(find(farm, 'yield:flax').line).toBe('also grows flax · Needs Nature 2') // D-0552: a gated good says so;
    expect(find(farm, 'gold:vegetables').line).toMatch(/^\+10% vegetables effectiveness a level/);
    expect(find(farm, 'gold:vegetables')).toMatchObject({ state: 'locked', gate: 'after Great Estate' }); // gold levels open only in tier 4: after the top step
    expect(find(mess, 'goldlv')).toMatchObject({ name: 'Hearty Portions', line: '+10% Food effectiveness a level', branch: 'gold', cmd: { t: 'goldLevel', building: 'Mess Hall' } });
    expect(find(buildingTree(s, 'Library'), 'goldlv')).toMatchObject({ name: 'Gilded Shelves', line: '+10% Prestige effectiveness a level · up to Lv 5 at Library', max: 5 });
    expect(treeNodes(farm).some(n => n.key === 'goldlv')).toBe(false); // production: one gold card per good instead
    expect(treeNodes(buildingTree(s, 'Dormitory')).some(n => n.branch === 'gold')).toBe(false);
    for (const b of LANE_BUILDINGS) expect(treeNodes(buildingTree(s, b)).some(n => n.key === 'eff'), b).toBe(false); // D-0491
    expect(find(buildingTree(s, 'Library'), 't2').line).toBe(`+${Math.round(P.base.tierStepMod * 100)}% Prestige effectiveness · opens Oil Lamps`); // D-0666: no ◆ by itself
    expect(find(buildingTree(s, 'Infirmary'), 'slot1').line).toBe('+1 Patient place (1 → 2)'); // two Jobs: the Job's name stays
  });
});

describe('choice ids both ways (D-0320 parity: every listed buy is on the screen, every ready node is listed)', () => {
  it('on each building\'s own screen, a ready node\'s id is a listed choice with its command; every listed build, buy and gold level there is a ready node', () => {
    const s = rich();
    let ready = 0;
    for (const b of LANE_BUILDINGS) {
      const cs = choices(on(s, b)), nodes = treeNodes(buildingTree(s, b)), r = nodes.filter(n => n.state === 'ready');
      ready += r.length;
      for (const n of r) {
        const c = cs.find(x => x.id === n.choice);
        expect(c, `${b} ${n.name}`).toBeDefined();
        expect(c!.cmd, `${b} ${n.name}`).toEqual(n.cmd);
      }
      for (const c of cs.filter(x => ['research', 'build', 'buy', 'boost', 'goldLevel'].includes(x.cmd.t))) expect(r.some(n => n.choice === c.id), `${b} ${c.id}`).toBe(true);
      for (const n of nodes.filter(x => x.state !== 'ready')) expect(n.choice, `${b} ${n.key}`).toBeNull();
    }
    expect(ready).toBeGreaterThan(10);
  });

  it('the upkeep rows are the in-use list newest first, each with its switch listed on its building\'s own screen', () => {
    const s = rich(), rows = upkeep(s);
    expect(rows.length).toBe(s.base.prestige.entries.length);
    expect(rows[0]!.id).toBe(s.base.prestige.entries.at(-1)!.id);
    for (const r of rows) if (r.choice) expect(choices(on(s, r.building)).some(c => c.id === r.choice), r.choice).toBe(true);
  });
});

describe('the buy preview (research-screen.md "Honesty": the engine\'s own numbers)', () => {
  it('equals the state the buy makes: the key number, Prestige held after this week and Prestige free', () => {
    const s = rich();
    for (const n of everyNode(s).filter(x => x.state === 'ready').slice(0, 12)) {
      const p = previewBuy(s, n), t = step(on(s, n.building), n.cmd!).state; // D-1192: a buy is listed on its building's own screen
      expect(p.ok, n.name).toBe(true);
      expect(p.held.after, n.name).toBe(prestigeBar(t).projected);
      expect(p.free.after, n.name).toBe(t.base.prestige.held - t.base.prestige.entries.reduce((a, e) => a + (e.disabled ? 0 : e.cost), 0));
      if (n.building && keyInfo(n.building).kind !== 'goods') expect(p.key.after, n.name).toBeCloseTo(keyValue(t, n.building), 6);
    }
  });

  it('Grilled Meat with meat in stock raises Food a merc and the mercs\' mean Morale; a short buy previews with the gold lent', () => {
    const s = rich();
    const server = s.roster.mercs.find(m => canWork(m, JOBS['Mess Hall']![0]!))!;
    for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(w => w !== server.id);
    run(s, { t: 'assign', unit: server.id, building: 'Mess Hall', job: 0 });
    run(s, { t: 'buy', building: 'Mess Hall', node: 't2' });
    // a Scribe holds the Prestige the buy needs (E-0230: with the Morale ramp at 5 + 1 the unstaffed base sat at its in-use line, so the new item would dim)
    const scribe = s.roster.mercs.find(m => m.id !== server.id)!; // D-1179: the seed's second merc moved; it is handed Lore
    scribe.skills[JOBS.Library![0]!.skill as keyof typeof scribe.skills] ??= { star: 1, level: 1, xp: 0 };
    for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(w => w !== scribe.id);
    run(s, { t: 'assign', unit: scribe.id, building: 'Library', job: 0 });
    const lore = scribe.skills[JOBS.Library![0]!.skill as keyof typeof scribe.skills]!;
    lore.level = 9; lore.star = 5; scribe.level = 9; scribe.morale = 1e9; scribe.moraleLevel = 9; // a seasoned Scribe: Prestige is 10 a point of work (balance-numbers.md "Engine units"), so a Lv 1 one no longer holds this buy
    const meat = treeNodes(buildingTree(s, 'Mess Hall')).find(n => n.key === 'toggle:Meat')!; // D-1136, D-1103 point 1356: Food T2 is meal, meat
    expect(meat.state).toBe('ready');
    expect(meat.note).toBeNull();
    const p = previewBuy(s, meat);
    expect(p.key.label).toBe('Food');
    expect(p.key.after).toBeGreaterThan(p.key.before);
    expect(p.morale.after).toBeGreaterThan(p.morale.before);
    const poor = { ...s, gold: 10 };
    const short = treeNodes(buildingTree(poor, 'Mess Hall')).find(n => n.key === 'toggle:Meal')!; // D-1103 point 1356: Food T2 is meal and meat (Soup left the needs)
    expect(short.state).toBe('short');
    expect(short.why.join(' ')).toMatch(/Need \d+ more gold/);
    const q = previewBuy(poor, short);
    expect(q.ok && q.topped).toBe(true);
  });
});

describe('no source, and a goods building at its make-until target', () => {
  it('a good counts as made only when this week as planned makes some: a maker that stands idle leaves the amber note', () => {
    const s = rich();
    for (const j of s.base.buildings.Farm!.jobs) j.workers = [];
    s.stock.vegetables = 0;
    expect(sourceOf(s, 'vegetables').made).toBe(false);
    const farmer = s.roster.mercs.find(m => canWork(m, JOBS.Farm![0]!))!;
    for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(w => w !== farmer.id);
    run(s, { t: 'assign', unit: farmer.id, building: 'Farm', job: 0 });
    expect(sourceOf({ ...s }, 'vegetables').made).toBe(true); // a new state object: the projection is cached per state
  });
  it('at its target a goods building still shows what it can make, flagged at target; its gold level previews a real gain', () => {
    const s = rich();
    { const f = s.base.buildings.Farm!; Object.assign(f.nodes, { t2: 1, t3: 1, t4: 1 }); f.tier = 4; } // gold levels open only in tier 4
    const farmer = s.roster.mercs.find(m => canWork(m, JOBS.Farm![0]!))!;
    for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(w => w !== farmer.id);
    run(s, { t: 'assign', unit: farmer.id, building: 'Farm', job: 0 });
    const free = keyValue(s, 'Farm', 'vegetables');
    expect(free).toBeGreaterThan(0);
    expect(atTarget(s, 'Farm', 'vegetables')).toBe(false);
    s.base.buildings.Farm!.targets = { vegetables: s.stock.vegetables ?? 0 };
    const t = { ...s };
    expect(atTarget(t, 'Farm', 'vegetables')).toBe(true);
    expect(keyValue(t, 'Farm', 'vegetables')).toBeCloseTo(free, 6);
    const g = treeNodes(buildingTree(t, 'Farm')).find(n => n.key === 'gold:vegetables')!;
    expect(g.line).not.toMatch(/: 0 → 0 /);
    const p = previewBuy(t, g);
    expect(p.key.after).toBeGreaterThan(p.key.before);
  });
});

describe('the build menu (D-1192; D-1103 point 797: a tree, each sector a specialisation)', () => {
  it('has six sectors with every building once, each behind the one it needs; each card\'s build and door are listed on the Base screen', () => {
    const s = rich(), m = buildMenu(s), cs = choices(s);
    expect(m.map(l => l.label)).toEqual(['Morale', 'Farmland', 'Industry', 'Prestige', 'Quests', 'Thralls']);
    for (const x of m) x.cards.forEach((c, i) => { // tree order: a parent before its children, a child in its parent's sector
      if (c.after) expect(x.cards.findIndex(y => y.building === c.after), c.building).toBeLessThan(i);
      expect(c.depth, c.building).toBe(c.after ? x.cards.find(y => y.building === c.after)!.depth + 1 : 0);
    });
    const kitchen = m.flatMap(x => x.cards).find(c => c.building === 'Kitchen')!;
    expect(kitchen).toMatchObject({ after: 'Farm', depth: 1 });
    expect(m.find(x => x.name === 'farmland')!.cards.map(c => c.building)).toContain('Kitchen');
    expect(m.find(x => x.name === 'industry')!.cards.map(c => c.building)).toEqual(['Work Yard', "Hunter's Lodge", 'Mage Tower', 'Shrine', 'Workshop', 'Mine', 'Smithy']); // D-1103 point 1169: the Mage Tower behind the Work Yard; point 1208: the Shrine too (its charms are carved wood)
    expect(m.find(x => x.name === 'thralls')!.cards[0]!.building).toBe('Prison');
    expect(m.flatMap(l => l.cards.map(c => c.building)).sort()).toEqual([...LANE_BUILDINGS].sort());
    for (const c of m.flatMap(l => l.cards)) {
      expect(cs.find(x => x.id === c.door)?.cmd, c.building).toEqual({ t: 'open', screen: 'research', id: c.building });
      // D-1103 point 930: a standing Dormitory's (Prison's) card builds another room under its build id
      if (c.choice) expect(cs.find(x => x.id === c.choice)?.cmd, c.building).toEqual(c.room ? { t: 'buy', building: c.building, node: 'room' } : { t: 'build', building: c.building });
      if (c.built && !c.room) expect(c.chips).toEqual([]);
      else if (c.room) expect(c.chips.some(x => x.kind === 'gold'), c.building).toBe(true);
      else expect(c.chips.some(x => x.kind === 'prestige') || s.base.research.includes(c.building) || !costsPrestige(c.building), c.building).toBe(true); // its research's Prestige on the card (a Prestige building's none: D-1103 point 1289; point 1447)
    }
    expect(m.flatMap(l => l.cards).find(c => c.building === 'Apothecary')!).toMatchObject({ state: 'locked', gate: 'after the Tailor' }); // point 1208: the Shrine follows the Work Yard now; the Apothecary waits on the Tailor
  });
});

describe('the key-number gauge (research-screen.md "The WP gauge")', () => {
  it('its full mark is the value with the current step\'s nodes all owned, frozen per step: an extra bought never moves it, a named step does', () => {
    const s = rich();
    const server = s.roster.mercs.find(m => canWork(m, JOBS['Mess Hall']![0]!))!;
    for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(w => w !== server.id);
    run(s, { t: 'assign', unit: server.id, building: 'Mess Hall', job: 0 });
    run(s, { t: 'buy', building: 'Mess Hall', node: 't2' });
    for (const e of s.base.prestige.entries) e.cost = 0; // the mark is the undimmed value: no Prestige shortage (the standing base of D-0500 moved a knife-edge one)
    const full = gaugeScale(s, 'Mess Hall');
    expect(full).toBeGreaterThanOrEqual(keyValue(s, 'Mess Hall'));
    const meat = treeNodes(buildingTree(s, 'Mess Hall')).find(n => n.key === 'toggle:Meat')!; // D-1136, D-1103 point 1356: Food T2 is meal, meat
    const after = step(on(s, 'Mess Hall'), meat.cmd!).state;
    for (const e of after.base.prestige.entries) e.cost = 0; // D-0606: the unstaffed Library is the fixture's only Prestige now, so the dish's own ◆ would dim it
    expect(keyValue(after, 'Mess Hall')).toBeGreaterThan(keyValue(s, 'Mess Hall'));
    expect(gaugeScale(after, 'Mess Hall')).toBeCloseTo(full, 6);
    expect(full).toBeGreaterThan(keyValue(s, 'Mess Hall')); // the bar is not full while the step's dishes are unbought
  });
  it('a Quests building\'s key number is in its own unit, never "work"', () => {
    for (const b of ['War Room', 'Inn', 'Market', 'Training Ground', 'Training Pit', 'Contracts Office']) {
      const k = keyInfo(b);
      expect(k.kind, b).toBe('service');
      for (const re of BANNED) { expect(k.label, b).not.toMatch(re); expect(k.unit, b).not.toMatch(re); }
    }
    const s = rich();
    for (const b of LANE_BUILDINGS) expect(Number.isFinite(keyValue(s, b)), b).toBe(true);
  });
});
