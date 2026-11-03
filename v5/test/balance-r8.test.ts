// E-0043 round 8a: the shown odds play the real fight out (HP carried, injuries, D-0324's heal) and D-0326's mid-fight Retreat.
import { describe, expect, it } from 'vitest';
import { choices, estimateQuest, maxHp, newGame, nextFight, step } from '../src/engine';
import type { FightInput, GameState, Quest } from '../src/engine/types';
import { clone } from '../src/engine/util';
import { fightMerc, makeFoes, runFight } from '../src/engine/fight';
import { advanceRun, startRun } from '../src/engine/quest';
import { seedRng } from '../src/engine/rng';

/** A game on its run screen with quest `i` of the board and its strongest squad. */
function onRun(seed: number, i: number): GameState {
  let s = newGame({ seed });
  const q = s.quest.board[i]!;
  s = step(s, { t: 'selectQuest', quest: q.id }).state;
  s = step(s, { t: 'fillSquad' }).state;
  s = step(s, { t: 'confirmPlan' }).state;
  return step(s, { t: 'endWeek' }).state;
}

/** The real run of `q` with `squad` from `s` (a copy), checks never ending it: true if every fight is won. */
function realRun(s0: GameState, q: Quest, squad: string[], seed: number): boolean {
  const s: GameState = { ...clone(s0), rng: seedRng(seed) };
  for (const n of s.quest.board.find(x => x.id === q.id)!.nodes) if (n.kind === 'check') n.fail = { kind: 'shrink', amount: 0 };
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
    expect(close).toBeGreaterThanOrEqual(8); // of 9: within 12 points on 100 real runs (the bins: `cli calib`)
  });

  it('say what a risky run costs: who goes down and how often', () => {
    const s = newGame({ seed: 7 }), q = clone(s.quest.board[2]!), id = s.roster.mercs.find(m => m.battle.length)!.id;
    let e = estimateQuest(s, q, [id]);
    while (e.win > 0.6 && q.level < 20) { q.level += 1; e = estimateQuest(s, q, [id]); } // a quest that hurts this merc
    expect(e.hurt).toBeGreaterThan(0.05);
    expect(e.note).toMatch(/someone goes down in \d+% of runs \(about [\d.]+ injur/);
    expect(e.downs).toBeGreaterThan(0);
  });

  it('the run screen: the next fight at the HP now, and the rest of the quest from here', () => {
    const s = onRun(7, 1), f = nextFight(s)!;
    expect(f.estimate).toEqual(f.rest.fights[0]);
    expect(f.rest.fights.length).toBe(s.quest.run!.quest.nodes.filter(n => n.kind === 'fight').length);
    // less HP, worse odds
    const hurt = clone(s);
    for (const id of Object.keys(hurt.quest.run!.hp)) hurt.quest.run!.hp[id] = 5;
    expect(nextFight(hurt)!.rest.win).toBeLessThanOrEqual(f.rest.win);
  });

  it('a quiet fight plays exactly as a logged one', () => {
    const s = newGame({ seed: 8 }), q = s.quest.board[1]!, m = s.roster.mercs.find(x => x.battle.length)!;
    for (const mods of [[], ['Evasive'], ['Regenerating'], ['Swarm', 'Thorns']] as const) {
      const input: FightInput = { level: q.level + 1, star: 1, mods: [...mods], weak: null, resist: null, immune: false, mercs: [fightMerc(s, m, maxHp(m))], foes: makeFoes({ ...q, mods: [...mods] }, 0) };
      for (let k = 0; k < 5; k++) {
        const a = runFight(input, seedRng(k)), b = runFight(input, seedRng(k), { quiet: true });
        expect([b.outcome, b.seconds, b.mercs]).toEqual([a.outcome, a.seconds, a.mercs]);
      }
    }
  });
});

describe('D-0326: a Retreat pressed mid-fight cuts the fight at that second', () => {
  it('the fight plays up to the second, the same as it would have, and the run ends there with the fight not cleared', () => {
    const s = onRun(7, 1), go = step(s, { t: 'go' });
    const end = go.events.find(e => e.t === 'fightEnd')!;
    expect(end.t === 'fightEnd' && end.at).toBeGreaterThan(4);
    const r = step(s, { t: 'retreat', at: 3 }), run = r.state.quest.run!;
    expect(run.result).toBe('retreat');
    expect(run.fightsWon).toBe(0);
    expect(run.banked.gold).toBe(0);
    expect(run.log.some(l => /Fight 1 cut at 3s/.test(l))).toBe(true);
    const cutEnd = r.events.find(e => e.t === 'fightEnd')!;
    expect(cutEnd.t === 'fightEnd' && cutEnd.outcome).toBe('retreat');
    // everything before the second is what `go` showed (the GUI plays `go`, then sends the cut)
    const before = (evs: typeof r.events) => evs.filter(e => 'at' in e && typeof e.at === 'number' && e.at < 3 && e.t !== 'fightEnd').map(e => e.text);
    expect(before(r.events)).toEqual(before(go.events));
    expect(r.state.phase).not.toBe('run'); // the week resolves, as after any Retreat
  });

  it('a second past the fight\'s end: the fight stands as fought, then the squad leaves; damage and injuries taken stand', () => {
    const s = onRun(7, 1), go = step(s, { t: 'go' }), r = step(s, { t: 'retreat', at: 179 });
    const run = r.state.quest.run!, ran = go.state.quest.run!;
    expect(run.fightsWon).toBe(ran.fightsWon);
    expect(run.banked.gold).toBe(ran.banked.gold);
    expect(run.injuries).toEqual(ran.injuries);
    expect(run.result).toBe(ran.result ?? 'retreat');
  });

  it('the second is checked: a bad one is refused; outside a run, retreat is illegal; a plain retreat still leaves before the next node', () => {
    const s = onRun(7, 1);
    expect(step(s, { t: 'retreat', at: -1 }).events.some(e => e.t === 'error')).toBe(true);
    expect(step(s, { t: 'retreat', at: Number.NaN }).events.some(e => e.t === 'error')).toBe(true);
    expect(step(newGame({ seed: 7 }), { t: 'retreat', at: 3 }).events.some(e => e.t === 'error')).toBe(true);
    const plain = step(s, { t: 'retreat' });
    expect(plain.state.quest.run!.result).toBe('retreat');
    expect(plain.events.some(e => e.t === 'fightEnd')).toBe(false);
    expect(choices(s).some(c => c.id === 'retreat')).toBe(true);
  });
});
