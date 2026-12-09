// Writes a game for the Last week door (D-1103 points 1296, 1312): `npx tsx test/gui/last-report-save.ts <path>`: the auto-player's
// seed-3 game played to week 6's planning on the hold, so last week's report is there to reread.
import { writeFileSync } from 'node:fs';
import { choices, newGame, step } from '../../src/engine';
import { autoPick } from '../../src/cli/policy';

let s = newGame({ seed: 3 }), guard = 0;
while (!(s.week >= 6 && s.phase === 'plan' && s.screen.name === 'base') && guard++ < 60000) s = step(s, autoPick(s, choices(s))!.cmd).state;
writeFileSync(process.argv[2]!, JSON.stringify(s));
console.log(`week ${s.week}, report of week ${s.report?.week}`);
