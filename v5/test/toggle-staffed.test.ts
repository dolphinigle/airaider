// D-1103 point 952 (the designer: "ensure toggles for inn and other buildings that only work when staffed only take the rss when the
// building(s) are staffed"): a room with a worker Job charges its toggles on its workers' work, so an empty room (or its worker away)
// draws nothing; the War Room, the Contracts Office and the Broker's Hall have no Job and always work, so theirs are charged on their own W.
import { describe, expect, it } from 'vitest';
import { newGame } from '../src/engine';
import { makeBuilding, runHomeWork, toggleWork } from '../src/engine/base';
import type { GameState } from '../src/engine/types';

// D-1103 point 1069: the Inn has no toggles now; the Training Ground (a Trainer room) stands in for a staffed room with toggles
const B = 'Training Ground', GOODS = ['practice weapons', 'books', 'mail'];
const withInn = (): GameState => {
  const s = newGame({ seed: 7 }), b = makeBuilding(B);
  for (let t = 2; t <= 4; t++) b.nodes[`t${t}`] = 1;
  for (const id of ['toggle:Sparring', 'toggle:Manuals', 'toggle:Armoured Drill']) { b.nodes[id] = 1; b.toggles[id] = true; }
  b.tier = 4; s.base.buildings[B] = b;
  for (const g of GOODS) s.stock[g] = 1000;
  return s;
};
const drawn = (s: GameState, away: string[] = []): number => { runHomeWork(s, away, []); return 3000 - GOODS.reduce((a, g) => a + (s.stock[g] ?? 0), 0); };

describe('toggles take goods only from a staffed room (point 952)', () => {
  it('a Trainer room with nobody at work draws none of its toggles\' goods', () => {
    const s = withInn();
    expect(toggleWork(s, B)).toBe(0);
    expect(drawn(s)).toBe(0);
  });
  it('a Trainer room with its Trainer at work draws them, and none while the Trainer is away', () => {
    const s = withInn(), m = s.roster.mercs[0]!;
    // D-1103 point 1472: its Trainer teaches a lesson (no Trainer seat)
    const st = s.roster.mercs[1]!;
    m.skills.Cooking = { star: 4, level: 6, xp: 0 }; st.skills.Cooking = { star: 4, level: 1, xp: 0 }; st.level = 12; st.morale = 1e9; st.moraleLevel = 12;
    s.base.lessons = [{ building: B, student: st.id, trainer: m.id, skill: 'Cooking', target: 6 }];
    expect(drawn(structuredClone(s))).toBeGreaterThan(0);
    expect(drawn(structuredClone(s), [m.id])).toBe(0);
  });
});
