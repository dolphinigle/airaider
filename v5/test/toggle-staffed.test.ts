// D-1103 point 952 (the designer: "ensure toggles for inn and other buildings that only work when staffed only take the rss when the
// building(s) are staffed"): a room with a worker Job charges its toggles on its workers' work, so an empty room (or its worker away)
// draws nothing; the War Room, the Contracts Office and the Broker's Hall have no Job and always work, so theirs are charged on their own W.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { makeBuilding, runHomeWork, toggleWork } from '../src/engine/base';
import type { GameState } from '../src/engine/types';

const withInn = (): GameState => {
  const s = newGame({ seed: 7 }), b = makeBuilding('Inn');
  for (let t = 2; t <= 4; t++) b.nodes[`t${t}`] = 1;
  for (const id of ['toggle:Free Grog', 'toggle:Ale', 'toggle:Feast']) { b.nodes[id] = 1; b.toggles[id] = true; }
  b.tier = 4; s.base.buildings.Inn = b;
  for (const g of ['grog', 'beer', 'feast']) s.stock[g] = 1000;
  return s;
};
const drawn = (s: GameState, away: string[] = []): number => { runHomeWork(s, away, []); return 3000 - ['grog', 'beer', 'feast'].reduce((a, g) => a + (s.stock[g] ?? 0), 0); };

describe('toggles take goods only from a staffed room (point 952)', () => {
  it('the Inn with nobody at work draws none of its toggles\' goods', () => {
    const s = withInn();
    expect(toggleWork(s, 'Inn')).toBe(0);
    expect(drawn(s)).toBe(0);
  });
  it('the Inn with its Recruiter at work draws them, and none while the Recruiter is away', () => {
    const s = withInn(), m = s.roster.mercs[0]!;
    s.base.buildings.Inn!.jobs[0]!.slots = Math.max(1, s.base.buildings.Inn!.jobs[0]!.slots);
    for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(u => u !== m.id);
    s.base.buildings.Inn!.jobs[0]!.workers = [m.id];
    expect(drawn(structuredClone(s))).toBeGreaterThan(0);
    expect(drawn(structuredClone(s), [m.id])).toBe(0);
  });
});
