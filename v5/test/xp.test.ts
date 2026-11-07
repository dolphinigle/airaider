// D-0390: the XP bar holds one level of overflow (merc and every skill); the support gate; loss of support; the save migration.
import { describe, expect, it } from 'vitest';
import { choices, migrationNotes, newGame, P, step, upgradeSave, xpBar, skillBar, workingLevel } from '../src/engine';
import { canLevelUp, gainSkillXp, maxHp, trainedLevel, wage, weeklyXp, xpToNext } from '../src/engine/roster';
import { clampXp, xpExcess } from '../src/engine/migrate';
import type { GameEvent, GameState, Merc } from '../src/engine/types';
import type { SkillName } from '../src/engine/data';

const setup = (): { s: GameState; m: Merc } => { const s = newGame({ seed: 3 }); return { s, m: s.roster.mercs[0]! }; };
/** morale that supports exactly level L (the lowest score that does) */
const moraleFor = (L: number): number => P.morale.forLevel[L]!;
const trainee = (m: Merc, wp = 1) => [{ unit: m.id, building: 'Training Pit', job: 'Trainee', wp, made: {} }];

describe('D-0390: the merc XP bar', () => {
  it('fills for the next level and stops: nothing past one full bar banks', () => {
    const { s, m } = setup();
    m.level = 4; m.morale = moraleFor(9); m.moraleLevel = 9;
    weeklyXp(s, trainee(m, 100), false, []); // 2,000 XP offered
    expect(m.xp).toBe(xpToNext(m));
    expect(P.roster.xpToNext[4]).toBe(68);
    weeklyXp(s, trainee(m, 100), false, []);
    expect(m.xp).toBe(68);
    expect(canLevelUp(m)).toBe(true);
    expect(xpBar(m)).toMatchObject({ full: true, frozen: false, blocked: false, need: 68 });
  });

  it('the click empties the bar (no leftover), and it fills again', () => {
    let { s, m } = setup();
    m.level = 4; m.morale = moraleFor(9); m.moraleLevel = 9; m.xp = 60;
    weeklyXp(s, trainee(m, 100), false, []);
    s = { ...s, phase: 'plan', screen: { name: 'merc', id: m.id, from: 'base' } };
    s = step(s, choices(s).find(c => c.id === 'lv')!.cmd).state;
    m = s.roster.mercs[0]!;
    expect(m.level).toBe(5);
    expect(m.xp).toBe(0);
    weeklyXp(s, trainee(m, 100), false, []);
    expect(m.xp).toBe(xpToNext(m));
  });

  it('the event reports what was kept and what the full bar did not keep', () => {
    const { s, m } = setup();
    m.level = 2; m.morale = moraleFor(9); m.moraleLevel = 9; m.xp = 30; // need 32
    const ev: GameEvent[] = [];
    weeklyXp(s, trainee(m, 1), false, ev); // +traineeXp offered, 2 fit
    const e = ev.find(x => x.t === 'xp')!;
    expect(e).toMatchObject({ amount: 2 });
    expect(e.text).toContain(`${P.roster.traineeXp - 2} over the full bar not kept`);
  });
});

describe('D-0390: the support gate', () => {
  it('the click needs the next level\'s Morale; the full bar is blocked and held, and counted blocked', () => {
    const { s, m } = setup();
    m.level = 5; m.morale = moraleFor(5); m.moraleLevel = 5; // supports 5, Lv 6 needs 2
    expect(moraleFor(6)).toBeGreaterThan(moraleFor(5));
    m.xp = 0;
    weeklyXp(s, trainee(m, 100), false, []);
    expect(m.xp).toBe(xpToNext(m));
    expect(canLevelUp(m)).toBe(false);
    const bar = xpBar(m);
    expect(bar).toMatchObject({ full: true, blocked: true, frozen: false, support: 5 });
    expect(bar.why).toContain('held');
    m.morale = moraleFor(6); // support catches up: the click opens, the XP was not lost
    expect(canLevelUp(m)).toBe(true);
    expect(xpBar(m).blocked).toBe(false);
  });

  it('a skill levels only up to the merc level and what Morale supports, then holds one bar', () => {
    const { s, m } = setup();
    m.level = 8; m.morale = moraleFor(4); m.moraleLevel = 4;
    m.skills.Mining = { star: 5, level: 1, xp: 0 };
    const ev: GameEvent[] = [];
    gainSkillXp(m, 'Mining', 1e6, ev);
    const sk = m.skills.Mining!;
    expect(sk.level).toBe(4);                                  // Morale supports 4 although the merc is Lv 8
    expect(sk.xp).toBe(P.roster.skillXpToNext[4]);              // one full bar for Lv 5, no more
    expect(skillBar(m, 'Mining')).toMatchObject({ full: true, frozen: false });
    gainSkillXp(m, 'Mining', 1e6, ev);
    expect(sk.xp).toBe(P.roster.skillXpToNext[4]);
    // support rises: the waiting skill levels at the week's XP step with no new use
    m.morale = moraleFor(5); m.moraleLevel = 5;
    weeklyXp(s, [], false, ev);
    expect(sk.level).toBe(5);
    expect(sk.xp).toBe(0);                                      // the held bar became the level; the next bar starts empty
    gainSkillXp(m, 'Mining', 1e6, []);
    expect(sk).toMatchObject({ level: 5, xp: P.roster.skillXpToNext[5] }); // and holds one bar again, no more
  });

  it('a skill at the merc level also holds one bar (the merc is the cap)', () => {
    const { m } = setup();
    m.level = 2; m.morale = moraleFor(9); m.moraleLevel = 9;
    m.skills.Mining = { star: 5, level: 1, xp: 0 };
    gainSkillXp(m, 'Mining', 1e6, []);
    expect(m.skills.Mining).toMatchObject({ level: 2, xp: P.roster.skillXpToNext[2] });
  });
});

describe('D-0390: support falls after the level was earned', () => {
  it('the earned level and XP stay, nothing more accrues, HP and usable skill follow support, the wage stays', () => {
    const { s, m } = setup();
    m.level = 8; m.morale = moraleFor(8); m.moraleLevel = 8;
    m.skills.Mining = { star: 5, level: 8, xp: 17 };
    m.xp = 50;
    const hp = maxHp(m), pay = wage(m);
    m.morale = moraleFor(4); m.moraleLevel = 4; // support falls to Lv 4
    weeklyXp(s, trainee(m, 100), false, []);
    gainSkillXp(m, 'Mining', 500, []);
    expect(m.level).toBe(8);
    expect(m.xp).toBe(50);                                     // no XP accrues, none is taken
    expect(m.skills.Mining).toMatchObject({ level: 8, xp: 17 });
    expect(xpBar(m)).toMatchObject({ frozen: true, blocked: true, support: 4 });
    expect(skillBar(m, 'Mining').frozen).toBe(true);
    expect(workingLevel(m)).toBe(4);
    expect(trainedLevel(m, 'Mining')).toBe(4);                 // usable skill follows support
    expect(maxHp(m)).toBeLessThan(hp);                         // HP follows support
    expect(wage(m)).toBe(pay);                                 // wages use the real level
    // support recovers: the same level, same XP, and the bar fills again
    m.morale = moraleFor(8); m.moraleLevel = 8;
    expect(maxHp(m)).toBe(hp);
    weeklyXp(s, trainee(m, 100), false, []);
    expect(m.xp).toBe(xpToNext(m));
  });

  it('the weekly history counts frozen and full-but-blocked bars as blocked XP, and not a ready click', () => {
    let { s } = setup();
    s.roster.mercs[0]!.level = 8; s.roster.mercs[0]!.xp = 10;                       // far above the opening Morale: frozen
    s.roster.mercs[1]!.level = 1; s.roster.mercs[1]!.xp = xpToNext(s.roster.mercs[1]!); // Lv 2 needs no Morale: a ready click
    for (const id of ['skip', 'end']) s = step(s, choices(s).find(c => c.id === id)!.cmd).state;
    const left = s.history.at(-1)!;
    expect(left.xpBlocked).toBe(s.roster.mercs.filter(m => xpBar(m).blocked).length);
    expect(xpBar(s.roster.mercs[0]!).frozen).toBe(true);
    expect(xpBar(s.roster.mercs[1]!).blocked).toBe(false);
    expect(left.xpBlocked).toBeGreaterThanOrEqual(1);
    expect(s.roster.mercs[0]!.xp).toBe(10);                                          // frozen: nothing gained, nothing lost
  });
});

describe('D-0390: migration of banked XP', () => {
  const banked = (): GameState => {
    const s = newGame({ seed: 5 });
    const m = s.roster.mercs[0]!;
    m.level = 3; m.xp = 500;                                     // need 32: banked far past one bar
    m.skills.Mining = { star: 3, level: 2, xp: 400 };            // need 32
    return JSON.parse(JSON.stringify(s)) as GameState;
  };
  it('a fresh game has nothing to migrate', () => {
    const s = newGame({ seed: 5 });
    expect(xpExcess(s)).toEqual([]);
    expect(migrationNotes(JSON.stringify(s), s)).toEqual([]);
  });
  it('banked excess is clamped to one full bar, and the notes say what was dropped (the loader backs the file up)', () => {
    const old = banked(), raw = JSON.stringify(old);
    const notes = migrationNotes(raw, old);
    expect(notes).toHaveLength(1);
    expect(notes[0]).toContain('D-0390');
    expect(notes[0]).toContain('500 to 48');
    expect(notes[0]).toContain('Mining 400 to 32');
    const up = upgradeSave(old);
    expect(up.roster.mercs[0]!.xp).toBe(48);
    expect(up.roster.mercs[0]!.skills.Mining).toMatchObject({ level: 2, xp: 32 });
    expect(old.roster.mercs[0]!.xp).toBe(500);                    // the input (the backup's content) is not touched
    expect(xpExcess(up)).toEqual([]);
    expect(migrationNotes(JSON.stringify(up), up)).toEqual([]);   // once
    expect(upgradeSave(up)).toBe(up);
  });
  it('clampXp keeps levels and everything else', () => {
    const old = banked(), up = clampXp(old);
    expect(up.roster.mercs[0]!.level).toBe(3);
    expect(up.gold).toBe(old.gold);
    expect(up.roster.mercs.map(m => m.id)).toEqual(old.roster.mercs.map(m => m.id));
  });
  it('the top level has no bar to clamp', () => {
    const old = banked();
    old.roster.mercs[0]!.level = P.roster.maxLevel;
    old.roster.mercs[0]!.xp = 99999;
    expect(xpExcess(old).some(x => x.skill === null)).toBe(false);
  });
});

describe('D-0390: params', () => {
  it('the bank is one level and lives in params', () => {
    expect(P.roster.xpBank).toBe(1);
  });
  it('skills not held are not touched', () => {
    const { m } = setup();
    const k = 'Mining' as SkillName;
    delete (m.skills as Record<string, unknown>)[k];
    gainSkillXp(m, k, 100, []);
    expect(m.skills[k]).toBeUndefined();
  });
});
