// Writes a game with the Prison (the pens, D-1063) holding three captives, the Training Pit with a Trainer at work, Captive
// Quarters with a free cell, the Interrogation Room with a Warden (D-0857), the Contracts Office with a Broker and a dealt board holding a Captive buyer, a met captive Stranger
// and gold, for test/gui/pens.mjs and CLI checks (D-0428): `npx tsx test/gui/pens-save.ts <path>`.
import { writeFileSync } from 'node:fs';
import { newGame } from '../../src/engine';
import { WARD_NODE, makeBuilding } from '../../src/engine/base';
import { OFFICE, captiveMatches, dealBoard } from '../../src/engine/contracts';
import { PIT, YARD, newMerc } from '../../src/engine/roster';
import type { Merc } from '../../src/engine/types';

const s = newGame({ seed: 11 });
s.phase = 'plan'; s.screen = { name: 'base' }; s.week = 14; s.gold = 400;
const [trainer, broker] = s.roster.mercs as [Merc, Merc];
s.base.buildings[YARD] = makeBuilding(YARD, 9);
s.base.buildings.Prison ??= makeBuilding('Prison', 30); // D-1063: the pens are the Prison's
s.base.buildings[PIT] = makeBuilding(PIT, 9);
trainer.skills.Intimidation = { star: 3, level: 4, xp: 0 };
trainer.level = 6; trainer.morale = 60; trainer.moraleLevel = 6;
s.base.buildings[PIT]!.jobs[0]!.workers = [trainer.id];
s.base.output[PIT] = 2;
if (!s.base.buildings['Prison']) s.base.buildings['Prison'] = makeBuilding('Prison', 9);
s.base.buildings[OFFICE] = makeBuilding(OFFICE, 9);
broker.skills.Negotiation = { star: 3, level: 3, xp: 0 };
s.base.buildings[OFFICE]!.jobs[0]!.workers = [broker.id];
s.base.output[OFFICE] = 2.4;
for (const [star, level] of [[1, 3], [2, 4], [3, 6]] as const) s.roster.pens.push(newMerc(s, { captive: true, leans: (star > 1 ? [{ group: 'Skill' as const, name: 'Smithing', star, strength: 'guaranteed' as const }] : []), dropLevel: level }));
// as if trained at the Pit already: a skill above BASE 1, so a Captive buyer built on it can be filled now (asks start at 2)
const [, two, three] = s.roster.pens as [Merc, Merc, Merc];
two.skills.Nature = { ...two.skills.Nature!, level: 2, xp: 0 };
three.skills.Mining = { ...three.skills.Mining!, level: 3, xp: 0 };
s.roster.met.push(newMerc(s, { captive: true, leans: [{ group: 'Skill', name: 'Smithing', star: 2, strength: 'guaranteed' }], dropLevel: 4 }));
// D-0857: the Interrogation Room bought, a Warden (the third starter, Intimidation 8) in its place
const warden = s.roster.mercs[2]!, yard = s.base.buildings[YARD]!;
warden.skills.Intimidation = { star: 3, level: 8, xp: 0 }; warden.level = 10; warden.morale = 1e6; warden.moraleLevel = 10;
for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(x => x !== warden.id);
yard.nodes[WARD_NODE] = 1; yard.jobs[0]!.slots = 1; yard.jobs[0]!.workers = [warden.id];
// deal until a Captive buyer stands that a captive fills now (the board is random; the seed is fixed, so this is deterministic)
const fillable = (): boolean => s.contracts.offers.some(o => o.kind === 'captive' && captiveMatches(s, o).length > 0);
for (let i = 0; i < 400 && !fillable(); i++) dealBoard(s, []);
if (!fillable()) console.warn('no fillable Captive buyer dealt (pre-existing since the board changes: the buyer steps of pens.mjs will fail)');
writeFileSync(process.argv[2]!, JSON.stringify(s));
console.log(s.contracts.offers.map(o => o.text).join('\n'));
