// D-0866: the Colosseum's Gladiator (thralls only) works at Melee, the first Job on a battle skill: any thrall may take it; its work
// is the usual formula at the thrall's Melee working level; a thrall without Melee works at the unskilled floor. Both UIs name it.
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
  it('reads Melee; any thrall may take it, never a merc; Melee raises the work, none works at the floor (W 1)', () => {
    const s = newGame({ seed: 4 });
    s.phase = 'plan';
    s.base.buildings.Colosseum = makeBuilding('Colosseum', 12);
    const j = JOBS.Colosseum!.find(x => x.name === 'Gladiator')!;
    expect(j).toMatchObject({ skill: 'Melee', who: 'thrall', kind: 'worker' });
    const none = thrall(s, null), good = thrall(s, 8);
    expect(canWork(none, j)).toBe(true);
    expect(canWork(good, j)).toBe(true);
    expect(canWork(s.roster.mercs[0]!, j)).toBe(false);
    expect(workerW(none, j)).toBe(1);
    expect(workerW(good, j)).toBeGreaterThan(2);
    expect(workerWp(s, good, 'Colosseum', 0)).toBeGreaterThan(workerWp(s, none, 'Colosseum', 0));
    s.screen = { name: 'building', id: 'Colosseum', from: 'base' };
    const text = renderScreen(s, choices(s));
    expect(text).toMatch(/Gladiator works at Melee/);
    expect(choices(s).filter(c => c.cmd.t === 'assign').map(c => (c.cmd as { unit: string }).unit).sort()).toEqual([none.id, good.id].sort());
  });
});
