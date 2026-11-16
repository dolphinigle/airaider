// E-0357: the goal list at chosen weeks on one seed: the top candidates and every Torture Chamber one (score, what it lacks).
//   npx tsx ../experiments/E-0357-*/cands.ts --seed 1 --weeks 30,45,60 [--set k=v,...]
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step } from '../../v5/src/engine/index';
import { applySets } from '../../v5/src/cli/bench';
import { autoPick, candidates, desiredJobs } from '../../v5/src/cli/policy';
import type { GameState } from '../../v5/src/engine/types';
const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined);
const at = arg('weeks', '30,45,60').split(',').map(Number), seed = Number(arg('seed', '1')), last = Math.max(...at);
let s: GameState = newGame({ seed }), guard = 0;
while (s.history.length < last && guard++ < last * P.week.maxStepsPerWeek) {
  const c = autoPick(s, choices(s)); if (!c) break;
  if (c.cmd.t === 'endWeek' && at.includes(s.week)) {
    const cs = candidates(s), fmt = (x: (typeof cs)[number]) => `${x.score.toFixed(0).padStart(4)} ${x.label.slice(0, 60)} [${x.short.join(',')}]`;
    console.log(`wk ${s.week} gold ${s.gold} spare ${desiredJobs(s).spare}\n top: ${cs.slice(0, 8).map(fmt).join('\n      ')}\n TC:  ${cs.filter(x => x.building === 'Torture Chamber').map(fmt).join('\n      ')}`);
  }
  s = step(s, c.cmd).state;
}
