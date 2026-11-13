import { isDeepStrictEqual } from 'node:util';
import { choices, newGame, step } from '/home/irvan/airaider-bench/v5/src/engine/index';
import { clone } from '/home/irvan/airaider-bench/v5/src/engine/util';
import { autoPick } from '/home/irvan/airaider-bench/v5/src/cli/policy';
const seeds = process.argv.slice(2).map(Number);
let n = 0, bad = 0;
const odd = { a: undefined, b: [1, undefined, () => 1, NaN, -0, Infinity], c: -0, d: { e: null, 2: 'x', 1: 'y', z: Symbol('q') } };
if (JSON.stringify(clone(odd)) !== JSON.stringify(JSON.parse(JSON.stringify(odd))) || !isDeepStrictEqual(clone(odd), JSON.parse(JSON.stringify(odd)))) { console.log('odd mismatch', clone(odd)); bad++; }
for (const seed of seeds) {
  let s = newGame({ seed });
  while (s.history.length < 25) {
    if (n % 3 === 0) { const a = clone(s), b = JSON.parse(JSON.stringify(s)); n++; if (!isDeepStrictEqual(a, b) || JSON.stringify(a) !== JSON.stringify(b) || Object.keys(a).join() !== Object.keys(b).join()) { bad++; console.log('mismatch week', s.week); } } else n++;
    const cs = choices(s), c = autoPick(s, cs)!; s = step(s, c.cmd).state;
  }
}
console.log(`checked ${Math.ceil(n / 3)} states, ${bad} mismatches`);
