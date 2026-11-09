// Writes a game for test/gui/drag.mjs (the Base screen's drag-and-drop Jobs): `npx tsx test/gui/drag-save.ts <dir>` writes
//   <dir>/drag.json: the auto-player's base at week 16 (seed 9) on the Base screen, planning, with one worker freed to the bench
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { choices, newGame, step } from '../../src/engine';
import { autoPick } from '../../src/cli/policy';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
let s = newGame({ seed: 9 }), guard = 0;
while (!(s.week >= 16 && s.phase === 'plan' && s.screen.name === 'base') && guard++ < 20000) s = step(s, autoPick(s, choices(s))!.cmd).state;
// a worker on the bench (no Job), so a free face can be dragged in: the first merc's Job is let go
const m = s.roster.mercs.find(x => Object.values(s.base.buildings).some(b => b.jobs.some(j => j.workers.includes(x.id))));
if (m) for (const b of Object.values(s.base.buildings)) for (const j of b.jobs) j.workers = j.workers.filter(w => w !== m.id);
s.events.active = [];
writeFileSync(join(dir, 'drag.json'), JSON.stringify(s));
console.log(join(dir, 'drag.json'), `week ${s.week}`, s.screen.name, s.phase);
