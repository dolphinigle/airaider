// Writes a game for test/gui/autolv.mjs (D-0544): `npx tsx test/gui/autolv-save.ts <dir>` writes <dir>/autolv.json: week 1 on the
// base with a Mess Hall serving vegetables (Morale not under 0) and the first merc's XP bar full, so End week levels it to 2.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { newGame, xpToNext } from '../../src/engine';
import { makeBuilding } from '../../src/engine/base';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
const s = newGame({ seed: 7 });
s.phase = 'plan'; s.screen = { name: 'base' };
s.base.buildings['Mess Hall'] = makeBuilding('Mess Hall', 4); s.stock.vegetables = 50;
const m = s.roster.mercs[0]!; m.xp = xpToNext(m);
s.events.active = [];
writeFileSync(join(dir, 'autolv.json'), JSON.stringify(s));
console.log(join(dir, 'autolv.json'));
