// E-0469: a save whose quest board holds a faction quest (for the audit screenshots, shot.mjs). Seed by the auto-player until the
// board shows a card with q.faction; prints what it found.   cd v5 && npx tsx ../experiments/E-0469-*/save.ts <out.json> [seed] [maxWeek]
import { writeFileSync } from 'node:fs';
import { choices, newGame, step } from '../../v5/src/engine';
import { autoPick } from '../../v5/src/cli/policy';
import { makeBuilding } from '../../v5/src/engine/base';
import { EMBASSY, FACTIONS, favourKey } from '../../v5/src/engine/factions';
const out = process.argv[2] ?? 'board.json', seed = +(process.argv[3] ?? 3), maxWeek = +(process.argv[4] ?? 60);
let s = newGame({ seed }), n = 0, lastWeek = -1;
while (s.week < maxWeek && n++ < 200000) {
  // the auto-player never builds the Embassy: from week 12 it stands and every faction sits at favour 700 (all deal, weight 4)
  if (s.week >= 12 && !s.base.buildings[EMBASSY]) { s.base.buildings[EMBASSY] = makeBuilding(EMBASSY); for (const f of FACTIONS) s.stock[favourKey(f)] = 700; }
  const facs = s.quest.board.filter(q => q.faction);
  if (s.week !== lastWeek && s.screen.name === 'board') {
    lastWeek = s.week;
    console.log('week', s.week, 'faction cards', facs.map(q => `${q.faction!.id}:${q.difficulty}:${q.title}`).join(' | '));
    if (facs.length >= 2) break;
  }
  const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state;
}
console.log('screen', s.screen.name, 'week', s.week, 'board', s.quest.board.length);
writeFileSync(out, JSON.stringify(s));
