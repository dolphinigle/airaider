// E-0368: why a bench game stops ("did not end after N picks"): plays a seed with the auto-player and, from week `from`, prints the
// picks of the stuck week (the first 60 and a sample of the loop).  cd v5 && npx tsx ../experiments/E-0368-*/stuck.ts --seed 1 --from 96 [--set k=v,...]
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step } from '../../v5/src/engine/index';
import { applySets } from '../../v5/src/cli/bench';
import { autoPick } from '../../v5/src/cli/policy';
import type { GameState } from '../../v5/src/engine/types';
const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined);
const seed = Number(arg('seed', '1')), from = Number(arg('from', '96'));
let s: GameState = newGame({ seed }), n = 0, wk = 0;
while (s.week <= from + 1 && n < (from + 2) * P.week.maxStepsPerWeek) {
  const c = autoPick(s, choices(s));
  if (!c) { console.log('no pick at week', s.week, s.phase, s.screen); break; }
  if (s.week !== wk) { wk = s.week; n = 0; }
  n++;
  if (s.week >= from && (n <= 5 || (n > 1000 && n <= 1050))) console.log(`wk ${s.week} #${n} ${s.phase}/${s.screen.name}${s.screen.id ? ':' + s.screen.id : ''} -> ${c.id} ${c.label.slice(0, 140)}`);
  if (n > P.week.maxStepsPerWeek) { console.log('STUCK'); break; }
  s = step(s, c.cmd).state;
}
