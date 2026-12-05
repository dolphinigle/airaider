import { readFileSync, mkdirSync } from 'node:fs';
import { newGame } from '/home/irvan/airaider/4/v5/src/engine';
import { artInput } from '/home/irvan/airaider/4/v5/src/unitart/input';
import { regenerate } from '/home/irvan/airaider/4/v5/server/unitart.ts';
const want = process.argv[2] ?? 'Magic';
let m: any, seed = 1;
for (; seed < 200 && !m; seed++) { const s = newGame({ seed }); m = s.roster.mercs.find(x => x.battle[0]?.skill === want); }
const inp = artInput(m);
console.log('merc', m.name, inp.race, inp.gender, 'battle', inp.battle, 'weapon', inp.weapon, 'seed', seed - 1);
const key = readFileSync('/home/irvan/airaider/1/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)![1]!.trim().replace(/^["']|["']$/g, '');
const dir = '' + process.argv[3] + ''; mkdirSync(dir, { recursive: true });
const t0 = Date.now();
const r = await regenerate(inp, { key, dir, seed: 7, onStep: (n, of, l) => console.log(`step ${n}/${of} ${l} ${((Date.now() - t0) / 1000).toFixed(0)}s`) });
console.log('run', r.run, 'read', r.readSource);
