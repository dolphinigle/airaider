// Writes a game with the Contracts Office built, a Broker at work and a dealt board, for test/gui/contracts.mjs.
import { writeFileSync } from 'node:fs';
import { newGame } from '../../src/engine';
import { makeBuilding } from '../../src/engine/base';
import { OFFICE, dealBoard } from '../../src/engine/contracts';
import type { Merc } from '../../src/engine/types';

const s = newGame({ seed: 11 });
s.phase = 'plan'; s.screen = { name: 'base' }; s.week = 6;
s.base.buildings[OFFICE] = makeBuilding(OFFICE, 9);
const [broker, a] = s.roster.mercs as [Merc, Merc];
broker.skills.Negotiation = { star: 3, level: 3, xp: 0 };
a.skills.Cooking = { star: 3, level: 3, xp: 0 };
s.base.buildings[OFFICE]!.jobs[0]!.workers = [broker.id];
s.base.output[OFFICE] = 2.4;
s.stock = { wood: 60, planks: 12 };
dealBoard(s, []);
writeFileSync(process.argv[2]!, JSON.stringify(s));
console.log(s.contracts.offers.map(o => o.text).join('\n'));
