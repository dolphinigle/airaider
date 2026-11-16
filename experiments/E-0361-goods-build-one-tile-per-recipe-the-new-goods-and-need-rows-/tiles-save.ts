// E-0361: a save for the tile picker check (tiles-gui.mjs): seed 7 to week 12 by the auto-player, then an Alchemy Lab with fish and
// flowers in stock (oil has two recipes: "oil ← flowers", "oil ← fish"), its first tile painted "oil/fish", the Alchemy Lab's card open.
//   cd v5 && npx tsx ../experiments/E-0361-*/tiles-save.ts <dir>
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { choices, newGame, step } from '../../v5/src/engine';
import { makeBuilding } from '../../v5/src/engine/base';
import { autoPick } from '../../v5/src/cli/policy';
const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
let s = newGame({ seed: 7 });
while (s.week < 12) { const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state; }
while (s.screen.name !== 'base') { const skip = choices(s).find(c => c.id === 'skip') ?? choices(s).find(c => c.id === 'back'); if (!skip) break; s = step(s, skip.cmd).state; }
const lab = makeBuilding('Alchemy Lab', 30);
lab.tiles = ['oil/fish', 'oil/flowers'];
s.base.buildings['Alchemy Lab'] = lab;
s.stock.fish = 3; s.stock.flowers = 6;
s.screen = { name: 'building', id: 'Alchemy Lab', from: 'base' };
writeFileSync(join(dir, 'tiles.json'), JSON.stringify(s));
console.log(join(dir, 'tiles.json'));
