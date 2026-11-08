// Writes a game for test/gui/starup.mjs (D-0474, D-0308, D-0468): `npx tsx test/gui/starup-save.ts <dir>` writes
//   <dir>/starup.json: week 12 on the base, the Library built, gold and wood for the cheap steps but not the dear ones
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { newGame } from '../../src/engine';
import { makeBuilding } from '../../src/engine/base';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
const s = newGame({ seed: 9 });
s.phase = 'plan'; s.screen = { name: 'base' }; s.week = 12; s.gold = 400; s.stock.wood = 30;
s.base.buildings.Library = makeBuilding('Library', 4);
s.events.active = [];
writeFileSync(join(dir, 'starup.json'), JSON.stringify(s));
console.log(join(dir, 'starup.json'));
