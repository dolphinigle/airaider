// E-0043 round 8a: the shown odds play the real fight out (HP carried, injuries, D-0324's heal) (D-0730: no Retreat).
import { toBoard } from './board';
import { describe, expect, it } from 'vitest';
import { choices, estimateQuest, maxHp, newGame, nextFight, step } from '../src/engine';
import type { Command, FightInput, GameState, Quest } from '../src/engine/types';
import { clone } from '../src/engine/util';
import { fightMerc, makeFoes, runFight } from '../src/engine/fight';
import { advanceRun, startRun } from '../src/engine/quest';
import { seedRng } from '../src/engine/rng';
import { hardGame } from './unlock-helpers';

/** A game on its run screen with quest `q` of its board and its strongest squad. */
function onRun(s0: GameState, pick: (q: Quest, i: number) => boolean): GameState {
  let s = toBoard(s0);
  const q = s.quest.board.find(pick)!;
  s = step(s, { t: 'selectQuest', quest: q.id }).state;
  s = step(s, { t: 'fillSquad' }).state;
  s = step(s, { t: 'confirmPlan' }).state;
  return step(s, { t: 'endWeek' }).state;
}

/** The real run of `q` with `squad` from `s` (a copy), checks never ending it: true if every fight is won. */
function realRun(s0: GameState, q: Quest, squad: string[], seed: number): boolean {
  const s: GameState = { ...clone(s0), rng: seedRng(seed) };
  for (const n of s.quest.board.find(x => x.id === q.id)!.nodes) if (n.kind === 'check') n.ends = false;
  s.quest.plan = { quest: q.id, squad };
  startRun(s, []);
  while (!s.quest.run!.result) advanceRun(s, []);
  return s.quest.run!.result === 'win';
}

describe('E-0043 r8a: the shown odds', () => {
  it('play the real fight out: no rng drawn, the same odds twice, and they match the real run', () => {
    let close = 0;
    for (const seed of [3, 4, 5]) {
      const s = newGame({ seed }), rng = [...s.rng];
      for (const q of s.quest.board) {
        const squad = s.roster.mercs.filter(m => m.battle.length).slice(0, q.size).map(m => m.id);
        const e = estimateQuest(s, q, squad);
        expect(estimateQuest(s, q, squad)).toEqual(e);
        const sim = Array.from({ length: 100 }, (_, k) => realRun(s, q, squad, 900 + k)).filter(Boolean).length / 100;
        if (Math.abs(sim - e.win) <= 0.12) close++;
      }
      expect(s.rng).toEqual(rng);
    }
    expect(close).toBeGreaterThanOrEqual(5); // D-0804: of 6 (two cards a board as built): within 12 points on 100 real runs (the bins: `cli calib`)
  });

  it('say what a risky run costs: who goes down and how often', () => {
    const s = hardGame(7), q = clone(s.quest.board.find(q => q.difficulty === 'hard')!), id = s.roster.mercs.find(m => m.battle.length)!.id;
    let e = estimateQuest(s, q, [id]);
    while (e.win > 0.6 && q.level < 20) { q.level += 1; e = estimateQuest(s, q, [id]); } // a quest that hurts this merc
    expect(e.hurt).toBeGreaterThan(0.05);
    expect(e.note).toMatch(/someone goes down in \d+% of runs \(about [\d.]+ injur/);
    expect(e.downs).toBeGreaterThan(0);
  });

  it('the run screen: the next fight at the HP now, and the rest of the quest from here', () => {
    // D-1102 point 7: an easy quest opens on its check, so the run starts on a two-fight medium (a fight first, the boss behind it)
    const s = onRun(hardGame(7), q => q.difficulty === 'medium' && q.nodes[0]?.kind === 'fight'), f = nextFight(s)!;
    expect(f.rest.fights.length).toBe(2);
    expect(f.estimate).toEqual(f.rest.fights[0]);
    expect(f.rest.fights.length).toBe(s.quest.run!.quest.nodes.filter(n => n.kind === 'fight').length);
    // less HP, worse odds
    const hurt = clone(s);
    for (const id of Object.keys(hurt.quest.run!.hp)) hurt.quest.run!.hp[id] = 5;
    expect(nextFight(hurt)!.rest.win).toBeLessThanOrEqual(f.rest.win);
  });

  it('a quiet fight plays exactly as a logged one', () => {
    const s = newGame({ seed: 8 }), q = s.quest.board[1]!, m = s.roster.mercs.find(x => x.battle.length)!;
    for (const mods of [[], ['Thorns'], ['Regenerating'], ['Ambush'], ['Iron-skinned'], ['Vampiric']] as const) {
      const input: FightInput = { level: q.level + 1, mods: [...mods], weak: null, resist: null, immune: false, mercs: [fightMerc(s, m, maxHp(m))], foes: makeFoes({ ...q, mods: [...mods] }, 0) };
      for (let k = 0; k < 5; k++) {
        const a = runFight(input, seedRng(k)), b = runFight(input, seedRng(k), { quiet: true });
        expect([b.outcome, b.seconds, b.mercs]).toEqual([a.outcome, a.seconds, a.mercs]);
      }
    }
  });
});

describe('D-0730: no Retreat', () => {
  it('a run lists no Retreat and the command is gone: a quest sent plays to its end', () => {
    const s = onRun(newGame({ seed: 7 }), (_, i) => i === 1);
    expect(choices(s).map(c => c.id)).not.toContain('retreat');
    expect(step(s, { t: 'retreat' } as unknown as Command).events.some(e => e.t === 'error')).toBe(true);
    const done = step(s, { t: 'goAll' }).state;
    expect(done.quest.run!.result).toBe(done.quest.run!.foreseen!.result);
  });
});
