// Writes the games test/gui/rations.mjs loads (D-0449 to D-0452, E-0123): `npx tsx test/gui/rations-save.ts <dir>` writes
//   <dir>/rations-week3.json: seed 7 played by the auto-player to week 3's plan (the opening: the starting stock running down)
//   <dir>/rations-thirst.json: week 4, no water in stock, one merc a short Drink week from leaving and one Thirsty: the panel's Drink
//     row is OUT (red), End week warns, the Week plan lists the thirsty
//   <dir>/rations-medicine.json: week 6, every Medicine good out of stock, two mercs carrying wounds (D-0451): the squad picker and the
//     Roster say unhealed, End week says the wounded stay wounded, the Needs screen's Medicine tab says no medicine
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MEDICINE_GOODS, choices, newGame, step } from '../../src/engine';
import { autoPick } from '../../src/cli/policy';
import type { GameState } from '../../src/engine/types';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
let s = newGame({ seed: 7 });
while (s.week < 3) { const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state; }
s.screen = { name: 'board' };
writeFileSync(join(dir, 'rations-week3.json'), JSON.stringify(s));

const t: GameState = newGame({ seed: 7 });
t.phase = 'plan'; t.screen = { name: 'base' }; t.week = 4; t.events.active = []; t.gold = 200;
t.stock.water = 0;
const [a, b] = t.roster.mercs;
a!.thirst = 2; b!.thirst = 1;
writeFileSync(join(dir, 'rations-thirst.json'), JSON.stringify(t));

const m: GameState = newGame({ seed: 7 });
m.phase = 'plan'; m.screen = { name: 'board' }; m.week = 6; m.events.active = []; m.gold = 200;
for (const g of MEDICINE_GOODS) delete m.stock[g];
for (const x of m.roster.mercs.slice(0, 2)) { x.wound = 40; x.hp -= 40; }
writeFileSync(join(dir, 'rations-medicine.json'), JSON.stringify(m));
console.log(['rations-week3.json', 'rations-thirst.json', 'rations-medicine.json'].map(f => join(dir, f)).join(' '));
