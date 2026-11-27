// The week each building first stands, per seed.
import { choices, newGame, step } from '../../v5/src/engine/index';
import { autoPick } from '../../v5/src/cli/policy';
const seeds = (process.argv[2] ?? '1,2,3,4,5,6').split(',').map(Number), weeks = Number(process.argv[3] ?? 60);
for (const seed of seeds) {
  let s = newGame({ seed }); const first: Record<string, number> = {};
  while (s.history.length < weeks) { s = step(s, autoPick(s, choices(s))!.cmd).state; for (const b of Object.keys(s.base.buildings)) first[b] ??= s.week; }
  console.log(`seed ${seed}: ${Object.entries(first).filter(([, w]) => w > 1).map(([b, w]) => `${b} ${w}`).join(', ')}`);
}
