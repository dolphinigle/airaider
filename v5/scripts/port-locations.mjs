// Port the quest LOCATIONs (D-1103 points 221-249, 287-289; E-0398) into the engine: node scripts/port-locations.mjs
// Reads experiments/E-0398-*/curios/input.json (the location types, their LOCATIONs and each enemy type's leaning 1-3) and every
// curios/out/<locationType>/<enemy>.json (the rooms and curios as designed and drawn), and the quest weather kinds each location type
// allows from v5/src/web/stage/particles.js (WEATHER, points 247-249), and each LOCATION's other enemy types (E-0404, D-1103 point 339). Writes src/engine/data/locations.json (compact; never hand-edit it).
// The slugs mirror E-0398 bulk.mjs / bulk.py: lower case, every run of non [a-z0-9] a dash, the dashes at the ends dropped. The images
// (outside git, /home/irvan/airaider-assets/locations; the GUI serves them at /loc/, v5/public/loc) are <type slug>/<enemy slug>/cut/room-<room slug>.png and curio-<curio slug>-closed|open.png, so `dir` + slug finds them.
// D-1218's new founders use their stand-in until the art for all ten of their LOCATIONs is present.

import { readFileSync, readdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), REPO = join(HERE, '..', '..');
const exp = readdirSync(join(REPO, 'experiments')).find(d => d.startsWith('E-0398-'));
if (!exp) throw new Error('E-0398 not found');
const E = join(REPO, 'experiments', exp);
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const Particles = createRequire(import.meta.url)(join(REPO, 'v5', 'src', 'web', 'stage', 'particles.js'));

const input = JSON.parse(readFileSync(join(E, 'curios', 'input.json'), 'utf8'));
const design = join(REPO, 'docs', 'design');
const coveragePath = join(design, 'location-coverage.json');
const draftCells = existsSync(coveragePath)
  ? JSON.parse(readFileSync(coveragePath, 'utf8')).locations.filter(row => row.status === 'draft')
  : [];
const assets = join(REPO, 'v5', 'public', 'loc');
const pending = new Map();
for (const row of draftCells) {
  const group = pending.get(row.enemy) ?? [];
  group.push(row);
  pending.set(row.enemy, group);
}

function paintedDesign(row) {
  const file = join(design, 'location-concepts', `${row.id}.json`);
  if (!existsSync(file)) return;
  const d = JSON.parse(readFileSync(file, 'utf8'));
  const images = [
    ...d.rooms.map(room => `room-${slug(room.name)}.png`),
    ...d.curios.flatMap(curio => ['closed', 'open'].map(state => `curio-${slug(curio.name)}-${state}.png`)),
  ];
  if (!images.length || !images.every(name => statSync(join(assets, row.id, 'cut', name), { throwIfNoEntry: false })?.isFile())) return;
  if (d.enemy !== row.enemy || d.locationType !== row.type || d.lean !== row.lean || ![1, 2, 3].includes(d.lean)) {
    throw new Error(`${row.id}: LOCATION concept disagrees with its coverage row`);
  }
  return d;
}

const activeDrafts = new Map();
const terrainTypes = Object.keys(input);
for (const rows of pending.values()) {
  if (rows.length !== terrainTypes.length || !terrainTypes.every(type => rows.some(row => row.type === type))) continue;
  const designs = rows.map(paintedDesign);
  if (designs.every(Boolean)) rows.forEach((row, i) => {
    const ambienceDir = `${slug(row.type)}/${slug(row.fallback)}`;
    activeDrafts.set(row.id, { ...designs[i], ambienceDir });
  });
}
const activeFounders = new Set([...activeDrafts.values()].map(d => d.enemy));
// D-1103 points 339, 341: the other enemy types each LOCATION allows, as Sonnet proposed them and then narrowed to 1-4
// (E-0404 narrow/<type slug>__<enemy slug>.json; round 1, about 10 each, in out/)
const hostsExp = readdirSync(join(REPO, 'experiments')).find(d => d.startsWith('E-0404-'));
if (!hostsExp) throw new Error('E-0404 not found');
const HOSTS_DIR = join(REPO, 'experiments', hostsExp, 'narrow');
// D-1103 point 459: each LOCATION's world-map biome and plain map look, from one Sonnet pass (E-0408 looks/<type slug>__<enemy slug>.json)
const looksExp = readdirSync(join(REPO, 'experiments')).find(d => d.startsWith('E-0408-'));
if (!looksExp) throw new Error('E-0408 not found');
const LOOKS_DIR = join(REPO, 'experiments', looksExp, 'looks');
// D-1178: E-0398's curios that hold a 'material' hold a relic now (the relic ticket took the Material ticket's place)
const HOLDS = ['gold', 'lootbox', 'recruit', 'captive', 'relic', 'goods', 'item', 'healing', 'injure', 'strengthen', 'weaken', 'gate', 'wound'];
const holdOf = h => (h === 'material' ? 'relic' : h);
const HOSTS = ['curio', 'fight', 'boss'], COVERS = ['outdoor', 'sheltered', 'indoor'];
const types = {}, locations = [], problems = [];
for (const [type, legacy] of Object.entries(input)) {
  const additions = [...activeDrafts.values()].filter(d => d.locationType === type);
  const cells = [...legacy, ...additions];
  const weather = Particles.weatherFor(type);
  if (!weather.includes('clear')) problems.push(`${type}: no clear weather`);
  types[type] = { weather, lean: Object.fromEntries(cells.map(c => [c.enemy, c.lean])) };
  for (const c of cells) {
    const dir = `${slug(type)}/${slug(c.enemy)}`, f = join(E, 'curios', 'out', `${dir}.json`);
    const addition = activeDrafts.get(dir);
    if (!addition && !existsSync(f)) { problems.push(`${dir}: no design file`); continue; }
    const d = addition ?? JSON.parse(readFileSync(f, 'utf8'));
    const rooms = d.rooms.map(r => ({ name: r.name, slug: slug(r.name), hosts: HOSTS.filter(h => r.hosts.includes(h)), curioTypes: r.curioTypes, cover: r.cover }));
    const curios = d.curios.map(x => ({ name: x.name, slug: slug(x.name), type: x.type, holds: HOLDS.filter(h => x.holds.map(holdOf).includes(h)), skills: x.skills, size: x.size, form: x.form }));
    // the checks the engine leans on: every kind held, every curio standing in a curio room of its type, a boss room, distinct slugs
    for (const h of HOLDS) if (!curios.some(x => x.holds.includes(h))) problems.push(`${dir}: nothing holds ${h}`);
    for (const x of curios) {
      if (!rooms.some(r => r.hosts.includes('curio') && r.curioTypes.includes(x.type))) problems.push(`${dir}: no room for ${x.name}`);
      if (x.holds.length !== d.curios.find(y => y.name === x.name).holds.length) problems.push(`${dir}: ${x.name} holds an unknown kind`);
    }
    for (const r of rooms) if (!COVERS.includes(r.cover)) problems.push(`${dir}: ${r.name} cover ${r.cover}`);
    if (!rooms.some(r => r.hosts.includes('boss'))) problems.push(`${dir}: no boss room`);
    if (new Set(rooms.map(r => r.slug)).size !== rooms.length || new Set(curios.map(x => x.slug)).size !== curios.length) problems.push(`${dir}: slug clash`);
    const hf = join(HOSTS_DIR, `${dir.replace('/', '__')}.json`);
    if (!addition && !existsSync(hf)) problems.push(`${dir}: no E-0404 hosts file`);
    const proposed = addition?.enemies ?? (existsSync(hf) ? JSON.parse(readFileSync(hf, 'utf8')).enemies : []);
    const others = proposed.filter(e => e !== c.enemy && (legacy.some(x => x.enemy === e) || (addition && activeFounders.has(e))));
    const lf = join(LOOKS_DIR, `${dir.replace('/', '__')}.json`);
    if (!addition && !existsSync(lf)) problems.push(`${dir}: no E-0408 map look`);
    const map = addition ? { biome: addition.biome, look: addition.mapLook } : existsSync(lf) ? JSON.parse(readFileSync(lf, 'utf8')) : {};
    locations.push({
      type, enemy: c.enemy, enemies: [c.enemy, ...others], name: d.location ?? c.location, dir,
      biome: map.biome, mapLook: map.look, ...(addition && { ambienceDir: addition.ambienceDir }), rooms, curios,
    });
  }
}
// E-0468 (D-1103 point 1158; audit class 1, "talk the purse down"): what a merc does to each curio with each of its skills, so the quest's
// AI call is handed the action ("haggle with the toll keeper"), not a skill name it must fit to a thing (curio-acts/run.mts wrote them)
const actsExp = readdirSync(join(REPO, 'experiments')).find(d => d.startsWith('E-0468-'));
const actsFile = actsExp && join(REPO, 'experiments', actsExp, 'curio-acts', 'curio-acts.json');
if (actsFile && existsSync(actsFile)) {
  const acts = JSON.parse(readFileSync(actsFile, 'utf8'));
  let n = 0;
  for (const l of locations) for (const c of l.curios) {
    const a = acts[l.dir]?.[c.slug]?.do ?? {};
    const own = Object.fromEntries(c.skills.filter(k => typeof a[k] === 'string' && a[k].trim()).map(k => [k, a[k].trim()]));
    if (Object.keys(own).length) { c.acts = own; n += Object.keys(own).length; }
  }
  console.log(`curio actions: ${n} of ${locations.reduce((x, l) => x + l.curios.reduce((y, c) => y + c.skills.length, 0), 0)} curio skills`);
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
const weather = Object.fromEntries(Object.entries(Particles.WEATHER).map(([k, w]) => [k, w.label]));
const extraSource = activeDrafts.size ? ' + docs/design/location-concepts' : '';
const out = { source: `experiments/${exp}/curios${extraSource} (scripts/port-locations.mjs)`, weather, types, locations };
writeFileSync(join(HERE, '..', 'src', 'engine', 'data', 'locations.json'), JSON.stringify(out) + '\n');
console.log(`locations.json: ${Object.keys(types).length} location types, ${locations.length} LOCATIONs (${(locations.reduce((a, l) => a + l.enemies.length, 0) / locations.length).toFixed(1)} enemy types each), ${locations.reduce((a, l) => a + l.rooms.length, 0)} rooms, ${locations.reduce((a, l) => a + l.curios.length, 0)} curios`);
