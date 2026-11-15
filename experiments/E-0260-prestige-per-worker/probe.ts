// E-0260: per Prestige building at chosen week-ends: its ◆ parts (tier, work, bonus), its work points (wp), its places, its tier, workers.
// Run from v5/: npx tsx ../experiments/E-0260-*/probe.ts --seeds 1,2,3 --weeks 2,3,5,10,20,40,60,120 [--set k=v]
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step } from '../../v5/src/engine/index';
import { applySets } from '../../v5/src/cli/bench';
import { autoPick } from '../../v5/src/cli/policy';
import { rungsPaid } from '../../v5/src/engine/base';
import type { GameState } from '../../v5/src/engine/types';
const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined);
const at = arg('weeks', '2,3,5,10,20,40,60,120').split(',').map(Number), last = Math.max(...at);
for (const seed of arg('seeds', '1,2,3').split(',').map(Number)) {
  let s: GameState = newGame({ seed }), guard = 0;
  while (s.history.length < last && guard++ < last * P.week.maxStepsPerWeek) {
    const c = autoPick(s, choices(s)); if (!c) break;
    const r = step(s, c.cmd);
    if (r.state.history.length > s.history.length && at.includes(r.state.history.length)) {
      const ns = r.state, d = ns.base.prestige.sourceDetails ?? {};
      const rows = Object.entries(ns.base.prestige.sources).filter(([k]) => ns.base.buildings[k]).map(([k, v]) => {
        const b = ns.base.buildings[k]!, w = ns.base.wp[k], parts = Object.fromEntries((d[k] ?? []).map(x => [x.id, x.amount.toFixed(1)]));
        return `${k} T${b.tier} ${b.jobs[0]?.workers.length ?? 0}/${b.jobs[0]?.slots ?? 0} wp ${(w?.wp ?? 0).toFixed(2)} work ${(w?.work ?? 0).toFixed(2)} ◆${v} [${Object.entries(parts).map(([a, x]) => `${a} ${x}`).join(' ')}]`;
      });
      console.log(`s${seed} wk ${ns.history.length} held ${ns.base.prestige.held} rungs ${rungsPaid(ns)} | ${rows.join(' | ')}`);
    }
    s = r.state;
  }
}
