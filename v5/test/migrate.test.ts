import { describe, expect, it } from 'vitest';
import { needsRename, newGame, upgradeSave } from '../src/engine';
import { renameSkills } from '../src/engine/migrate';
import type { GameState } from '../src/engine/types';

/** a save as the old rules wrote it: every Artistry written Performance */
const oldSave = (): GameState => {
  const s = newGame({ seed: 7 });
  const m = s.roster.mercs[0]!;
  (m.skills as Record<string, unknown>).Performance = { star: 2, level: 1, xp: 0 };
  s.history.push({ note: 'Performance 2 sang for the Common Room', skills: { Performance: 3 } } as never);
  (s as unknown as Record<string, unknown>).extra = { job: 'Entertainer', skill: 'Performance', text: 'A Performance review of Performances' };
  return JSON.parse(JSON.stringify(s)) as GameState;
};

describe('D-0410: Performance is renamed Artistry', () => {
  it('a fresh game never names the old skill', () => {
    expect(needsRename(JSON.stringify(newGame({ seed: 7 })))).toBe(false);
  });
  it('an old save loads with Artistry in keys and values, and nothing else changes', () => {
    const old = oldSave();
    expect(needsRename(JSON.stringify(old))).toBe(true);
    const up = upgradeSave(old);
    const text = JSON.stringify(up);
    expect(needsRename(text)).toBe(false);
    expect(up.roster.mercs[0]!.skills).toHaveProperty('Artistry');
    expect(up.roster.mercs[0]!.skills).not.toHaveProperty('Performance');
    const extra = (up as unknown as { extra: { skill: string; text: string } }).extra;
    expect(extra.skill).toBe('Artistry');
    expect(extra.text).toBe('A Artistry review of Performances'); // whole words only
    expect((up.history.at(-1) as unknown as { skills: Record<string, number> }).skills).toEqual({ Artistry: 3 });
    expect(old.roster.mercs[0]!.skills).toHaveProperty('Performance'); // the input is not mutated
  });
  it('migrating twice is a no-op', () => {
    const once = upgradeSave(oldSave());
    expect(JSON.stringify(upgradeSave(once))).toBe(JSON.stringify(once));
  });
  it('renameSkills renames keys and strings at any depth', () => {
    expect(renameSkills({ a: [{ Performance: 'Performance' }] })).toEqual({ a: [{ Artistry: 'Artistry' }] });
  });
});
