// Writes a game with the Contracts Office built, a Broker at work and a dealt board, for test/gui/contracts.mjs; the Captive Yard
// stands with two captives in its pens (D-0428), so the board can hold a Captive buyer and the base lists the Pens door.
import { writeFileSync } from 'node:fs';
import { newGame } from '../../src/engine';
import { makeBuilding } from '../../src/engine/base';
import { OFFICE, dealBoard } from '../../src/engine/contracts';
import { YARD, newMerc } from '../../src/engine/roster';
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
s.base.buildings[YARD] = makeBuilding(YARD, 10);
s.base.buildings.Prison ??= makeBuilding('Prison', 30); // D-1063: the pens are the Prison's
for (const star of [1, 2]) s.roster.pens.push(newMerc(s, { captive: true, leans: (star > 1 ? [{ group: 'Skill' as const, name: 'Smithing', star, strength: 'guaranteed' as const }] : []), dropLevel: 3 }));
dealBoard(s, []);
writeFileSync(process.argv[2]!, JSON.stringify(s));
console.log(s.contracts.offers.map(o => o.text).join('\n'));
