// Writes the game test/gui/build-room.mjs loads (D-1103 point 930: another Dormitory room from the build menu): `npx tsx
// test/gui/build-room-save.ts <dir>` writes <dir>/build-room.json: seed 7's opening with gold and goods to spare, the Library built
// (3,0), floor -1 dug at column 1 (open), the ground lot 4,0 open.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { newGame } from '../../src/engine';
import { applyBaseCommand } from '../../src/engine/base';
import type { BaseCommand, GameEvent } from '../../src/engine/types';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
const s = newGame({ seed: 7 });
s.gold = 5000; s.base.prestige.held = 1e4; s.phase = 'plan';
for (const g of ['wood', 'planks', 'stone', 'hides', 'clay', 'water']) s.stock[g] = 1e3;
const run = (cmd: BaseCommand): void => {
  const ev: GameEvent[] = []; applyBaseCommand(s, cmd, ev);
  const bad = ev.filter(e => e.t === 'error').map(e => (e as { text: string }).text);
  if (bad.length) throw new Error(`${JSON.stringify(cmd)}: ${bad.join('; ')}`);
};
run({ t: 'openSlot', col: 1, floor: -1 });
run({ t: 'build', building: 'Library' });
s.screen = { name: 'base' };
s.events.active = [];
writeFileSync(join(dir, 'build-room.json'), JSON.stringify(s));
const rows = [0, -1].map(f => `${f}: ${[0, 1, 2, 3, 4].map(c => s.base.hold.slots[`${c},${f}`] ?? '·').map(x => x || 'open').join(' | ')}`);
console.log(join(dir, 'build-room.json'), '\n' + rows.join('\n'), 'gold', s.gold);
