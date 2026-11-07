import { playSeed, applySets } from '/home/irvan/airaider-night/v5/src/cli/bench';
import { rung } from '/home/irvan/airaider-night/v5/src/engine/index';
const [, , seeds = '12', weeks = '24', sets = ''] = process.argv;
applySets(sets || undefined);
const rows: number[][] = [];
const lv: number[][] = []; const wal: number[] = []; const ml: number[][] = []; const hs: number[][] = [];
for (let seed = 1; seed <= Number(seeds); seed++) {
  const r = playSeed(seed, Number(weeks));
  let mx = 0; const at: number[] = [];
  r.weeks.forEach((w, i) => { mx = Math.max(mx, w.log.prestigeHeld); for (let k = at.length; k < 12; k++) { if (mx >= rung(k).at) at.push(i + 1); else break; } });
  while (at.length < 8) at.push(99);
  rows.push(at); console.log(`seed ${seed}: rung weeks`, at.slice(0, 10).join(' '), '| held@5/10/20', [5,10,20].map(w => r.weeks[w-1]?.log.prestigeHeld).join('/'), 'meanLv@10', (r.weeks[9].log.levelSum / r.weeks[9].log.mercs).toFixed(2), 'walled@10', r.weeks[9].moraleWalled, 'MoLv@10', r.weeks[9].log.moraleLevelAvg.toFixed(1));
  wal.push(r.weeks.reduce((a, w) => a + w.moraleWalled / Math.max(1, w.log.mercs), 0) / r.weeks.length); ml.push([5,10,20].map(w => r.weeks[w-1]?.log.moraleAvg ?? 0)); hs.push([5,10,20].map(w => r.weeks[w-1]?.log.prestigeHeld ?? 0));
  lv.push([r.weeks[4].log.levelSum / r.weeks[4].log.mercs, r.weeks[9].log.levelSum / r.weeks[9].log.mercs, r.weeks[19]?.log.levelSum / r.weeks[19].log.mercs]);
}
const med = (xs: number[]) => xs.sort((a, b) => a - b)[Math.floor(xs.length / 2)];
console.log('median rung weeks', [0,1,2,3,4,5,6,7].map(k => med(rows.map(r => r[k]!))).join(' '));
console.log('mean level wk5/10/20', [0,1,2].map(i => (lv.reduce((a, x) => a + x[i]!, 0) / lv.length).toFixed(2)).join(' '));

console.log('walled share mean', (wal.reduce((a,b)=>a+b,0)/wal.length*100).toFixed(1)+'%', '| mean Morale wk5/10/20', [0,1,2].map(i => (ml.reduce((a, x) => a + x[i]!, 0) / ml.length).toFixed(1)).join('/'), '| held', [0,1,2].map(i => med(hs.map(x => x[i]!))).join('/'));
