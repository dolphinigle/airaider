// D-1103 point 1113: a building's goods this week (made +, used −, its stock), from the projection's flow lines; the text card's line.
import { describe, expect, it } from 'vitest';
import { playIt } from './play';
import { buildingFlows, buildingFlowsText, choices, newGame, step, stockView, previewWeek } from '../src/engine';
import { autoPick } from '../src/cli/policy';

describe('point 1113: buildingFlows', () => {
  playIt('a played base: each producer\'s flows sum, over all buildings, to no more than the week\'s made and used; the line names them', () => {
    let s = newGame({ seed: 7 });
    while (s.week < 20) { const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state; }
    const names = Object.keys(s.base.buildings);
    const all = names.flatMap(n => buildingFlows(s, n));
    expect(all.length).toBeGreaterThan(0);
    const made = new Map<string, number>();
    for (const x of all) made.set(x.good, (made.get(x.good) ?? 0) + x.made);
    for (const g of stockView(s, previewWeek(s)).goods) if (made.has(g.good)) expect(made.get(g.good)!).toBeLessThanOrEqual(g.made + 1e-6);
    const one = names.find(n => buildingFlows(s, n).some(x => x.made > 0))!;
    expect(buildingFlowsText(buildingFlows(s, one))).toMatch(/^This week here: \+\d/);
    expect(buildingFlowsText([])).toBe('');
  });
});
