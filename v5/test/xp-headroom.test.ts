// D-1158 (D-1103 point 644): Job and quest XP read at the SKILL's own level, x1 while its level cap (the lower of Morale's and its star's soft
// cap) is at most one level up, x (1 + (h - 1)) above, at most x3 (D-1103 point 1013, the designer's). The designer: "there is the "expected week on
// that level" right? that should ONLy be true if the morale cap is like only 1 away" / "the boos should be disabled ofc if they already hit
// their level soft cap" / "skill elve cap (the minimum b/w morale cap and soft cap)" / "dont overdo it, but we want low lever skills to level
// up fast". Lessons keep their own rate.
import { describe, expect, it } from 'vitest';
import { newGame, P } from '../src/engine';
import { boostAt, gainSkillXp, organicXp, skillHeadroom, skillLevelCap, skillXpBoost, skillXpNeed, starCap, weeklyXp, xpBoostText } from '../src/engine/roster';
import type { GameEvent, GameState, Merc } from '../src/engine/types';
import type { SkillName } from '../src/engine/data';

/** A merc whose Mining is at `level` (star `star`) and, when `top` is higher, whose Lore (5★) is at `top`; Morale supporting exactly Lv `support`. */
function merc(level: number, support: number, star = 5, top = level): { s: GameState; m: Merc } {
  const s = newGame({ seed: 3 }), m = s.roster.mercs[0]!;
  m.skills = { Mining: { star, level, xp: 0 }, ...(top > level ? { Lore: { star: 5, level: top, xp: 0 } } : {}) };
  m.level = Math.max(level, top);
  m.morale = P.morale.forLevel[support]!; m.moraleLevel = support;
  return { s, m };
}
const mining = (m: Merc) => m.skills.Mining!;
const gained = (ev: GameEvent[], skill: string): number => ev.filter(e => e.t === 'skillXp' && e.skill === skill).reduce((a, e) => a + (e.t === 'skillXp' ? e.gained : 0), 0);
const work = (m: Merc, skill: SkillName) => [{ unit: m.id, building: 'Mine', job: 'Miner', wp: 1, made: {}, skill }];

describe('D-1158: XP faster far under the skill\'s level cap', () => {
  it('D-1103 point 1013: 1 a level past the first, at most x3 (the designer\'s)', () => {
    expect(P.roster.xpHeadroom).toEqual({ perLevel: 1, max: 3 });
    expect([0, 1, 2, 3, 4, 9].map(boostAt)).toEqual([1, 1, 2, 3, 3, 3]);
  });

  it('x1 at the cap and with the cap one level up (the key table\'s weeks)', () => {
    expect(skillXpBoost(merc(4, 4).m, 'Mining')).toBe(1);
    const { s, m } = merc(4, 5);
    expect(skillHeadroom(m, 'Mining')).toBe(1);
    expect(xpBoostText(m)).toBe('');
    const ev: GameEvent[] = [];
    weeklyXp(s, work(m, 'Mining'), false, ev);
    expect(gained(ev, 'Mining')).toBeCloseTo(organicXp(4), 9);
  });

  it('x2 two levels under the cap (the designer\'s Lv 3 under a Lv 5 cap), x3 three under', () => {
    expect(skillXpBoost(merc(3, 5).m, 'Mining')).toBe(2);
    const { s, m } = merc(3, 6);
    expect(skillHeadroom(m, 'Mining')).toBe(3);
    expect(xpBoostText(m)).toBe('XP x3 (3 levels under its cap, Lv 6)');
    const ev: GameEvent[] = [];
    weeklyXp(s, work(m, 'Mining'), false, ev);
    expect(gained(ev, 'Mining')).toBeCloseTo(3 * organicXp(3), 9); // under the Lv 3 bar: one rate
    expect(ev.find(e => e.t === 'skillXp')?.text).toContain('x3 under its cap');
  });

  it('x3 at most, however far under the cap', () => {
    const { m } = merc(1, 12);
    expect(skillHeadroom(m, 'Mining')).toBe(11);
    expect(skillXpBoost(m, 'Mining')).toBe(3);
    const ev: GameEvent[] = [];
    gainSkillXp(m, 'Mining', 1, ev, 'work', true);
    expect(gained(ev, 'Mining')).toBeCloseTo(3, 9);
  });

  it('the star soft cap is in the level cap: at or past it x1, the cut alone', () => {
    const cap = starCap(1); // 1★: Lv 12 (D-1103 point 1596)
    const at = merc(cap, cap + 4, 1).m;
    expect(skillLevelCap(at, 'Mining')).toBe(cap);
    expect(skillXpBoost(at, 'Mining')).toBe(1);
    gainSkillXp(at, 'Mining', 10, [], 'work', true);
    expect(mining(at).xp).toBeCloseTo(10 * P.roster.pastCapXp[0]!, 9);
    // under it the star cap, not Morale, sets the headroom
    expect(skillHeadroom(merc(cap - 3, cap + 4, 1).m, 'Mining')).toBe(3);
  });

  it('a carry slows level by level as it nears the cap', () => {
    const { m } = merc(2, 5); // h 3 at Lv 2 (x3), h 2 at Lv 3 (x2)
    const raw = skillXpNeed(2) / 3 + 1;
    gainSkillXp(m, 'Mining', raw, [], 'work', true);
    expect(mining(m).level).toBe(3);
    expect(mining(m).xp).toBeCloseTo(2, 9);
  });

  it('the skill\'s own level sets the week\'s XP, not the merc\'s (the designer\'s Lv 1 Cooking at +0.4)', () => {
    const { s, m } = merc(1, 6, 5, 5); // a Lv 5 merc (Lore 5), Mining Lv 1, Morale to Lv 6
    expect(m.level).toBe(5);
    const ev: GameEvent[] = [];
    weeklyXp(s, work(m, 'Mining'), false, ev);
    // was organicXp(5) = 0.82 a week (and a quest's split over two skills: 0.4); now the Lv 1 bar's week, x3 (5 levels under the cap)
    // the Lv 1 bar's week at x3 fills Lv 1 and Lv 2 (still x3), the rest at Lv 3 x3 (3 under)
    const r1 = skillXpNeed(1) / 3, r2 = skillXpNeed(2) / 3;
    expect(mining(m).level).toBe(3);
    expect(gained(ev, 'Mining')).toBeCloseTo(skillXpNeed(1) + skillXpNeed(2) + (organicXp(1) - r1 - r2) * 3, 6);
  });

  it('lessons keep their own rate (no boost)', () => {
    const { s, m } = merc(1, 8);
    weeklyXp(s, [{ unit: m.id, building: 'Training Ground', job: 'Student', wp: 0.1, made: {}, note: 'lesson', skill: 'Mining', target: 6 }], false, []);
    expect(mining(m).xp).toBeCloseTo(0.1 * P.training.xpPerWp, 9);
  });

  it('a boosted week of work is at most a week of a lesson by a Trainer one level up (D-1103 point 1013: Lv 1 ties)', () => {
    for (let L = 1; L <= 19; L++) expect(P.roster.xpHeadroom.max * organicXp(L)).toBeLessThanOrEqual(P.training.xpPerWp * P.roster.mercWp[L + 1]! + 1e-9);
  });
});
