// D-1211, D-1212, D-1216 (docs/design/unit-art.md section 2): the unit art game data, built from E-0354's art tables.
// Writes src/engine/data/art-deal.json: per '<tableRace>-<gender>' table (catfolk is "catkin" there), the recruit deal's inputs:
// body quota counts, the 45 rows' [height cm, body], the Short and Tall cutoffs (9th lowest, 9th highest: the bottom and top fifth),
// min and max cm, the furry share and the hunk count (D-0838's bulge share for hunks).
// Run from anywhere: node v5/tools/unit-art-data.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const SRC = here('../../experiments/E-0354-unit-art-table-v4-the-four-human-races-replace-the-human-row/');
const OUT = here('../src/engine/data/art-deal.json');
const RACES = ['northerner', 'westerner', 'easterner', 'southerner', 'elf', 'orc', 'catkin', 'wolfkin', 'dragonkin'];
const FIFTH = 9; // 45 rows a table: the 9th from either end closes the bottom or top fifth

const quotas = JSON.parse(readFileSync(`${SRC}quotas-v4.json`, 'utf8')).tables;
const out = {};
for (const race of RACES) for (const gender of ['man', 'woman']) {
  const key = `${race}-${gender}`, rows = JSON.parse(readFileSync(`${SRC}table/${key}.json`, 'utf8'));
  const body = Object.fromEntries(Object.entries(quotas[key].body).filter(([, n]) => n > 0));
  const heights = rows.map(r => [r.height_cm, r.body]), cm = heights.map(h => h[0]).sort((a, b) => a - b);
  if (rows.length !== 45 || cm.some(x => !Number.isInteger(x))) throw new Error(`${key}: expected 45 rows with whole cm`);
  out[key] = {
    body, heights, shortCm: cm[FIFTH - 1], tallCm: cm[cm.length - FIFTH], minCm: cm[0], maxCm: cm.at(-1),
    furry: Math.round((rows.filter(r => r.furry === 'furry').length / rows.length) * 1000) / 1000, hunks: body.hunk ?? 0,
  };
}
writeFileSync(OUT, `{\n${Object.entries(out).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`); // one table a line
console.log(`wrote ${Object.keys(out).length} tables to ${OUT}`);
