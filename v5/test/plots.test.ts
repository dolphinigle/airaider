// The base map's plots (D-0317, show only; the designer 2026-11-09 "when you decide to build something you have to pick a location",
// "yes its show only"): basePlots lists every plot up to the last building's and SPARE_PLOTS more; the outside-choice place command
// moves a building to a plot, swapping with the one there; a plot changes no number and draws nothing from s.rng.
import { describe, expect, it } from 'vitest';
import { basePlots, choices, newGame, previewWeek, step, type GameState } from '../src/engine';
import { SPARE_PLOTS } from '../src/engine/base';
import { autoPick } from '../src/cli/policy';

function auto(s: GameState, weeks: number): GameState {
  const end = s.week + weeks;
  for (let guard = 0; s.week < end || s.phase !== 'plan' || s.screen.name !== 'board'; guard++) {
    if (guard > 20000) throw new Error(`stuck at week ${s.week}`);
    const c = autoPick(s, choices(s))!;
    s = step(s, c.cmd).state;
  }
  return s;
}

describe('base plots (D-0317)', () => {
  it('lists the buildings in plot order and SPARE_PLOTS free plots past the last', () => {
    const s = newGame({ seed: 7 });
    const plots = basePlots(s), n = Object.keys(s.base.buildings).length;
    expect(plots).toHaveLength(n + SPARE_PLOTS);
    expect(plots.slice(0, n).every(p => p.building)).toBe(true);
    expect(plots.slice(n).every(p => !p.building)).toBe(true);
  });

  it('moves a building to a free plot, swaps with an occupied one, refuses one off the map', () => {
    let s = newGame({ seed: 7 });
    const [a, b] = basePlots(s).map(p => p.building!);
    const n = Object.keys(s.base.buildings).length;
    let r = step(s, { t: 'place', building: a!, plot: n + 1 });
    expect(r.events.some(e => e.t === 'error')).toBe(false);
    s = r.state;
    expect(s.base.buildings[a!]!.pos).toBe(n + 1);
    expect(basePlots(s)[0]!.building).toBeNull(); // the old plot is free now
    expect(basePlots(s)).toHaveLength(n + 2 + SPARE_PLOTS); // the map grows past the moved building
    r = step(s, { t: 'place', building: b!, plot: n + 1 });
    expect(r.state.base.buildings[b!]!.pos).toBe(n + 1);
    expect(r.state.base.buildings[a!]!.pos).toBe(1); // swapped onto b's plot
    expect(step(s, { t: 'place', building: a!, plot: 999 }).events.some(e => e.t === 'error')).toBe(true);
    expect(step(s, { t: 'place', building: 'Nowhere', plot: 0 }).events.some(e => e.t === 'error')).toBe(true);
  });

  it('spreads buildings that share a pos (a hand-made save) onto free plots, and a move keeps them apart', () => {
    let s = newGame({ seed: 7 });
    const names = Object.keys(s.base.buildings);
    for (const n of names) s.base.buildings[n]!.pos = 2;
    const shown = basePlots(s).filter(p => p.building);
    expect(new Set(shown.map(p => p.building)).size).toBe(names.length);
    s = step(s, { t: 'place', building: names[0]!, plot: 0 }).state;
    expect(new Set(Object.values(s.base.buildings).map(b => b.pos)).size).toBe(names.length);
  });

  it('changes no number: the week ahead and the rng are the same wherever the buildings stand', () => {
    const s0 = auto(newGame({ seed: 7 }), 6);
    let s = s0;
    const names = basePlots(s).flatMap(p => (p.building ? [p.building] : []));
    names.forEach((name, i) => { s = step(s, { t: 'place', building: name, plot: names.length - 1 - i }).state; }); // reverse the map
    expect(basePlots(s)[0]!.building).not.toBe(basePlots(s0)[0]!.building);
    expect(s.rng).toEqual(s0.rng);
    const p0 = previewWeek(s0), p1 = previewWeek(s);
    expect(p1.goods).toEqual(p0.goods);
    expect(p1.prestige.held).toBeCloseTo(p0.prestige.held, 9);
    expect(p1.gold).toEqual(p0.gold);
  });
});
