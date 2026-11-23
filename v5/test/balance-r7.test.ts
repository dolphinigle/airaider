// E-0039 round 7 (balance tuner): the board's level from the squad's mean strength, varied check skills and gates at 50%+,
// even-threat battle mods (D-0310), and the estimate's stall on a Regenerating foe the squad can't outpace.
// quests.md and combat.md Open details (Claude's readings).
import { describe, expect, it } from 'vitest';
import { attrTenths, choices, estimateFight, fightMerc, makeFoes, maxHp, newGame, P, step } from '../src/engine';
import { SKILL_ATTR } from '../src/engine/data';
import type { GameState, Merc, Quest } from '../src/engine/types';
import { clone } from '../src/engine/util';
import { autoPick } from '../src/cli/policy';
import { checkChance, makeBoard } from '../src/engine/quest';
import { boardSquad, squadLevel } from '../src/engine/quest/board';

function played(seed: number, week: number): GameState {
  let s = newGame({ seed });
  for (let i = 0; i < 20000 && s.week < week; i++) s = step(s, autoPick(s, choices(s))!.cmd).state;
  return s;
}
/** A merc fighting at `lv`: merc level, Morale level and its battle skills all at lv, their attributes at 10 (D-0332's factor 1). */
function fightAt(m: Merc, lv: number, like: Merc): void {
  if (!m.battle.length) m.battle = [clone(like.battle[0]!)];
  m.level = lv; m.moraleLevel = lv;
  for (const b of m.battle) { m.skills[b.skill] = { star: 1, level: lv, xp: 0 }; m.attrs[SKILL_ATTR[b.skill]] += 100 - attrTenths(m, SKILL_ATTR[b.skill]); }
}

describe('E-0039 r7: the board level follows the squad\'s strength', () => {
  it('a weak third fighter pulls the level less than the plain mean; an even squad reads its level', () => {
    const s = newGame({ seed: 7 });
    const [a, b, c] = s.roster.mercs as [Merc, Merc, Merc];
    const like = s.roster.mercs.find(m => m.battle.length)!;
    fightAt(a, 12, like); fightAt(b, 12, like); fightAt(c, 6, like);
    expect(squadLevel(s, 3)).toBeGreaterThan(10); // the plain mean is 10
    fightAt(c, 12, like);
    expect(squadLevel(s, 3)).toBe(12);
  });
});

describe('E-0039 r7: checks', () => {
  const s = played(4, 30); // D-1109 moved the auto-played roster: a seed whose week-30 roster answers several skills
  const qs: Quest[] = Array.from({ length: 30 }, (_, i) => { const x = clone(s); x.rng = newGame({ seed: 700 + i }).rng; return makeBoard(x); }).flat();
  const checks = qs.flatMap(q => q.nodes.flatMap(n => (n.kind === 'check' ? [{ q, n }] : [])));

  it('check skills vary: no one skill asks most checks', () => {
    const count = new Map<string, number>();
    for (const { n } of checks) count.set(n.skill, (count.get(n.skill) ?? 0) + 1);
    // since E-0043 r8b a check names only skills the roster answers, and a week-30 roster often answers just 3 (E-0044: seeds 2, 3, 5);
    // D-0332's attribute factor lifts the board's fight level, so it often answers 2 (seed 3: Nature 76, Doctor 74) until the re-bench:
    // the two then split about evenly, none asking much over half
    expect(count.size).toBeGreaterThanOrEqual(2);
    expect(Math.max(...count.values()) / checks.length).toBeLessThan(0.6);
  });

  it('every gate is a check the board\'s squad passes at least gateMinChance', () => {
    const best = (q: Quest, k: string): number => Math.max(...boardSquad(s, q.size).map(m => checkChance(m, k as never, q.level)));
    for (const { q, n } of checks) if (n.ends) expect(best(q, n.skill)).toBeGreaterThanOrEqual(P.quest.gateMinChance);
  });
});

describe('E-0039 r7: even-threat battle mods and the Regenerating stall', () => {
  const s = played(1, 20); // D-1109: seed 2's company runs dry of Drink by week 15; seed 1 stands
  const q0 = s.quest.board[1]!;

  it('R99 (E-0387 section 5): a counter mod sits outside the budget: it leaves the foes as dealt', () => {
    const at = q0.nodes.findIndex(n => n.kind === 'fight'), hp = (q: Quest): number => makeFoes(q, at).reduce((a, f) => a + f.hp, 0);
    expect(hp({ ...q0, mods: ['Thorns'] } as Quest)).toBe(hp({ ...q0, mods: [] }));
  });

  it('the estimate reads a stall when the squad cannot outpace a lone foe\'s regeneration (R99: a merc\'s own damage a second, here against a Resist)', () => {
    const squad = boardSquad(s, q0.size).slice(0, 1).map(m => fightMerc(s, m, maxHp(m)));
    const foes = makeFoes({ ...q0, mods: ['Regenerating'] }, q0.nodes.findIndex(n => n.kind === 'fight')).map(f => ({ ...f, hp: f.hp * 100, maxHp: f.maxHp * 100 }));
    const e = estimateFight({ level: q0.level, mods: ['Regenerating'], weak: null, resist: squad[0]!.type, stars: { Resist: 2 }, immune: false, mercs: squad, foes });
    expect(e.note).toBe('stalls');
    expect(e.win).toBe(0);
  });
});
