// Writes a game with the Inn at tier 2, its Wanted notice and the Race and Gender notices bought (D-0939), for test/gui/inn.mjs:
// `npx tsx test/gui/inn-save.ts <path>`.
import { writeFileSync } from 'node:fs';
import { newGame } from '../../src/engine';
import { makeBuilding } from '../../src/engine/base';
import { INN_GENDER_NODE, INN_RACE_NODE, INN_SEEK_NODE } from '../../src/engine/roster';

const s = newGame({ seed: 11 });
s.phase = 'plan'; s.screen = { name: 'base' }; s.week = 20; s.gold = 400;
const inn = makeBuilding('Inn', 4);
inn.tier = 2;
Object.assign(inn.nodes, { t2: 1, [INN_SEEK_NODE]: 1, [INN_RACE_NODE]: 1, [INN_GENDER_NODE]: 1 });
s.base.buildings.Inn = inn;
writeFileSync(process.argv[2]!, JSON.stringify(s));
