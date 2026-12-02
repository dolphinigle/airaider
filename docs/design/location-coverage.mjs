// Rebuild the LOCATION coverage matrix from the accepted design and the shipped data.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const json = path => JSON.parse(read(path));
const experiment = id => {
  const entries = readdirSync(new URL('../../experiments/', import.meta.url));
  const matching = entries.filter(name => name.startsWith(id + '-'));
  assert.equal(matching.length, 1, `Expected one ${id} record`);
  return '../../experiments/' + matching[0];
};
const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const pair = (type, enemy) => `${type}|${enemy}`;
const ids = values => new Set(values);
const localeSort = (a, b) => a.localeCompare(b, 'en');

const locationDesign = experiment('E-0398');
const hostDesign = experiment('E-0404');
const design = json(locationDesign + '/curios/input.json');
const hostFolder = hostDesign + '/narrow/';
const shipped = json('../../v5/src/engine/data/locations.json');
const enemies = json('../../v5/src/engine/data/foes.json').types;
const types = Object.keys(design);
assert.deepEqual(Object.keys(shipped.types), types, 'Runtime location types differ from E-0398');

// Draft leans. The columns follow E-0398's type order. The 3s name home grounds
// for these new founders. Their art is still planned across all ten types.
const draftLeans = {
  'Western Kingdom':  '2122123321',
  'Orc Horde':        '3222321211',
  'Dragon Throne':    '1331222321',
  'Catfolk Bazaar':   '2122323211',
  'Devils':           '1121222233',
  'Wolfkin Tribes':   '3322211121',
  'Northern Jarldom': '3323122311',
  'Zombies':          '2122233112',
  'Southern Isles':   '2113122311',
  'Eastern Empire':   '2222123322',
  'Elven Woods':      '3222111232',
  'Golems':           '2332231221',
  'Celestials':       '1312222133',
};
const fallbackSource = read('../../v5/src/engine/data/foes.ts').match(/export const STAND_IN:[^=]+=\s*\{([\s\S]*?)\n\};/)?.[1];
assert(fallbackSource, 'Cannot read STAND_IN from foes.ts');
const standIn = Object.fromEntries(Array.from(
  fallbackSource.matchAll(/(?:'([^']+)'|([A-Za-z]\w*)):\s*'([^']+)'/g),
  ([, name, identifier, fallback]) => [name ?? identifier, fallback],
));
const acceptedKeys = ids(Object.entries(design).flatMap(([type, cells]) => cells.map((cell) => pair(type, cell.enemy))));
const shippedKeys = ids(shipped.locations.map((loc) => pair(loc.type, loc.enemy)));
assert.equal(shippedKeys.size, shipped.locations.length, 'Duplicate founded cell in runtime');
const baseline = shipped.locations.filter((loc) => acceptedKeys.has(pair(loc.type, loc.enemy)));
const runtime = new Map(baseline.map(loc => [pair(loc.type, loc.enemy), loc]));
const founders = ids(baseline.map(loc => loc.enemy));
const known = ids(enemies.map(enemy => enemy.name));
const registeredHosts = ids(baseline.flatMap(loc => loc.enemies));
assert.equal(runtime.size, acceptedKeys.size, 'An accepted legacy cell is missing from runtime');
assert.equal(known.size, enemies.length, 'Duplicate enemy type in roster');
assert.deepEqual(
  Object.keys(draftLeans).sort(localeSort),
  [...known].filter(name => !founders.has(name)).sort(localeSort),
  'Draft lean rows do not match the missing founders',
);
for (const [name, leans] of Object.entries(draftLeans)) {
  assert.equal(leans.length, types.length, `Missing draft leans for ${name}`);
  assert(/^[1-3]+$/.test(leans) && [...new Set(leans)].length === 3, `Draft leans need 1, 2 and 3 for ${name}`);
  assert(founders.has(standIn[name]), `Missing legacy fallback for ${name}`);
  assert(!registeredHosts.has(name), `Found an unreported new host for ${name}`);
}
assert.equal(ids(Object.values(draftLeans)).size, Object.keys(draftLeans).length, 'Repeated draft terrain profile');

const locations = [];
const legacyKeys = new Set();
for (const [index, type] of types.entries()) {
  const input = new Map(design[type].map(cell => [cell.enemy, cell]));
  assert.equal(input.size, design[type].length, `Duplicate design founder in ${type}`);
  assert.deepEqual(ids(input.keys()), founders, `Legacy founder coverage differs in ${type}`);
  assert(shipped.types[type].weather.includes('clear'), `${type} needs clear weather`);
  for (const name of [...known].sort(localeSort)) {
    const key = pair(type, name);
    const id = `${slug(type)}/${slug(name)}`;
    const loc = runtime.get(key);
    if (!loc) {
      assert(!input.has(name), `Accepted cell missing from runtime: ${key}`);
      const fallback = standIn[name];
      assert(runtime.has(pair(type, fallback)), `No fallback LOCATION for ${key}`);
      locations.push({
        id, type, enemy: name, status: 'draft', lean: Number(draftLeans[name][index]), fallback,
      });
      continue;
    }

    const cell = input.get(name);
    assert(cell, `Runtime cell missing from the accepted design: ${key}`);
    assert.equal(loc.dir, id);
    assert([1, 2, 3].includes(cell.lean), `Invalid lean in ${key}`);
    assert.equal(shipped.types[type].lean[name], cell.lean, `Mismatched lean in ${key}`);
    const original = json(locationDesign + '/curios/out/' + id + '.json');
    assert.equal(original.location ?? cell.location, loc.name, `Renamed legacy LOCATION ${id}`);
    assert.deepEqual(loc.rooms.map(room => room.name), original.rooms.map(room => room.name), `Changed rooms for ${id}`);
    assert.deepEqual(loc.curios.map(curio => curio.name), original.curios.map(curio => curio.name), `Changed curios for ${id}`);
    const hostSource = hostFolder + id.replace('/', '__') + '.json';
    const hosts = [name, ...json(hostSource).enemies.filter(enemy => enemy !== name && input.has(enemy))];
    assert.deepEqual(loc.enemies, hosts, `Changed E-0404 hosts in ${key}`);
    assert.equal(ids(hosts).size, hosts.length, `Duplicate host in ${key}`);
    assert(hosts.length >= 2 && hosts.length <= 5, `Outside accepted host count in ${key}`);
    if (name !== 'Unknown') assert(!hosts.includes('Unknown'), `Unknown is a secondary host in ${key}`);
    assert(loc.biome, `No biome for ${key}`);
    legacyKeys.add(key);
    locations.push({
      id, type, enemy: name, status: 'existing', lean: cell.lean, name: loc.name,
      hosts, biome: loc.biome, rooms: loc.rooms.length, curios: loc.curios.length,
    });
  }
}
assert.equal(legacyKeys.size, runtime.size, 'Existing cells lost from the re-table');
assert.equal(locations.length, types.length * enemies.length, 'Incomplete Cartesian coverage');
assert.equal(ids(locations.map(loc => loc.id)).size, locations.length, 'LOCATION id collision');

function counts(values) {
  const tally = {};
  for (const value of values) tally[value] = (tally[value] ?? 0) + 1;
  return tally;
}

const existing = locations.filter(loc => loc.status === 'existing');
const drafts = locations.filter(loc => loc.status === 'draft');
const hostCounts = counts(existing.flatMap(loc => loc.hosts));
const legacyNames = counts(existing.map(loc => loc.name));
const repeatedNames = Object.entries(legacyNames).filter(([, count]) => count > 1);
const rooms = baseline.flatMap(loc => loc.rooms);
const curios = baseline.flatMap(loc => loc.curios);
const totals = {
  existing: existing.length,
  draft: drafts.length,
  rooms: rooms.length,
  curios: curios.length,
  enemyTypes: enemies.length,
  locationTypes: types.length,
  hostsPerSite: counts(existing.map(loc => loc.hosts.length)),
  legacyHostsByEnemy: hostCounts,
  legacyBiomes: counts(existing.map(loc => loc.biome)),
  legacyRoomCover: counts(rooms.map(room => room.cover)),
  legacyDistinctRoomNames: ids(rooms.map(room => room.name.toLowerCase())).size,
  legacyDistinctCurioNames: ids(curios.map(curio => curio.name.toLowerCase())).size,
  legacyRepeatedNames: repeatedNames.map(([name]) => ({
    name, ids: existing.filter(loc => loc.name === name).map(loc => loc.id),
  })),
};
const matrix = {
  sources: ['D-1218', 'D-1228', 'D-1103 points 221–249 and 338–341', 'E-0398', 'E-0404'],
  locationTypes: types.map(type => ({ name: type, slug: slug(type), weather: shipped.types[type].weather })),
  enemies: enemies.map(({ name, look, faction }) => ({ name, look, ...(faction ? { faction } : {}) })),
  totals,
  locations,
};

const lookup = new Map(locations.map(loc => [pair(loc.type, loc.enemy), loc]));
const rows = [...known].sort(localeSort).map(name => {
  const cells = types.map(type => {
    const loc = lookup.get(pair(type, name));
    return loc.status === 'existing' ? `${loc.name} · ${loc.lean}` : `**Draft · ${loc.lean}**`;
  });
  return `| ${name} | ${cells.join(' | ')} |`;
});
const most = Object.entries(hostCounts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n, c]) => `${n} ${c}`).join(', ');
const legacyNameNotes = totals.legacyRepeatedNames.map(({ name, ids }) => `**${name}** (${ids.map(id => '`' + id + '`').join(' and ')})`).join(', ');
const page = [
  '# Quest LOCATION coverage',
  '',
  `A founded LOCATION is one location type × one enemy type. The roster has **${types.length} × ${enemies.length} = ${locations.length}** cells. **${existing.length}** are existing locations and **${drafts.length}** are drafts for ${Object.keys(draftLeans).length} new enemy types. Unknown's ten existing generic locations are included. D-1218 and D-1228 call for ten new locations for each new enemy type.`,
  '',
  'The number in each cell is how strongly that enemy leans toward the location type. **3** is home ground, **2** is a natural fit, **1** is an unusual posting. The draft leans are new proposals. The readable table preserves the existing location names. The [machine table](location-coverage.json) gives each cell its asset id, existing secondary hosts, biome and room and curio counts.',
  '',
  '## Matrix',
  '',
  `| Enemy type | ${types.join(' | ')} |`,
  `| ${Array(types.length + 1).fill('---').join(' | ')} |`,
  ...rows,
  '',
  '## Variety and deal',
  '',
  `- The existing ${existing.length} cells contain ${totals.rooms.toLocaleString('en-US')} rooms and ${totals.curios.toLocaleString('en-US')} curios across ${Object.keys(totals.legacyBiomes).length} biomes. Every existing enemy has one founded LOCATION in each of the ten location types.`,
  `- The rooms have ${totals.legacyDistinctRoomNames.toLocaleString('en-US')} distinct names and a mix of ${Object.entries(totals.legacyRoomCover).map(([cover, count]) => `${count.toLocaleString('en-US')} ${cover}`).join(', ')}. Recurring room names include enemy lairs such as Clockwork foundry and Chieftain's longhall. All ${totals.legacyDistinctCurioNames.toLocaleString('en-US')} curio names are distinct across the existing cells.`,
  `- Existing host counts are ${Object.entries(totals.hostsPerSite).map(([n, c]) => `${c} cells with ${n}`).join(', ')}. The most broadly hosted enemies are ${most}. Unknown appears only in its own ten. New sites need their own secondary hosts chosen against the room and curio concepts, under the accepted two-to-five rule in D-1103 point 341.`,
  `- The only repeated existing place title is ${legacyNameNotes}. The asset ids are distinct and both titles are preserved.`,
  '- Every draft enemy has ten planned cells and a distinct terrain profile using all three lean weights. The concept pass still needs to check each room and curio for visual variety and fit, including lean-1 sites where the founder has an unusual reason to be there.',
  '- The engine picks location type by the foe’s lean, then picks evenly among unused LOCATIONs of that type that admit the foe. The founded cell is one of the candidates. The draft types currently inherit the existing hosts via their stand-ins. See D-1103 points 338–341.',
  '',
  'Before an image run, verify the 130 new room and curio specifications and their proposed scenes against E-0398. That is a separate check from roster coverage.',
  '',
  `Sources include [E-0398](${locationDesign}/README.md), [E-0404](${hostDesign}/README.md), the [runtime locations](../../v5/src/engine/data/locations.json) and [enemy roster](../../v5/src/engine/data/foes.json).`,
  '',
].join('\n');

const check = process.argv.includes('--check');
for (const [name, content] of [
  ['location-coverage.json', JSON.stringify(matrix, null, 1) + '\n'],
  ['location-coverage.md', page],
]) {
  if (check) assert.equal(read('./' + name), content, name + ' is stale');
  else writeFileSync(fileURLToPath(new URL(name, import.meta.url)), content);
}
console.log(`${locations.length} unique cells: ${existing.length} existing and ${drafts.length} draft`);
