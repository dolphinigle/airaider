// E-0357 item 4: every Unknown the Market shows on one seed, and what premiumBuys reads for it: kind, star, price against its sale
// value, gold past the goal's gold and premiumWeeks of wages, the room / manpower / pen / Materials checks, and whether it was bought.
//   npx tsx ../experiments/E-0357-*/tickets.ts --seed 1 [--weeks 120] [--set k=v,...]
import { P } from '../../v5/src/engine/params';
import { choices, newGame, step, wage, freeRooms, freePens, manpowerLimit, manpowerUsed, manpowerTake, ticketValue, unitStar } from '../../v5/src/engine/index';
import { applySets } from '../../v5/src/cli/bench';
import { autoPick, HABITS, wantedGoal, keepScore } from '../../v5/src/cli/policy';
import type { GameState } from '../../v5/src/engine/types';
const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i >= 0 ? process.argv[i + 1]! : d; };
applySets(arg('set', '') || undefined);
const weeks = Number(arg('weeks', '120')), seed = Number(arg('seed', '1'));
let s: GameState = newGame({ seed }), guard = 0;
const seen = new Map<string, string>(), bought = new Set<string>();
while (s.history.length < weeks && guard++ < weeks * P.week.maxStepsPerWeek) {
  const c = autoPick(s, choices(s)); if (!c) break;
  for (const w of s.quest.market) if (w.ticket && !seen.has(w.id)) {
    const t = w.ticket, wages = s.roster.mercs.reduce((a, m) => a + wage(m), 0), goal = wantedGoal(s)?.gold ?? 0;
    const past = s.gold - goal - HABITS.premiumWeeks * wages;
    const fits = manpowerUsed(s) + manpowerTake(t.kind === 'captive' ? 'thrall' : 'merc') <= manpowerLimit(s) + 1e-9;
    const weak = s.roster.mercs.filter(m => !(m.joined <= 1 && m.ticket === null)).map(m => keepScore(s, m)).sort((a, b) => a - b)[0];
    seen.set(w.id, `wk ${s.week} ${w.premium ? 'PREMIUM' : 'plain  '} ${t.kind.padEnd(8)} ${t.star ?? '-'}★ L${t.level} price ${w.price} (value ${Math.round(ticketValue(t))}) · gold ${s.gold} goal ${goal} 4wk wages ${4 * wages} past ${past} · rooms ${freeRooms(s)} mp ${manpowerUsed(s)}/${manpowerLimit(s)} fits ${fits} · pens ${freePens(s)} mats ${s.roster.materials.length} · weakest keep ${weak?.toFixed(1) ?? '-'} vs ${(1.5 + 3 * (t.star ?? 1) - HABITS.replaceMargin).toFixed(1)}`);
  }
  if (c.cmd.t === 'buyWare') { const id = c.cmd.ware; if (s.quest.market.find(x => x.id === id)?.ticket) bought.add(id); }
  s = step(s, c.cmd).state;
}
for (const [id, line] of seen) console.log(`${bought.has(id) ? 'BOUGHT' : '  -   '} ${line}`);
void unitStar;
