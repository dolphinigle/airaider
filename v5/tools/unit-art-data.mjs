// D-1211, D-1212, D-1216 (docs/design/unit-redraw.md section 2): the unit art game data, built from E-0354's art tables.
// Writes src/engine/data/art-deal.json: per '<tableRace>-<gender>' table (catfolk is "catkin" there), the recruit deal's inputs:
// body quota counts, the 45 rows' [height cm, body], the Short and Tall cutoffs (9th lowest, 9th highest: the bottom and top fifth),
// min and max cm, the furry share and the hunk count (D-0838's bulge share for hunks).
// D-1215: also the regenerate's pools (server and CLI only, never the web bundle): src/unitart/data/pools.json, the 18 tables' rows
// trimmed to what the suggestion deal reads, by table; src/unitart/data/poses.json, E-0429's pose archetypes without _about.
// Run from anywhere: node v5/tools/unit-art-data.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const SRC = here('../../experiments/E-0354-unit-art-table-v4-the-four-human-races-replace-the-human-row/');
const OUT = here('../src/engine/data/art-deal.json');
const POSES = here('../../experiments/E-0429-merc-look-suggested-ai-picked-pose-archetypes-trial/pose-archetypes.json');
const POOL_OUT = here('../src/unitart/data/pools.json'), POSES_OUT = here('../src/unitart/data/poses.json');
const POOL_FIELDS = ['key', 'name', 'body', 'height_cm', 'furry', 'bulge', 'archetype_family', 'twist', 'clothing', 'clothing_family', 'clothing_subtype', 'dress', 'colors', 'gear'];
const RACES = ['northerner', 'westerner', 'easterner', 'southerner', 'elf', 'orc', 'catkin', 'wolfkin', 'dragonkin'];
const FIFTH = 9; // 45 rows a table: the 9th from either end closes the bottom or top fifth

const quotas = JSON.parse(readFileSync(`${SRC}quotas-v4.json`, 'utf8')).tables;
const out = {}, pools = {};
for (const race of RACES) for (const gender of ['man', 'woman']) {
  const key = `${race}-${gender}`, rows = JSON.parse(readFileSync(`${SRC}table/${key}.json`, 'utf8'));
  const body = Object.fromEntries(Object.entries(quotas[key].body).filter(([, n]) => n > 0));
  const heights = rows.map(r => [r.height_cm, r.body]), cm = heights.map(h => h[0]).sort((a, b) => a - b);
  if (rows.length !== 45 || cm.some(x => !Number.isInteger(x))) throw new Error(`${key}: expected 45 rows with whole cm`);
  // D-1103 point 1008: each row's written look from its spec (the body text and the face: fur or skin, markings, hair, eyes), as the
  // writer's appearance ideas
  const specs = JSON.parse(readFileSync(`${SRC}specs/${key}.json`, 'utf8'));
  pools[key] = rows.map(r => ({ ...Object.fromEntries(POOL_FIELDS.filter(f => r[f] !== undefined && r[f] !== '').map(f => [f, r[f]])),
    ...(specs[r.key]?.body ? { body_text: specs[r.key].body } : {}), ...(specs[r.key]?.face ? { face: specs[r.key].face } : {}) }));
  if (pools[key].some(x => !x.body_text || !x.face)) throw new Error(`${key}: a row without its spec's body or face`);
  out[key] = {
    body, heights, shortCm: cm[FIFTH - 1], tallCm: cm[cm.length - FIFTH], minCm: cm[0], maxCm: cm.at(-1),
    furry: Math.round((rows.filter(r => r.furry === 'furry').length / rows.length) * 1000) / 1000, hunks: body.hunk ?? 0,
  };
}
writeFileSync(OUT, `{\n${Object.entries(out).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`); // one table a line
console.log(`wrote ${Object.keys(out).length} tables to ${OUT}`);
mkdirSync(dirname(POOL_OUT), { recursive: true });
writeFileSync(POOL_OUT, `{\n${Object.entries(pools).map(([k, rows]) => ` ${JSON.stringify(k)}: [\n${rows.map(r => '  ' + JSON.stringify(r)).join(',\n')}\n ]`).join(',\n')}\n}\n`); // one row a line
const { _about, ...poses } = JSON.parse(readFileSync(POSES, 'utf8'));
writeFileSync(POSES_OUT, JSON.stringify(poses, null, 1) + '\n');
console.log(`wrote ${Object.values(pools).flat().length} pool rows to ${POOL_OUT} and ${Object.keys(poses).length} pose slots to ${POSES_OUT}`);
