// D-1103 point 1532 (the designer: "my torture chamber total Wp is 84, yet my control is 156?"; "im guessing its the toggles"; "thats bugged"):
// the Control shown while planning is 4 x the Torture Chamber's work as the week will run it (the card's number, the week's s.base.control).
import { describe, expect, it } from 'vitest';
import { choices, newGame, P, step } from '../src/engine';
import { autoPick } from '../src/cli/policy';
import { TORTURE, controlView, makeBuilding } from '../src/engine/base';
import { projectedState } from '../src/engine/week/views';
import { resolveWeek } from '../src/engine/week';
import type { GameState } from '../src/engine/types';

describe('Control as the week will run it', () => {
  it('equals controlPerWp x the projected Torture Chamber work, and the week stores the same', () => {
    let s: GameState = newGame({ seed: 9 }), g = 0;
    while (!(s.week >= 12 && s.phase === 'plan' && s.screen.name === 'base') && g++ < 20000) s = step(s, autoPick(s, choices(s))!.cmd).state;
    s.base.buildings[TORTURE] ??= makeBuilding(TORTURE);
    const m = s.roster.mercs.find(x => !Object.values(s.base.buildings).some(b => b.jobs.some(j => j.workers.includes(x.id))) && !s.quest.plan.squad.includes(x.id))
      ?? s.roster.mercs.at(-1)!;
    for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(w => w !== m.id);
    s.quest.plan.squad = s.quest.plan.squad.filter(x => x !== m.id);
    s.base.buildings[TORTURE]!.jobs[0]!.workers = [m.id];
    const wp = projectedState(s).base.wp[TORTURE]!.wp;
    expect(wp).toBeGreaterThan(0);
    expect(controlView(s).control).toBeCloseTo(P.captives.controlPerWp * wp, 6);
    const c = JSON.parse(JSON.stringify(s)) as GameState; resolveWeek(c, [], []);
    expect(c.base.control).toBeCloseTo(P.captives.controlPerWp * wp, 6);
  });
});
