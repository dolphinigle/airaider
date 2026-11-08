// Writes a game with the Smithy built (the forge, D-0427), building relic slots open, three Materials held, a forged relic
// loose and gold to spend, for test/gui/forge.mjs and CLI checks: `npx tsx test/gui/forge-save.ts <path>`.
import { writeFileSync } from 'node:fs';
import { newGame } from '../../src/engine';
import { RELIC_NODE, makeBuilding } from '../../src/engine/base';
import { newMaterial } from '../../src/engine/roster';
import type { Merc, Relic } from '../../src/engine/types';

const s = newGame({ seed: 11 });
s.phase = 'plan'; s.screen = { name: 'base' }; s.week = 12; s.gold = 900;
s.base.buildings.Smithy = makeBuilding('Smithy', 9);
s.base.relicSlots = true;
s.base.prestige.entries.push({ id: 'pe900', kind: 'research', building: '', node: RELIC_NODE, label: RELIC_NODE, cost: 0, disabled: false, eff: 1, week: 1 });
const [a, b] = s.roster.mercs as [Merc, Merc];
a.skills.Smithing = { star: 3, level: 4, xp: 0 };
b.skills.Crafting = { star: 2, level: 2, xp: 0 };
b.skills.Cooking = { star: 3, level: 5, xp: 0 };
for (const [star, level] of [[4, 9], [3, 6], [2, 4]] as const) s.roster.materials.push(newMaterial(s, star, level, `Unidentified material ${'★'.repeat(star)}: a strange find`, [{ group: 'Trait', kind: 'Type', name: 'Tool', strength: 'probably' }, { group: 'Skill', name: 'Smithing', strength: 'guaranteed' }]));
// a loose relic of the first building slot's Type, for the Stock screen's placement panel
const ask = s.base.buildings['Work Yard']!.relicAsk[0]!;
const loose: Relic = {
  id: 'r900', name: 'Tribal Ironbark Mallet', type: ask, star: 3, level: 6, craftsmanship: 2.5,
  qualities: [{ group: 'Style', value: 'Tribal', star: 3 }, { group: 'Skill', value: 'Crafting', star: 2 }], traits: ['Sturdy'], slot: null, text: 'Heavy, and it knows it.',
};
s.roster.relics.push(loose);
writeFileSync(process.argv[2]!, JSON.stringify(s));
console.log(`${s.roster.materials.map(g => `${g.name} ${g.star}★ ${g.leans.map(l => l.name).join('/')}`).join(' · ')} · loose ${loose.type}`);
