// E-0355: find an auto-player loop: plays one seed until a week takes more than --picks picks, then prints the last 40 picks.
// Run from v5/: npx tsx ../experiments/E-0355-*/stuck.ts --seed 2 [--weeks 240] [--picks 400] [--set k=v,...]
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step } from '../../v5/src/engine/index';
import { applySets } from '../../v5/src/cli/bench';
import { autoPick } from '../../v5/src/cli/policy';
import type { GameState } from '../../v5/src/engine/types';
const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined);
const weeks = Number(arg('weeks', '240')), seed = Number(arg('seed', '2')), cap = Number(arg('picks', '400'));
let s: GameState = newGame({ seed }), n = 0, log: string[] = [];
while (s.history.length < weeks) {
  const c = autoPick(s, choices(s));
  if (!c) { console.log(`week ${s.week}: no pick`); break; }
  log.push(`${c.cmd.t} ${c.label.slice(0, 90)}`);
  const r = step(s, c.cmd);
  if (r.state.history.length > s.history.length) { n = 0; log = []; } else if (++n > cap) {
    console.log(`week ${s.week} stuck after ${cap} picks (gold ${s.gold}, Prestige ${s.base.prestige.held}); the last 40:`);
    console.log(log.slice(-40).join('\n'));
    break;
  }
  s = r.state;
}
console.log(`ended at week ${s.week} (max steps a week ${P.week.maxStepsPerWeek})`);
