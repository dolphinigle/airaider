// D-0866: the Colosseum's Gladiator works at Melee, the first Job on a battle skill: any thrall or merc (D-1103 point 2874) may take it; its work
// is the usual formula at the unit's Melee working level; one without Melee works at the unskilled floor. Both UIs name it.
import { describe, expect, it } from 'vitest';
import { choices, newGame } from '../src/engine';
import { JOBS } from '../src/engine/data';
import { canWork, makeBuilding, workerW, workerWp } from '../src/engine/base';
import { newMerc } from '../src/engine/roster';
import { renderScreen } from '../src/cli/screen';
import type { GameState, Merc } from '../src/engine/types';

const thrall = (s: GameState, melee: number | null): Merc => {
  const t = newMerc(s, { thrall: true });
  delete t.skills.Melee;
  if (melee != null) t.skills.Melee = { star: 3, level: melee, xp: 0 };
  t.level = 10; t.morale = 1e9; t.moraleLevel = 10;
  s.roster.thralls.push(t);
  return t;
};

describe('D-0866: the Gladiator works at Melee', () => {
  it('reads Melee; any thrall or merc may take it; Melee raises the work, none works at the floor (W 1)', () => {
    const s = newGame({ seed: 4 });
    s.phase = 'plan';
    s.base.buildings.Colosseum = makeBuilding('Colosseum');
    const j = JOBS.Colosseum!.find(x => x.name === 'Gladiator')!;
    expect(j).toMatchObject({ skill: 'Melee', who: 'any', kind: 'worker' });
    const none = thrall(s, null), good = thrall(s, 8);
    expect(canWork(none, j)).toBe(true);
    expect(canWork(good, j)).toBe(true);
    for (const m of s.roster.mercs) expect(canWork(m, j)).toBe(true); // D-1103 point 2874
    expect(workerW(none, j)).toBe(1);
    expect(workerW(good, j)).toBeGreaterThan(2);
    expect(workerWp(s, good, 'Colosseum', 0)).toBeGreaterThan(workerWp(s, none, 'Colosseum', 0));
    s.screen = { name: 'building', id: 'Colosseum', from: 'base' };
    const text = renderScreen(s, choices(s));
    expect(text).toMatch(/Gladiator works at Melee/);
    expect(choices(s).filter(c => c.cmd.t === 'assign').map(c => (c.cmd as { unit: string }).unit).sort()).toEqual([...s.roster.mercs.map(m => m.id), none.id, good.id].sort());
  });
});
