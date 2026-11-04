// Offline seed finder. Use the engine's founder roll, then verify every match with full newGame.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { artKey, attr, newGame, P, power } from '../../v5/src/engine/index';
import { newMerc, newRoster } from '../../v5/src/engine/roster/index';
import { seedRng } from '../../v5/src/engine/rng';
import type { GameState, Merc } from '../../v5/src/engine/types';

const matches = (m: Merc) => m.star === 4
  && m.traits.some(t => t.kind === 'race' && t.name === 'wolfkin')
  && m.traits.some(t => t.kind === 'gender' && t.name === 'man')
  && m.traits.some(t => t.name === 'Strong')
  && artKey(m) === 'wolfkin-man/two-handed';

const previous = new Set<number>([
  ...JSON.parse(readFileSync(new URL('../E-0049-v5-starter-seed-search-strong-wolfkin-two-handed-founder/samples/seeds.json', import.meta.url), 'utf8')).results,
  ...JSON.parse(readFileSync(new URL('../E-0059-v5-fewer-rolled-skill-slots-with-rare-extremes/samples/seeds.json', import.meta.url), 'utf8')).results,
].map((row: { seed: number }) => row.seed));
const startSeed = 113944;
const results: unknown[] = [];
let seed = 0;
for (seed = startSeed; seed <= 2_000_000 && results.length < 10; seed++) {
  if (previous.has(seed)) continue;
  // newGame draws no RNG before starters; these are all state fields newMerc reads.
  const initial = { seed, rng: seedRng(seed), week: 1, nextId: 1, roster: newRoster() } as GameState;
  const candidate = newMerc(initial, { star: P.start.founderStar, battle: P.start.founderBattle });
  if (!matches(candidate)) continue;
  const state = newGame({ seed });
  const merc = state.roster.mercs[0]!;
  assert(matches(merc), `Seed ${seed} failed the full newGame check`);
  assert.deepEqual(merc.attrs, candidate.attrs);
  assert.deepEqual(merc.traits, candidate.traits);
  assert.deepEqual(merc.battle, candidate.battle);
  const row = {
    seed, name: merc.name, star: merc.star, art: artKey(merc),
    attrs: Object.fromEntries(Object.keys(merc.attrs).map(a => [a, attr(merc, a as keyof Merc['attrs'])])),
    hp: merc.hp, power: power(state, merc),
    skills: Object.fromEntries(Object.entries(merc.skills).map(([k, v]) => [k, v!.star])),
    battle: merc.battle, traits: merc.traits,
    companions: state.roster.mercs.slice(1).map(m => ({ name: m.name, art: artKey(m), battle: m.battle.map(b => b.skill) })),
  };
  results.push(row);
  console.log(JSON.stringify({ seed, twoHanded: row.skills['Two-handed'], STR: row.attrs.STR, otherBattle: merc.battle.find(b => b.skill !== 'Two-handed')!.skill }));
}
assert.equal(results.length, 10, `Only ${results.length} matches through seed ${seed - 1}`);
const samples = new URL('./samples/', import.meta.url);
mkdirSync(samples, { recursive: true });
writeFileSync(new URL('seeds.json', samples), JSON.stringify({ startSeed, lastSeed: seed - 1, seedsChecked: seed - startSeed, results }, null, 2) + '\n');
console.log(`Verified ${results.length} seeds; checked range ${startSeed}–${seed - 1}. Saved ${fileURLToPath(samples)}seeds.json`);
