// D-1158 (D-1103 point 644): Job and quest XP x (1 + 0.5 x the levels Morale supports past the unit's level), at most x3 (Claude's numbers),
// off at or past the skill's star cap. The designer: "if the morale is high and their level cap is FAR from their current level, Xp gain
// should be faster." / "the boos should be disabled ofc if they already hit their level soft cap". Lessons keep their own rate.
import { describe, expect, it } from 'vitest';
import { newGame, P } from '../src/engine';
import { gainSkillXp, organicXp, skillXpNeed, starCap, weeklyXp, xpBoost, xpBoostText, xpHeadroom } from '../src/engine/roster';
import type { GameEvent, GameState, Merc } from '../src/engine/types';

/** A merc of one skill (Mining at `level`, star `star`), so its level is that skill's; Morale supporting exactly Lv `support`. */
function merc(level: number, support: number, star = 5): { s: GameState; m: Merc } {
  const s = newGame({ seed: 3 }), m = s.roster.mercs[0]!;
  m.skills = { Mining: { star, level, xp: 0 } };
  m.level = level; m.over = 0;
  m.morale = P.morale.forLevel[support]!; m.moraleLevel = support;
  return { s, m };
}
const mining = (m: Merc) => m.skills.Mining!;

describe('D-1158: the XP boost from Morale headroom', () => {
  it('the params are Claude\'s 0.5 a level, at most x3', () => {
    expect(P.roster.xpHeadroom).toEqual({ perLevel: 0.5, max: 3 });
  });

  it('x1 at the cap: Morale supports only the level the merc has', () => {
    const { m } = merc(4, 4);
    expect(xpHeadroom(m)).toBe(0);
    expect(xpBoost(m)).toBe(1);
    expect(xpBoostText(m)).toBe('');
  });

  it('x2 at 2 levels of headroom, on the Job XP the week gives', () => {
    const { s, m } = merc(3, 5);
    expect(xpHeadroom(m)).toBe(2);
    expect(xpBoost(m)).toBe(2);
    expect(xpBoostText(m)).toBe('XP x2 (Morale 2 levels ahead)');
    const ev: GameEvent[] = [], amount = organicXp(m.level);
    weeklyXp(s, [{ unit: m.id, building: 'Mine', job: 'Miner', wp: 1, made: {}, skill: 'Mining' }], false, ev);
    const got = ev.find(e => e.t === 'skillXp' && e.unit === m.id);
    expect(got && got.t === 'skillXp' ? got.gained : 0).toBeCloseTo(Math.min(2 * amount, skillXpNeed(3) + skillXpNeed(4)), 6);
    expect(got?.text).toContain('x2 with Morale ahead');
  });

  it('x3 at most, however far Morale runs ahead', () => {
    const { m } = merc(1, 9);
    expect(xpHeadroom(m)).toBe(8);
    expect(xpBoost(m)).toBe(3);
    const ev: GameEvent[] = [];
    gainSkillXp(m, 'Mining', 5, ev, 'work', xpBoost(m));
    const got = ev.find(e => e.t === 'skillXp');
    expect(got && got.t === 'skillXp' ? got.gained : 0).toBeCloseTo(15, 9); // 5 raw x 3
  });

  it('x1 past the star cap: the boost is off and the cut alone applies', () => {
    const cap = starCap(1); // 1★: cap Lv 5
    const { m } = merc(cap, cap + 3, 1);
    expect(xpBoost(m)).toBe(2.5);            // the merc's headroom is there
    expect(xpBoostText(m)).toBe('');          // but its one skill is at its star cap: no boost shown
    const ev: GameEvent[] = [];
    gainSkillXp(m, 'Mining', 10, ev, 'work', xpBoost(m));
    expect(mining(m).xp).toBeCloseTo(10 * P.roster.pastCapXp[0]!, 9); // the cut, no boost
  });

  it('a carry that crosses the star cap is boosted only below it', () => {
    const cap = starCap(1);
    const { m } = merc(cap - 1, cap + 3, 1);
    const b = xpBoost(m), need = skillXpNeed(cap - 1), raw = need; // below the cap need / b raw fills the bar, the rest goes on at the cut
    expect(b).toBe(3);
    gainSkillXp(m, 'Mining', raw, [], 'work', b);
    expect(mining(m).level).toBe(cap);
    expect(mining(m).xp).toBeCloseTo((raw - need / b) * P.roster.pastCapXp[0]!, 6);
  });

  it('lessons keep their own rate (no boost)', () => {
    const { s, m } = merc(3, 6);
    expect(xpBoost(m)).toBe(2.5);
    weeklyXp(s, [{ unit: m.id, building: 'Training Ground', job: 'Student', wp: 0.1, made: {}, note: 'lesson', skill: 'Mining', target: 6 }], false, []);
    expect(mining(m).xp).toBeCloseTo(0.1 * P.training.xpPerWp, 9);
  });
});
