// E-0362: where the hands work. At chosen weeks on one seed: the units on each building's Jobs (the week as planned), Prestige held / in use
// and each Prestige source, the tier of every building.   cd v5 && npx tsx ../experiments/E-0362-*/staff.ts --seed 1 --weeks 30,45,60 [--set k=v]
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step } from '../../v5/src/engine/index';
import { applySets } from '../../v5/src/cli/bench';
import { autoPick, desiredJobs } from '../../v5/src/cli/policy';
import type { GameState } from '../../v5/src/engine/types';
const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined);
const at = arg('weeks', '30,45,60').split(',').map(Number), seed = Number(arg('seed', '1')), last = Math.max(...at);
let s: GameState = newGame({ seed }), guard = 0;
while (s.history.length < last && guard++ < last * P.week.maxStepsPerWeek) {
  const c = autoPick(s, choices(s)); if (!c) break;
  if (c.cmd.t === 'endWeek' && at.includes(s.week)) {
    const j = desiredJobs(s), by = new Map<string, number>();
    for (const k of j.want.values()) { const b = k.split('#')[0]!; by.set(b, (by.get(b) ?? 0) + 1); }
    const pr = s.base.prestige, inUse = pr.entries.reduce((a, e) => a + (e.disabled ? 0 : e.cost), 0);
    console.log(`wk ${s.week}: mercs ${s.roster.mercs.length} thralls ${s.roster.thralls.length} · Prestige held ${pr.held} in use ${inUse} · sources ${Object.entries(pr.sources).filter(([, v]) => v).map(([b, v]) => `${b} ${Math.round(v)}`).join(', ')}\n  jobs: ${[...by].sort((a, b) => b[1] - a[1]).map(([b, n]) => `${b} ${n}`).join(', ')} · spare ${j.spare}\n  tiers: ${Object.values(s.base.buildings).map(b => `${b.name} ${b.tier}`).join(', ')}`);
  }
  s = step(s, c.cmd).state;
}
