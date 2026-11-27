// Per week: where the home hands work (building: count/WP), the squad size, and the T1 basic goods' stock.
import { choices, newGame, step } from '../../v5/src/engine/index';
import { autoPick } from '../../v5/src/cli/policy';
const seed = Number(process.argv[2]), from = Number(process.argv[3]), to = Number(process.argv[4]);
let s = newGame({ seed });
while (s.history.length < to) {
  const hist = s.history.length; const squad = s.quest.plan.squad.length;
  s = step(s, autoPick(s, choices(s))!.cmd).state;
  if (s.history.length > hist && s.history.at(-1)!.week >= from) {
    const h = s.history.at(-1)!, r = s.report!, by: Record<string, [number, number]> = {};
    for (const w of r.work) { const k = by[w.building] ??= [0, 0]; k[0]++; k[1] += w.wp; }
    const st = ['vegetables', 'water', 'wood', 'linen', 'herbs', 'clay'].map(g => `${g.slice(0, 3)} ${(s.stock[g] ?? 0).toFixed(1)}/${(r.used[g] ?? 0).toFixed(1)}`).join(' ');
    console.log(`w${h.week} m${h.mercs} q${h.quest ? 'y' : 'n'} g${h.gold} P${h.prestigeHeld}/${h.prestigeInUse} | ${Object.entries(by).map(([b, [n, wp]]) => `${b.replace(/ /g, '')}:${n}/${wp.toFixed(1)}`).join(' ')} | ${st}`);
  }
}
