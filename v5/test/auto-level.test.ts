// D-1094 point 33 (captives.md section 2): a unit's level is its highest skill level; it levels up by itself when a skill passes every
// other (no click, no character XP). Organic XP from a week of a Job goes to the Job's skill; Morale caps the skill, so the level. The
// report records the level-ups (xp[id].leveled) and both UIs show them.
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, organicXp, skillXpNeed, step, xpBar } from '../src/engine';
import { resolveWeek } from '../src/engine/week';
import { makeBuilding } from '../src/engine/base';
import { renderScreen } from '../src/cli/screen';
import type { GameState, Merc } from '../src/engine/types';

/** A fresh game with a Mess Hall serving vegetables and fruit (D-0495: unstaffed serves), so the week's Morale supports Lv 2
 *  (P.morale.forLevel[2] is 3 since D-1103 points 1348-1350: two Food goods' 4 Morale; was 0, vegetables alone). */
function fed(): GameState {
  const s = newGame({ seed: 7 });
  const b = makeBuilding('Mess Hall'); b.nodes['toggle:Fruit'] = 1; // D-1103 point 1361: Fruit is a T1 purchase
  s.base.buildings['Mess Hall'] = b; s.stock.vegetables = 50; s.stock.fruit = 50;
  return s;
}
/** Put a merc on the Work Yard's Laborer Job (Athletics) with its Athletics bar a hair short of the next level. */
function laborer(s: GameState, m: Merc): void {
  s.base.buildings['Work Yard']!.jobs[0]!.workers.push(m.id);
  const sk = m.skills.Athletics!;
  sk.xp = skillXpNeed(sk.level) - 0.5 * organicXp(m.level);
}

describe('the level follows the top skill (D-1094 point 33)', () => {
  it('a week of work that takes the Job skill past every other raises the level; the report says so', () => {
    const s = fed(), a = s.roster.mercs[0]!;
    laborer(s, a);
    resolveWeek(s, [], []);
    expect(a.skills.Athletics!.level).toBe(2);
    expect(a.level).toBe(2);
    expect(s.report!.xp![a.id]).toMatchObject({ leveled: { from: 1, to: 2 } });
    expect(s.tally.levelUp).toBe(1);
  });

  it('Morale caps the skill, so the level: a full bar held by Morale does not level', () => {
    const s = fed(), m = s.roster.mercs[0]!;
    m.skills.Athletics!.level = 9; m.level = 9;
    m.skills.Athletics!.xp = skillXpNeed(9) - 0.01; // Lv 10 needs far more Morale than week 1 gives
    s.base.buildings['Work Yard']!.jobs[0]!.workers.push(m.id);
    resolveWeek(s, [], []);
    expect(m.level).toBe(9);
    expect(s.report!.xp![m.id]!.leveled).toBeUndefined();
    expect(xpBar(m).blocked).toBe(true);
  });

  it('there is no level-up click; the text report\'s Level ups section prints one line per level-up (D-1180)', () => {
    const s = fed(), a = s.roster.mercs[0]!;
    laborer(s, a);
    s.phase = 'plan'; s.screen = { name: 'base' };
    const r = step(s, { t: 'endWeek' }).state;
    expect(r.phase).toBe('report');
    expect(r.report!.xp![a.id]!.leveled).toEqual({ from: 1, to: 2 });
    expect(choices({ ...r, phase: 'plan', screen: { name: 'roster', from: 'base' } }).some(c => (c.cmd.t as string) === 'levelUp')).toBe(false);
    const text = renderScreen(r, choices(r));
    expect(text).toContain(`⤒ ${a.name}: Lv 1 → 2`);
    expect(text).toContain('⤒ LEVEL UPS (1)');
  });

  it('the XP bar is the top skill\'s bar', () => {
    const s = fed(), m = s.roster.mercs[0]!;
    m.skills.Nature!.level = 3; m.skills.Nature!.xp = 4; m.level = 3;
    expect(xpBar(m)).toMatchObject({ xp: 4, need: skillXpNeed(3) });
    expect(P.roster.maxLevel).toBe(21);
  });
});
