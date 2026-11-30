// Count Fort of Chains' part tables (the names it builds from a prefix and a suffix) in a local clone; prints examples.
// usage: node scripts/foc-parts.mjs <path to fort-of-chains clone>
import { readFileSync, readdirSync } from 'node:fs';
const dir = process.argv[2] + '/src/scripts/names/';
let seed = 5; const rnd = n => { seed = seed * 16807 % 2147483647; return seed % n; };
for (const f of readdirSync(dir).filter(f => f.startsWith('_'))) {
  const t = readFileSync(dir + f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const arrs = [...t.matchAll(/(?:const|let)\s+(\w+)\s*=\s*\[([\s\S]*?)\]/g)].map(m => [m[1], [...m[2].matchAll(/["']([^"'\n]*)["']/g)].map(x => x[1])]);
  if (arrs.length < 2) continue; // a whole-name list, not parts
  const ex = []; for (let i = 0; i < 5; i++) ex.push(arrs.map(([, a]) => a[rnd(a.length)]).join(''));
  console.log(f.padEnd(34), arrs.map(([n, a]) => `${n} ${a.length}`).join(' x '), '| e.g.', ex.join(', '));
}
