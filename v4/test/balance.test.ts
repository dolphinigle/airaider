// The balance runner and benches (test/balance/) keep working: one short campaign through the decent-player policy, one quest.
import { describe, expect, it } from 'vitest';
import { play, summarize } from './balance/run';
import { runQuest } from './balance/quests';
import { shouldRetreat } from '../src/cli/policy';
import type { Unit } from '../src/engine/types';

describe('balance tools', () => {
  it('a 6-week campaign tallies quests, weeks and fights', () => {
    const t = play(3, 6);
    expect(t.weeks.length).toBe(6);
    expect(t.quests.length).toBeGreaterThan(0);
    expect(t.fights.every(f => f.rounds >= 1)).toBe(true);
    expect(String(summarize([t], 6).text)).toContain('Quests by length');
  }, 60000);
  it('a Medium quest ends in a win, a retreat or a wipe', () => {
    expect(['win', 'retreat', 'wipe']).toContain(runQuest('Medium', 4, 3, 1).outcome);
  }, 60000);
  it('the policy retreats between nodes when a goer on Death\'s Door has 2 injuries', () => {
    const u = (hp: number, dd: boolean, inj: number): Unit => ({ hp, maxHp: 30, deathsDoor: dd, injuries: Array(inj).fill('Fever'), dead: false } as unknown as Unit);
    expect(shouldRetreat([u(0, true, 2), u(30, false, 0), u(30, false, 0)], 'fight')).toBe(true);
    expect(shouldRetreat([u(0, true, 1), u(30, false, 0), u(30, false, 0)], 'fight')).toBe(false);
  });
});
