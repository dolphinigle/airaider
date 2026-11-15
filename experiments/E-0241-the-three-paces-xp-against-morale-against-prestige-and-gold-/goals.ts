// E-0241: what the auto-player wants at a week: each merc's unmet needs and Morale, and its top candidates with score and what each lacks.
// Run from v5/: npx tsx ../experiments/E-0241-*/goals.ts --seed 4 --weeks 20,25 [--set k=v]
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step } from '../../v5/src/engine/index';
import { applySets } from '../../v5/src/cli/bench';
import { autoPick, candidates, wantedGoal } from '../../v5/src/cli/policy';
import type { GameState } from '../../v5/src/engine/types';
const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined);
const at = arg('weeks', '20').split(',').map(Number), seed = Number(arg('seed', '4')), last = Math.max(...at);
let s: GameState = newGame({ seed }), guard = 0;
while (s.history.length < last && guard++ < last * P.week.maxStepsPerWeek) {
  const c = autoPick(s, choices(s)); if (!c) break;
  const r = step(s, c.cmd);
  if (r.state.history.length > s.history.length && at.includes(r.state.history.length)) {
    const ns = r.state;
    console.log(`\n== seed ${seed} after week ${ns.history.length}: gold ${ns.gold}, Prestige ${ns.base.prestige.held}; goal: ${wantedGoal(ns)?.label} (short ${wantedGoal(ns)?.short.join('+')})`);
    for (const m of ns.roster.mercs) console.log(`  ${m.name.padEnd(16)} Lv ${m.level} Mo ${m.morale} unmet [${(m.unmet ?? []).join(',')}] needs ${JSON.stringify(m.needs)} traits ${m.traits.map(t => t.name).join(',')}`);
    for (const c of candidates(ns).slice(0, 18)) console.log(`  ${String(Math.round(c.score)).padStart(4)} ${c.kind} ${c.label.slice(0, 60).padEnd(60)} ◆${c.prestige} g${c.gold} wp${Math.round(c.wp)} [${c.materials.join(',')}] short [${c.short.join(',')}]`);
  }
  s = r.state;
}
