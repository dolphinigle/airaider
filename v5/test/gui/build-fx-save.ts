// Writes the game test/gui/build-fx.mjs loads (FT-057, D-1190): `npx tsx test/gui/build-fx-save.ts <dir>`
//   <dir>/build-fx.json: seed 1's opening on the Base screen, rich in gold, Prestige and building goods, with a researched building to build.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildable, newGame } from '../../src/engine';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
const s = newGame({ seed: 1 });
s.gold = 1e6; s.base.prestige.held = 1000;
for (const g of ['wood', 'planks', 'stone', 'hides', 'iron', 'clay', 'bricks', 'furniture', 'glassware', 'steel']) s.stock[g] = 1e4;
s.screen = { name: 'base' };
writeFileSync(join(dir, 'build-fx.json'), JSON.stringify(s));
console.log(`build-fx.json: buildable ${buildable(s).join(', ')}`);
