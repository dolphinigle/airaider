// Writes a game for test/gui/autolv.mjs (D-0544): `npx tsx test/gui/autolv-save.ts <dir>` writes <dir>/autolv.json: week 1 on the
// base with a Mess Hall serving vegetables (Morale not under 0) and the first merc on the Work Yard, its Athletics bar a hair short,
// so End week's work takes Athletics to 2 and the merc levels to 2 (D-1094 point 33: the level is the top skill).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { newGame, skillXpNeed } from '../../src/engine';
import { makeBuilding } from '../../src/engine/base';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
const s = newGame({ seed: 7 });
s.phase = 'plan'; s.screen = { name: 'base' };
s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall', 4); s.stock.vegetables = 50;
const m = s.roster.mercs[0]!;
s.base.buildings['Work Yard']!.jobs[0]!.workers.push(m.id);
m.skills.Athletics!.xp = skillXpNeed(m.skills.Athletics!.level) - 0.01;
s.events.active = [];
writeFileSync(join(dir, 'autolv.json'), JSON.stringify(s));
console.log(join(dir, 'autolv.json'));
