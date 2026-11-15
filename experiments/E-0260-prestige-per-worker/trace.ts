// E-0260: one seed week by week: Prestige held / in use, entries dimmed or disabled, mercs, the Prestige buildings (workers/slots, ◆), what was bought.
// Run from v5/: npx tsx ../experiments/E-0260-*/trace.ts --seed 2 --weeks 40 [--set k=v]
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step } from '../../v5/src/engine/index';
import { applySets } from '../../v5/src/cli/bench';
import { autoPick } from '../../v5/src/cli/policy';
import { prestigeInUse } from '../../v5/src/engine/base/rules';
import { rungsPaid } from '../../v5/src/engine/base';
import type { GameState } from '../../v5/src/engine/types';
const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined);
const weeks = Number(arg('weeks', '40')), seed = Number(arg('seed', '2'));
let s: GameState = newGame({ seed }), guard = 0, bought: string[] = [];
while (s.history.length < weeks && guard++ < weeks * P.week.maxStepsPerWeek) {
  const c = autoPick(s, choices(s)); if (!c) break;
  if (!['endWeek', 'assign', 'unassign'].includes(c.cmd.t)) bought.push(c.label.slice(0, 32));
  const r = step(s, c.cmd);
  if (r.state.history.length > s.history.length) {
    const ns = r.state, pr = ns.base.prestige;
    const pb = Object.entries(pr.sources).filter(([k]) => ns.base.buildings[k]).map(([k, v]) => { const b = ns.base.buildings[k]!; return `${k.slice(0, 6)}T${b.tier} ${b.jobs[0]?.workers.length ?? 0}/${b.jobs[0]?.slots ?? 0} ◆${Math.round(v)}`; });
    const unst = Object.values(ns.base.buildings).filter(b => (P as any) && ['Library', 'Garden', 'Museum', 'Armory', 'Salon', 'Zoo', 'Colosseum', 'Guild Hall'].includes(b.name) && !(pr.sources[b.name] > 0)).map(b => `${b.name.slice(0, 6)}(${b.jobs[0]?.workers.length}/${b.jobs[0]?.slots})`);
    console.log(`wk ${ns.history.length} mercs ${ns.roster.mercs.length} gold ${ns.gold} ◆ ${pr.held}/${prestigeInUse(ns)} r${rungsPaid(ns)} dim ${pr.entries.filter(e => e.eff < 1 - 1e-9 && !e.disabled).length} off ${pr.entries.filter(e => e.disabled).length} | ${pb.join(' ')} | 0◆: ${unst.join(' ')} | ${bought.filter(b => !/^(Send|Skip|Pick|Take)/.test(b)).join('; ')}`.slice(0, 600));
    bought = [];
  }
  s = r.state;
}
