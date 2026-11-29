// E-0415: every picture the web layer looks up for the goods resolves to a file, through look.ts itself.
//   cd v5 && npx tsx ../experiments/E-0415-goods-rework-art-on-the-batch-api/check.mts
// Every good's icon (goodImg); every gatherer's and workshop's tile for each good it makes and 'empty' (tileImg: a listed key whose file
// exists); every building's four tier pictures (buildingImg). Prints what is missing; exit 1 if anything is.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildingImg, goodImg, tileImg } from '../../v5/src/web/look';
import ledger from '../../v5/src/engine/data/ledger.json';

const PUB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../v5/public');
const has = (p: string | null): boolean => !!p && fs.existsSync(path.join(PUB, p));
type B = { name: string; category: string; base: { goods: string[] }; upgrades: { kind: string; good?: string }[] };
const L = ledger as unknown as { goods: { name: string }[]; buildings: B[] };
const miss: string[] = [];
for (const g of L.goods) if (!has(goodImg(g.name))) miss.push(`icon ${g.name} (${goodImg(g.name)})`);
let tiles = 0;
for (const b of L.buildings.filter(b => b.category === 'Gatherers' || b.category === 'Workshops')) {
  for (const g of [...b.base.goods, ...b.upgrades.filter(u => u.kind === 'yield').map(u => u.good!), 'empty']) {
    tiles++;
    const t = tileImg(b.name, g);
    if (!has(t)) miss.push(`tile ${b.name} / ${g} (${t ?? 'no TILE_ART key'})`);
  }
}
for (const b of L.buildings) for (const t of [1, 2, 3, 4]) if (!has(buildingImg(b.name, t))) miss.push(`building ${b.name} t${t}`);
console.log(`goods ${L.goods.length}, tiles ${tiles}, buildings ${L.buildings.length}: ${miss.length} missing`);
for (const m of miss) console.log('  ' + m);
process.exitCode = miss.length ? 1 : 0;
