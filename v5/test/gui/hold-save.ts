// Writes the game test/gui/hold.mjs loads (the hold screen, WP3): `npx tsx test/gui/hold-save.ts <dir>` writes <dir>/hold.json: seed 7's
// opening, rich, with every slot of the ground, floor 1 over the buildings and floors -1 and -2 opened, the buildings that can be built
// placed (a 5 x 4 hold), two foundations on floor 2, the stairs slid apart, their tiers spread over 1-4 and one with its T5 upgrade (art tier 5), and four decorations on three floors.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { T5_NODE, buildable, newGame } from '../../src/engine';
import { applyBaseCommand, canOpen } from '../../src/engine/base';
import type { BaseCommand, GameEvent } from '../../src/engine/types';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
const s = newGame({ seed: 7 });
s.gold = 1e7; s.base.prestige.held = 1e5; s.phase = 'plan';
for (const g of ['wood', 'planks', 'stone', 'hides', 'iron', 'clay', 'bricks', 'furniture', 'glassware', 'steel', 'water', 'herbs', 'linen', 'leather', 'cloth', 'tools']) s.stock[g] = 1e5;
const run = (cmd: BaseCommand): string => { const ev: GameEvent[] = []; applyBaseCommand(s, cmd, ev); return ev.filter(e => e.t === 'error').map(e => (e as { text: string }).text).join('; '); };
const open = (floor: number): void => { for (let col = 0; col < 5; col++) if (canOpen(s, { col, floor })) run({ t: 'openSlot', col, floor }); };
open(-1); open(-2); open(1);
for (let round = 0; round < 3; round++) for (const b of buildable(s)) run({ t: 'build', building: b });
open(1);
for (const b of buildable(s)) run({ t: 'build', building: b });
run({ t: 'openSlot', col: 1, floor: 2 }); run({ t: 'openSlot', col: 2, floor: 2 }); // two bare foundations up top (no roof under them)
run({ t: 'stair', floor: 0, x: 2.5 }); run({ t: 'stair', floor: -1, x: 1.5 }); run({ t: 'stair', floor: -2, x: 3.5 });
Object.values(s.base.buildings).forEach((b, i) => { b.tier = ((i % 4) + 1) as 1 | 2 | 3 | 4; });
const top = Object.values(s.base.buildings).find(b => b.tier === 4);
if (top) top.nodes[T5_NODE] = 1;
s.base.hold.decor = [{ n: 4, floor: 0, x: -0.4 }, { n: 3, floor: 0, x: 3.3 }, { n: 10, floor: 1, x: 1.6 }, { n: 9, floor: -1, x: 2.7 }];
s.screen = { name: 'base' };
s.events.active = [];
writeFileSync(join(dir, 'hold.json'), JSON.stringify(s));
const rows = [2, 1, 0, -1, -2].map(f => `${f}: ${[0, 1, 2, 3, 4].map(c => s.base.hold.slots[`${c},${f}`] ?? '·').map(x => x || 'open').join(' | ')}`);
console.log(join(dir, 'hold.json'), '\n' + rows.join('\n'), '\nstairs', JSON.stringify(s.base.hold.stairs));
