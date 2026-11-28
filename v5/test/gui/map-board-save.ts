// Writes the game test/gui/map-board.mjs plays (D-1146): a seed's week 1 on the quest board, nothing picked, the events cleared
// (no headline popup), so the board opens on the world map with this week's cards and their pins.
//   npx tsx test/gui/map-board-save.ts <dir> [seed]  →  <dir>/map-board.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { choices, newGame, step } from '../../src/engine';
import { autoPick } from '../../src/cli/policy';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
let s = newGame({ seed: Number(process.argv[3] ?? 1) });
while (!(s.phase === 'plan' && s.screen.name === 'board')) { const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state; }
s.events.active = [];
s.quest.plan = { quest: null, squad: [] };
writeFileSync(join(dir, 'map-board.json'), JSON.stringify(s));
console.log(JSON.stringify({ save: join(dir, 'map-board.json'), board: s.quest.board.map(q => `${q.difficulty} ${q.title} @ ${q.place?.location ?? '?'}`) }));
