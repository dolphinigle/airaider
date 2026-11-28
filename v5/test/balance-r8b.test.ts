// E-0043 round 8b: Send names what it leaves unserved at home (D-0495: no need is left unserved for want of a worker); checks are answerable with a fair stake.
import { describe, expect, it } from 'vitest';
import { P, awayCost, choices, newGame, step } from '../src/engine';
import type { BaseCommand, GameEvent, GameState } from '../src/engine/types';
import { applyBaseCommand } from '../src/engine/base';
import { checkChance } from '../src/engine/quest/run';
import { WORK_SKILLS, type SkillName } from '../src/engine/data';
import { questDrops, questLocation, rewardBudget } from '../src/engine/quest/board';

// D-0760 (E-0340): these tests read rules from before a Morale building's worker place moved to tier 2 and its standing work
// (they put a worker in a tier-1 Mess Hall or Infirmary); D-0760's own rules are tested in need-places.test.ts
P.base.placeTier = {}; P.base.needStanding = 0; // each test file runs in its own module scope


describe('E-0043 r8b: Send says what the squad leaves at home', () => {
  it('D-0495: a need whose only worker goes costs nothing (the building serves unstaffed), and Send names no need', () => {
    let s: GameState = newGame({ seed: 4 });
    s.gold = 1e4; s.stock.wood = 100;
    const cook = s.roster.mercs.find(m => m.battle.length)!;
    (cook.skills as Record<string, unknown>).Cooking = { star: 1, level: 1, xp: 0 };
    const go = (c: Parameters<typeof step>[1]): void => { const r = step(s, c); expect(r.events.filter(e => e.t === 'error')).toEqual([]); s = r.state; };
    const base = (c: BaseCommand): void => { const ev: GameEvent[] = []; applyBaseCommand(s, c, ev); expect(ev.filter(e => e.t === 'error')).toEqual([]); };
    base({ t: 'build', building: 'Library' });
    s.base.prestige.held = 100;
    base({ t: 'research', building: 'Mess Hall' });
    base({ t: 'build', building: 'Mess Hall' });
    base({ t: 'assign', unit: cook.id, building: 'Mess Hall', job: 0 });
    for (const m of s.roster.mercs) m.needs = { Food: 1.4 };
    const cost = awayCost(s, [cook.id]);
    expect(cost.needs).toEqual([]);
    expect(awayCost(s, s.roster.mercs.filter(m => m.id !== cook.id).map(m => m.id)).needs).toEqual([]);
    // on the board's Send
    s.screen = { name: 'board' };
    const q = s.quest.board.find(x => x.size === 1) ?? s.quest.board[0]!;
    go({ t: 'selectQuest', quest: q.id });
    go({ t: 'squad', unit: cook.id, op: 'add' });
    for (const m of s.roster.mercs.filter(m => m.id !== cook.id && m.battle.length).slice(0, q.size - 1)) go({ t: 'squad', unit: m.id, op: 'add' });
    const ok = choices(s).find(c => c.id === 'ok')!;
    expect(ok.label).not.toMatch(/unserved/);
  });
});

describe('E-0043 r8b: checks', () => {
  it('every check names a skill someone on the roster answers, when the roster answers two or more', () => {
    let tested = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const s = newGame({ seed });
      for (const q of s.quest.board) {
        const anyone = (k: SkillName): number => Math.max(0, ...s.roster.mercs.map(m => checkChance(m, k, q.level)));
        if (WORK_SKILLS.filter(k => anyone(k) >= P.quest.checkSquadMin).length < 2) continue;
        // D-1103 points 155-156, 217 (D-1114, the lean as built): the skill is one of the check's curio's own; whenever that curio holds a
        // skill the roster answers, the check asks one
        for (const n of q.nodes) if (n.kind === 'check') {
          const c = questLocation(q).curios.find(x => x.slug === n.curio)!;
          expect(c.skills).toContain(n.skill);
          if (!c.skills.some(k => anyone(k) >= P.quest.checkSquadMin)) continue;
          tested++; expect(anyone(n.skill)).toBeGreaterThanOrEqual(P.quest.checkSquadMin);
        }
      }
    }
    expect(tested).toBeGreaterThan(20);
  });
  it('D-1103 points 153-154 (R101, replaces the old checkStake): the first check guards the quest\'s most valuable loot piece (none: 30% of the budget in gold); the rest are hazards', () => {
    for (let seed = 1; seed <= 10; seed++) for (const q of newGame({ seed }).quest.board) {
      const cs = q.nodes.flatMap(n => (n.kind === 'check' ? [n] : [])), rest = questDrops(q).slice(1);
      // D-1103 point 628: the reward's budget is the card's times the quest's own roll (rewardBudget), so the cap and the gold prize read it
      const budget = rewardBudget(q), prize = cs[0]!.prize!, cap = budget * P.quest.prizeCap; // D-1103 point 212: a piece over 40% of the budget is never the prize
      const under = (prize.kind === 'drop' ? rest : questDrops(q)).filter(d => d.value <= cap);
      if (prize.kind === 'drop') { expect(prize.drop.value).toBeLessThanOrEqual(cap); for (const d of under) expect(d.value).toBeLessThanOrEqual(prize.drop.value); }
      else { expect(under).toEqual([]); expect(prize.amount).toBeLessThanOrEqual(Math.round(budget * P.quest.prizeGold)); }
      for (const n of cs.slice(1)) expect(n.prize).toBeNull();
    }
  });
});
