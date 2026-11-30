// Port the name data (E-0418, the source) into v5: the human races' real-name lists and the five non-human races' generator data.
// usage: node scripts/port-names.mjs   (from v5/; after `node scripts/build-lists.mjs` in the E-0418 folder, names-spec.md section 7)
// Writes src/engine/data/names/human.json ({ "<race>-<strand>-<kind>": [names] }) and generators.json (the build's lists/generators.json).
// Do not edit the JSON by hand: change the build in the experiment folder and rerun both.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';

const SRC = new URL('../../experiments/E-0418-character-names-engine-given-survey-and-proposal/lists/', import.meta.url).pathname;
const OUT = new URL('../src/engine/data/names/', import.meta.url).pathname;
const HUMAN = ['northern', 'western', 'eastern', 'southern'];
mkdirSync(OUT, { recursive: true });
const human = {};
for (const f of readdirSync(SRC).filter(f => f.endsWith('.json')).sort()) {
  const id = f.replace(/\.json$/, '');
  if (HUMAN.some(r => id.startsWith(r + '-'))) human[id] = JSON.parse(readFileSync(SRC + f, 'utf8'));
}
writeFileSync(OUT + 'human.json', JSON.stringify(human) + '\n');
const gen = JSON.parse(readFileSync(SRC + 'generators.json', 'utf8'));
writeFileSync(OUT + 'generators.json', JSON.stringify(gen) + '\n');
const n = Object.values(human).reduce((a, l) => a + l.length, 0);
console.log(`human lists ${Object.keys(human).length} (${n} names); generators for ${Object.keys(gen).join(', ')}`);
