// D-0390: every skill's XP bar holds one level of overflow; the support gate; loss of support. D-1094 point 33: character XP is gone, the
// unit's level is its top skill, its XP bar the top skill's bar.
import { forPick } from './board';
import { describe, expect, it } from 'vitest';
import { choices, newGame, P, step, xpBar, skillBar, workingLevel } from '../src/engine';
import { gainSkillXp, maxHp, skillXpNeed, trainedLevel, wage, weeklyXp } from '../src/engine/roster';
import type { GameEvent, GameState, Merc } from '../src/engine/types';
import type { SkillName } from '../src/engine/data';

const setup = (): { s: GameState; m: Merc } => { const s = newGame({ seed: 3 }); return { s, m: s.roster.mercs[0]! }; };
/** morale that supports exactly level L (the lowest score that does) */
const moraleFor = (L: number): number => P.morale.forLevel[L]!;

describe('D-0390: the support gate on skills (D-1094 point 33: Morale caps the skills, so the level)', () => {
  it('a skill levels only up to what Morale supports, then holds one bar; the level follows it', () => {
    const { s, m } = setup();
    m.morale = moraleFor(4); m.moraleLevel = 4;
    m.skills.Mining = { star: 5, level: 1, xp: 0 };
    const ev: GameEvent[] = [];
    gainSkillXp(m, 'Mining', 1e6, ev);
    const sk = m.skills.Mining!;
    expect(sk.level).toBe(4);                                  // Morale supports 4
    expect(m.level).toBe(4);                                   // the unit's level is its top skill
    expect(ev.some(e => e.t === 'levelUp' && e.level === 4)).toBe(true);
    expect(sk.xp).toBe(skillXpNeed(4));                        // one full bar for Lv 5, no more
    expect(skillBar(m, 'Mining')).toMatchObject({ full: true, frozen: false, level: 4, xp: skillXpNeed(4), need: skillXpNeed(4) });
    expect(xpBar(m)).toMatchObject({ full: true, blocked: true, frozen: false, support: 4 });
    expect(xpBar(m).why).toContain('held');
    gainSkillXp(m, 'Mining', 1e6, ev);
    expect(sk.xp).toBe(skillXpNeed(4));
    // support rises: the waiting skill levels at the week's XP step with no new use
    m.morale = moraleFor(5); m.moraleLevel = 5;
    weeklyXp(s, [], false, ev);
    expect(sk.level).toBe(5);
    expect(m.level).toBe(5);
    expect(sk.xp).toBe(0);                                      // the held bar became the level; the next bar starts empty
    gainSkillXp(m, 'Mining', 1e6, []);
    expect(sk).toMatchObject({ level: 5, xp: skillXpNeed(5) }); // and holds one bar again, no more
  });
});

describe('D-0390: support falls after the level was earned', () => {
  it('the earned level and XP stay, nothing more accrues, HP and usable skill follow support, the wage stays', () => {
    const { m } = setup();
    m.morale = moraleFor(8); m.moraleLevel = 8;
    m.skills.Mining = { star: 5, level: 8, xp: 17 };
    m.level = 8;
    const hp = maxHp(m), pay = wage(m);
    m.morale = moraleFor(4); m.moraleLevel = 4; // support falls to Lv 4
    gainSkillXp(m, 'Mining', 500, []);
    expect(m.level).toBe(8);
    expect(m.skills.Mining).toMatchObject({ level: 8, xp: 17 }); // no XP accrues, none is taken
    expect(xpBar(m)).toMatchObject({ frozen: true, blocked: true, support: 4 });
    expect(skillBar(m, 'Mining').frozen).toBe(true);
    expect(workingLevel(m)).toBe(4);
    expect(trainedLevel(m, 'Mining')).toBe(4);                 // usable skill follows support
    expect(maxHp(m)).toBeLessThan(hp);                         // HP follows support
    expect(wage(m)).toBe(pay);                                 // wages use the real level
    m.morale = moraleFor(8); m.moraleLevel = 8;                // support recovers: the same level, the bar fills again
    expect(maxHp(m)).toBe(hp);
    gainSkillXp(m, 'Mining', 1e6, []);
    expect(m.skills.Mining!.level).toBe(8);
    expect(m.skills.Mining!.xp).toBe(skillXpNeed(8));
  });

  it('the weekly history counts frozen and full-but-blocked bars as blocked XP', () => {
    let { s } = setup();
    const m0 = s.roster.mercs[0]!;
    m0.skills.Nature = { ...m0.skills.Nature!, level: 8, xp: 10 }; m0.level = 8; // far above the opening Morale: frozen
    for (const id of ['skip', 'end']) { s = forPick(s, c => c.id === id); s = step(s, choices(s).find(c => c.id === id)!.cmd).state; }
    const left = s.history.at(-1)!;
    expect(left.xpBlocked).toBe(s.roster.mercs.filter(m => xpBar(m).blocked).length);
    expect(xpBar(s.roster.mercs[0]!).frozen).toBe(true);
    expect(left.xpBlocked).toBeGreaterThanOrEqual(1);
    expect(s.roster.mercs[0]!.skills.Nature!.xp).toBe(10);      // frozen: nothing gained, nothing lost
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
