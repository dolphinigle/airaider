import { describe, expect, it } from 'vitest';
import { playIt } from './play';
import { choices, newGame, P, questBudget, questWp, step, wage, workW } from '../src/engine';
import { rowPay } from '../src/engine/params';
import { balancedMerc, edgeLast, makeFoes } from '../src/engine/fight';
import { stepHp } from '../src/engine/fight/steps';
import { sameCmd } from '../src/engine/util';
import type { GameState } from '../src/engine/types';
import { autoPick } from '../src/cli/policy';
import { forPick, toBoard } from './board';

/** Play n picks with the auto-player; returns the state and every command sent. */
function play(s: GameState, picks: number): GameState {
  for (let i = 0; i < picks; i++) {
    const c = autoPick(s, choices(s));
    if (!c) break;
    const r = step(s, c.cmd);
    expect(r.events.filter(e => e.t === 'error')).toEqual([]);
    s = r.state;
  }
  return s;
}

/** Walk weeks with the auto-player, calling `visit` on every state passed through. */
function walk(seed: number, weeks: number, visit: (s: GameState) => void): GameState {
  let s = newGame({ seed }), guard = 0;
  while (s.week <= weeks && guard++ < 2000) {
    visit(s);
    s = step(s, autoPick(s, choices(s))!.cmd).state;
  }
  return s;
}

describe('new game (loop.md "The opening")', () => {
  it('starts on the hold (D-1199) with 3 mercs, the first a fighter, the starting buildings and a board of three easy quests (D-0991)', () => {
    const s = newGame({ seed: 7 });
    expect(s.phase).toBe('plan');
    expect(s.screen.name).toBe('base');
    expect(s.roster.mercs).toHaveLength(3);
    expect(s.roster.mercs[0]!.battle.length).toBeGreaterThan(0); // D-0331: the 4★ starter is the one sure to fight
    expect(Object.keys(s.base.buildings).sort()).toEqual(['Dormitory', 'Gate', 'War Room', 'Work Yard']); // D-1103 point 1826: the Gate
    expect(s.base.research).toContain('Library');
    expect(s.base.buildings.Library).toBeUndefined();
    expect(s.quest.board.map(q => q.difficulty)).toEqual(['easy', 'easy', 'easy']); // D-0991: medium, hard and nightmare are War Room upgrades
  });
  it('round-trips through JSON', () => {
    const s = newGame({ seed: 3 });
    expect(JSON.parse(JSON.stringify(s))).toEqual(s);
    const mid = play(s, 25);
    expect(JSON.parse(JSON.stringify(mid))).toEqual(mid);
  });
});

describe('engine contract (ARCHITECTURE.md rules 2–3)', () => {
  it('step never mutates its input and refuses an illegal command', () => {
    const s = toBoard(newGame({ seed: 3 })), before = JSON.stringify(s);
    const r = step(s, { t: 'endWeek' }); // End week is on the base, not the board
    expect(JSON.stringify(s)).toBe(before);
    expect(r.events[0]?.t).toBe('error');
    expect(r.state).toBe(s);
    const ok = step(s, choices(s)[0]!.cmd);
    expect(JSON.stringify(s)).toBe(before);
    expect(ok.state).not.toBe(s);
  });
  it('is deterministic: same seed and commands, same state', () => {
    const a = play(newGame({ seed: 11 }), 60), b = play(newGame({ seed: 11 }), 60);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    const c = play(JSON.parse(JSON.stringify(play(newGame({ seed: 11 }), 30))) as GameState, 30); // a save in the middle replays the same
    expect(JSON.stringify(c)).toBe(JSON.stringify(a));
  });
  playIt('every listed choice is accepted without an error, never mutates its input, and ids are unique', () => {
    walk(5, 4, s => {
      const cs = choices(s), before = JSON.stringify(s);
      expect(new Set(cs.map(c => c.id)).size).toBe(cs.length);
      for (const c of cs) {
        const r = step(s, c.cmd);
        expect(r.events.filter(e => e.t === 'error'), `${c.id} on ${s.screen.name}`).toEqual([]);
        expect(JSON.parse(JSON.stringify(r.state))).toEqual(r.state); // plain JSON after every step
      }
      expect(JSON.stringify(s)).toBe(before);
    });
  });
  it('compares commands by value at every depth', () => {
    expect(sameCmd({ t: 'paint', building: 'Farm', tile: 0, good: 'flax' }, { good: 'flax', tile: 0, building: 'Farm', t: 'paint' } as never)).toBe(true);
    expect(sameCmd({ t: 'giveRelic', relic: 'r1', unit: 'm1' }, { t: 'giveRelic', relic: 'r1', unit: 'm2' })).toBe(false);
  });
});

describe('the weekly path (D-0320)', () => {
  const by = (s: GameState, id: string): GameState => {
    s = forPick(s, x => x.id === id);
    const c = choices(s).find(x => x.id === id);
    expect(c, `choice ${id} on ${s.phase}/${s.screen.name}`).toBeDefined();
    const r = step(s, c!.cmd);
    expect(r.events.filter(e => e.t === 'error')).toEqual([]);
    return r.state;
  };
  it('skip: hold → board → hold → End week → report → next week\'s hold (D-1199)', () => {
    let s = newGame({ seed: 2 });
    s = by(s, 'skip'); expect(s.screen.name).toBe('base');
    s = by(s, 'end'); expect(s.phase).toBe('report');
    expect(s.week).toBe(1);
    expect(s.history).toHaveLength(1);
    s = by(s, 'next'); expect(s.screen.name).toBe('base');
    expect(s.week).toBe(2);
    expect(s.quest.board).toHaveLength(3); // D-0991: three cards a week
  });
  it('quest: hold → board → hold → run → reward → report → hold (D-1199)', () => {
    let s = newGame({ seed: 2 });
    for (const id of ['q1', 'fill', 'ok', 'end']) s = by(s, id);
    expect(s.phase).toBe('run');
    s = by(s, 'goall'); expect(s.phase).toBe('reward');
    s = by(s, 'next'); expect(s.phase).toBe('report');
    s = by(s, 'next'); expect(s.screen.name).toBe('base');
    expect(s.week).toBe(2);
    expect(s.history[0]!.quest).not.toBeNull();
  });
  it('opens a base screen and comes back', () => {
    let s = by(newGame({ seed: 2 }), 'skip');
    s = by(s, 'jobs'); expect(s.screen.name).toBe('jobs');
    s = by(s, 'back'); expect(s.screen.name).toBe('base');
  });
  playIt('the auto-player runs 10 weeks', () => {
    const s = walk(9, 10, () => {});
    expect(s.week).toBe(11);
    expect(s.history).toHaveLength(10);
  });
});

describe('history and tally (balance.md §2)', () => {
  it('logs one line a week with the tally, and resets the tally each week', () => {
    let s = toBoard(newGame({ seed: 4 }));
    s.tally.build = 1; // as a module would count it
    s = step(s, choices(s).find(c => c.id === 'skip')!.cmd).state;
    s = step(s, choices(s).find(c => c.id === 'end')!.cmd).state;
    expect(s.history[0]!.tally).toEqual({ build: 1 });
    s = step(s, choices(s).find(c => c.id === 'next')!.cmd).state;
    expect(s.tally).toEqual({});
  });
});

describe('params follow docs/design/balance.md', () => {
  it.skip('the opening: 100 gold (D-0478, E-0143: was 60), build wood plus the five ration goods (D-0452), Prestige from 3 buildings', () => {
    const s = newGame({ seed: 1 });
    expect(s.gold).toBe(100);
    expect(s.stock).toEqual(P.start.stock);
    expect(Object.keys(s.stock).sort()).toEqual(['herbs', 'linen', 'vegetables', 'water', 'wood']);
    expect(s.stock.wood).toBeGreaterThanOrEqual(6);
    expect(s.base.prestige.held).toBe(3 * P.prestige.perBuilding);
  });
  it.skip('W, wages and XP', () => {
    expect(workW(20)).toBeCloseTo(7.65);
    const m = newGame({ seed: 1 }).roster.mercs.find(x => !x.traits.some(t => t.name === 'Temperate' || t.name === 'Greedy'))!;
    expect([1, 9, 14, 20].map(level => wage({ ...m, level }))).toEqual([2, 11, 20, 33]); // balance.md: 2 × W × (1 + 0.06(L − 1)) (D-0526)
  });
  it('D-1019: quest budgets follow (mercs x merc WP + the balanced pack / the Arsenal\'s E) x the multiplier, at the peg', () => {
    // D-1103 point 1014: the row's Effectiveness target x the War Room's own (0 at T1) over the row's tier steps; no Arsenal
    const s = newGame({ seed: 1 }), q = P.quest, wp = (L: number): number => (P.base.wpBase + q.wpPerLevel * (L - 1)) * rowPay(L, 0);
    expect(questWp(s, 6)).toBeCloseTo(wp(6));
    expect(questBudget(s, 1, 'easy', questWp(s, 1))).toBe(Math.round(wp(1) * q.mult.easy! * P.base.wpToGold)); // easy: no pack
    expect(questBudget(s, 3, 'medium', questWp(s, 6))).toBe(Math.round((3 * wp(6) + 3 * q.itemWp[0]! * wp(6)) * q.mult.medium! * P.base.wpToGold)); // D-1104, D-1105: a squad of 3, one T1 a merc
    expect(questBudget(s, 3, 'medium', questWp(s, 12))).toBe(Math.round((3 + 3 * q.itemWp[0]!) * wp(12) * q.mult.medium! * P.base.wpToGold)); // three T1
    expect(questBudget(s, 3, 'hard', questWp(s, 12))).toBe(Math.round((3 + 2 * q.itemWp[0]! + q.itemWp[2]!) * wp(12) * q.mult.hard! * P.base.wpToGold)); // two T1, one T3
    expect(questBudget(s, 3, 'nightmare', questWp(s, 17))).toBe(Math.round((3 + q.itemWp[0]! + q.itemWp[2]! + q.itemWp[3]!) * wp(17) * q.mult.nightmare! * P.base.wpToGold)); // one T1/T2, one T3, one T4
  });
  it('E-0387 (R100): a one-fight quest\'s foes hold the derived budget: HP N x Y x T x leeway x roll ÷ λ less the steps\' waste, the balanced merc\'s numbers', () => {
    const s = newGame({ seed: 1 }), q = { ...s.quest.board[1]!, level: 10, size: 2 as const, difficulty: 'easy' as const, mods: [] };
    q.nodes = [{ kind: 'fight', foes: 3, boss: false, gold: 0 }];
    const foes = makeFoes(q, 0, s.rng), { Y } = balancedMerc('easy', 10), [, lam] = edgeLast(2, foes.length, 1, P.foes.fightShare, P.fight.healAfterFight);
    const hp = foes.reduce((a, f) => a + f.hp / (f.taken ?? 1), 0), B = 2 * Y * P.foes.length.easy! * (q.foeRoll ?? 1); // Resistant shows HP ÷ f
    const cut = stepHp(foes, 2, 2, Y, true); // E-0392 (R100 step 5): hits land in steps, so the line holds the budget less their expected waste
    expect(hp).toBeGreaterThanOrEqual((B * P.foes.leeway[0]) / lam - cut - foes.length); // whole numbers: within a point a foe
    expect(hp).toBeLessThanOrEqual((B * P.foes.leeway[1]) / lam - cut + foes.length);
    expect(foes.filter(f => f.ver === 'elite')).toHaveLength(1); // easy: an elite-led fight, no boss
    expect(foes.some(f => f.boss)).toBe(false);
  });

});
