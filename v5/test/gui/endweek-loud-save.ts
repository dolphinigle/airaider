// Writes a game for test/gui/endweek-loud.mjs (D-1103 point 999): seed 4 played by the auto-player to the first planning base screen whose
// week plan warns both of idle units and of work a missing tile would take (missingTiles). `npx tsx test/gui/endweek-loud-save.ts <path>`.
import { writeFileSync } from 'node:fs';
import { choices, missingTiles, newGame, step, weekPlan } from '../../src/engine';
import { autoPick } from '../../src/cli/policy';

let s = newGame({ seed: 4 });
for (let n = 0; n < 40000 && s.week < 40; n++) {
  if (s.phase === 'plan' && s.screen.name === 'base') { const k = weekPlan(s).warnings.map(w => w.kind); if (k.includes('tiles') && k.includes('idle') && missingTiles(s)?.canN) break; }
  const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state;
}
writeFileSync(process.argv[2]!, JSON.stringify(s));
