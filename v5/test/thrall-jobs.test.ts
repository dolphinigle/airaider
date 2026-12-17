// D-1103 points 1644, 1646 (the designer: "thralls should be able to work in embassies"; "inn should allow thralls too, captive market is merc only")
import { expect, it } from 'vitest';
import { choices, newGame, step } from '../src/engine';
import { makeBuilding } from '../src/engine/base';

it.each([['Inn', true], ['Embassy', true], ['Captive Market', false]] as const)('%s: a thrall may work there: %s', (name, ok) => {
  const s = newGame({ seed: 5 }), m = s.roster.mercs.pop()!;
  s.base.buildings[name] = makeBuilding(name); s.phase = 'plan'; s.roster.thralls.push({ ...m, thrall: true }); s.screen = { name: 'building', id: name };
  const c = choices(s).find(x => x.cmd.t === 'assign' && x.cmd.unit === m.id);
  expect(!!c).toBe(ok);
  if (c) expect(step(s, c.cmd).state.base.buildings[name]!.jobs[0]!.workers).toContain(m.id);
});
