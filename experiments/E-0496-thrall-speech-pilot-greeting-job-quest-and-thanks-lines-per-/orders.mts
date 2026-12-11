// E-0496: lines that tell the leader what to do (an imperative at a sentence start aimed at the leader), per disposition. npx tsx ... [tag]
import { POOLS } from '../../tools/pools/specs.mts';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const tag = process.argv[2] ?? 'p2', dir = join(dirname(fileURLToPath(import.meta.url)), 'raw/thrall-speech', tag);
const ORDER = /(^|[.!?] )(quit|stop|go away|go bother|move|get out|back off|leave|stand back|keep (the|your|them)|tell (your|them|the)|shut|don't (stand|look|watch|talk|push|stare|tell|expect|think)|sit down|come (here|closer)|lock the door|walk in front|look at me|take (these|this|me))\b/i;
let n = 0, all = 0;
for (const f of readdirSync(dir)) {
  const r = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  const xs = (r.text as string).split('\n').map((l: string) => /^[^|]+\|\s*(.+)$/.exec(l.trim())?.[1]).filter(Boolean) as string[];
  const hit = xs.filter(x => ORDER.test(x)); n += hit.length; all += xs.length;
  if (hit.length) console.log(`${r.key}: ${hit.length}/${xs.length}  e.g. ${hit.slice(0, 3).join(' / ')}`);
}
console.log(`total ${n}/${all}`);
void POOLS;
