// Writes a game with the Reliquary built and a few relics in stock (D-1179), for test/gui/relics.mjs: `npx tsx test/gui/relics-save.ts <path>`.
// D-1181: the Reliquary at tier 2 with an Artisan at work, a stock relic in the material slot, and one crafted relic (Made by, its material,
// a lore line standing in for the AI's); it opens on the Reliquary's card.
import { writeFileSync } from 'node:fs';
import { newGame } from '../../src/engine';
import { makeBuilding, RELIQUARY } from '../../src/engine/base';
import { newRelic } from '../../src/engine/roster/relics';

const s = newGame({ seed: 11 });
s.phase = 'plan'; s.screen = { name: 'building', id: RELIQUARY, from: 'base' }; s.week = 20; s.gold = 400;
s.base.buildings[RELIQUARY] = makeBuilding(RELIQUARY, 4);
const rq = s.base.buildings[RELIQUARY]!; rq.tier = 2; rq.nodes.t2 = 1;
const types = ['Metalwork', 'Furniture', 'Clothing', 'Baubles', 'Literature', 'Artwork'] as const;
for (let i = 0; i < 6; i++) (newRelic(s, 1 + (i % 4), 100 + 50 * i, `Relic ${i}`, [], [types[i]!]));
const r0 = s.roster.relics[0]!, r1 = s.roster.relics[1]!; r0.holder = s.roster.mercs[0]!.id; r0.given = 18; r1.holder = s.roster.mercs[1]!.id; r1.given = 20;
const smith = s.roster.mercs[2]!;
rq.jobs[0]!.workers = [smith.id];
rq.material = s.roster.relics[4]!.id; // a stock relic sacrificed at End week
const made = newRelic(s, 3, 387, '', [], ['Clothing'], { by: smith.id, name: smith.name, material: { name: 'Frost Cloak', type: 'Clothing' } });
made.text = `A frost-blue cloak stitched with a wolf hunt on the north road. ${smith.name} worked the old cloak's threads into the hem.`;
writeFileSync(process.argv[2]!, JSON.stringify(s));
