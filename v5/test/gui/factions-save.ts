// Writes a game for test/gui/factions.mjs (the overnight panels, D-1121 to D-1127): `npx tsx test/gui/factions-save.ts <path>` writes
// the auto-player's seed-7 game at week 22 (memories, relationships, events and conditions of its own), then the Embassy built,
// favour with a few factions (Western Kingdom 650, Elven Woods 170, Orc Horde 45, the Eastern Empire in debt), a running War
// (Elven Woods vs Orc Horde) and a forecast Trade alliance (Western Kingdom and Southern Isles), the board dealt again (faction cards)
// and a debtor's threat card on it. Planning, on the Base screen.
import { writeFileSync } from 'node:fs';
import { choices, newGame, step } from '../../src/engine';
import { makeBuilding } from '../../src/engine/base';
import { EMBASSY, favourKey } from '../../src/engine/factions';
import { makeBoard } from '../../src/engine/quest';
import { makeThreatQuest } from '../../src/engine/quest/board';
import { autoPick } from '../../src/cli/policy';

let s = newGame({ seed: 7 }), guard = 0;
while (!(s.week >= 22 && s.phase === 'plan' && s.screen.name === 'base') && guard++ < 60000) s = step(s, autoPick(s, choices(s))!.cmd).state;
s.base.buildings[EMBASSY] ??= makeBuilding(EMBASSY, 40);
s.factions ??= { lanes: {}, blueprints: [], searches: [] };
for (const [id, n] of Object.entries({ kingdom: 650, woods: 170, horde: 45, empire: -15 })) s.stock[favourKey(id)] = n;
s.factions.relations = [
  { id: 'relG1', a: 'woods', b: 'horde', kind: 'military', stance: 'conflict', announced: s.week - 4, starts: s.week - 1, ends: s.week + 8 },
  { id: 'relG2', a: 'kingdom', b: 'isles', kind: 'trade', stance: 'alliance', announced: s.week, starts: s.week + 3, ends: s.week + 13 },
];
s.quest.board = makeBoard(s);
s.quest.board.push(makeThreatQuest(s, { kind: 'debt', due: s.week + 3, faction: 'empire' }));
writeFileSync(process.argv[2]!, JSON.stringify(s));
console.log(`week ${s.week} ${s.screen.name} ${s.phase}; board: ${s.quest.board.map(q => `${q.title}${q.faction ? ` [${q.faction.id}]` : ''}${q.threat ? ' THREAT' : ''}`).join(' | ')}`);
console.log(`chronicle ${s.chronicle?.length ?? 0} entries; relations ${JSON.stringify(Object.keys(s.relations ?? {}))}`);
