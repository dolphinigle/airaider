// The work-point model (docs/design/wp-model.md, D-0492, D-0499 to D-0502): buildingWp is the one figure output, Prestige, Morale and
// both UIs read; a built Prestige building keeps a standing base value unstaffed (D-0490, D-0500) and a worker adds to it.
import { describe, expect, it } from 'vitest';
import { buildingKey, newGame, P, workW } from '../src/engine';
import { applyBaseCommand, buildingWp, libraryOpen, prestigeSources, recountPrestige, runHomeWork, servicePoints, treeOf } from '../src/engine/base';
import { PRESTIGE_RAISES, BUILDINGS } from '../src/engine/data';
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
  for (const g of ['wood', 'planks', 'stone', 'iron', 'clay']) s.stock[g] = 1e4;
  run(s, { t: 'build', building: 'Library' });
  s.base.prestige.held = 1000;
  for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = [];
  return s;
}
const build = (s: GameState, b: string): void => { if (!s.base.research.includes(b)) run(s, { t: 'research', building: b }); run(s, { t: 'build', building: b }); };
const week = (s: GameState): void => { const ev: GameEvent[] = []; runHomeWork(s, [], ev); recountPrestige(s, ev); };
const worker = (s: GameState, skill: string, level: number): Merc => {
  const m = s.roster.mercs[0]!;
  (m.skills as Record<string, unknown>)[skill] = { star: 3, level, xp: 0 };
  for (const a of Object.keys(m.attrs) as (keyof Merc['attrs'])[]) m.attrs[a] = 100;
  m.traits = m.traits.filter(t => t.kind === 'race' || t.kind === 'gender').map(t => (t.kind === 'race' ? { ...t, name: 'human' } : t));
  m.level = Math.max(m.level, level);
  m.moraleLevel = 20;
  return m;
};

describe('buildingWp: one function, base x effectiveness (D-0492, D-0499)', () => {
  it('returns wp = base x eff with the parts listed base first, and runHomeWork stores that very figure', () => {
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
  it('a Morale building\'s service points are read from the stored figure (the worker adds them; unstaffed it serves with none)', () => {
    const s = base();
    build(s, 'Mess Hall');
    week(s);
    expect(servicePoints(s, 'Mess Hall')).toBe(0);
    const m = worker(s, 'Cooking', 5);
    run(s, { t: 'assign', unit: m.id, building: 'Mess Hall', job: 0 });
    week(s);
    expect(servicePoints(s, 'Mess Hall')).toBeCloseTo(s.base.output['Mess Hall']! * P.morale.servicePerWp);
    expect(s.base.output['Mess Hall']).toBeCloseTo(buildingWp(s, 'Mess Hall').wp);
  });
});

describe('a built Prestige building keeps a base value unstaffed (D-0490, D-0500)', () => {
  it('shows its standing base unstaffed, and a worker adds to it', () => {
    const s = base();
    build(s, 'Garden');
    const idle = buildingWp(s, 'Garden');
    expect(P.prestige.standingBase).toBeGreaterThan(0);
    expect(idle.base).toBeCloseTo(P.prestige.standingBase);
    expect(idle.wp).toBeCloseTo(P.prestige.standingBase);
    expect(idle.work).toBe(0);
    expect(idle.parts[0]).toMatchObject({ label: 'Standing', kind: 'base' });
    const m = worker(s, 'Nature', 5);
    run(s, { t: 'assign', unit: m.id, building: 'Garden', job: 0 });
    const staffed = buildingWp(s, 'Garden');
    expect(staffed.base).toBeCloseTo(P.prestige.standingBase + workW(5));
    expect(staffed.wp).toBeGreaterThan(idle.wp);
    expect(staffed.work).toBeCloseTo(workW(5));
  });
  it('gives a sliver of Prestige unstaffed (its work share only); the tier part and the bonus wait for a worker', () => {
    const s = base();
    build(s, 'Garden');
    week(s);
    const idle = s.base.prestige.sources.Garden!;
    expect(idle).toBeGreaterThan(0);
    expect(idle).toBeLessThan(P.prestige.buildingPerTier);
    expect(s.base.prestige.sourceDetails!.Garden!.find(d => d.id === 'tier')!.amount).toBe(0);
    const m = worker(s, 'Nature', 5);
    run(s, { t: 'assign', unit: m.id, building: 'Garden', job: 0 });
    week(s);
    expect(s.base.prestige.sources.Garden!).toBeGreaterThan(P.prestige.buildingPerTier);
  });
  it('the Library opens Prestige and research unstaffed, and shows its base value', () => {
    const s = base();
    expect(s.base.buildings.Library).toBeDefined();
    expect(libraryOpen(s)).toBe(true);
    week(s);
    expect(s.base.output.Library).toBeCloseTo(P.prestige.standingBase);
    expect(buildingKey(s, 'Library').kind).toBe('prestige');
    expect(buildingKey(s, 'Library').wp).toBeGreaterThan(0);
    expect(s.base.prestige.sources.Library).toBeGreaterThan(0);
  });
  it('Prestige-short dimming still scales it: a research entry at half efficiency halves the base value', () => {
    const s = base();
    build(s, 'Garden');
    const full = buildingWp(s, 'Garden');
    s.base.prestige.entries.find(e => e.kind === 'research' && e.building === 'Garden')!.eff = 0.5;
    s.base.buildings.Garden!.eff = 0.5;
    const dim = buildingWp(s, 'Garden');
    expect(dim.wp).toBeCloseTo(full.wp / 2);
    expect(dim.parts.at(-1)).toMatchObject({ label: 'Prestige short', kind: 'eff', value: 0.5 });
    // and a shortfall recount does it from the in-use list
    const s2 = base();
    build(s2, 'Garden');
    s2.base.prestige.held = 0;
    applyEff(s2);
    expect(buildingWp(s2, 'Garden').eff).toBeLessThan(1);
  });
  it('each Prestige building says whether its upgrades raise Base WP or Effectiveness; a Base-raising one grows its standing with each tier step', () => {
    const prestige = Object.values(BUILDINGS).filter(b => b.category === 'Prestige').map(b => b.name);
    expect(Object.keys(PRESTIGE_RAISES).sort()).toEqual(prestige.sort());
    expect(PRESTIGE_RAISES.Library).toBe('eff');
    expect(PRESTIGE_RAISES.Garden).toBe('base');
    expect(buildingKey(base(), 'Library').raises).toBe('eff');
    const s = base();
    build(s, 'Garden');
    const g0 = buildingWp(s, 'Garden').base, l0 = buildingWp(s, 'Library').base;
    expect(treeOf('Garden').some(n => n.id === 't2')).toBe(true);
    run(s, { t: 'buy', building: 'Garden', node: 't2' });
    run(s, { t: 'buy', building: 'Library', node: 't2' });
    expect(buildingWp(s, 'Garden').base).toBeGreaterThan(g0); // Base-raising: the standing grows with the step
    expect(buildingWp(s, 'Library').base).toBeCloseTo(l0);   // Effectiveness-raising: the base stays, the step multiplies
    expect(buildingWp(s, 'Library').eff).toBeGreaterThan(1);
    expect(buildingKey(s, 'Garden').tip.join('\n')).toMatch(/upgrades raise its base work/);
    expect(buildingKey(s, 'Library').tip.join('\n')).toMatch(/upgrades raise its effectiveness/);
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
