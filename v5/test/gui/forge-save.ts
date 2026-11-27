// Writes a game with the Forge and the Broker's Hall built (D-0802, D-1096), building relic slots open, three Materials held, a
// relic loose and a relic request dealt, for test/gui/forge.mjs and CLI checks: `npx tsx test/gui/forge-save.ts <path>`.
import { writeFileSync } from 'node:fs';
import { newGame } from '../../src/engine';
import { RELIC_NODE, makeBuilding } from '../../src/engine/base';
import { BROKER, dealBroker } from '../../src/engine/contracts';
import { newMaterial } from '../../src/engine/roster';
import type { Merc, Relic } from '../../src/engine/types';

const s = newGame({ seed: 11 });
s.phase = 'plan'; s.screen = { name: 'base' }; s.week = 12; s.gold = 900;
s.base.buildings.Forge = makeBuilding('Forge', 9);
s.base.buildings[BROKER] = makeBuilding(BROKER, 10);
s.base.relicSlots = true;
s.base.prestige.entries.push({ id: 'pe900', kind: 'research', building: '', node: RELIC_NODE, label: RELIC_NODE, cost: 0, disabled: false, eff: 1, week: 1 });
const [a, b] = s.roster.mercs as [Merc, Merc];
a.skills.Smithing = { star: 3, level: 9, xp: 0 };
b.skills.Crafting = { star: 2, level: 5, xp: 0 };
b.skills.Cooking = { star: 3, level: 5, xp: 0 };
s.base.buildings.Forge!.jobs[0]!.workers = [a.id];
for (const [star, value] of [[4, 120], [3, 300], [2, 40]] as const) s.roster.materials.push(newMaterial(s, star, value, `Unidentified material ${'★'.repeat(star)}: a strange find`, [{ group: 'Trait', kind: 'Type', name: 'Metalwork', strength: 'probably' }, { group: 'Skill', name: 'Smithing', strength: 'guaranteed' }]));
// a loose relic of the first building slot's Type, for the Stock screen's placement panel and a re-forge
const ask = s.base.buildings['Work Yard']!.relicAsk[0]!;
const loose: Relic = {
  id: 'r900', name: 'Tribal Ironbark Mallet', type: ask, star: 3, value: 150, craftsmanship: 1,
  qualities: [{ group: 'Style', value: 'Tribal', star: 3 }, { group: 'Skill', value: 'Crafting', star: 2 }], traits: ['Sturdy'], slot: null, text: 'Heavy, and it knows it.',
};
s.roster.relics.push(loose);
s.broker = { level: 2, requests: [], lean: [], taken: { captive: 0, relic: 0, gold: 0 }, menu: { type: ask, difficulty: 'easy', star: 2 } };
dealBroker(s, []);
writeFileSync(process.argv[2]!, JSON.stringify(s));
console.log(`${s.roster.materials.map(g => `${g.name} ${g.star}★ value ${g.value}`).join(' · ')} · loose ${loose.type} · ${s.broker.relic?.text}`);
