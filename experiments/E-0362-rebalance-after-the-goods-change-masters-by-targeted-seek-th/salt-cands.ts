// E-0362 item 2: the path to salt. At chosen weeks on one seed: the Workshop's, Mine's, Bathhouse's, Kitchen's and Mess Hall's tiers,
// every Workshop / Mine / Kitchen candidate (score, what it lacks) and the goal list's top.
//   cd v5 && npx tsx ../experiments/E-0362-*/salt-cands.ts --seed 1 --weeks 40,60,80,100,120 [--set k=v,...]
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step } from '../../v5/src/engine/index';
import { applySets } from '../../v5/src/cli/bench';
import { autoPick, candidates } from '../../v5/src/cli/policy';
import type { GameState } from '../../v5/src/engine/types';
const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined);
const at = arg('weeks', '40,60,80,100,120').split(',').map(Number), seed = Number(arg('seed', '1')), last = Math.max(...at);
const watch = (arg('watch', 'Workshop,Mine,Kitchen,Bathhouse,Mess Hall')).split(',');
let s: GameState = newGame({ seed }), guard = 0;
while (s.history.length < last && guard++ < last * P.week.maxStepsPerWeek) {
  const c = autoPick(s, choices(s)); if (!c) break;
  if (c.cmd.t === 'endWeek' && at.includes(s.week)) {
    const cs = candidates(s), fmt = (x: (typeof cs)[number]) => `${x.score.toFixed(0).padStart(4)} ${x.label.slice(0, 70)} [${x.short.join(',')}]`;
    const tiers = watch.map(b => `${b} ${s.base.buildings[b]?.tier ?? '-'}`).join(' · ');
    console.log(`wk ${s.week} gold ${s.gold} · ${tiers} · stock stone ${(s.stock.stone ?? 0).toFixed(1)} salt ${(s.stock.salt ?? 0).toFixed(1)}\n top: ${cs.slice(0, 6).map(fmt).join('\n      ')}\n watch: ${cs.filter(x => watch.includes(x.building)).map(fmt).join('\n      ')}`);
  }
  s = step(s, c.cmd).state;
}
