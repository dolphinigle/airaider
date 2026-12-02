// Check the new LOCATION image concepts against the coverage matrix and the original room/curio rules.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import {
  copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Worker } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const load = (file) => JSON.parse(readFileSync(file, 'utf8'));
const coverage = load(path.join(root, 'docs/design/location-coverage.json'));
const concepts = path.join(root, 'docs/design/location-concepts');
const legacyIds = new Set(coverage.locations.filter((l) => l.status === 'existing').map((l) => l.id));
const legacy = load(path.join(root, 'v5/src/engine/data/locations.json')).locations.filter((l) => legacyIds.has(l.dir));
const partial = process.argv.includes('--partial');
const covers = new Set(['outdoor', 'sheltered', 'indoor']);
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const describe = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const titleNames = new Set(legacy.map((l) => slug(l.name)));
const objectNames = new Set(legacy.flatMap((l) => l.curios.map((c) => slug(c.name))));
const roomLooks = new Set();
const curioLooks = new Set();
const mapLooks = new Set();
const known = new Set(coverage.locations.map((l) => l.enemy));
const biomes = new Set(legacy.map((l) => l.biome));
const homes = new Map(coverage.locations.filter((l) => l.status === 'draft').map((l) => [l.id, l]));
const errors = [];
const groups = new Map(coverage.locationTypes.map((t) => [t.name, []]));
const counts = { rooms: 0, curios: 0, scenes: 0 };
const hostCounts = new Map();

function unique(set, values, label) {
  for (const [key, value] of values) {
    if (typeof value !== 'string' || !value.trim()) continue;
    const normal = key.includes('name') || key === 'title' ? slug(value) : describe(value);
    if (set.has(normal)) errors.push(`${label}: repeated ${key} "${value}"`);
    set.add(normal);
  }
}

function inspect(home, cell) {
  const { id } = home;
  const need = (ok, detail) => { if (!ok) errors.push(`${id}: ${detail}`); };
  need(cell.enemy === home.enemy && cell.locationType === home.type, 'founder or terrain differs from coverage table');
  need(cell.lean === home.lean, 'lean differs from coverage table');
  for (const key of ['location', 'line', 'signs', 'lair', 'biome', 'mapLook']) {
    need(typeof cell[key] === 'string' && cell[key].trim().length > 0, `missing ${key}`);
  }
  need(typeof cell.signs === 'string' && new Set(cell.signs.split(', ').filter(Boolean)).size >= 2, 'needs two distinct drawable signs');
  need(biomes.has(cell.biome), `unknown world-map biome "${cell.biome}"`);
  need(Array.isArray(cell.enemies) && cell.enemies.length >= 2 && cell.enemies.length <= 5, 'needs two to five hosts');
  if (Array.isArray(cell.enemies)) {
    need(cell.enemies[0] === cell.enemy, 'founder must be the first host');
    const invalid = cell.enemies.filter((x) => !known.has(x) || x === 'Unknown');
    need(!invalid.length, `invalid host names: ${invalid.join(', ')}`);
    need(new Set(cell.enemies).size === cell.enemies.length, 'repeated host');
    for (const name of cell.enemies.slice(1)) hostCounts.set(name, (hostCounts.get(name) ?? 0) + 1);
  }
  unique(titleNames, [['title', cell.location]], id);
  unique(mapLooks, [['map look', cell.mapLook]], id);
  if (!Array.isArray(cell.rooms) || !Array.isArray(cell.curios)) {
    need(false, 'missing rooms or curios');
    return;
  }

  counts.rooms += cell.rooms.length;
  counts.curios += cell.curios.length;
  counts.scenes += cell.rooms.length + Math.ceil(cell.curios.length / 2);
  const roomNames = new Set();
  for (const room of cell.rooms) {
    const where = `${id}/${room.name}`;
    need(covers.has(room.cover), `${room.name}: invalid cover "${room.cover}"`);
    need(/^\s*(?:the )?walking ground\b/i.test(room.look ?? ''), `${room.name}: start the look with the walking ground`);
    unique(roomNames, [['room name', room.name]], where);
    unique(roomLooks, [['room look', room.look]], where);
  }
  for (const curio of cell.curios) {
    const where = `${id}/${curio.name}`;
    unique(objectNames, [['curio name', curio.name]], where);
    unique(curioLooks, [['unopened image look', curio.look], ['opened image look', curio.opened]], where);
    need(typeof curio.look === 'string' && typeof curio.opened === 'string' &&
      describe(curio.look) !== describe(curio.opened), `${curio.name}: needs two distinct image states`);
    if (curio.holds?.some((key) => key === 'recruit' || key === 'captive')) {
      need(curio.form === 'person', `${curio.name}: recruit and captive art must show the adult person`);
    }
  }
}

const drafts = [];
if (existsSync(concepts)) for (const dir of readdirSync(concepts, { withFileTypes: true })) {
  if (!dir.isDirectory()) continue;
  for (const file of readdirSync(path.join(concepts, dir.name))) {
    if (!file.endsWith('.json')) continue;
    const id = `${dir.name}/${file.slice(0, -5)}`;
    const home = homes.get(id);
    if (!home) { errors.push(`unexpected draft path ${id}`); continue; }
    const cell = load(path.join(concepts, dir.name, file));
    drafts.push(id);
    groups.get(home.type).push({ id, cell });
    inspect(home, cell);
  }
}
const seen = new Set(drafts);
if (!partial) for (const id of homes.keys()) {
  if (!seen.has(id)) errors.push(`missing draft ${id}`);
}

const e398 = readdirSync(path.join(root, 'experiments')).find((name) => name.startsWith('E-0398-'));
assert(e398, 'Missing E-0398');
const scratch = mkdtempSync(path.join(os.tmpdir(), 'airaider-location-verify-'));
try {
  const script = path.join(scratch, 'check.mjs');
  copyFileSync(path.join(root, 'experiments', e398, 'curios/check.mjs'), script);
  const stimulus = Object.fromEntries([...groups].map(([type, cells]) => [type, cells.map(({ cell }) => ({ enemy: cell.enemy }))]));
  writeFileSync(path.join(scratch, 'input.json'), JSON.stringify(stimulus));
  for (const [type, cells] of groups) {
    if (!cells.length) continue;
    const directory = path.join(scratch, slug(type));
    mkdirSync(directory);
    for (const { cell } of cells) writeFileSync(path.join(directory, slug(cell.enemy) + '.json'), JSON.stringify(cell));
    const checker = new Worker(script, { argv: [directory], stdout: true });
    let result = '';
    checker.stdout.setEncoding('utf8').on('data', (s) => { result += s; });
    const [status] = await once(checker, 'exit');
    const [summary, ...details] = result.trim().split('\n');
    console.log(summary);
    if (status !== 0) errors.push(...details);
    else if (!partial && details.some((line) => /\b0(?:,|$)/.test(line))) errors.push(`${type}: at least one game skill never appears in its new curios`);
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}

const hosts = [...hostCounts].sort((a, b) => b[1] - a[1]);
console.log(`${drafts.length}/${homes.size} LOCATION drafts, ${counts.rooms} rooms, ${counts.curios} curios, ${counts.scenes} proposed images`);
console.log('Secondary hosts:', hosts.slice(0, 6).map(([name, n]) => `${name} ${n}`).join(', '));
if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`${errors.length} LOCATION checks failed`);
  process.exitCode = 1;
}
