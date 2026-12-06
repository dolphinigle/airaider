// Writes a game at week 12 with 777 gold, for test/gui/saves.mjs (FT-060: the save slots): a new game is week 1, so loading the slot
// back shows which game came back.
import { writeFileSync } from 'node:fs';
import { newGame } from '../../src/engine';

const s = newGame({ seed: 11 });
s.phase = 'plan'; s.screen = { name: 'base' }; s.week = 12; s.gold = 777;
writeFileSync(process.argv[2]!, JSON.stringify(s));
