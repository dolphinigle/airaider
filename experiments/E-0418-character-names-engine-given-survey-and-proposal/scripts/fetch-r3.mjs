// Round 3 of E-0418: fetch the free original sources behind Fort of Chains' lists (and their free stand-ins) into raw/ext/.
// Rerunnable: skips files already fetched. Licences and what each feeds: lists/README.md, "Round 3 sources".
// usage: node scripts/fetch-r3.mjs
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
const OUT = new URL('../raw/ext/', import.meta.url).pathname;
const SOURCES = {
  // japanese-name-generator by sterpe, MIT (package.json); Fort of Chains' Japanese lists are a copy of these three files
  'sterpe-male.json': 'https://raw.githubusercontent.com/sterpe/japanese-name-generator/master/data/names/male.json',
  'sterpe-female.json': 'https://raw.githubusercontent.com/sterpe/japanese-name-generator/master/data/names/female.json',
  'sterpe-surnames.json': 'https://raw.githubusercontent.com/sterpe/japanese-name-generator/master/data/names/surnames.json',
  // libtcod's namegen sets, BSD-3-Clause (Jice and Mingos); lua-namegen, which Fort of Chains read, says it adapted them
  'libtcod-jice_fantasy.cfg': 'https://raw.githubusercontent.com/libtcod/libtcod/main/data/namegen/jice_fantasy.cfg',
  'libtcod-jice_norse.cfg': 'https://raw.githubusercontent.com/libtcod/libtcod/main/data/namegen/jice_norse.cfg',
  'libtcod-jice_celtic.cfg': 'https://raw.githubusercontent.com/libtcod/libtcod/main/data/namegen/jice_celtic.cfg',
  'libtcod-mingos_dwarf.cfg': 'https://raw.githubusercontent.com/libtcod/libtcod/main/data/namegen/mingos_dwarf.cfg',
  'libtcod-LICENSE.txt': 'https://raw.githubusercontent.com/libtcod/libtcod/main/LICENSE.txt',
};
mkdirSync(OUT, { recursive: true });
for (const [f, u] of Object.entries(SOURCES)) {
  if (existsSync(OUT + f)) { console.log('have', f); continue; }
  const r = await fetch(u, { headers: { 'User-Agent': 'name-list-research/0.1 (offline game data study)' } });
  if (!r.ok) { console.log('FAILED', r.status, f); continue; }
  writeFileSync(OUT + f, Buffer.from(await r.arrayBuffer())); console.log('got', f);
}
