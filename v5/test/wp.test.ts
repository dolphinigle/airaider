// The work-point model (docs/design/wp-model.md, D-0492, D-0499 to D-0502): buildingWp is the one figure output, Prestige, Morale and
// both UIs read; a built Prestige building keeps a standing base value unstaffed (D-0490, D-0500) and a worker adds to it.
import { describe, expect, it } from 'vitest';
import { buildingKey, newGame, P, workW } from '../src/engine';
import { PLACE_NODE, applyBaseCommand, buildingWp, libraryOpen, prestigeSources, recountPrestige, runHomeWork, servicePoints } from '../src/engine/base';
import { applyEff } from '../src/engine/base/rules';
import { projectedState } from '../src/engine/week/views';
import type { BaseCommand, GameEvent, GameState, Merc } from '../src/engine/types';

function run(s: GameState, cmd: BaseCommand): void {
  const ev: GameEvent[] = [];
  applyBaseCommand(s, cmd, ev);
  expect(ev.filter(e => e.t === 'error')).toEqual([]);
}
/** A new game in the plan phase with gold and goods and the Library built, nobody on any Job. */
function base(seed = 1): GameState {
  const s = newGame({ seed });
  s.phase = 'plan';
  s.gold = 1e6;
  for (const g of ['wood', 'planks', 'stone', 'iron', 'clay', 'bricks', 'furniture', 'glassware', 'steel', 'rugs', 'velvet', 'machinery', 'luxury furniture', 'hardwood']) s.stock[g] = 1e4;
  run(s, { t: 'build', building: 'Library' });
  s.base.prestige.held = 1000;
  for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = [];
  return s;
}
const build = (s: GameState, b: string): void => { if (!s.base.research.includes(b)) run(s, { t: 'build', building: b }); };
const week = (s: GameState): void => { const ev: GameEvent[] = []; runHomeWork(s, [], ev); recountPrestige(s, ev); };
const worker = (s: GameState, skill: string, level: number): Merc => {
  const m = s.roster.mercs[0]!;
  (m.skills as Record<string, unknown>)[skill] = { star: 3, level, xp: 0 };
  for (const a of Object.keys(m.attrs) as (keyof Merc['attrs'])[]) m.attrs[a] = 100;
  m.traits = m.traits.filter(t => t.kind === 'race' || t.kind === 'gender').map(t => (t.kind === 'race' ? { ...t, name: 'westerner' } : t));
  m.level = Math.max(m.level, level);
  m.moraleLevel = 20;
  return m;
};

describe('buildingWp: one function, base x effectiveness (D-0492, D-0499)', () => {
  it.skip('returns wp = base x eff with the parts listed base first, and runHomeWork stores that very figure', () => {
    const s = base();
    build(s, 'Farm');
    const m = worker(s, 'Nature', 5);
    run(s, { t: 'assign', unit: m.id, building: 'Farm', job: 0 });
    run(s, { t: 'buy', building: 'Farm', node: 't2' });
    s.base.buildings.Farm!.tiles = ['vegetables', 'vegetables', 'vegetables']; // enough tiles for the work (D-0555 builds with two)
    const w = buildingWp(s, 'Farm');
    expect(w.wp).toBeCloseTo(w.base * w.eff);
    expect(w.base).toBeCloseTo(workW(5));
    expect(w.eff).toBeCloseTo(1 + P.base.tierStepMod);
    const kinds = w.parts.map(p => p.kind), firstEff = kinds.indexOf('eff');
    expect(kinds.slice(0, firstEff)).not.toContain('eff');
    expect(kinds.slice(firstEff)).not.toContain('base');
    expect(w.parts.find(p => p.kind === 'base')!.label).toBe(m.name);
    week(s);
    expect(s.base.output.Farm).toBeCloseTo(w.wp);
    expect(s.base.wp.Farm!.wp).toBe(s.base.output.Farm);
  });
  it('a production building has zero Base WP without workers', () => {
    const s = base();
    build(s, 'Farm');
    expect(buildingWp(s, 'Farm')).toMatchObject({ base: 0, wp: 0 });
  });
  it('a building that is not built is zero', () => {
    expect(buildingWp(base(), 'Garden')).toEqual({ base: 0, eff: 0, wp: 0, work: 0, parts: [] });
  });
  it('the tile reads the same figure the week then stores, and a worker\'s Job preview is that worker\'s share of it', () => {
    const s = base();
    build(s, 'Farm');
    const m = worker(s, 'Nature', 5);
    run(s, { t: 'assign', unit: m.id, building: 'Farm', job: 0 });
    const k = buildingKey(s, 'Farm'), after = projectedState(s);
    expect(k.wp).toBe(after.base.output.Farm);
    expect(k.base * k.effMult).toBeCloseTo(k.wp);
    expect(k.parts.length).toBeGreaterThan(0);
    expect(k.tip.join('\n')).toMatch(/work \d/);
  });
  it.skip('a Morale building\'s service points are read from the stored figure (D-0760: it stands for needStanding with nobody in it; the worker adds on top once its place upgrade opens it, D-1016)', () => {
    const s = base();
    build(s, 'Mess Hall');
    week(s);
    expect(s.base.output['Mess Hall']).toBeGreaterThan(0); // the standing work, nobody in it
    expect(servicePoints(s, 'Mess Hall')).toBeCloseTo((s.base.output['Mess Hall']! * P.morale.pointsPerWp) / s.roster.mercs.length);
    const b = s.base.buildings['Mess Hall']!; b.nodes.t2 = 1; b.tier = 2; b.nodes[PLACE_NODE] = 1; b.jobs[0]!.slots = 1; // D-1016: the place upgrade at tier 2 opens it
    const m = worker(s, 'Cooking', 5);
    run(s, { t: 'assign', unit: m.id, building: 'Mess Hall', job: 0 });
    week(s);
    expect(servicePoints(s, 'Mess Hall')).toBeCloseTo((s.base.output['Mess Hall']! * P.morale.pointsPerWp) / s.roster.mercs.length);
    expect(s.base.output['Mess Hall']).toBeCloseTo(buildingWp(s, 'Mess Hall').wp);
  });
});

describe('a Prestige building holds work and Prestige only through its workers (D-0665, D-0666)', () => {
  it('holds no work unstaffed; a worker brings the work', () => {
    const s = base();
    build(s, 'Garden');
    const idle = buildingWp(s, 'Garden');
    expect(idle.base).toBe(0);
    expect(idle.wp).toBe(0);
    expect(idle.parts.filter(p => p.kind === 'base')).toEqual([]);
    const m = worker(s, 'Nature', 5);
    run(s, { t: 'assign', unit: m.id, building: 'Garden', job: 0 });
    const staffed = buildingWp(s, 'Garden');
    expect(staffed.base).toBeCloseTo(workW(5));
    expect(staffed.work).toBeCloseTo(workW(5));
  });
  it('holds no Prestige unstaffed; staffed it holds Prestige a point of work x its work, plus its bonus, with no tier part', () => {
    const s = base();
    build(s, 'Garden');
    for (const e of s.base.prestige.entries) e.cost = 0; // nothing in use, so nothing dims while the base holds no Prestige
    week(s);
    expect(s.base.prestige.sources.Garden ?? 0).toBe(0);
    const m = worker(s, 'Nature', 5);
    run(s, { t: 'assign', unit: m.id, building: 'Garden', job: 0 });
    week(s);
    const d = s.base.prestige.sourceDetails!.Garden!;
    expect(d.map(x => x.id)).toEqual(['work', 'bonus']);
    expect(d[0]!.amount).toBeCloseTo(P.prestige.buildingPerW * s.base.output.Garden!);
  });
  it('the Library opens Prestige and research unstaffed, and holds nothing until someone works there', () => {
    const s = base();
    expect(s.base.buildings.Library).toBeDefined();
    expect(libraryOpen(s)).toBe(true);
    week(s);
    expect(s.base.output.Library ?? 0).toBe(0);
    expect(buildingKey(s, 'Library').kind).toBe('prestige');
    expect(s.base.prestige.sources.Library ?? 0).toBe(0);
  });
  it('an entry\'s efficiency still scales it (half efficiency halves the work); a Prestige shortfall never dims it (D-1103 point 1037)', () => {
    const s = base();
    build(s, 'Garden');
    run(s, { t: 'assign', unit: worker(s, 'Nature', 5).id, building: 'Garden', job: 0 });
    const full = buildingWp(s, 'Garden');
    s.base.prestige.entries.find(e => e.kind === 'research' && e.building === 'Garden')!.eff = 0.5;
    s.base.buildings.Garden!.eff = 0.5;
    const dim = buildingWp(s, 'Garden');
    expect(dim.wp).toBeCloseTo(full.wp / 2);
    expect(dim.parts.at(-1)).toMatchObject({ label: 'Prestige short', kind: 'eff', value: 0.5 });
    // D-1103 point 1037: but a shortfall recount never dims a Prestige building (it costs nothing while short); the others dim
    const s2 = base();
    build(s2, 'Garden');
    s2.base.prestige.held = 0;
    applyEff(s2);
    expect(buildingWp(s2, 'Garden').eff).toBe(1);
    expect(s2.base.prestige.entries.filter(e => e.building !== 'Garden' && e.cost > 0).every(e => e.eff < 1)).toBe(true);
  });
  it('a worker counts the same at a one-place and a two-place building (D-0665): no division by places', () => {
    const s = base();
    const m = worker(s, 'Lore', 5);
    run(s, { t: 'assign', unit: m.id, building: 'Library', job: 0 });
    week(s);
    expect(s.base.prestige.sourceDetails!.Library!.find(x => x.id === 'work')!.amount).toBeCloseTo(P.prestige.buildingPerW * s.base.output.Library!);
  });
  it('the Prestige sources and the tile read the same projected figure (the assign preview and the top bar agree)', () => {
    const s = base();
    build(s, 'Garden');
    const m = worker(s, 'Nature', 5);
    run(s, { t: 'assign', unit: m.id, building: 'Garden', job: 0 });
    const k = buildingKey(s, 'Garden'), p = projectedState(s);
    expect(k.value).toBeCloseTo(p.base.prestige.sources.Garden!, 1);
    expect(prestigeSources(p).Garden).toBeCloseTo(p.base.prestige.sources.Garden!, 1);
  });
});
