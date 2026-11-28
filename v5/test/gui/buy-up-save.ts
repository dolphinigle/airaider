// Writes the game test/gui/buy-up.mjs loads (D-1157): `npx tsx test/gui/buy-up-save.ts <dir>`
//   <dir>/buy-up.json: seed 3's opening with the Library and the Market standing, ◆20 held, 1000 gold, no stone and no clay, and one more
//   building researched whose build takes only goods on the stall's open shelves (none of them in stock), waiting on the Base screen.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { newGame } from '../../src/engine';
import { BUILDING_NAMES } from '../../src/engine/data';
import { buildCost, makeBuilding, stallGoods } from '../../src/engine/base';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
const s = newGame({ seed: 3 });
s.base.buildings.Library = makeBuilding('Library', 20);
s.base.buildings.Market = makeBuilding('Market', 21);
if (!s.base.research.includes('Market')) s.base.research.push('Market');
s.base.prestige.held = 20; s.gold = 1000; s.stock.stone = 0; s.stock.clay = 0;
const b = BUILDING_NAMES.find(x => !s.base.buildings[x] && !s.base.research.includes(x) && buildCost(x).wp > 0 && !buildCost(x).seed && buildCost(x).materials.every(g => stallGoods(s).includes(g)))!;
s.base.research.push(b);
for (const g of buildCost(b).materials) s.stock[g] = 0;
s.screen = { name: 'base' };
writeFileSync(join(dir, 'buy-up.json'), JSON.stringify(s));
console.log(`buy-up.json: ${b} researched (${buildCost(b).materials.join(' + ')}), gold ${s.gold}`);
