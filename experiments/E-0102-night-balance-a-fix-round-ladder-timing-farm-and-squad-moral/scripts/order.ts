import { newGame, step, choices } from '/home/irvan/airaider-night/v5/src/engine/index';
import { autoPick, } from '/home/irvan/airaider-night/v5/src/cli/policy';
import { applySets } from '/home/irvan/airaider-night/v5/src/cli/bench';
const [, , from = '1', to = '12', weeks = '10', sets = ''] = process.argv;
applySets(sets || undefined);
for (let seed = Number(from); seed <= Number(to); seed++) {
  let s = newGame({ seed }); let guard = 0; const seen = new Set(Object.keys(s.base.buildings)); const out: string[] = [];
  while (s.history.length < Number(weeks) && guard++ < 8000) {
    const c = autoPick(s, choices(s))!; const w = s.week; s = step(s, c.cmd).state;
    for (const b of Object.keys(s.base.buildings)) if (!seen.has(b)) { seen.add(b); out.push(`${b}@${w}`); }
  }
  console.log(`seed ${seed}: ${out.join(' ')}`);
}
