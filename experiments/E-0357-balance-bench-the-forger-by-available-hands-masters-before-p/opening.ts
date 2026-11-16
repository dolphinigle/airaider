// E-0355: the manpower opening on one seed, week by week: mercs, thralls, manpower used / limit, rungs, rooms, the Inn staffed,
// recruits met and waiting, what was hired or passed, gold and Prestige. Run from v5/:
//   npx tsx ../experiments/E-0357-*/opening.ts --seed 1 [--weeks 40] [--set k=v,...]
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step, rungsPaid, manpowerLimit, manpowerUsed } from '../../v5/src/engine/index';
import { applySets } from '../../v5/src/cli/bench';
import { autoPick } from '../../v5/src/cli/policy';
import { prestigeInUse } from '../../v5/src/engine/base/rules';
import type { GameState } from '../../v5/src/engine/types';
const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined);
const weeks = Number(arg('weeks', '40')), seed = Number(arg('seed', '1'));
let s: GameState = newGame({ seed }), guard = 0, acts: string[] = [];
while (s.history.length < weeks && guard++ < weeks * P.week.maxStepsPerWeek) {
  const c = autoPick(s, choices(s)); if (!c) break;
  if (['hire', 'pass', 'dismiss', 'keep', 'enthrall'].includes(c.cmd.t) || (c.cmd.t === 'buy' && /room|cell/i.test(c.label))) acts.push(c.label.slice(0, 48));
  const met = s.roster.met.filter(m => !m.captive).length;
  const r = step(s, c.cmd);
  if (r.state.history.length > s.history.length) {
    const ns = r.state, d = ns.base.buildings.Dormitory, inn = ns.base.buildings.Inn;
    const innStaffed = !!inn && (ns.base.output.Inn ?? 0) > 0;
    console.log(`wk ${String(s.week).padStart(3)} mercs ${ns.roster.mercs.length} thralls ${ns.roster.thralls.length} | man ${manpowerUsed(ns)}/${manpowerLimit(ns)} rungs ${rungsPaid(ns)} | rooms ${d?.rooms.length ?? 0} (T${d?.tier ?? '-'}) | Inn ${inn ? (innStaffed ? 'on' : 'idle') : '-'} | met waiting ${met} | g ${ns.gold} ◆ ${ns.base.prestige.held}/${prestigeInUse(ns)} | ${acts.join('; ')}`);
    acts = [];
  }
  s = r.state;
}
