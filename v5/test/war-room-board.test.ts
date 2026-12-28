// D-0804 (design/quests.md "The board", "The War Room"; preload.md): the weekly board is easy and medium; the War Room's Hard quests
// upgrade adds the hard quest, its Nightmare quests upgrade a standing nightmare quest (dealt once, kept until a squad is sent on it
// or its weeks end: one try, D-0828).
import { forCmd } from './board';
import { describe, expect, it } from 'vitest';
import { aiRequests, lockedPlaces, newGame, P, questBudget, questWp, step, weeksLeft } from '../src/engine/index';
import type { Command, GameState, Quest, Run } from '../src/engine/types';
import { clone } from '../src/engine/util';
import { makeBoard, worldLevel } from '../src/engine/quest/board';
import { openHard, openMedium, openNightmare } from './unlock-helpers';
import { nodeCost, nodeDef } from '../src/engine/base/tree';
import { HARD_NODE, MEDIUM_NODE, NIGHTMARE_NODE } from '../src/engine/quest/board';

const go = (s: GameState, ...cmds: Command[]): GameState => { for (const c of cmds) { const r = step(forCmd(s, c), c); if (r.events.some(e => e.t === 'error')) throw new Error(JSON.stringify(r.events)); s = r.state; } return s; };
const diffs = (s: GameState): string[] => s.quest.board.map(q => q.difficulty);
const night = (s: GameState): Quest | undefined => s.quest.board.find(q => q.difficulty === 'nightmare');
/** a week ended with no quest sent, on to the next week's board */
const skip = (s: GameState): GameState => go(s, { t: 'skipQuest' }, { t: 'endWeek' }, { t: 'continue' });
/** a new game with the War Room's nightmare open from week 1's board on */
const nightGame = (seed: number): GameState => { const s = openNightmare(newGame({ seed })); s.quest.board = makeBoard(s); return s; };
/** the card's facts, the AI's text aside */
const facts = (q: Quest) => [q.id, q.difficulty, q.level, q.size, q.foeType, q.weak, q.resist, q.immune, q.mods, q.nodes, q.budget, q.stands];
/** the run that just ended on `q`: `at` nodes played, the result */
const ended = (q: Quest, result: Run['result'], at: number): Run => ({
  quest: clone(q), squad: [], at, hp: {}, banked: { gold: 0, goods: {}, tickets: [] }, fightsWon: 0, injuries: {}, skillUse: {}, log: [], result, paid: null, checks: [],
});

describe('D-0804, D-0991: the weekly board and the War Room\'s Medium and Hard quests upgrades', () => {
  it('as built the board is three easy quests, every week, and shows the locked places with the upgrade that opens each', () => {
    let s = newGame({ seed: 4 });
    expect(diffs(s)).toEqual(['easy', 'easy', 'easy']);
    expect(lockedPlaces(s).map(l => [l.difficulty, l.next])).toEqual([['medium', false], ['hard', false], ['nightmare', false]]);
    expect(lockedPlaces(s)[0]!.line).toMatch(/Medium Quests upgrade/);
    expect(lockedPlaces(s)[1]!.line).toMatch(/Hard Quests upgrade \(War Room tier 3\)/);
    expect(lockedPlaces(s)[2]!.line).toMatch(/Nightmare Quests upgrade \(War Room tier 4\)/);
    s = skip(s);
    expect(diffs(s)).toEqual(['easy', 'easy', 'easy']);
  });

  it('with Medium quests bought (War Room tier 2) the board holds easy, easy, medium, medium; with Hard quests (tier 3) easy, medium, medium, hard; the place reads "next week" until then', () => {
    let s = openMedium(newGame({ seed: 4 }));
    expect(lockedPlaces(s)[0]).toMatchObject({ difficulty: 'medium', next: true });
    s = skip(s);
    expect(diffs(s)).toEqual(['easy', 'easy', 'medium', 'medium']);
    s = openHard(s);
    expect(lockedPlaces(s)[0]).toMatchObject({ difficulty: 'hard', next: true });
    s = skip(s);
    expect(diffs(s)).toEqual(['easy', 'medium', 'medium', 'hard']);
    expect(lockedPlaces(s).map(l => l.difficulty)).toEqual(['nightmare']);
  });

  it('the upgrades are War Room nodes: Medium quests at the tier-2 (E-0383: easy through T1, D-1100 point 26), Hard quests at the tier-3 and Nightmare quests at the tier-4 upgrade price (D-1006)', () => {
    const med = nodeDef('War Room', MEDIUM_NODE)!, hard = nodeDef('War Room', HARD_NODE)!, nm = nodeDef('War Room', NIGHTMARE_NODE)!;
    expect([med.tier, hard.tier, nm.tier]).toEqual([2, 3, 4]);
    expect(nodeCost('War Room', med, 0)).toMatchObject({ prestige: 0, gold: P.base.cost.half![2]![1] }); // D-1103 point 1447: no Prestige // the T2 price (D-1165: the harder boards are TX)
    expect(nodeCost('War Room', nm, 0)).toMatchObject({ prestige: 0, gold: P.base.cost.half![6]![1] }); // T4
  });
});

describe('D-0804: the standing nightmare', () => {
  it.skip('is a fifth card, shaped like the hard quest, at the world level unmoved by skipped weeks, paid by the same budget formula (the richest)', () => {
    const s = openNightmare(newGame({ seed: 9 }));
    s.quest.skipped = 2; // D-0750 eases the weekly cards, not the nightmare
    const b = makeBoard(s), n = b.find(q => q.difficulty === 'nightmare')!, h = b.find(q => q.difficulty === 'hard')!;
    expect(b.map(q => q.difficulty)).toEqual(['easy', 'medium', 'hard', 'hard', 'nightmare']);
    const world = worldLevel(s);
    expect(n.level).toBe(Math.max(1, world)); // R88: no level offset
    expect(n.eased).toBeUndefined();
    expect(h.eased).toBe(world - Math.max(1, world - 2));
    const within = (k: number, [lo, hi]: [number, number]): void => { expect(k).toBeGreaterThanOrEqual(lo); expect(k).toBeLessThanOrEqual(hi); };
    within(n.nodes.filter(x => x.kind === 'fight').length, P.foes.fights.nightmare!); // R88 (E-0387: P.quest.length moved to P.foes.fights)
    within(n.nodes.filter(x => x.kind === 'check').length, P.quest.checkCount.nightmare!); // D-1103 point 158
    expect(n.stands).toBe(s.week + P.quest.nightmareWeeks - 1);
    expect(questBudget(s, n.size, 'nightmare', n.wp)).toBeGreaterThan(questBudget(s, n.size, 'hard', n.wp));
    expect(n.budget).toBe(questBudget(s, n.size, 'nightmare', n.wp));
    expect(n.wp).toBeCloseTo(questWp(s, n.level)); // D-1019: the merc WP the card was dealt at
  });

  it('D-1103 point 3339: a nightmare is never under Lv 20, whatever the Prestige; the other cards keep the world level', () => {
    const s = openNightmare(newGame({ seed: 9 })), b = makeBoard(s), n = b.find(q => q.difficulty === 'nightmare')!;
    expect(worldLevel(s)).toBeLessThan(20);
    expect(n.level).toBe(20);
    expect(n.wp).toBeCloseTo(questWp(s, 20)); // so its rewards are Lv 20's too
    for (const q of b) if (q !== n) expect(q.level).toBe(worldLevel(s));
  });

  it('stands unchanged week after week, its weeks left counting down, and is replaced once it has stood its weeks', () => {
    let s = nightGame(3);
    const first = night(s)!;
    const seen: number[] = [];
    for (let w = 0; w < P.quest.nightmareWeeks; w++) {
      const n = night(s)!;
      expect(facts(n)).toEqual(facts(first));
      seen.push(weeksLeft(s, n)!);
      s = skip(s);
    }
    expect(seen).toEqual([4, 3, 2, 1]);
    const next = night(s)!;
    expect(next.id).not.toBe(first.id);
    expect(next.stands).toBe(s.week + P.quest.nightmareWeeks - 1);
    expect(aiRequests(s).filter(r => r.ref === first.id)).toHaveLength(0); // its old card call went with it
  });

  it('D-0828: one try: a squad sent on it, won or lost, brings a new one the week after; a run on another card leaves it', () => {
    const s = nightGame(5), n = night(s)!;
    s.week++; // the next week's board, as nextWeekQuest makes it
    for (const [result, at] of [['win', n.nodes.length], ['wipe', 2], ['failed', 1]] as [Run['result'], number][]) {
      const next = makeBoard(clone(s), ended(n, result, at)).find(q => q.difficulty === 'nightmare')!;
      expect(next.id, result ?? '').not.toBe(n.id);
      expect(next.stands).toBe(s.week + P.quest.nightmareWeeks - 1);
    }
    const other = s.quest.board.find(q => q.difficulty === 'easy')!;
    expect(facts(makeBoard(clone(s), ended(other, 'wipe', 1)).find(q => q.difficulty === 'nightmare')!)).toEqual(facts(n));
  });

  it('the prepared week carries a standing nightmare unchanged (same id, facts, no new card call) and adopts it', () => {
    const s = nightGame(7), n = night(s)!;
    const calls = aiRequests(s).filter(r => r.ref === n.id).length;
    const s1 = go(s, { t: 'skipQuest' }, { t: 'endWeek' });
    const p = s1.prep!.board.find(q => q.difficulty === 'nightmare')!;
    expect(facts(p)).toEqual(facts(n));
    expect(aiRequests(s1).filter(r => r.ref === n.id).length).toBe(calls); // not asked again
    const s2 = go(s1, { t: 'continue' });
    expect(facts(night(s2)!)).toEqual(facts(n));
    expect(s2.quest.board.filter(q => q.id === n.id)).toHaveLength(1);
  });

  it('a new nightmare is dealt in the prepared week; the copy and the real week agree', () => {
    for (const seed of [11, 12]) {
      let s = nightGame(seed);
      for (let w = 1; w < P.quest.nightmareWeeks; w++) s = skip(s);
      // its last week: send a squad on it, so the copy plays the nightmare run and deals the next week
      const n = night(s)!;
      s = go(s, { t: 'selectQuest', quest: n.id }, { t: 'fillSquad' }, { t: 'confirmPlan' }, { t: 'endWeek' }, { t: 'goAll' });
      const p = s.prep!, fresh = p.board.find(q => q.difficulty === 'nightmare')!;
      expect(fresh.id).not.toBe(n.id);
      const made = clone(s);
      made.nextId = (JSON.parse(made.prep!.key) as unknown[])[1] as number;
      delete made.prep;
      const a = go(s, { t: 'continue' }, { t: 'continue' }), b = go(made, { t: 'continue' }, { t: 'continue' });
      expect(a.quest.board).toEqual(b.quest.board);
    }
  });

  it('D-0828: a failed try on a sent nightmare: a new one, dealt in the prepared week as after a win; the copy and the real week agree', () => {
    // a squad far too weak for its level: the run loses, a new nightmare comes
    let s = nightGame(13);
    const n = night(s)!;
    for (const q of s.quest.board) if (q.difficulty === 'nightmare') { q.level = 25; for (const x of q.nodes) if (x.kind === 'fight') x.foes = 4; }
    s = go(s, { t: 'selectQuest', quest: n.id }, { t: 'fillSquad' }, { t: 'confirmPlan' }, { t: 'endWeek' }, { t: 'goAll' });
    expect(s.quest.run!.result).not.toBe('win');
    const p = s.prep!, fresh = p.board.find(q => q.difficulty === 'nightmare')!;
    expect(fresh.id).not.toBe(n.id);
    const made = clone(s);
    made.nextId = (JSON.parse(made.prep!.key) as unknown[])[1] as number;
    delete made.prep;
    const a = go(s, { t: 'continue' }, { t: 'continue' }), b = go(made, { t: 'continue' }, { t: 'continue' });
    expect(a.quest.board).toEqual(b.quest.board); // the week made at the report deals the same new nightmare
    expect(night(a)!.id).toBe(fresh.id);
    expect(weeksLeft(a, night(a)!)).toBe(P.quest.nightmareWeeks);
  });
});
