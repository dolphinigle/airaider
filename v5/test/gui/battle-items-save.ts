// Writes the game test/gui/battle-items.mjs plays (D-1119: battle items show when they act): seed 4's week 1 on the quest board, the War
// Room open to hard quests, the Arsenal built with every T1-T3 item unlocked and its goods in stock, the medium card at quest level 1, the
// squad filled, a Climbing rope (D-1103 point 1583; was the Bandages) on the first merc and a Healing draught on the second (that merc at 45% HP, so the draught fires early).
//   npx tsx test/gui/battle-items-save.ts <dir> [seed]  →  <dir>/battle-items.json
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { BATTLE_ITEMS, choices, newGame, step } from '../../src/engine';
import { makeBuilding } from '../../src/engine/base';
import { makeBoard } from '../../src/engine/quest/board';
import { maxHp } from '../../src/engine/roster';
import { autoPick } from '../../src/cli/policy';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
let s = newGame({ seed: Number(process.argv[3] ?? 4) });
while (!(s.phase === 'plan' && s.screen.name === 'board')) { const c = autoPick(s, choices(s)); if (!c) break; s = step(s, c.cmd).state; }
const w = s.base.buildings['War Room'];
if (w) { w.tier = Math.max(w.tier, 3) as typeof w.tier; Object.assign(w.nodes, { t2: 1, t3: 1, 'special:Medium quests': 1, 'special:Hard quests': 1 }); }
const a = (s.base.buildings.Arsenal ??= makeBuilding('Arsenal'));
a.tier = 3; a.nodes.t2 = 1; a.nodes.t3 = 1;
for (const d of BATTLE_ITEMS) if (d.tier <= 3) a.nodes[`special:${d.unlock}`] = 1;
for (const g of new Set(BATTLE_ITEMS.flatMap(d => d.goods))) s.stock[g] = 60;
s.events.active = [];
s.quest.board = makeBoard(s);
s.quest.plan = { quest: null, squad: [] };
const q = s.quest.board.find(x => x.difficulty === 'medium') ?? s.quest.board.at(-1)!;
q.level = 1;
s = step(s, { t: 'selectQuest', quest: q.id }).state;
s = step(s, { t: 'fillSquad' }).state;
const [m1, m2] = s.quest.plan.squad;
for (const [unit, item] of [[m1, 'rope'], [m2, 'draught']] as const) if (unit) s = step(s, { t: 'packItem', unit, item }).state;
const d = s.roster.mercs.find(m => m.id === m2);
if (d) d.hp = Math.round(maxHp(d) * 0.45);
writeFileSync(join(dir, 'battle-items.json'), JSON.stringify(s));
console.log(JSON.stringify({ save: join(dir, 'battle-items.json'), quest: `${q.difficulty} ${q.title}`, nodes: q.nodes.map(n => n.kind), packed: s.quest.plan.items ?? {} }));
