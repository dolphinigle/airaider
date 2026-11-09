// E-0143: the opening, week by week: Prestige held and its sources, the rung, gold, wood, Morale, and what the auto-player bought.
// npx tsx probe.ts <seed> <weeks> [--set a.b=c,...]   (run from v5/)
import { P, choices, newGame, rungsPaid, step } from '../../v5/src/engine/index';
import { autoPick } from '../../v5/src/cli/policy';
import { applySets } from '../../v5/src/cli/bench';

const seed = Number(process.argv[2] ?? 1), weeks = Number(process.argv[3] ?? 12);
const si = process.argv.indexOf('--set');
if (si > 0) applySets(process.argv[si + 1]);
let s = newGame({ seed });
let bought: string[] = [];
while (s.history.length < weeks) {
  const c = autoPick(s, choices(s));
  if (!c) break;
  const hist = s.history.length;
  const r = step(s, c.cmd);
  if (['buy', 'build', 'research', 'buyWare', 'hire', 'dismiss'].includes(c.cmd.t)) bought.push(c.label ?? c.id);
  s = r.state;
  if (s.history.length > hist) {
    const l = s.history.at(-1)!;
    const src = Object.entries(s.base.prestige.sources).filter(([, v]) => v).map(([k, v]) => `${k} ${Math.round(v)}`).join(',');
    console.log(`s${seed} wk ${l.week}: Pr ${l.prestigeHeld}/${l.prestigeInUse} (${src}) rungs ${rungsPaid(s)} · gold ${l.gold} wood ${Math.round((s.stock.wood ?? 0) * 10) / 10} · mercs ${l.mercs} Mo ${Math.round(l.moraleAvg * 10) / 10} MoLv ${Math.round(l.moraleLevelAvg * 10) / 10} lvMax ${l.levelMax} · bldg ${Object.keys(s.base.buildings).join('/')} · ${bought.join('; ')}`);
    bought = [];
  }
}
void P;
