// Writes a game with the Reliquary built and a few relics in stock (D-1179), for test/gui/relics.mjs: `npx tsx test/gui/relics-save.ts <path>`.
import { writeFileSync } from 'node:fs';
import { newGame } from '../../src/engine';
import { makeBuilding, RELIQUARY } from '../../src/engine/base';
import { newRelic } from '../../src/engine/roster/relics';

const s = newGame({ seed: 11 });
s.phase = 'plan'; s.screen = { name: 'relics' }; s.week = 20; s.gold = 400;
s.base.buildings[RELIQUARY] = makeBuilding(RELIQUARY, 4);
const types = ['Metalwork', 'Furniture', 'Clothing', 'Baubles', 'Literature', 'Artwork'] as const;
for (let i = 0; i < 6; i++) (newRelic(s, 1 + (i % 4), 100 + 50 * i, `Relic ${i}`, [], [types[i]!]));
const r0 = s.roster.relics[0]!, r1 = s.roster.relics[1]!; r0.holder = s.roster.mercs[0]!.id; r0.given = 18; r1.holder = s.roster.mercs[1]!.id; r1.given = 20;
writeFileSync(process.argv[2]!, JSON.stringify(s));
