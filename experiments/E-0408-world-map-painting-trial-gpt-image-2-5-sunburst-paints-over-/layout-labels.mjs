// E-0408 round 2 (D-1103 point 456: "give hints on all regions ... in the input image, write down what the cells / group of cells are"):
// world #N of the World Map Grid mock with each biome's LOCATIONs regrouped by enemy type (a stand-in for Haiku's grouping), and a
// label on every enemy group of 2+ territories: the theme its places were painted for. Homes get a short label beside their dot.
//   node layout-labels.mjs 1 > layout-2.json
import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../docs/design/world-map-grid.artifact.html', import.meta.url), 'utf8');
const js = html.split('<script>')[1].split('// ---------------- view')[0];
const seed = +process.argv[2] || 1;
export const THEME = {
  Greenskins: ['GOBLIN CAMPS', 'goblin war camps of crude huts and totems'], Vampires: ['VAMPIRE CASTLES', 'gothic vampire castles under a red sky'],
  Skeletons: ['BONE FIELDS', 'barrow mounds and fields of old bones'], Ghosts: ['HAUNTED FOG', 'pale fog and ghostly ruined chapels'],
  Constructs: ['OLD MACHINES', 'huge broken brass machines half buried'], Gargoyles: ['STATUE RUINS', 'ruins crowded with stone statues'],
  Spirits: ['SPIRIT GROVES', 'sacred groves with glowing wisps'], Slimes: ['OOZE POOLS', 'pools of glowing green ooze'],
  Demons: ['HELLFIRE', 'cracked earth burning with red hellfire'], Cultists: ['CULT STONES', 'standing stones and cult altars'],
  Eldritch: ['WARPED LAND', 'twisted land with giant tentacles and purple rifts'], 'Ensorcelled thralls': ['SPELL TOWERS', 'wizard towers wrapped in violet magic'],
  Soldiers: ['ARMY FORTS', 'army forts, camps and banners'], Tribesmen: ['TRIBAL TOTEMS', 'tribal villages with great carved totems'],
  Inquisitors: ['PYRES', 'grim cathedrals and burning pyres'], Insects: ['GIANT WEBS', 'trees hung with giant spider webs and hives'],
  Plants: ['MAN-EATING PLANTS', 'giant carnivorous plants and thorny vines'], Mermen: ['SUNKEN REEFS', 'coral reefs and sunken ruins in the shallows'],
  Beasts: ['BEAST DENS', 'huge beast dens and giant skeletons'], Dragons: ['DRAGON LAIRS', 'scorched rock and dragon lairs'],
  Bandits: ['OUTLAW CAMPS', 'outlaw camps and watchtowers'], Unknown: ['STRANGE MIST', 'a strange shimmering mist'],
  Slavers: ['SLAVER FORTS', 'wooden slaver stockades and cages'],
};
const HOME_LABEL = { Wolfkin: 'WOLFKIN LODGES', Northerners: 'NORDIC TOWN', Elves: 'ELVEN TREE CITY', Westerners: 'CASTLE CITY', Dragonkin: 'VOLCANO FORTRESS',
  Easterners: 'JAPANESE CASTLE TOWN', Orcs: 'ORC WAR CAMP', Southerners: 'HARBOUR TOWN', Catfolk: 'OASIS CITY' };
const out = new Function('THEME', 'HOME_LABEL', js + `
  const w = generate(${seed});
  const { comp } = components(w.bio, isLand);
  // regroup: per biome, deal its LOCATIONs sorted by enemy over its territories sorted by patch then position
  const byBiome = {};
  for (const t of w.T) if (!t.home && t.loc) (byBiome[t.biome] = byBiome[t.biome] || []).push(t);
  for (const ts of Object.values(byBiome)) {
    const locs = ts.map(t => t.loc).sort((a, b) => a.enemy.localeCompare(b.enemy));
    ts.sort((a, b) => comp[a.seed] - comp[b.seed] || Y(a.seed) - Y(b.seed) || X(a.seed) - X(b.seed)).forEach((t, k) => t.loc = locs[k]);
  }
  // one label per enemy group (2+ territories of one enemy in one patch), at the group's middle cell
  const groups = {};
  for (const t of w.T) if (t.loc) { const k = comp[t.seed] + '|' + t.loc.enemy; (groups[k] = groups[k] || []).push(t); }
  const labels = [];
  for (const [k, ts] of Object.entries(groups)) {
    if (ts.length < 2) continue;
    const cells = ts.flatMap(t => t.cells), cx = cells.reduce((s, i) => s + X(i), 0) / cells.length, cy = cells.reduce((s, i) => s + Y(i), 0) / cells.length;
    const cell = cells.sort((a, b) => Math.hypot(X(a) - cx, Y(a) - cy) - Math.hypot(X(b) - cx, Y(b) - cy))[0];
    const enemy = k.split('|')[1];
    labels.push({ cell, enemy, text: THEME[enemy][0], phrase: THEME[enemy][1], n: ts.length });
  }
  const terr = w.T.map(t => ({ cells: t.cells, seed: t.seed, biome: t.biome, home: t.home ? t.home.name : null, name: t.loc ? t.loc.name : null, enemy: t.loc ? t.loc.enemy : null }));
  return { W, H, bio: w.bio, regions: [], labels, terr,
    homes: w.homes.map(h => ({ ...h, label: HOME_LABEL[h.name], where: HOMES.find(k => k[0] === h.name)[4], landmark: HOMES.find(k => k[0] === h.name)[5] })) };`)(THEME, HOME_LABEL);
if (import.meta.url === 'file://' + process.argv[1]) process.stdout.write(JSON.stringify(out));
