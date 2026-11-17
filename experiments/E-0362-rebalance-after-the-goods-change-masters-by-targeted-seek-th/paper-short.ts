// needsShort (End-week shortage warning) vs the engine's draw for an UNSTAFFED tier-2 Laundry with Wash Day on.
import { newGame } from '/home/irvan/airaider-rebal/v5/src/engine';
import { makeBuilding, needItems, treeOf, consumeNeeds, needsShort, noFed } from '/home/irvan/airaider-rebal/v5/src/engine/base';
import { needNotes } from '/home/irvan/airaider-rebal/v5/src/engine/week';

const s = newGame({ seed: 1 }) as any;
const b = makeBuilding('Laundry', 6), t2 = treeOf('Laundry').find(n => n.kind === 'tier' && n.tier === 2)!;
const wash = needItems('Clothing').find(i => i.label === 'Washing')!.node!;
b.nodes[t2.id] = 1; b.nodes[wash] = 1; b.tier = 2;
s.base.buildings['Laundry'] = b;
s.base.research = [...new Set([...(s.base.research ?? []), 'Laundry'])];
const n = s.roster.mercs.length;
s.stock.water = 0.2; s.stock.linen = 100; // Drink ration n x 0.15 water + Wash Day n x 0.15/2 x 2.5 water
console.log('mercs', n, 'Laundry jobs', JSON.stringify(b.jobs));
console.log('needsShort:', JSON.stringify(needsShort(s)));
const before = { water: s.stock.water, linen: s.stock.linen };
consumeNeeds(s, [], noFed());
console.log('engine used: water', (before.water - s.stock.water).toFixed(3), 'linen', (before.linen - s.stock.linen).toFixed(3));
console.log('engine demand would be: water', (n * 0.15 + n * 0.075 * 2.5).toFixed(3), 'linen', (n * 0.075 / 1.5).toFixed(3));
console.log('needNotes Clothing:', needNotes(s, 'Clothing'));
