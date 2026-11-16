// E-0355: who forges. Plays one seed; at each End week with a Material on the Forge prints the ordered Type, the Forger and the level
// it works at, the Forge's work against the need, and the best unit for that Type with where it works. Run from v5/:
//   npx tsx ../experiments/E-0357-*/forger.ts --seed 1 [--weeks 60] [--set k=v,...]
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step, bestForger, forgerOf, forgeWork, normDraft, forgePreview } from '../../v5/src/engine/index';
import { applySets } from '../../v5/src/cli/bench';
import { autoPick } from '../../v5/src/cli/policy';
import type { GameState } from '../../v5/src/engine/types';
const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined);
const weeks = Number(arg('weeks', '60')), seed = Number(arg('seed', '1'));
let s: GameState = newGame({ seed }), guard = 0;
const jobOf = (st: GameState, id: string): string => { for (const b of Object.values(st.base.buildings)) for (const [k, j] of b.jobs.entries()) if (j.workers.includes(id)) return `${b.name}#${k}`; return st.quest.plan.squad.includes(id) ? 'squad' : 'idle'; };
while (s.history.length < weeks && guard++ < weeks * P.week.maxStepsPerWeek) {
  const c = autoPick(s, choices(s)); if (!c) break;
  if (c.cmd.t === 'endWeek') {
    const d = normDraft(s, s.roster.draft);
    if (d) {
      const p = forgePreview(s, d), f = forgerOf(s), w = forgeWork(s, d.type), b = bestForger(s, d.type);
      console.log(`wk ${s.week} type ${d.type} skill ${d.skill ?? '-'} · forger ${f?.name ?? '-'} (${f?.thrall ? 'thrall' : 'merc'}) at ${w.forger.skill ?? '-'} L${w.forger.level} work ${w.work.toFixed(2)} (Forge T${s.base.buildings.Forge?.tier ?? "-"}, base ${w.base.toFixed(2)}) vs need ${p?.need ?? '-'} · best for ${d.type}: ${b.name ?? '-'} ${b.skill ?? '-'} L${b.level} works ${b.unit ? jobOf(s, b.unit) : '-'}`);
    }
  }
  s = step(s, c.cmd).state;
}
