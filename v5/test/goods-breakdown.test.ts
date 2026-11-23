// D-0740: the goods breakdown. Every good's flow lines (base/week.ts writes one wherever it adds to `flows`) sum to its made and
// used, in the real week and in the projection the goods screen reads; the breakdown is a pure read.
import { describe, expect, it } from 'vitest';
import { choices, goodsBreakdown, goodsCardText, newGame, step, type GameState } from '../src/engine';
import { autoPick } from '../src/cli/policy';
import { projectHome } from '../src/engine/week';

/** The auto-player's game at the start of a week's planning (mid-game). */
function playTo(seed: number, weeks: number): GameState {
  let s = newGame({ seed }), guard = 0;
  while (s.history.length < weeks || s.phase !== 'plan') {
    const c = autoPick(s, choices(s));
    if (!c || ++guard > 20000) throw new Error(`stuck at week ${s.week}`);
    s = step(s, c.cmd).state;
  }
  return s;
}

function sums(st: GameState): void {
  const ls = (st.base.flowLines ?? []).filter(l => l.who !== 'Decay'); // D-0790: decay has its own lines, never in flows (made and used)
  for (const [g, f] of Object.entries(st.base.flows)) {
    const mine = ls.filter(l => l.good === g);
    expect(mine.filter(l => l.amount > 0).reduce((a, l) => a + l.amount, 0), `${g} made`).toBeCloseTo(f.made, 6);
    expect(-mine.filter(l => l.amount < 0).reduce((a, l) => a + l.amount, 0), `${g} used`).toBeCloseTo(f.used, 6);
  }
  for (const l of ls) if (Math.abs(l.amount) > 1e-9) expect(st.base.flows[l.good], `${l.good} has a flow`).toBeDefined();
}

describe('D-0740 the goods breakdown', () => {
  const s = playTo(1, 21); // D-1101 point 1 moved the rungs: week 21 has need and tile lines; a seed whose company stands at week 21 (E-0387 Build 3: seed 3's company runs dry of Drink and Food by week 13, seed 2 stands again; D-1109: seed 2's runs dry of Drink by week 15, seed 1 stands)

  it('every good\'s lines sum to its made and used: last week and this week\'s projection', () => {
    sums(s);
    sums(projectHome(s).projected);
    expect((s.base.flowLines ?? []).length).toBeGreaterThan(3);
  });

  it('names who made and used each good, in plain words, and never changes the state', () => {
    const before = JSON.stringify(s), b = goodsBreakdown(s);
    expect(JSON.stringify(s)).toBe(before);
    const cards = [...b.running, ...b.moving];
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.some(c => c.used.some(l => /for \d+ mercs?/.test(l.how)))).toBe(true); // a need line
    expect(cards.some(c => c.made.some(l => / tiles?$/.test(l.how)))).toBe(true);       // a tile line
    for (const c of [...cards, ...b.idle]) {
      const made = c.made.reduce((a, l) => a + l.amount, 0), used = c.used.reduce((a, l) => a + l.amount, 0);
      expect(made + used, c.good).toBeCloseTo(c.net, 6);
      for (const l of [...c.made, ...c.used]) expect(l.how).not.toMatch(/\bWP\b/);
    }
    for (const c of b.idle) expect(c.made.length + c.used.length).toBe(0);
    const t = goodsCardText(cards[0]!);
    expect(t).toMatch(/^\S.* [\d.]+: .*= /);
  });
});
