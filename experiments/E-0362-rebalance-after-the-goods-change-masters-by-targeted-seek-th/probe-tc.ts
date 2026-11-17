// E-0362: the Torture Chamber's state at chosen weeks (researched, buildable, its research and build candidates, every candidate it lacks).
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step, buildable } from '../../v5/src/engine/index';
import { researchOpen } from '../../v5/src/engine/base/actions';
import { applySets } from '../../v5/src/cli/bench';
import { autoPick, candidates } from '../../v5/src/cli/policy';
import type { GameState } from '../../v5/src/engine/types';
const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined);
const at = arg('weeks', '30,40').split(',').map(Number), seed = Number(arg('seed', '2')), last = Math.max(...at), b = arg('b', 'Torture Chamber');
let s: GameState = newGame({ seed }), guard = 0;
while (s.history.length < last && guard++ < last * P.week.maxStepsPerWeek) {
  const c = autoPick(s, choices(s)); if (!c) break;
  if (c.cmd.t === 'endWeek' && at.includes(s.week)) {
    const r = researchOpen(s).find(x => x.id === b);
    console.log(`wk ${s.week}: ${b} researched ${s.base.research.includes(b)} built ${!!s.base.buildings[b]} open ${JSON.stringify(r)} buildable ${buildable(s).includes(b)} · cands ${candidates(s).filter(x => x.building === b).map(x => `${x.label} ${x.score.toFixed(0)} [${x.short}]`).join('; ')} · buildable [${buildable(s).join(",")}] · Library ${!!s.base.buildings.Library} thralls ${s.roster.thralls.length} disabled ${s.base.prestige.entries.filter(e => e.disabled).map(e => e.id).join(',')}`);
  }
  s = step(s, c.cmd).state;
}
