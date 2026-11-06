// Writes a game with the Artisans' Hall and the Market built, an Artisan at work, a dealt desk and a few Materials, for test/gui/craft.mjs.
//   npx tsx test/gui/craft-save.ts <path>
import { writeFileSync } from 'node:fs';
import { newGame } from '../../src/engine';
import { makeBuilding } from '../../src/engine/base';
import { HALL, openHall, rollMat } from '../../src/engine/craft';
import type { Merc } from '../../src/engine/types';

const s = newGame({ seed: 11 });
s.phase = 'plan'; s.screen = { name: 'base' }; s.week = 6;
s.base.buildings[HALL] = makeBuilding(HALL, 9);
s.base.buildings.Market = makeBuilding('Market', 8);
const [art] = s.roster.mercs as [Merc];
for (const m of s.roster.mercs) { m.level = 12; m.morale = 1e9; m.moraleLevel = 12; m.xp = 0; } // so the Artisan works at the skill level written below
for (const k of ['Smithing', 'Tailoring', 'Crafting'] as const) art.skills[k] = { star: 3, level: 5, xp: 0 };
s.base.buildings[HALL]!.jobs[0]!.workers = [art.id];
s.gold = 400;
openHall(s, []);
s.craft.shelf.push(rollMat(s, 'Pieces', false)); // one unidentified quest drop
writeFileSync(process.argv[2]!, JSON.stringify(s));
console.log(`${s.craft.requests.length} requests, ${s.craft.shelf.length} Materials, ${s.craft.market.length} on the stall`);
