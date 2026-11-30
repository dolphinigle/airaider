// E-0417: every relic subtype's picture (D-1103 point 727's 34) and the Reliquary's four tier pictures resolve to a file, through look.ts.
//   cd v5 && npx tsx ../experiments/E-0417-relic-subtype-icons-and-the-reliquary-on-the-batch-api/check.mts
// Each subtype through subtypeImg (it must reach its own img/relics/sub file, not the Type fallback), and buildingImg('Reliquary', 1..4).
// Prints each path; exit 1 if a file is missing, a subtype falls back, or two subtypes share a picture.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildingImg, subtypeImg } from '../../v5/src/web/look';

const PUB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../v5/public');
// D-1103 point 727, by Type
const SUBTYPES: Record<string, string[]> = {
  Metalwork: ['Melee Weapon', 'Ranged Weapon', 'Firearm', 'Armour', 'Restraints', 'Tool', 'Tableware', 'Contraption'],
  Clothing: ['Cape', 'Hat', 'Boots', 'Gloves', 'Clothes', 'Accessory'],
  Furniture: ['Chair', 'Table', 'Storage', 'Bed', 'Lighting'],
  Baubles: ['Valuables', 'Curio', 'Ingredient', 'Potion', 'Material'],
  Literature: ['Scroll', 'Map', 'Book', 'Journal', 'Recipes'],
  Artwork: ['Painting', 'Statue', 'Tapestry', 'Instruments', 'Trophy'],
};
const has = (p: string): boolean => fs.existsSync(path.join(PUB, p));
const miss: string[] = [];
const subs = Object.entries(SUBTYPES).flatMap(([t, xs]) => xs.map(x => [t, x, subtypeImg(x, t)] as const));
for (const [t, x, p] of subs) {
  console.log(`${t.padEnd(10)} ${x.padEnd(14)} ${p}`);
  if (!p.startsWith('img/relics/sub/')) miss.push(`subtype ${x} falls back to ${p}`);
  else if (!has(p)) miss.push(`subtype ${x} (${p})`);
}
const shared = subs.length - new Set(subs.map(([, , p]) => p)).size;
for (const t of [1, 2, 3, 4]) if (!has(buildingImg('Reliquary', t))) miss.push(`building Reliquary t${t} (${buildingImg('Reliquary', t)})`);
if (!has('img/buildings/reliquary.jpg')) miss.push('building Reliquary sheet (img/buildings/reliquary.jpg)');
console.log(`subtypes ${subs.length}, Reliquary 4 tiers + sheet: ${miss.length} missing, ${shared} sharing a picture`);
for (const m of miss) console.log('  ' + m);
process.exitCode = miss.length || shared ? 1 : 0;
