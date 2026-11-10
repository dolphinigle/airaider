// Writes a game for test/gui/plots.mjs (the Base map's plots, D-0317): `npx tsx test/gui/plots-save.ts <dir>` writes
//   <dir>/plots.json: the auto-player's base at week 6 (seed 7) on the Base screen, planning, with gold and wood for a build
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { choices, newGame, step } from '../../src/engine';
import { autoPick } from '../../src/cli/policy';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
let s = newGame({ seed: 7 }), guard = 0;
while (!(s.week >= 6 && s.phase === 'plan' && s.screen.name === 'base') && guard++ < 20000) s = step(s, autoPick(s, choices(s))!.cmd).state;
s.gold += 500; s.stock.wood = (s.stock.wood ?? 0) + 20; // something affordable to build
s.events.active = [];
writeFileSync(join(dir, 'plots.json'), JSON.stringify(s));
console.log(join(dir, 'plots.json'), `week ${s.week}`, s.screen.name, s.phase, choices(s).filter(c => c.cmd.t === 'build').map(c => c.label).join(' | '));
