// E-0355: the Thrall masters week by week on one seed: thralls, captives in the pens, the Torture Chamber's tier and master places,
// mercs who can master (Intimidation) and where they are, masters at work last week, what the week's picks did with captives.
//   npx tsx ../experiments/E-0357-*/masters.ts --seed 5 [--weeks 60] [--set k=v,...]
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step } from '../../v5/src/engine/index';
import { JOBS } from '../../v5/src/engine/data';
import { canWork } from '../../v5/src/engine/base/rules';
import { applySets } from '../../v5/src/cli/bench';
import { autoPick } from '../../v5/src/cli/policy';
import type { GameState } from '../../v5/src/engine/types';
const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined);
const weeks = Number(arg('weeks', '60')), seed = Number(arg('seed', '5'));
let s: GameState = newGame({ seed }), guard = 0, acts: string[] = [];
const T = 'Torture Chamber';
const where = (st: GameState, id: string): string => { for (const b of Object.values(st.base.buildings)) for (const [k, j] of b.jobs.entries()) if (j.workers.includes(id)) return `${b.name}#${k}`; return st.quest.plan.squad.includes(id) ? 'squad' : 'idle'; };
while (s.history.length < weeks && guard++ < weeks * P.week.maxStepsPerWeek) {
  const c = autoPick(s, choices(s)); if (!c) break;
  if (['enthrall', 'keep', 'sell'].includes(c.cmd.t) || /Torture|Captive Quarters|Inn: Wanted/.test(c.label)) acts.push(c.label.slice(0, 50));
  if (c.cmd.t === 'endWeek') {
    const b = s.base.buildings[T], j = JOBS[T]?.[0];
    const can = j ? s.roster.mercs.filter(m => canWork(m, j)) : [];
    console.log(`wk ${s.week} thralls ${s.roster.thralls.length} pens ${s.roster.pens.length} · TC ${b ? `T${b.tier} places ${b.jobs[0]?.slots} workers ${b.jobs[0]?.workers.length}` : '-'} · can master ${can.map(m => `${m.name}@${where(s, m.id)}`).join(', ') || 'none'} · masters last wk ${s.base.masters ?? 0} | ${acts.join('; ')}`);
    acts = [];
  }
  s = step(s, c.cmd).state;
}
