// Writes a game for the battle items' Market chips (D-1103 point 1315): `npx tsx test/gui/item-buy-save.ts <file>`: seed 4's week 1 board,
// the Market built (T1-T2 goods on sale), the Arsenal with every T1-T3 item unlocked, the items' goods at none (every item short), the
// medium card picked and its squad filled.
import { writeFileSync } from 'node:fs';
import { BATTLE_ITEMS, MARKET, choices, newGame, step } from '../../src/engine';
import { makeBuilding } from '../../src/engine/base';
import { makeBoard } from '../../src/engine/quest/board';
import { autoPick } from '../../src/cli/policy';

let s = newGame({ seed: 4 });
while (!(s.phase === 'plan' && s.screen.name === 'board')) { const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state; }
const w = s.base.buildings['War Room'];
if (w) { w.tier = Math.max(w.tier, 3) as typeof w.tier; Object.assign(w.nodes, { t2: 1, t3: 1, 'special:Medium quests': 1, 'special:Hard quests': 1 }); }
const a = (s.base.buildings.Arsenal ??= makeBuilding('Arsenal'));
a.tier = 3; a.nodes.t2 = 1; a.nodes.t3 = 1;
for (const d of BATTLE_ITEMS) if (d.tier <= 3) a.nodes[`special:${d.unlock}`] = 1;
const mk = (s.base.buildings[MARKET] ??= makeBuilding(MARKET)); mk.tier = 2; mk.nodes.t2 = 1;
for (const g of new Set(BATTLE_ITEMS.flatMap(d => d.goods))) s.stock[g] = 0;
s.gold = 2000; s.events.active = [];
s.quest.board = makeBoard(s); s.quest.plan = { quest: null, squad: [] };
const q = s.quest.board.find(x => x.difficulty === 'medium') ?? s.quest.board.at(-1)!;
s = step(s, { t: 'selectQuest', quest: q.id }).state;
s = step(s, { t: 'fillSquad' }).state;
writeFileSync(process.argv[2]!, JSON.stringify(s));
console.log(`squad ${s.quest.plan.squad.length}; market ${!!s.base.buildings[MARKET]}`);
