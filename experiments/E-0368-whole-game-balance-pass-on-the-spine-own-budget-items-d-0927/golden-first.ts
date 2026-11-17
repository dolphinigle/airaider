// E-0368 (copied from E-0363): the first snapshot each WP golden seed differs at, against test/wp-golden.json (run from v5/: npx tsx ../experiments/E-0368-*/golden-first.ts).
import { readFileSync } from 'node:fs';
import { KINDS, hashOf, playGolden } from '../../v5/test/wp-golden-gen';
const golden = JSON.parse(readFileSync('../v5/test/wp-golden.json', 'utf8'));
for (const seed of Object.keys(golden.seeds)) {
  const want = golden.seeds[seed], { snaps, stuck } = playGolden(Number(seed), golden.meta.weeks);
  let first = 'none';
  outer: for (const [w, rec] of Object.entries<any>(want.weeks)) for (const k of KINDS) { const got = snaps[Number(w)]?.[k]; if (!got || hashOf(got) !== rec.hash[k]) { first = `week ${w} ${k}`; break outer; } }
  console.log(`seed ${seed}: first differs ${first}; stuck ${JSON.stringify(stuck)} (golden ${JSON.stringify(want.stuck)})`);
}
