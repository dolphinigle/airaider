// Writes the game test/gui/research.mjs loads (D-0462): `npx tsx test/gui/research-save.ts <dir> [--weeks 120] [--from <save>]`
//   <dir>/research-late.json: seed 3 played by the auto-player for N weeks (a real late base: most buildings built, tiers 2 to 4,
//     dozens of open boosts), then the week's quest skipped, so the game waits on the base screen with its gold.
//   With --from, a save already played (the CLI's `new --seed 3` + `auto --weeks N`) is used instead of playing again.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { choices, newGame, step } from '../../src/engine';
import { autoPick } from '../../src/cli/policy';
import type { GameState } from '../../src/engine/types';

const arg = (k: string, d?: string): string | undefined => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const dir = process.argv[2] ?? '.', weeks = Number(arg('--weeks', '120')), from = arg('--from');
mkdirSync(dir, { recursive: true });
let s: GameState = from ? (JSON.parse(readFileSync(from, 'utf8')) as GameState) : newGame({ seed: 3 });
if (!from) {
  let guard = 0;
  while ((s.week <= weeks || s.phase !== 'plan' || s.screen.name !== 'board') && guard++ < 400_000) { const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state; }
}
// to the base: skip this week's quest (the board's listed choice), or back from any base screen
for (let k = 0; k < 4 && s.screen.name !== 'base'; k++) {
  const cs = choices(s), c = cs.find(x => x.id === 'skip') ?? cs.find(x => x.id === 'back');
  if (!c) break;
  s = step(s, c.cmd).state;
}
writeFileSync(join(dir, 'research-late.json'), JSON.stringify(s));
console.log(`week ${s.week} ${s.phase}/${s.screen.name} · ${Object.keys(s.base.buildings).length} buildings · gold ${s.gold}`);
