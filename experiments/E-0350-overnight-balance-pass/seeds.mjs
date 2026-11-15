// E-0290: per-seed lines from a bench text report: Morale-walled, left over Food/Drink, weeks out of each ration good, unhealed and no-medicine weeks, piles, goal short of gold.
// node seeds.mjs label=b120.txt ...
import { readFileSync } from 'node:fs';
for (const a of process.argv.slice(2)) {
  const [label, f] = a.split('='), t = readFileSync(f, 'utf8');
  console.log(label);
  for (const m of t.matchAll(/^seed (\d+): 120 wk[\s\S]*?Morale-walled (\d+)% of mercs \(fighters (\d+)%\), longest (\d+) wk · piles: gold (\d+) wk[\s\S]*?left over Food (\d+), Drink (\d+)[^·]*· weeks out: ([^·]+)· no medicine (\d+) wk · unhealed (\d+) wk/gm))
    console.log(`  seed ${m[1]}: walled ${m[2]}% (fighters ${m[3]}%, longest ${m[4]}) · gold pile ${m[5]} wk · left Food ${m[6]} Drink ${m[7]} · out: ${m[8].trim()} · no medicine ${m[9]} · unhealed ${m[10]}`);
  for (const m of t.matchAll(/^seed (\d+): gold walls.*goal short of gold (\d+)%/gm)) process.stdout.write(`  gold-short s${m[1]} ${m[2]}%`);
  console.log();
}
