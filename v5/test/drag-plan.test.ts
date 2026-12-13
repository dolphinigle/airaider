// D-1103 point 1526 (the designer: "dragging a unit from job layer in base is extremely laggy"): the drag plans each slot on the Job
// board's row for its one unit (jobChoiceFor), not the whole list; it must answer exactly as choices(s) does.
import { describe, expect, it } from 'vitest';
import { choices, jobChoiceFor, newGame, step } from '../src/engine';
import { autoPick } from '../src/cli/policy';
import { jobsOf } from '../src/engine/base/rules';
import type { Command, GameState } from '../src/engine/types';

function board(): GameState {
  let s = newGame({ seed: 9 }), g = 0;
  while (!(s.week >= 16 && s.phase === 'plan' && s.screen.name === 'base') && g++ < 20000) s = step(s, autoPick(s, choices(s))!.cmd).state;
  const m = s.roster.mercs.find(x => Object.values(s.base.buildings).some(b => b.jobs.some(j => j.workers.includes(x.id))))!;
  for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(w => w !== m.id); // one idle
  return step(s, choices(s).find(c => c.id === 'jobs')!.cmd).state;
}

describe('D-1103 point 1526: the drag\'s one-unit Job rows', () => {
  it('every assign and unassign: jobChoiceFor gives the listed choice, and nothing for what the board does not list', () => {
    const s = board(), listed = choices(s).filter(c => c.cmd.t === 'assign' || c.cmd.t === 'unassign');
    expect(s.screen.name).toBe('jobs');
    expect(listed.length).toBeGreaterThan(5);
    for (const c of listed) expect(jobChoiceFor(s, c.cmd)).toEqual(c);
    const units = [...s.roster.mercs, ...s.roster.thralls].map(m => m.id);
    let asked = 0;
    for (const unit of units) for (const name of Object.keys(s.base.buildings)) jobsOf(name).forEach((_, job) => {
      const cmd: Command = { t: 'assign', unit, building: name, job };
      const want = listed.find(c => JSON.stringify(c.cmd) === JSON.stringify(cmd));
      expect(jobChoiceFor(s, cmd)).toEqual(want);
      asked++;
    });
    expect(asked).toBeGreaterThan(50);
  });
  it('off the Job board it lists nothing', () => {
    const s = board(), c = choices(s).find(x => x.cmd.t === 'unassign')!;
    expect(jobChoiceFor({ ...s, screen: { name: 'base' } } as GameState, c.cmd)).toBeUndefined();
  });
});
