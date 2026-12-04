// Writes a game for test/gui/inventory-look.mjs (the Inventory's minimal text, D-1103 point 994): the Warehouse and the Reliquary built,
// one stack of each consumable kind at several stars (raises, Skill XP, potions, orbs), on the Inventory. `npx tsx test/gui/inventory-look-save.ts <path>`.
import { writeFileSync } from 'node:fs';
import { newGame, P } from '../../src/engine';
import { makeBuilding, RELIQUARY } from '../../src/engine/base';
import { giveItem } from '../../src/engine/inventory';
import type { Item } from '../../src/engine/types';

const s = newGame({ seed: 11 });
s.phase = 'plan'; s.screen = { name: 'inventory' }; s.week = 20; s.gold = 400;
s.base.buildings[P.inventory.building] = makeBuilding(P.inventory.building);
s.base.buildings[RELIQUARY] = makeBuilding(RELIQUARY);
const sk = Object.keys(s.roster.mercs[0]!.skills)[0]!;
const items: [Item, number][] = [
  [{ kind: 'raise', form: 'specific', skill: sk, star: 3 } as Item, 1], [{ kind: 'raise', form: 'generic', star: 4.5 } as Item, 2],
  [{ kind: 'raise', form: 'best', star: 2 } as Item, 1], [{ kind: 'skillXp', form: 'random', star: 1 } as Item, 5],
  [{ kind: 'heal', star: 2.5 } as Item, 3], [{ kind: 'attrTrade' } as Item, 1], [{ kind: 'annul' } as Item, 1],
  [{ kind: 'reroll', star: 3 } as Item, 4], [{ kind: 'exalt', star: 5 } as Item, 1],
];
for (const [it, n] of items) for (let i = 0; i < n; i++) giveItem(s, it);
writeFileSync(process.argv[2]!, JSON.stringify(s));
