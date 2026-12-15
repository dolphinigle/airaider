// Writes the game test/gui/items.mjs loads (the quest rework: battle items on the quest board, the Arsenal card, rarity borders):
//   npx tsx test/gui/items-save.ts <dir>  →  <dir>/items.json: seed 4 played by the auto-player to week 40, then on the quest board with the
//   Arsenal built at tier 3 (every T1-T3 upgrade bought), its goods in stock but one (rope short: the Climbing rope greyed, D-1103 point 1583), the War Room's ladder
//   and the nightmare open, the medium quest picked with a full squad and one item packed.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { BATTLE_ITEMS, choices, newGame, step } from '../../src/engine';
import { makeBuilding } from '../../src/engine/base';
import { makeBoard } from '../../src/engine/quest/board';
import { autoPick } from '../../src/cli/policy';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
let s = newGame({ seed: 4 });
while (s.week < 40) { const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state; }
while (!(s.phase === 'plan' && s.screen.name === 'board')) { const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state; }
const a = (s.base.buildings.Arsenal ??= makeBuilding('Arsenal'));
a.tier = 3; a.nodes.t2 = 1; a.nodes.t3 = 1;
for (const d of BATTLE_ITEMS) if (d.tier <= 3) a.nodes[`special:${d.unlock}`] = 1;
const w = s.base.buildings['War Room']!;
w.tier = 4; Object.assign(w.nodes, { t2: 1, t3: 1, t4: 1, 'special:Medium quests': 1, 'special:Hard quests': 1, 'special:Nightmare quests': 1 });
for (const g of new Set(BATTLE_ITEMS.flatMap(d => d.goods))) s.stock[g] = 60;
s.stock.rope = 0; // the Climbing rope short (D-1103 point 1583: rope): greyed with the reason
s.quest.board = makeBoard(s);
s.quest.plan = { quest: null, squad: [] };
const q = s.quest.board.find(x => x.difficulty === 'medium') ?? s.quest.board.find(x => x.difficulty === 'hard')!;
s = step(s, { t: 'selectQuest', quest: q.id }).state;
s = step(s, { t: 'fillSquad' }).state;
const first = s.quest.plan.squad[0]!, pick = choices(s).find(c => c.cmd.t === 'packItem' && c.cmd.unit === first);
if (pick) s = step(s, pick.cmd).state;
writeFileSync(join(dir, 'items.json'), JSON.stringify(s));
console.log(JSON.stringify({ save: join(dir, 'items.json'), quest: q.difficulty, squad: s.quest.plan.squad.length, packed: s.quest.plan.items ?? {} }));
