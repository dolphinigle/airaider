// Writes the game test/gui/hold-build.mjs loads (the hold's Build mode, WP5): `npx tsx test/gui/hold-build-save.ts <dir>` writes
// <dir>/hold-build.json: seed 7's opening with gold, Prestige and goods to spare; floor -1 dug at columns 1-2; the Library built (3,0)
// and the Mine (in the first dug room, 1,-1); 2,-1 and 4,0 left open; three decorations in the chest and one on the dirt walk.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { newGame } from '../../src/engine';
import { applyBaseCommand } from '../../src/engine/base';
import type { BaseCommand, GameEvent } from '../../src/engine/types';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
const s = newGame({ seed: 7 });
s.gold = 5000; s.base.prestige.held = 1e4; s.phase = 'plan';
for (const g of ['wood', 'planks', 'stone', 'hides', 'iron', 'clay', 'bricks', 'furniture', 'glassware', 'steel', 'water', 'herbs', 'linen', 'leather', 'cloth', 'tools']) s.stock[g] = 1e4;
const run = (cmd: BaseCommand): void => {
  const ev: GameEvent[] = []; applyBaseCommand(s, cmd, ev);
  const bad = ev.filter(e => e.t === 'error').map(e => (e as { text: string }).text);
  if (bad.length) throw new Error(`${JSON.stringify(cmd)}: ${bad.join('; ')}`);
};
run({ t: 'openSlot', col: 1, floor: -1 }); run({ t: 'openSlot', col: 2, floor: -1 });
run({ t: 'build', building: 'Library' }); run({ t: 'build', building: 'Mine' });
s.base.hold.chest = [1, 2, 3];
s.base.hold.decor = [{ n: 4, floor: 0, x: -0.4 }];
s.screen = { name: 'base' };
s.events.active = [];
writeFileSync(join(dir, 'hold-build.json'), JSON.stringify(s));
const rows = [0, -1].map(f => `${f}: ${[0, 1, 2, 3, 4].map(c => s.base.hold.slots[`${c},${f}`] ?? '·').map(x => x || 'open').join(' | ')}`);
console.log(join(dir, 'hold-build.json'), '\n' + rows.join('\n'), '\nstairs', JSON.stringify(s.base.hold.stairs), 'gold', s.gold);
