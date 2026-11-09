import { playSeed, applySets } from '/home/irvan/airaider-night/v5/src/cli/bench';
import { rung } from '/home/irvan/airaider-night/v5/src/engine/index';
const [, , from = '9', to = '14', weeks = '16', sets = ''] = process.argv;
applySets(sets || undefined);
for (let seed = Number(from); seed <= Number(to); seed++) {
  const r = playSeed(seed, Number(weeks));
  console.log(`seed ${seed}`);
  console.log(' wk  held inuse bld res upg mer  lvAvg moAvg moLv walled  rungs quest');
  let prevRungs = 0;
  r.weeks.forEach((w, i) => {
    const l = w.log; let k = 0; while (rung(k).at <= l.prestigeHeld && k < 50) k++;
    console.log(` ${String(i+1).padStart(2)} ${String(l.prestigeHeld).padStart(5)} ${String(l.prestigeInUse).padStart(5)} ${String(l.buildings).padStart(3)} ${String(l.research).padStart(3)} ${String(l.upgrades).padStart(3)} ${String(l.mercs).padStart(3)}  ${(l.levelSum/l.mercs).toFixed(2)} ${l.moraleAvg.toFixed(1).padStart(5)} ${l.moraleLevelAvg.toFixed(1).padStart(4)} ${String(w.moraleWalled).padStart(4)}   ${k}  ${l.quest ? l.quest.difficulty+'/'+l.quest.outcome : '-'}`);
  });
}
