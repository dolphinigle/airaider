// Writes a game for test/gui/merc-edits.mjs (D-1103 point 1002): seed 9's opening on the first merc's card, its background shown as
// "Jester". `npx tsx test/gui/merc-edits-save.ts <path>`.
import { writeFileSync } from 'node:fs';
import { newGame } from '../../src/engine';

const s = newGame({ seed: 9 }), m = s.roster.mercs.find(x => x.traits.some(t => t.kind === 'style')) ?? s.roster.mercs[0]!;
s.phase = 'plan'; s.screen = { name: 'merc', id: m.id, from: 'roster' };
m.traits.find(t => t.kind === 'background')!.skin = 'Jester';
writeFileSync(process.argv[2]!, JSON.stringify(s));
