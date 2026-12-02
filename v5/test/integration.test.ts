// Stage 4 (D-0323): the whole week end to end with the auto-player, the bench's helpers, and the seams the integrator fixed.

import { forCmd } from './board';
import { describe, expect, it } from 'vitest';
import { P, choices, newGame, step } from '../src/engine/index';
import type { Command, GameState } from '../src/engine/types';
import { hardGame } from './unlock-helpers';
import { autoPick, candidates, desiredJobs } from '../src/cli/policy';
import { applySets, playSeed, sanity } from '../src/cli/bench';

/** Play with the auto-player until `weeks` weeks have resolved; every pick must be accepted. */
function play(seed: number, weeks: number): { s: GameState; errors: string[]; phases: Set<string> } {
  let s = newGame({ seed });
  const errors: string[] = [], phases = new Set<string>();
  for (let guard = 0; s.history.length < weeks && guard < 40000; guard++) {
    const c = autoPick(s, choices(s));
    if (!c) { errors.push(`no choice at ${s.phase}/${s.screen.name}`); break; }
    phases.add(`${s.phase}/${s.screen.name}`);
    const r = step(s, c.cmd);
    for (const e of r.events) if (e.t === 'error') errors.push(e.text);
    s = r.state;
  }
  return { s, errors, phases };
}

describe('the week end to end (loop.md weekly path)', () => {
  it('the auto-player plays 40 weeks on two seeds: every pick legal, no NaN, no negative stock', () => {
    for (const seed of [1, 2]) {
      const { s, errors, phases } = play(seed, 40);
      expect(errors).toEqual([]);
      expect(s.history).toHaveLength(40);
      expect(sanity(s)).toEqual([]);
      // the path: board → base screens → run → reward → report → board (D-0320)
      for (const p of ['plan/board', 'plan/base', 'run/run', 'reward/reward', 'report/report']) expect(phases).toContain(p);
      expect(JSON.parse(JSON.stringify(s))).toEqual(s); // the save round-trips
    }
  });

  it('the auto-player grows the base: Library, research, hires and level-ups within 30 weeks', () => {
    const { s } = play(1, 30); // E-0387 Build 3: seed 3's company runs dry of Drink and Food by week 13 (the auto-player's economy, not a fight rule)
    expect(s.base.buildings.Library).toBeTruthy();
    expect(s.base.research.length).toBeGreaterThan(8);
    const t = s.history.reduce((a, h) => ({ hire: a.hire + (h.tally.hire ?? 0), levelUp: a.levelUp + (h.tally.levelUp ?? 0) }), { hire: 0, levelUp: 0 });
    expect(t.hire).toBeGreaterThan(0);
    expect(t.levelUp).toBeGreaterThan(0);
  });

  it('the wanted Jobs do not depend on the Jobs as they stand (no assign/unassign loops)', () => {
    const { s } = play(1, 12);
    const want = desiredJobs(s).want;
    const shuffled: GameState = JSON.parse(JSON.stringify(s));
    for (const b of Object.values(shuffled.base.buildings)) for (const j of b.jobs) j.workers = [];
    expect([...desiredJobs(shuffled).want].sort()).toEqual([...want].sort());
    expect(candidates(shuffled).map(c => c.label)).toEqual(candidates(s).map(c => c.label));
  });
});

describe('seams', () => {
  it('starters hold the opening Jobs’ skills: Cooking (Mess Hall) and Leadership (Inn) (loop.md Open details)', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const ms = newGame({ seed }).roster.mercs;
      for (const k of P.start.starterSkills) expect(ms.some(m => m.skills[k as never])).toBe(true);
    }
  });

  it('End week shows next week’s Prestige projection once the Library stands (prestige.md Open details)', () => {
    let s = newGame({ seed: 1 });
    while (!s.base.buildings.Library?.jobs[0]?.workers.length) s = step(s, autoPick(s, choices(s))!.cmd).state; // built and staffed (D-0363: an empty Library holds nothing)
    const end = choices({ ...s, phase: 'plan', screen: { name: 'base' } }).find(c => c.id === 'end')!;
    expect(end.label).toMatch(/Prestige next week about \d+/);
    expect((end.preview as { prestige: { held: number } }).prestige.held).toBeGreaterThan(0);
  });

  it('both battle skills gain XP from a fight, fired or not (D-0298, combat.md "Skill XP")', () => {
    // D-1102 point 7: an easy quest opens on its check, so the run is a medium's (a fight first), sent by hand and past that fight
    // D-1105: a medium card takes three, so the fixture is a seed with two fighters among the starters and a mod-free card (a fight it wins)
    let s = hardGame(7);
    const q = s.quest.board.find(x => x.difficulty === 'medium')!;
    q.mods = [];
    expect(q.nodes[0]!.kind).toBe('fight');
    for (const cmd of [{ t: 'selectQuest', quest: q.id }, { t: 'fillSquad' }, { t: 'confirmPlan' }, { t: 'endWeek' }] as Command[]) s = step(forCmd(s, cmd), cmd).state;
    s = step(s, choices(s).find(c => c.id === 'go')!.cmd).state;
    expect(s.phase).toBe('run');
    expect(s.quest.run!.at).toBeGreaterThan(0);
    const run = s.quest.run!;
    let read = 0;
    for (const id of run.squad) {
      const m = s.roster.mercs.find(x => x.id === id);
      if (m?.battle.length) for (const b of m.battle) { expect(run.skillUse[id]).toContain(b.skill); read++; }
    }
    expect(read).toBeGreaterThan(0);
  });
});

describe('bench', () => {
  it('--set overrides P by path and refuses an unknown path', () => {
    const before = P.base.wpToGold; // D-1138: was quest.marketMarkup (the stall's Unknown markup, gone with the Unknowns)
    try {
      expect(applySets('base.wpToGold=0.4')).toEqual(['base.wpToGold=0.4']);
      expect(P.base.wpToGold).toBe(0.4);
      expect(() => applySets('quest.nope=1')).toThrow();
    } finally { P.base.wpToGold = before; }
  });

  it('plays a seed offline and logs a week line per week with the goal and walls', () => {
    const r = playSeed(2, 15);
    expect(r.stuck).toBeNull();
    expect(r.errors).toEqual([]);
    expect(r.weeks).toHaveLength(15);
    expect(r.weeks.filter(w => w.goal).length).toBeGreaterThan(10);
  });
});
