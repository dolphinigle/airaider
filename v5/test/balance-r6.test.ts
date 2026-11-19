// E-0039 round 6 (balance tuner): D-0324 and D-0325 as the auto-player and the board meet them: the auto-player keeps
// make-until targets on what it makes, the estimate counts the heal after each fight, the check goer is the one whose
// attribute-counted level is highest. The rules themselves: base.test (targets, W), quest.test (check odds), quest-run.test (heal).
import { describe, expect, it } from 'vitest';
import { choices, effLevel, estimateQuest, newGame, P, step } from '../src/engine';
import type { GameState } from '../src/engine/types';
import { autoPick } from '../src/cli/policy';
import { checker } from '../src/engine/quest';
import { treeOf, unlockedGoods } from '../src/engine/base';

function played(seed: number, week: number): GameState {
  let s = newGame({ seed });
  for (let i = 0; i < 20000 && s.week < week; i++) s = step(s, autoPick(s, choices(s))!.cmd).state;
  return s;
}

describe('E-0039 r6: D-0324 and D-0325 in play', () => {
  const s = played(4, 30);

  it('the auto-player sets make-until targets, only on goods a building can make, never below 0', () => {
    // a target outlives a yield upgrade disabled for a Prestige dip (it waits for the re-enable), so "can make" counts every yield owned
    const withTargets = Object.values(s.base.buildings).filter(b => b.targets && Object.keys(b.targets).length);
    expect(withTargets.length).toBeGreaterThan(0);
    for (const b of withTargets) for (const [g, n] of Object.entries(b.targets!)) {
      expect([...unlockedGoods(s, b), ...treeOf(b.name).filter(x => x.kind === 'yield' && b.nodes[x.id]).map(x => x.good!)]).toContain(g);
      expect(n).toBeGreaterThanOrEqual(0);
    }
  });

  it('the quest estimate counts the heal after each fight: never lower with it than without', () => {
    const heal = P.fight.healAfterFight;
    try {
      for (const q of s.quest.board) {
        const squad = s.roster.mercs.filter(m => m.battle.length).slice(0, q.size).map(m => m.id);
        P.fight.healAfterFight = heal;
        const withHeal = estimateQuest(s, q, squad).win;
        P.fight.healAfterFight = 0;
        expect(withHeal).toBeGreaterThanOrEqual(estimateQuest(s, q, squad).win);
      }
    } finally { P.fight.healAfterFight = heal; }
  });

  // E-0380 OPEN: its auto-played game to week 30 ends with under two mercs under the E-0380 economy: the auto-player re-fit waits for the designer (paper only)
  it.skip('a check goes to the merc whose level, attribute counted (D-0325), is highest', () => {
    const [a, b] = s.roster.mercs;
    a!.skills.Lore = { star: 1, level: 5, xp: 0 }; a!.attrs.INT = 140; // works at 7
    b!.skills.Lore = { star: 4, level: 6, xp: 0 }; b!.attrs.INT = 90;  // works at 5.4: more stars and levels, lower attribute
    a!.moraleLevel = b!.moraleLevel = 20; a!.level = Math.max(a!.level, 5); b!.level = Math.max(b!.level, 6);
    a!.traits = []; b!.traits = []; a!.injuries = []; b!.injuries = []; // no attribute shifts
    expect(effLevel(a!, 'Lore')).toBeGreaterThan(effLevel(b!, 'Lore'));
    expect(checker([b!, a!], 'Lore')!.id).toBe(a!.id);
  });
});
