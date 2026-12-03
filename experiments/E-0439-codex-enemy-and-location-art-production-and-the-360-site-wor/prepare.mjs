import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const stage = fileURLToPath(new URL('.', import.meta.url));
const root = fileURLToPath(new URL('../../', import.meta.url));
const live = join(root, 'v5/src/engine/data');
const exp = readdirSync(join(root, 'experiments')).find(n => n.startsWith('E-0408-'));
const trial = join(root, 'experiments', exp);
const old = JSON.parse(readFileSync(join(trial, 'layout-4.json'), 'utf8'));
const current = JSON.parse(readFileSync(join(live, 'locations.json'), 'utf8'));
const currentMap = JSON.parse(readFileSync(join(live, 'worldmap.json'), 'utf8'));
const coverage = JSON.parse(readFileSync(join(root, 'docs/design/location-coverage.json'), 'utf8'));
const draft = coverage.locations.filter(r => r.status === 'draft');
const living = new Map(current.locations.map(l => [l.dir, l]));
const authored = draft.map(r => {
  const c = JSON.parse(readFileSync(join(root, 'docs/design/location-concepts', r.id + '.json'), 'utf8'));
  assert.deepEqual([c.locationType, c.enemy, c.lean], [r.type, r.enemy, r.lean]);
  const l = { dir: r.id, type: c.locationType, name: c.location, enemy: c.enemy, biome: c.biome, mapLook: c.mapLook };
  if (living.has(l.dir)) {
    for (const k of Object.keys(l)) assert.equal(l[k], living.get(l.dir)[k], l.dir + ' ' + k);
  }
  return l;
});
const founders = [...new Set(authored.map(l => l.enemy))];
const newDirs = new Set(authored.map(l => l.dir));
const locations = Object.keys(current.types).flatMap(type => [
  ...current.locations.filter(l => l.type === type && !newDirs.has(l.dir)),
  ...founders.flatMap(enemy => authored.filter(l => l.type === type && l.enemy === enemy)),
]);
assert.equal(locations.length, 360);
assert.equal(new Set(locations.map(l => l.dir)).size, 360);
assert.ok(locations.every(l => l.mapLook && l.biome));
const fixture = join(stage, 'port');
const fixtureData = join(fixture, 'v5/src/engine/data');
const toJson = (name, data) => writeFileSync(name, JSON.stringify(data) + '\n');

if (process.argv[2] === 'inputs') {
  mkdirSync(join(fixture, 'experiments'), { recursive: true });
  mkdirSync(join(fixture, 'v5/scripts'), { recursive: true });
  mkdirSync(fixtureData, { recursive: true });
  try { symlinkSync(trial, join(fixture, 'experiments', exp), 'dir'); } catch (error) { if (error.code !== 'EEXIST') throw error; }
  copyFileSync(join(live, 'factions.ts'), join(fixtureData, 'factions.ts'));
  copyFileSync(join(root, 'v5/scripts/port-worldmap.mjs'), join(fixture, 'v5/scripts/port-worldmap.mjs'));
  toJson(join(fixtureData, 'locations.json'), { locations });
  console.log(`Isolated input: ${locations.length} authored sites (${current.locations.length} live).`);
} else if (process.argv[2] === 'layout') {
  const map = JSON.parse(readFileSync(join(fixtureData, 'worldmap.json'), 'utf8'));
  const { W, H, subdivision } = map;
  const xy = c => [c % W, Math.floor(c / W)];
  const parent = c => Math.floor(c / W / subdivision) * old.W + Math.floor(c % W / subdivision);
  assert.deepEqual([W, H, subdivision], [60, 40, 2]);
  assert.deepEqual(map.bio, currentMap.bio);
  const cellsByOwner = owner => {
    const result = new Map();
    owner.forEach((id, cell) => { if (id) {
      if (!result.has(id)) result.set(id, []);
      result.get(id).push(cell);
    } });
    return result;
  };
  const cells = cellsByOwner(map.owner), currentCells = cellsByOwner(currentMap.owner);
  const neighbours = c => [c - 1, c + 1, c - W, c + W].filter(j => j >= 0 && j < W * H && Math.abs(xy(j)[0] - xy(c)[0]) + Math.abs(xy(j)[1] - xy(c)[1]) === 1);
  const middle = cs => {
    const x = cs.reduce((sum, c) => sum + c % W, 0) / cs.length;
    const y = cs.reduce((sum, c) => sum + Math.floor(c / W), 0) / cs.length;
    const dist = c => Math.hypot(c % W - x, Math.floor(c / W) - y);
    return [...cs].sort((a, b) => dist(a) - dist(b) || a - b)[0];
  };
  const terr = locations.map(l => ({ id: l.dir, name: l.name, look: l.mapLook, biome: l.biome, enemy: l.enemy, home: null, cells: cells.get(l.dir) }));
  const homes = old.homes.map(h => {
    const p = map.homes.find(r => r.people === h.name);
    assert.equal(parent(p.cell), h.cell);
    assert.deepEqual(cells.get(p.id), currentCells.get(p.id), p.id);
    terr.push({ id: p.id, home: h.name, biome: h.biome, cells: cells.get(p.id) });
    return { ...h, cell: p.cell, paintedCell: h.cell, id: p.id };
  });
  assert.equal(cells.size, terr.length);
  for (const t of terr) {
    const cs = t.cells;
    assert.ok(cs?.length && cs.every(c => map.bio[c] === t.biome), t.id);
    const unreachable = new Set(cs), visit = [cs[0]];
    unreachable.delete(cs[0]);
    for (let i = 0; i < visit.length; i++) for (const n of neighbours(visit[i])) if (unreachable.delete(n)) visit.push(n);
    assert.equal(unreachable.size, 0, t.id);
    t.seed = middle(cs);
  }
  const shifts = current.locations.map(l => {
    const live = middle(currentCells.get(l.dir)), final = middle(cells.get(l.dir));
    const [a, b] = [xy(live), xy(final)];
    return { id: l.dir, live, final, liveTile: parent(live), finalTile: parent(final), fineDistance: Math.hypot(a[0] - b[0], a[1] - b[1]) };
  }).filter(l => l.live !== l.final).sort((a,b) => b.fineDistance - a.fineDistance);
  const biomeStats = {};
  for (const t of terr) {
    const b = biomeStats[t.biome] ??= { sites: 0, homes: 0, cells: 0 };
    b[t.home ? 'homes' : 'sites']++;
    b.cells += t.cells.length;
  }
  const layout = { W, H, subdivision, bio: map.bio, painted: { W: old.W, H: old.H, bio: old.bio }, terr, homes };
  toJson(join(stage, 'layout-360.json'), layout);
  const { prompt } = await import(pathToFileURL(join(trial, 'prompt.mjs')).href);
  const text = prompt(layout, 'v6');
  writeFileSync(join(stage, 'prompt-v6-360.txt'), text);
  const original = readFileSync(join(trial, 'prompt-4-v6-3072x2048.txt'), 'utf8');
  assert.equal(text, original, 'The prompt should match the shipped v6 text byte for byte.');
  const verification = {
    sites: locations.length, homes: homes.length, landCells: map.owner.filter(Boolean).length,
    waterCells: map.owner.filter(x => x === null).length, paintedGrid: [old.W, old.H], territoryGrid: [W, H],
    biomeStats, liveSiteCount: current.locations.length, livePinsFineMoved: shifts.length,
    livePinsChangedPaintedTile: shifts.filter(x => x.liveTile !== x.finalTile).length,
    livePinsMaxDistancePaintedTiles: (shifts[0]?.fineDistance ?? 0) / subdivision, shifts,
    promptWords: text.trim().split(/\s+/).length,
    runtimeLocationsSHA256: createHash('sha256').update(readFileSync(join(live, 'locations.json'))).digest('hex'),
    runtimeMapSHA256: createHash('sha256').update(readFileSync(join(live, 'worldmap.json'))).digest('hex'),
  };
  toJson(join(stage, 'verification.json'), verification);
  const request = {
    endpoint: 'https://api.openai.com/v1/images/edits',
    multipart: {
      model: 'gpt-image-2.5-sunburst', size: '3072x2048', quality: 'high', n: '1',
      output_format: 'png', background: 'opaque', prompt: text,
      'image[]': { filename: 'layout-360.png', mediaType: 'image/png' },
    },
  };
  toJson(join(stage, 'request.json'), request);
  const { shifts: _shifts, ...summary } = verification;
  console.log(summary);
} else {
  throw new Error('Use inputs, run the staged port, then use layout.');
}
