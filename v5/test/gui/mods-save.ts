// Writes the game test/gui/mods.mjs loads (D-1000 to D-1003, D-1002): quest cards with starred mod chips, the item picker's counters/helps
// tags, then a run whose big tally ticks up.
//   npx tsx test/gui/mods-save.ts <dir>  →  <dir>/mods.json: seed 4 played by the auto-player to week 30, then on the quest board with the
//   Arsenal at tier 3 (every T1-T3 unlock), every item good in stock, the War Room's ladder open to the nightmare, the medium card dealt
//   Ambush 1½★ and Evasive 1★ (Vigil charm and Paralytic Poison counter them; the Padded jack and the bombs help), picked and filled.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { BATTLE_ITEMS, choices, newGame, step } from '../../src/engine';
import { makeBuilding } from '../../src/engine/base';
import { makeBoard } from '../../src/engine/quest/board';
import { autoPick } from '../../src/cli/policy';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
let s = newGame({ seed: 4 });
while (s.week < 30) { const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state; }
while (!(s.phase === 'plan' && s.screen.name === 'board')) { const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state; }
const a = (s.base.buildings.Arsenal ??= makeBuilding('Arsenal', 40));
a.tier = 3; a.nodes.t2 = 1; a.nodes.t3 = 1;
for (const d of BATTLE_ITEMS) if (d.tier <= 3) a.nodes[`special:${d.unlock}`] = 1;
const w = s.base.buildings['War Room']!;
w.tier = 4; Object.assign(w.nodes, { t2: 1, t3: 1, t4: 1, 'special:Medium quests': 1, 'special:Hard quests': 1, 'special:Nightmare quests': 1 });
for (const g of new Set(BATTLE_ITEMS.flatMap(d => d.goods))) s.stock[g] = 60;
s.events.active = [];
s.quest.board = makeBoard(s);
s.quest.plan = { quest: null, squad: [] };
const q = s.quest.board.find(x => x.difficulty === 'medium')!;
q.mods = ['Ambush', 'Evasive']; q.stars = { ...q.stars, Ambush: 1.5, Evasive: 1 };
q.level = Math.max(1, q.level - 2); // a run the squad wins, so the tally fills
s = step(s, { t: 'selectQuest', quest: q.id }).state;
s = step(s, { t: 'fillSquad' }).state;
writeFileSync(join(dir, 'mods.json'), JSON.stringify(s));
console.log(JSON.stringify({ save: join(dir, 'mods.json'), cards: s.quest.board.map(x => `${x.difficulty}: ${x.mods.map(m => `${m} ${x.stars?.[m as 'Swarm'] ?? ''}`).join(', ')}`), squad: s.quest.plan.squad.map(id => s.roster.mercs.find(m => m.id === id)?.battle[0]?.skill ?? 'none') }));
