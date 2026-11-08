import { awayIds, choices, newGame, step } from '/home/irvan/airaider-night/v5/src/engine';
import { autoPick } from '/home/irvan/airaider-night/v5/src/cli/policy';
const from = Number(process.argv[2] ?? 1), to = Number(process.argv[3] ?? 20);
let tot = 0, badSeeds: number[] = [];
for (let seed = from; seed <= to; seed++) {
  let s = newGame({ seed }), guard = 0, waterBy: number | null = null; const bare: number[] = [], dry: number[] = [];
  while (s.week <= 10 && guard++ < 6000) {
    const c = autoPick(s, choices(s))!;
    if (waterBy == null && c.cmd.t === 'endWeek') {
      if (!s.base.buildings['Work Yard']!.jobs[0]!.workers.some(w => !awayIds(s).includes(w))) bare.push(s.week);
      if ((s.stock.wood ?? 0) < 1) dry.push(s.week);
    }
    s = step(s, c.cmd).state;
    if (waterBy == null && s.base.buildings['Work Yard']?.nodes['yield:water']) waterBy = s.week;
  }
  const thirst = s.roster.fallen.filter(f => f.cause === 'thirst').length, hunger = s.roster.fallen.filter(f => f.cause === 'hunger').length;
  tot += thirst + hunger;
  if (bare.length || dry.length || thirst || hunger || (waterBy ?? 99) > 6) { badSeeds.push(seed); console.log(`seed ${seed}: water wk ${waterBy} bare ${bare} dry ${dry} thirst ${thirst} hunger ${hunger} mercs ${s.roster.mercs.map(m => `${m.name}:${Object.entries(m.skills).filter(([,v]) => v!.star>1).map(([k,v])=>k+v!.star).join('/')}`).join(' | ')}`); }
}
console.log('bad', badSeeds.length, 'of', to - from + 1, 'leaves', tot);
