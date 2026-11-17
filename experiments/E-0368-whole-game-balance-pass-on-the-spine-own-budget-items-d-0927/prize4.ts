// E-0368 (the designer: a 4★ recruit ticket on the ladder): the first rung whose prize is a 4★ recruit, and the week each game paid it
// (rungsPaid counts rungs 0..k, so rung k is paid when the dump's r reaches k + 1).   cd v5 && npx tsx ../experiments/E-0368-*/prize4.ts raw/<label>-<n>-<w> ...
import { readFileSync } from 'node:fs';
import { rung } from '../../v5/src/engine/base/ladder';
const k4 = Array.from({ length: 200 }, (_, k) => k).find(k => { const x = rung(k); return x.prize && x.kind === 'recruit' && x.star >= 4; })!;
console.log(`first 4★ prize recruit: rung ${k4} (prize recruits at ${Array.from({ length: 60 }, (_, k) => k).filter(k => rung(k).prize && rung(k).kind === 'recruit').map(k => `${k} ${rung(k).star}★`).join(', ')})`);
for (const f of process.argv.slice(2)) {
  const runs = JSON.parse(readFileSync(`${f}.json`, 'utf8')) as { seed: number; weeks: { w: number; r: number }[] }[];
  console.log(`${f.split('/').pop()}: ${runs.map(r => `s${r.seed} ${r.weeks.find(w => w.r >= k4 + 1)?.w ?? `- (rungs ${r.weeks.at(-1)!.r})`}`).join(' · ')}`);
}
