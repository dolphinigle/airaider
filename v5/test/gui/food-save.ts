// Writes three games for test/gui/food.mjs and CLI checks (D-0426): `npx tsx test/gui/food-save.ts <dir>` writes
//   <dir>/food-forecast.json: week 6 (winter forecast on the top bar), a staffed Mess Hall that has fed the mercs before, no food in
//     stock, one merc Hungry (1 short week) and one a short week from leaving (2): End week and the Week plan warn of it
//   <dir>/food-winter.json: week 10, a winter week (no food gathered, the Market's food at the winter price), with a Market
//   <dir>/food-medicine.json: week 6, every Medicine good out of stock and a merc wounded (D-0451): End week's bar says the wounded stay wounded
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { newGame } from '../../src/engine';
import { makeBuilding } from '../../src/engine/base';
import { restockMarket } from '../../src/engine/roster';
import type { GameState } from '../../src/engine/types';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
const make = (week: number): GameState => {
  const s = newGame({ seed: 7 });
  s.phase = 'plan'; s.screen = { name: 'base' }; s.week = week; s.gold = 300;
  s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall', 4);
  const cook = s.roster.mercs.find(m => m.skills.Cooking) ?? s.roster.mercs[0]!;
  s.base.buildings['Mess Hall'].jobs[0]!.workers = [cook.id];
  s.base.buildings.Farm = makeBuilding('Farm', 5);
  s.events.active = [];
  return s;
};
const f = make(6);
f.stock = { wood: 6 };
const [a, b] = f.roster.mercs.filter(m => !f.base.buildings['Mess Hall']!.jobs[0]!.workers.includes(m.id));
a!.hunger = 2; b!.hunger = 1;
writeFileSync(join(dir, 'food-forecast.json'), JSON.stringify(f));
const w = make(10);
w.stock = { wood: 6, vegetables: 4 };
w.base.buildings.Market = makeBuilding('Market', 6);
w.quest.market = restockMarket(w);
writeFileSync(join(dir, 'food-winter.json'), JSON.stringify(w));
const g = newGame({ seed: 7 }); // D-0451: week 6, no Medicine good in stock, a merc carrying a wound: End week says the wounded stay wounded
g.phase = 'plan'; g.screen = { name: 'base' }; g.week = 6; g.events.active = [];
g.stock.herbs = 0;
g.roster.mercs[0]!.wound = 30; g.roster.mercs[0]!.hp -= 30;
writeFileSync(join(dir, 'food-medicine.json'), JSON.stringify(g));
console.log(join(dir, 'food-forecast.json'), join(dir, 'food-winter.json'), join(dir, 'food-medicine.json'));
