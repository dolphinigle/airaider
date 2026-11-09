import { newGame, step, choices } from '/home/irvan/airaider-night/v5/src/engine/index';
import { autoPick } from '/home/irvan/airaider-night/v5/src/cli/policy';
import { applySets } from '/home/irvan/airaider-night/v5/src/cli/bench';
const [, , seed = '9', weeks = '10', sets = ''] = process.argv;
applySets(sets || undefined);
let s = newGame({ seed: Number(seed) });
let guard = 0;
while (s.history.length < Number(weeks)) {
  const c = autoPick(s, choices(s))!;
  if (c.id === 'end' && s.phase === 'plan') {
    const nm = (id: string) => s.roster.mercs.find(m => m.id === id)?.name.split(' ')[0];
    const jobs = Object.entries(s.base.buildings).filter(([, b]) => b.jobs.length).map(([n, b]) => `${n}:${b.jobs.flatMap(j => j.workers.map(nm)).join('+') || '-'}`).join(' ');
    console.log(`wk ${s.week} squad ${s.quest.plan.squad.map(nm).join('+') || '-'} | ${jobs} | stock ${Object.entries(s.stock).map(([g, n]) => g + Math.round(n as number)).join(',')} | gold ${s.gold}`);
  }
  const r = step(s, c.cmd); s = r.state;
  if (++guard > 5000) break;
}
console.log('morale', s.roster.mercs.map(m => m.morale).join(' '));
