// Writes a game for test/gui/stage.mjs --save: `npx tsx test/gui/stage-save.ts <dir>` writes <dir>/stage3.json: seed 7's week 1
// with its fighters only (Melee, Magic) and a Spirit merc (a guaranteed lean) and the medium quest set to a squad of 3, so the stage
// shows a 3-merc fight: a lunge, a wave and a bolt with its heal or ward.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { newGame } from '../../src/engine';
import { newMerc } from '../../src/engine/roster';

const dir = process.argv[2] ?? '.';
mkdirSync(dir, { recursive: true });
const s = newGame({ seed: 7 });
s.roster.mercs = s.roster.mercs.filter(m => m.battle.length); // the founder's Melee and the Magic starter
s.roster.mercs.push(newMerc(s, { battle: 1, leans: [{ group: 'Skill', name: 'Spirit', strength: 'guaranteed' }] }));
for (const q of s.quest.board) q.size = 3;
s.events.active = [];
writeFileSync(join(dir, 'stage3.json'), JSON.stringify(s));
console.log(join(dir, 'stage3.json'), s.roster.mercs.map(m => `${m.name}: ${m.battle[0]?.skill ?? 'no combat skill'}`).join(', '));
