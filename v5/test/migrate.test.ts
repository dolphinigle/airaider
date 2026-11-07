import { describe, expect, it } from 'vitest';
import { choices, migrationNotes, needsRename, needsThrallRename, newGame, upgradeSave } from '../src/engine';
import { makeBuilding } from '../src/engine/base';
import { renameSkills } from '../src/engine/migrate';
import { newMerc } from '../src/engine/roster';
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

/** a save as the shipped captive system wrote it (before D-0428): roster.captives, a `captive` flag on every unit, history counts */
const captiveSave = (): { raw: string; save: GameState } => {
  let s = newGame({ seed: 7 });
  s.base.buildings['Captive Quarters'] = makeBuilding('Captive Quarters', 9);
  const kept = newMerc(s, { thrall: true }), met = newMerc(s, { thrall: true });
  s.roster.thralls.push(kept);
  s.roster.met.push(met);
  s = { ...s, history: [{ week: 1, mercs: s.roster.mercs.length, thralls: 1 } as never] };
  const text = JSON.stringify(s)
    .replace(/"thralls":/g, '"captives":')
    .replace(/"thrall":/g, '"captive":');
  return { raw: text, save: JSON.parse(text) as GameState };
};

describe('D-0428: the shipped captive is renamed thrall', () => {
  it('a fresh game uses only the thrall keys', () => {
    const s = newGame({ seed: 7 });
    expect(needsThrallRename(s)).toBe(false);
    expect(JSON.stringify(s)).not.toMatch(/"captives?":/);
  });
  it('an old save loads with roster.thralls, the thrall flag and history thralls; the units are the same', () => {
    const { raw, save } = captiveSave();
    expect(needsThrallRename(save)).toBe(true);
    const notes = migrationNotes(raw, save);
    expect(notes.some(n => /Captives are now thralls \(D-0428\): 2 kept or met captives are thralls/.test(n))).toBe(true);
    const up = upgradeSave(save);
    const text = JSON.stringify(up);
    expect(text).not.toMatch(/"captives?":/);
    expect(up.roster.thralls).toHaveLength(1);
    expect(up.roster.thralls[0]!.thrall).toBe(true);
    expect(up.roster.met[0]!.thrall).toBe(true);
    expect(up.roster.mercs.every(m => m.thrall === false)).toBe(true);
    expect((up.history.at(-1) as unknown as { thralls: number }).thralls).toBe(1);
    expect(up.ai.requests.filter(r => r.kind === 'recruit').every(r => typeof (r as { thrall?: boolean }).thrall === 'boolean')).toBe(true);
    expect((save.roster as unknown as Record<string, unknown>).captives).toBeDefined(); // the input is not mutated
    expect(choices(up).length).toBeGreaterThan(0); // the migrated save plays
  });
  it('migrating twice is a no-op', () => {
    const once = upgradeSave(captiveSave().save);
    expect(needsThrallRename(once)).toBe(false);
    expect(JSON.stringify(upgradeSave(once))).toBe(JSON.stringify(once));
  });
});
