// E-0043 round 8b: Send names what it leaves unserved at home; checks are answerable with a fair stake.
import { describe, expect, it } from 'vitest';
import { P, awayCost, choices, newGame, step } from '../src/engine';
import type { BaseCommand, GameEvent, GameState } from '../src/engine/types';
import { applyBaseCommand } from '../src/engine/base';
import { checkChance } from '../src/engine/quest/run';
import { WORK_SKILLS, type SkillName } from '../src/engine/data';

describe('E-0043 r8b: Send says what the squad leaves at home', () => {
  it('a need whose only worker goes is named with the Morale each merc loses; a worker who stays home clears it', () => {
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
    expect(cost.needs).toEqual([{ need: 'Food', building: 'Mess Hall', morale: 3.4, text: expect.stringMatching(/Morale about −3\.4 each/) }]); // its score plus the Food penalty
    expect(awayCost(s, s.roster.mercs.filter(m => m.id !== cook.id).map(m => m.id)).needs).toEqual([]);
    // on the board's Send
    s.screen = { name: 'board' };
    const q = s.quest.board.find(x => x.size === 1) ?? s.quest.board[0]!;
    go({ t: 'selectQuest', quest: q.id });
    go({ t: 'squad', unit: cook.id, op: 'add' });
    for (const m of s.roster.mercs.filter(m => m.id !== cook.id && m.battle.length).slice(0, q.size - 1)) go({ t: 'squad', unit: m.id, op: 'add' });
    const ok = choices(s).find(c => c.id === 'ok')!;
    expect(ok.label).toMatch(/Food unserved, nobody home at the Mess Hall: Morale about −3\.4 each/);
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
        for (const n of q.nodes) if (n.kind === 'check') { tested++; expect(anyone(n.skill)).toBeGreaterThanOrEqual(P.quest.checkSquadMin); }
      }
    }
    expect(tested).toBeGreaterThan(20);
  });
  it('a failed check costs a fair stake: checkStake × what a pass adds', () => {
    const s = newGame({ seed: 5 });
    for (const q of s.quest.board) for (const n of q.nodes) if (n.kind === 'check' && n.fail.kind === 'shrink') {
      expect(n.fail.amount).toBe(Math.round(n.pass.amount * P.quest.checkStake));
    }
  });
});
