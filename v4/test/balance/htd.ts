// Hits-to-down (D-0213 / D-0217): a generated merc's mean max HP and CON over N mercs per level, vs the foe's standard hit.
//   npx tsx test/balance/htd.ts [--n 400] [--levels 1,3,5,8,10]
import './set';
import { generateMerc } from '../../src/engine/data/mercgen';
import { foeHit } from '../../src/engine/data/foes';
import { expectedCon } from '../../src/engine/data/hp';
import { seedRng } from '../../src/engine/rng';

const arg = (k: string, d: string): string => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1]! : d; };
const N = Number(arg('n', '400')), LV = arg('levels', '1,2,3,4,5,6,7,8,9,10').split(',').map(Number);
console.log('| level | mean CON | expected CON | mean merc HP | foe hit | hits-to-down |');
console.log('|---|---|---|---|---|---|');
for (const L of LV) {
  const r = seedRng(9000 + L);
  let hp = 0, con = 0;
  for (let i = 0; i < N; i++) { const { unit } = generateMerc(r, { id: `m${i}`, level: L }); hp += unit.maxHp; con += unit.stats!.CON; }
  hp /= N; con /= N;
  console.log(`| ${L} | ${con.toFixed(2)} | ${expectedCon(L).toFixed(2)} | ${hp.toFixed(1)} | ${foeHit(L).toFixed(2)} | ${(hp / foeHit(L)).toFixed(2)} |`);
}
