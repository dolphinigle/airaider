// E-0408: world #N of the World Map Grid mock (docs/design/world-map-grid.artifact.html) as JSON, with two themed regions picked
// for the hint test (the largest jungle and marsh patches with no home).   node layout.mjs 1 > layout-1.json
import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../docs/design/world-map-grid.artifact.html', import.meta.url), 'utf8');
const js = html.split('<script>')[1].split('// ---------------- view')[0];
const seed = +process.argv[2] || 1;
const out = new Function(js + `
  const w = generate(${seed});
  const { list } = components(w.bio, isLand);
  const pick = b => list.filter(c => c.biome === b && !w.homes.some(h => c.cells.includes(h.cell))).sort((a, b) => b.cells.length - a.cells.length)[0];
  const regions = [['jungle', 'the trees are hung with giant spider webs, dark and eerie'], ['marsh', 'the pools glow with sickly green ooze']]
    .map(([b, mood]) => { const c = pick(b); return c ? { biome: b, cells: c.cells, mood } : null; }).filter(Boolean);
  return { W, H, bio: w.bio, homes: w.homes.map(h => ({ ...h, where: HOMES.find(k => k[0] === h.name)[4], landmark: HOMES.find(k => k[0] === h.name)[5] })), regions };`)();
process.stdout.write(JSON.stringify(out));
