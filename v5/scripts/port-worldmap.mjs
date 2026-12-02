// D-1125: port the scenario's world map (D-1103 points 451-464; docs/design/world-map.artifact.html "Territories", "In v5") into the
// engine: node scripts/port-worldmap.mjs
// Reads E-0408's accepted layout (layout-4.json: the 30 x 20 grid's biome per cell, every territory's cells with its place's name and
// enemy, the nine faction homes; point 462 accepted its painting) and src/engine/data/locations.json (the LOCATIONs, each with its biome),
// and writes src/engine/data/worldmap.json (compact; never hand-edit it): each cell's biome and owner (a LOCATION's `dir`, a faction
// home's id `home/<faction id>`, or null for water), and the homes. Each painted tile has four cells so more LOCATIONs fit the same
// geography. A layout territory is matched to its LOCATION by its name (without "The") and the enemy type it was painted for.
// The page's code fix-ups, so a layout older than locations.json still ports (deterministic: cells in index order, no randomness):
//   - a territory whose LOCATION is gone, on a cell of the wrong biome, or split, frees those cells (a split keeps its largest piece);
//   - a LOCATION with no cell takes one from the largest territory of its biome that has a cell to spare and stays in one piece;
//   - a leftover cell joins a neighbouring territory of its biome (the one sharing most edges with it, then the lowest cell index).
// Prints every fix-up it made; exits 1 if a LOCATION still has no cell.

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), REPO = join(HERE, '..', '..');
const exp = readdirSync(join(REPO, 'experiments')).find(d => d.startsWith('E-0408-'));
if (!exp) throw new Error('E-0408 not found');
const LAYOUT = 'layout-4.json'; // point 462: the accepted painting paint-4-high-v6-3072x2048.jpg was painted from this layout
const L = JSON.parse(readFileSync(join(REPO, 'experiments', exp, LAYOUT), 'utf8'));
const LOCS = JSON.parse(readFileSync(join(HERE, '..', 'src', 'engine', 'data', 'locations.json'), 'utf8')).locations;
// the factions' ids and races, read from the roster (data/factions.ts) so a home links to its faction by race
const FT = readFileSync(join(HERE, '..', 'src', 'engine', 'data', 'factions.ts'), 'utf8');
const FACTION_OF_RACE = Object.fromEntries([...FT.matchAll(/id: '(\w+)', name: '[^']+', race: '(\w+)'/g)].map(m => [m[2], m[1]]));
// the layout names its homes by people (the World Map Grid mock's HOMES)
const HOME_RACE = { Wolfkin: 'wolfkin', Northerners: 'northerner', Elves: 'elf', Westerners: 'westerner', Dragonkin: 'dragonkin', Easterners: 'easterner', Orcs: 'orc', Southerners: 'southerner', Catfolk: 'catfolk' };

const subdivision = 2;
const W = L.W * subdivision, H = L.H * subdivision, N = W * H;
const WATER = new Set(['sea', 'lake']), land = i => !WATER.has(bio[i]);
const X = i => i % W, Y = i => Math.floor(i / W);
const firstCell = tile => (tile % L.W + Math.floor(tile / L.W) * W) * subdivision;
const offsets = Array.from({ length: subdivision ** 2 }, (_, i) => i % subdivision + Math.floor(i / subdivision) * W);
const bio = Array.from({ length: N }, (_, i) => L.bio[Math.floor(Y(i) / subdivision) * L.W + Math.floor(X(i) / subdivision)]);
const nb4 = i => { const x = X(i), y = Y(i), o = []; if (x > 0) o.push(i - 1); if (x < W - 1) o.push(i + 1); if (y > 0) o.push(i - W); if (y < H - 1) o.push(i + W); return o; };
const norm = n => n.toLowerCase().replace(/^the /, '');
const fixes = [];

/** The connected pieces of a cell list (4-neighbours), largest first, ties by the lowest cell. */
function pieces(cells) {
  const left = new Set(cells), out = [];
  for (const c of [...cells].sort((a, b) => a - b)) {
    if (!left.has(c)) continue;
    const p = [c]; left.delete(c);
    for (let k = 0; k < p.length; k++) for (const j of nb4(p[k])) if (left.has(j)) { left.delete(j); p.push(j); }
    out.push(p.sort((a, b) => a - b));
  }
  return out.sort((a, b) => b.length - a.length || a[0] - b[0]);
}

// ---- owners from the layout
const owner = new Array(N).fill(null), biomeOf = {}; // biomeOf: each owner's biome
const byKey = new Map(LOCS.map(l => [`${norm(l.name)}|${l.enemy}`, l]));
for (const t of L.terr) {
  let id, biome;
  if (t.home) {
    const race = HOME_RACE[t.home], f = FACTION_OF_RACE[race];
    if (!f) throw new Error(`home ${t.home}: no faction of race ${race}`);
    id = `home/${f}`; biome = t.biome;
  } else {
    const l = byKey.get(`${norm(t.name)}|${t.enemy}`);
    if (!l) { fixes.push(`${t.name} (${t.enemy}): no such LOCATION now; its ${t.cells.length} cell(s) are left over`); continue; }
    id = l.dir; biome = l.biome;
  }
  biomeOf[id] = biome;
  for (const tile of t.cells) for (const offset of offsets) owner[firstCell(tile) + offset] = id;
}
// ---- every territory on its own biome and in one piece
const cellsOf = id => owner.flatMap((o, i) => (o === id ? [i] : []));
for (const id of Object.keys(biomeOf)) {
  const wrong = cellsOf(id).filter(c => bio[c] !== biomeOf[id]);
  for (const c of wrong) owner[c] = null;
  if (wrong.length) fixes.push(`${id}: ${wrong.length} cell(s) not ${biomeOf[id]}, left over`);
  const ps = pieces(cellsOf(id));
  for (const p of ps.slice(1)) { for (const c of p) owner[c] = null; fixes.push(`${id}: split, ${p.length} cell(s) left over`); }
}
// ---- every LOCATION has a cell: a missing one takes a cell from the largest territory of its biome that keeps one piece without it
const homes = new Set(Object.keys(biomeOf).filter(id => id.startsWith('home/')));
for (const l of LOCS) {
  if (cellsOf(l.dir).length) continue;
  biomeOf[l.dir] = l.biome;
  const free = owner.findIndex((o, i) => o === null && land(i) && bio[i] === l.biome);
  if (free >= 0) { owner[free] = l.dir; fixes.push(`${l.dir}: had no cell, took the leftover cell ${free}`); continue; }
  const donors = Object.keys(biomeOf).filter(id => id !== l.dir && !homes.has(id) && biomeOf[id] === l.biome)
    .map(id => ({ id, cells: cellsOf(id) })).filter(d => d.cells.length >= 2).sort((a, b) => b.cells.length - a.cells.length || (a.id < b.id ? -1 : 1));
  let done = false;
  for (const d of donors) {
    for (const c of d.cells) {
      if (pieces(d.cells.filter(x => x !== c)).length !== 1) continue;
      owner[c] = l.dir; done = true; fixes.push(`${l.dir}: had no cell, took cell ${c} from ${d.id}`); break;
    }
    if (done) break;
  }
  if (!done) fixes.push(`${l.dir}: NO CELL (no territory of ${l.biome} has one to spare)`);
}
// ---- leftover land cells join a neighbouring territory of their biome
for (let pass = 0; pass < 50; pass++) {
  let moved = 0;
  for (let i = 0; i < N; i++) {
    if (!land(i) || owner[i] !== null) continue;
    const cnt = {};
    for (const j of nb4(i)) if (owner[j] && !homes.has(owner[j]) && biomeOf[owner[j]] === bio[i]) cnt[owner[j]] = (cnt[owner[j]] ?? 0) + 1;
    const to = Object.entries(cnt).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0];
    if (to) { owner[i] = to[0]; moved++; fixes.push(`cell ${i} (${bio[i]}): left over, joined ${to[0]}`); }
  }
  if (!moved) break;
}
const missing = LOCS.filter(l => !owner.includes(l.dir)).map(l => l.dir);
const lone = owner.flatMap((o, i) => (o === null && land(i) ? [i] : []));
console.log(fixes.length ? fixes.join('\n') : 'no fix-ups: the layout and locations.json agree');
if (lone.length) console.error(`Land cells with no territory of their biome: ${lone.join(', ')}`);
if (missing.length) console.error(`LOCATIONs with no cell: ${missing.join(', ')}`);
if (lone.length || missing.length) process.exit(1);

const homeRows = L.homes.map(h => {
  const f = FACTION_OF_RACE[HOME_RACE[h.name]];
  return { id: `home/${f}`, faction: f, people: h.name, cell: firstCell(h.cell), biome: h.biome, where: h.where, landmark: h.landmark, size: h.size };
});
const out = { source: `experiments/${exp}/${LAYOUT} + src/engine/data/locations.json (scripts/port-worldmap.mjs)`, W, H, subdivision, bio, owner, homes: homeRows };
writeFileSync(join(HERE, '..', 'src', 'engine', 'data', 'worldmap.json'), JSON.stringify(out) + '\n');
const terrs = new Set(owner.filter(Boolean));
console.log(`worldmap.json: ${W} x ${H}, ${owner.filter((_, i) => land(i)).length} land cells, ${terrs.size} territories (${LOCS.length} LOCATIONs, ${homeRows.length} homes)`);
