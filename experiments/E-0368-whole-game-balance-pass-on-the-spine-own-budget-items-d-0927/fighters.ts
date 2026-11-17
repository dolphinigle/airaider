// E-0368: one seed's fighters over time (why seed 2's board odds read 4% from week 104): every 4 weeks the mercs, the fit fighters
// (a battle skill, under the injury cap), the squad cap, and each dismissal or hire with the merc's battle skills.
//   cd v5 && npx tsx ../experiments/E-0368-*/fighters.ts --seed 2 --weeks 120
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step } from '../../v5/src/engine/index';
import { autoPick } from '../../v5/src/cli/policy';
import type { GameState } from '../../v5/src/engine/types';
const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
const seed = Number(arg('seed', '2')), last = Number(arg('weeks', '120'));
let s: GameState = newGame({ seed }), guard = 0, wk = 0;
while (s.week <= last && guard++ < (last + 1) * P.week.maxStepsPerWeek) {
  const c = autoPick(s, choices(s));
  if (!c) break;
  if (c.cmd.t === 'dismiss' || c.cmd.t === 'hire') {
    const id = (c.cmd as { unit: string }).unit, m = [...s.roster.mercs, ...s.roster.met].find(x => x.id === id);
    console.log(`  wk ${s.week} ${c.cmd.t} ${m?.name} Lv${m?.level} battle ${m?.battle.map(b => b.skill).join('/') || '-'}`);
  }
  s = step(s, c.cmd).state;
  if (s.week !== wk && s.week % 4 === 0) { wk = s.week; const f = s.roster.mercs.filter(m => m.battle.length && m.injuries.length <= 1); console.log(`wk ${s.week} mercs ${s.roster.mercs.length} fighters ${f.length} (${f.map(m => `Lv${m.level}`).join(' ')}) gold ${Math.round(s.gold)}`); }
}
