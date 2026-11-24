// Writes the game test/gui/quest-player.mjs plays (D-1116): seed 4's week 1 on the quest board, the War Room open to hard quests, the hard
// card (medium by default) picked at quest level 1 (so the squad lives to the boss and the hoard) and filled.
//   npx tsx test/gui/quest-player-save.ts <dir> [seed] [easy|medium|hard]  →  <dir>/quest-player.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { choices, newGame, step } from '../../src/engine';
import { makeBoard } from '../../src/engine/quest/board';
import { autoPick } from '../../src/cli/policy';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
let s = newGame({ seed: Number(process.argv[3] ?? 4) });
while (!(s.phase === 'plan' && s.screen.name === 'board')) { const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state; }
const w = s.base.buildings['War Room'];
if (w) { w.tier = Math.max(w.tier, 3) as typeof w.tier; Object.assign(w.nodes, { t2: 1, t3: 1, 'special:Medium quests': 1, 'special:Hard quests': 1 }); }
s.events.active = [];
s.quest.board = makeBoard(s);
s.quest.plan = { quest: null, squad: [] };
const q = s.quest.board.find(x => x.difficulty === (process.argv[4] ?? 'medium')) ?? s.quest.board.at(-1)!;
q.level = 1;
s = step(s, { t: 'selectQuest', quest: q.id }).state;
s = step(s, { t: 'fillSquad' }).state;
writeFileSync(join(dir, 'quest-player.json'), JSON.stringify(s));
console.log(JSON.stringify({ save: join(dir, 'quest-player.json'), quest: `${q.difficulty} ${q.title}`, place: q.place, nodes: q.nodes.map(n => n.kind + (n.kind === 'fight' && n.boss ? ' (boss)' : '')) }));
