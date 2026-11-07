import { describe, expect, it } from 'vitest';
import { choices, migrationNotes, needsForgeMigration, needsRename, needsThrallRename, newGame, upgradeSave } from '../src/engine';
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

/** The shipped captive's keys (D-0428 S0): roster.captives, a unit's `captive` with no `thrall`, a history line's `captives`. D-0428 then gave "captive" to the pen stock (roster.pens, `captive: true` beside `thrall`). */
const shipped = (s: GameState): boolean => 'captives' in s.roster || [...s.roster.mercs, ...s.roster.thralls, ...s.roster.met].some(m => 'captive' in m && !('thrall' in m)) || s.history.some(h => 'captives' in h);

describe('D-0428: the shipped captive is renamed thrall', () => {
  it('a fresh game uses only the thrall keys', () => {
    const s = newGame({ seed: 7 });
    expect(needsThrallRename(s)).toBe(false);
    expect(shipped(s)).toBe(false); // D-0428: "captive" now names only the pen stock (roster.pens, contracts.taken.captive)
  });
  it('an old save loads with roster.thralls, the thrall flag and history thralls; the units are the same', () => {
    const { raw, save } = captiveSave();
    expect(needsThrallRename(save)).toBe(true);
    const notes = migrationNotes(raw, save);
    expect(notes.some(n => /Captives are now thralls \(D-0428\): 2 kept or met captives are thralls/.test(n))).toBe(true);
    const up = upgradeSave(save);
    const text = JSON.stringify(up);
    expect(shipped(up)).toBe(false);
    expect(text).not.toMatch(/"captives":/);
    expect(up.roster.thralls).toHaveLength(1);
    expect(up.roster.thralls[0]!.thrall).toBe(true);
    expect(up.roster.met[0]!.thrall).toBe(false); // D-0428: a met captive Stranger is a captive now (kept into a pen)
    expect(up.roster.met[0]!.captive).toBe(true);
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

/**
 * A save as the kit rules wrote it (before D-0427): every unit with `gear` (one merc wearing a forged kit), an unforged material
 * with skill mods, a relic with a subtype and its AI deal and no traits, a relic Unknown, a room's Subtype want, the War Room
 * targeting relics, and queued relic, kit and material AI requests.
 */
const kitSave = (): { raw: string; save: GameState } => {
  const s = newGame({ seed: 7 }) as unknown as Record<string, any>;
  const ro = s.roster, m = ro.mercs[0];
  for (const u of ro.mercs) { u.gear = { worn: null, locker: [] }; delete u.roomAsk; delete u.equipAsk; } // before D-0431: no slot Types
  for (const b of Object.values(s.base.buildings) as Record<string, unknown>[]) delete b.relicAsk;
  m.gear = { worn: 'g90', locker: [{ id: 'g90', name: 'Patched Scout Kit', star: 2, level: 3, mods: [{ skill: 'Lore', star: 1 }], forged: true, owner: m.id, flavor: 'Smells of rain.' }] };
  ro.materials = [{ id: 'g91', name: 'Worn Mercenary Outfit', star: 2.5, level: 9, mods: [{ skill: 'Doctor', star: 2 }, { skill: 'Polearm', star: 1 }], forged: false, owner: null, flavor: 'Unidentified material ★★: a bundle of oily hides' }];
  ro.relics = [{ id: 'r92', name: 'Gothic Statue', type: 'Decor', subtype: 'Statue', star: 2, level: 5, craftsmanship: 2.5, qualities: [{ group: 'Style', value: 'Gothic', star: 1 }], slot: null, text: 'a relic', deal: { subtypes: ['Statue', null], qualities: [[]] } }];
  ro.tickets = [{ id: 't93', kind: 'relic', star: 1.5, level: 4, text: 'Unidentified relic ★½: a worn trinket', from: 'quest', week: 1 }];
  m.wants = [{ group: 'Subtype', value: 'Chains' }, ...m.wants.slice(1)];
  s.quest.target = { kinds: ['relic', 'material'], good: null };
  s.ai.requests.push({ id: 'relic:r92', kind: 'relic', ref: 'r92', week: 1, fallback: {} }, { id: 'forge:g90', kind: 'forge', ref: 'g90', week: 1, who: 'x', fallback: {} }, { id: 'material:g91', kind: 'material', ref: 'g91', week: 1, mods: ['Doctor'], fallback: {} });
  const raw = JSON.stringify(s);
  return { raw, save: JSON.parse(raw) as GameState };
};

describe('D-0427: Gear is removed; relics lose subtypes; relic Unknowns become material ones', () => {
  it('a fresh game needs no forge migration and is left as it is', () => {
    const s = newGame({ seed: 7 });
    expect(needsForgeMigration(s)).toBe(false);
    expect(upgradeSave(s)).toBe(s);
  });
  it('an old kit save loads: kits discarded, the material a Material, the relic without subtype, the ticket a material one, the want the room\'s Type', () => {
    const { raw, save } = kitSave();
    expect(needsForgeMigration(save)).toBe(true);
    const notes = migrationNotes(raw, save);
    expect(notes.join(' ')).toMatch(/Gear is removed.*1 forged kit is discarded \(Patched Scout Kit/);
    const up = upgradeSave(save), text = JSON.stringify(up);
    expect(text).not.toMatch(/"gear"|"subtype"|"locker"|"forged"|"Unidentified relic/);
    expect(up.roster.mercs.every(u => !('gear' in u))).toBe(true);
    const g = up.roster.materials[0]!;
    expect(g).toMatchObject({ id: 'g91', name: 'Worn Mercenary Outfit', star: 2.5, level: 9, leans: ['Doctor'], text: 'Unidentified material ★★: a bundle of oily hides' });
    expect(g.qualities.length).toBeGreaterThanOrEqual(1);
    expect(g.qualities.every(q => q.group !== 'Skill')).toBe(true);
    expect(g.affinities.length).toBeGreaterThanOrEqual(1);
    expect(up.roster.relics[0]).toEqual({ id: 'r92', name: 'Gothic Statue', type: 'Decor', star: 2, level: 5, craftsmanship: 2.5, qualities: [{ group: 'Style', value: 'Gothic', star: 1 }], traits: [], slot: null, text: 'a relic' });
    expect(up.roster.tickets[0]!.kind).toBe('material');
    expect(up.roster.mercs[0]!.roomAsk).toEqual(['Restraint']); // D-0431: the Subtype want's Type want became the room slot's Type
    expect(up.roster.mercs[0]!.wants.some(w => (w.group as string) === 'Type')).toBe(false);
    expect(up.quest.target.kinds).toEqual([]); // D-0427 made the relic tick a Material one; D-0426 item 4 clears it (no Material target)
    expect(up.ai.requests.some(r => r.id === 'relic:r92' || r.id === 'forge:g90' || r.id === 'material:g91')).toBe(false);
    expect(up.rng).toEqual(save.rng); // the migration never draws from the game's rng
    expect(JSON.stringify(upgradeSave(up))).toBe(text); // twice is a no-op
    expect(needsForgeMigration(up)).toBe(false);
    expect(migrationNotes(text, up).join(' ')).not.toMatch(/Gear is removed/);
    expect(choices(up).length).toBeGreaterThan(0);
  });
  it('the same old save migrates the same way every load (its Material is rolled from the seed and id, never s.rng)', () => {
    expect(JSON.stringify(upgradeSave(kitSave().save).roster.materials)).toBe(JSON.stringify(upgradeSave(kitSave().save).roster.materials));
  });
});
