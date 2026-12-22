// D-1211, D-1212, D-1216 (docs/design/unit-redraw.md section 2): the unit art game data, built from E-0354's art tables.
// Writes src/engine/data/art-deal.json: per '<tableRace>-<gender>' table (catfolk is "catkin" there), the recruit deal's inputs:
// body quota counts, the 45 rows' [height cm, body], the Short and Tall cutoffs (9th lowest, 9th highest: the bottom and top fifth),
// min and max cm, the furry share and the hunk count (D-0838's bulge share for hunks).
// D-1215: also the regenerate's pools (server and CLI only, never the web bundle), in src/unitart/data/, one row a line:
//   pools.json     by table, one look a job of the final unit table (E-0564, D-1103 point 2034), after the played looks the file already holds
//                  (v6/tools/merc-looks/add_played.py puts them there) and the old table's men with ears only (the final table has none)
//   thralls.json   by table, one thrall a job of the final table: clothes (rags or worn-out), restraints, tool
//   splashes.json  the approved splash tables' poses and face sets (E-0614, E-0619, E-0620 elf women): the writer's inspirations
//   poses.json     E-0429's sprite pose archetypes, without _about, the splash and the faces
// Run from anywhere: node v5/tools/unit-art-data.mjs
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const SRC = here('../../experiments/E-0354-unit-art-table-v4-the-four-human-races-replace-the-human-row/');
const OUT = here('../src/engine/data/art-deal.json');
const POSES = here('../../experiments/E-0429-merc-look-suggested-ai-picked-pose-archetypes-trial/pose-archetypes.json');
const POOL_OUT = here('../src/unitart/data/pools.json'), POSES_OUT = here('../src/unitart/data/poses.json');
const THRALL_OUT = here('../src/unitart/data/thralls.json'), SPLASH_OUT = here('../src/unitart/data/splashes.json');
const EXP = here('../../experiments/'), dir = (id) => `${EXP}${readdirSync(EXP).find(d => d.startsWith(id))}/`, json = (p) => JSON.parse(readFileSync(p, 'utf8'));
const FINAL = `${dir('E-0564')}tables/`;
const RACES = ['northerner', 'westerner', 'easterner', 'southerner', 'elf', 'orc', 'catkin', 'wolfkin', 'dragonkin'];
const FIFTH = 9; // 45 rows a table: the 9th from either end closes the bottom or top fifth

/** The final table's jobs under the keys the deal and add_played.py use (v5 data names). */
const KEYS = { fire: 'fire-magic', frost: 'frost-magic', lightning: 'lightning-magic', dark: 'dark-magic', elemental: 'elemental-magic', blood: 'blood-magic',
  'melee-natural-or-beast': 'natural-weapons', 'melee-unorthodox': 'unorthodox-melee', 'ranged-unorthodox': 'unorthodox-ranged', 'magic-unorthodox': 'unorthodox-magic', 'spirit-unorthodox': 'unorthodox-spirit' };
/** D-1103 point 2023: "pointed ears", never a word for their length. */
const ears = (s) => s.replace(/\b(?:(?:very|long|longer|slender|slim|narrow|tapering|tapered|elegant|large|big),? )+(?=(?:upswept |drooping |tilted |back-swept )?(?:pointed|elven|elf) ears?\b)/gi, '')
  .replace(/\b(pointed),? (?:(?:very|long|slender|slim|narrow),? )+(?=ears?\b)/gi, '$1 ');
const ART = readTables();
function readTables() { return Object.fromEntries(RACES.flatMap(r => ['man', 'woman'].map(g => [`${r}-${g}`, json(`${SRC}table/${r}-${g}.json`)]))); }
/** A row of E-0354's table, which the final table replaces (a played look is not one of them); its two catfolk men with ears only stay. */
const old = (table, r) => !(r.furry === 'ears' && table === 'catkin-man') && ART[table].some(x => x.key === r.key && x.name === r.name);
/** One row a job, each time the row whose body, clothing and archetype the picked ones have least: a table's spread in a fifth of its size. */
function onePerJob(rows) {
  const seen = {}, n = (r) => [['body', 3], ['clothingFamily', 2], ['clothesKind', 4], ['restraintWeight', 3], ['archetypeFamily', 2]].reduce((s, [f, w]) => s + w * (seen[`${f} ${r[f]}`] ?? 0), 0);
  return [...new Set(rows.map(r => r.group))].map(g => {
    const pick = rows.filter(r => r.group === g).reduce((a, b) => (n(b) < n(a) ? b : a));
    for (const f of ['body', 'clothingFamily', 'clothesKind', 'restraintWeight', 'archetypeFamily']) seen[`${f} ${pick[f]}`] = (seen[`${f} ${pick[f]}`] ?? 0) + 1;
    return pick;
  });
}
const furOf = (race, gender) => (gender === 'man' && (race === 'wolfkin' || race === 'catkin') ? 'furry' : gender === 'man' && race === 'dragonkin' ? 'scales' : race === 'dragonkin' ? 'horns' : race === 'wolfkin' || race === 'catkin' ? 'ears' : 'none');
const poolRow = (r, race, gender) => ({
  key: KEYS[r.group] ?? r.group, name: r.name, body: r.body, height_cm: r.heightCm, furry: furOf(race, gender), archetype_family: r.archetypeFamily, twist: r.twist,
  clothing: r.clothes, clothing_family: r.clothingFamily, clothing_subtype: r.clothingSubtype, ...(r.dress ? { dress: r.dress } : {}),
  colors: r.palette.map(c => c.slice(0, 2)), gear: r.kit, body_text: r.bodyText, face: ears(r.face), final: true });
const thrallRow = (r) => ({ key: r.group.replace(/^thrall-/, ''), body: r.body, kind: r.clothesKind, clothing: r.clothes, weight: r.restraintWeight === 'very light' ? 'light' : r.restraintWeight,
  restraint: r.restraint, gear: r.kit, body_text: r.bodyText, face: ears(r.face) });

const quotas = JSON.parse(readFileSync(`${SRC}quotas-v4.json`, 'utf8')).tables;
const out = {}, pools = {}, thralls = {}, before = json(POOL_OUT);
for (const race of RACES) for (const gender of ['man', 'woman']) {
  const key = `${race}-${gender}`, rows = JSON.parse(readFileSync(`${SRC}table/${key}.json`, 'utf8'));
  const body = Object.fromEntries(Object.entries(quotas[key].body).filter(([, n]) => n > 0));
  const heights = rows.map(r => [r.height_cm, r.body]), cm = heights.map(h => h[0]).sort((a, b) => a - b);
  if (rows.length !== 45 || cm.some(x => !Number.isInteger(x))) throw new Error(`${key}: expected 45 rows with whole cm`);
  const final = readdirSync(`${FINAL}${key}/rows`).sort().flatMap(f => json(`${FINAL}${key}/rows/${f}`));
  pools[key] = [...before[key].filter(r => !r.final && !old(key, r)).map(r => ({ ...r, face: ears(r.face) })), ...onePerJob(final.filter(r => r.kind === 'merc')).map(r => poolRow(r, race, gender))];
  thralls[key] = onePerJob(final.filter(r => r.kind === 'thrall')).map(thrallRow);
  out[key] = {
    body, heights, shortCm: cm[FIFTH - 1], tallCm: cm[cm.length - FIFTH], minCm: cm[0], maxCm: cm.at(-1),
    furry: Math.round((rows.filter(r => r.furry === 'furry').length / rows.length) * 1000) / 1000, hunks: body.hunk ?? 0,
  };
}
writeFileSync(OUT, `{\n${Object.entries(out).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`); // one table a line
console.log(`wrote ${Object.keys(out).length} tables to ${OUT}`);
mkdirSync(dirname(POOL_OUT), { recursive: true });
const byLine = (o) => `{\n${Object.entries(o).map(([k, rows]) => ` ${JSON.stringify(k)}: [\n${rows.map(r => '  ' + JSON.stringify(r)).join(',\n')}\n ]`).join(',\n')}\n}\n`; // one row a line
for (const [t, rows] of Object.entries(pools)) if (rows.some(x => !x.body_text || !x.face || !x.gear || !x.clothing)) throw new Error(`${t}: a row with a part missing`);
writeFileSync(POOL_OUT, byLine(pools));
writeFileSync(THRALL_OUT, byLine(thralls));
// the approved splash lines, without what only their own race has (a wolf's muzzle, an elf's ears) and without a whip on the viewer
const RACY = /\b(ears?|muzzle|tails?|fangs?|fur|claws?|paws?|snout|horns?|howl\w*|wol(?:f|ves)\w*|elf|elven|growl\w*|whip|hungrily)\b/i;
const lines = (d) => readdirSync(d).filter(f => f.endsWith('.json')).sort().flatMap(f => json(d + f));
const E620 = dir('E-0620');
const TOLD = [['man', false, `${dir('E-0614')}batches/`], ['man', true, `${dir('E-0619')}batches/`], ['woman', false, `${E620}elf-woman-merc/batches/`], ['woman', true, `${E620}elf-woman-thrall/batches/`]];
const splash = TOLD.flatMap(([who, thrall, d]) => lines(d).filter(x => !RACY.test(x.pose)).map(x => ({ who, thrall, key: x.id.replace(/^thrall-|-\d+$/g, ''), kind: x.kind, line: x.pose.replace(/\.$/, '').replace(/^./, c => c.toUpperCase()) })));
const faces = TOLD.flatMap(([who, thrall, d]) => lines(d).map(x => ({ fur: who === 'man', thrall, line: x.faces })))
  .filter(x => x.fur || !x.line.some(l => RACY.test(l)));
writeFileSync(SPLASH_OUT, byLine({ splash, faces }));
const { _about, splash: _splash, 'face-neutral': _n, 'face-happy': _h, 'face-serious': _s, 'face-shocked': _k, ...poses } = JSON.parse(readFileSync(POSES, 'utf8'));
writeFileSync(POSES_OUT, JSON.stringify(poses, null, 1) + '\n');
console.log(`wrote ${Object.values(pools).flat().length} pool rows to ${POOL_OUT}, ${Object.values(thralls).flat().length} thralls, ${splash.length} splash poses, ${faces.length} face sets and ${Object.keys(poses).length} pose slots to ${POSES_OUT}`);
