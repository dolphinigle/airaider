// E-0496: the pilot's kept lines (the pool's own code checks, 20 a moment) into pilot.json, and a readable sheet.md with a few a moment.
// Run from v5: npx tsx ../experiments/E-0496-*/sheet.mts <tag>
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { POOLS } from '../../tools/pools/specs.mts';
const tag = process.argv[2] ?? 'p3', here = dirname(fileURLToPath(import.meta.url)), p = POOLS.find(x => x.name === 'thrall-speech')!;
// the kept lines come from the pool tool itself (show, with every line), so the sheet is exactly what a merge would keep
const out = execFileSync('npx', ['tsx', '../tools/pools.mts', 'show', 'thrall-speech', '100', '.', '--tag', tag], { encoding: 'utf8' });
const pool: Record<string, string[]> = {};
let cur = '';
for (const l of out.split('\n')) { const h = /^## (.+?) \(/.exec(l); if (h) { cur = h[1]!; pool[cur] = []; } else if (l.startsWith('- ') && cur) pool[cur]!.push(l.slice(2)); }
writeFileSync(join(here, 'pilot.json'), JSON.stringify(pool, null, 1) + '\n');
const KINDS = ['greeting', 'job', 'quest', 'thanks'], pick = (xs: string[], n: number): string[] => Array.from({ length: Math.min(n, xs.length) }, (_, i) => xs[Math.floor(i * xs.length / n)]!);
const md = [`# Thrall speech pilot (E-0496, tag ${tag}): four lines of each moment per disposition`, '', 'The full pilot (20 a moment, 80 a disposition) is `pilot.json`. Moments: **greeting** (the leader comes to see them; also their card), **job** (put to work), **quest** (picked for a quest), **thanks** (a sickbed or a relic given).', ''];
for (const k of p.keys()) {
  md.push(`## ${k.key}`, '');
  for (const m of KINDS) md.push(`- **${m}:** ${pick(pool[`${k.key}/${m}`] ?? [], 4).map(x => `“${x}”`).join(' · ')}`);
  md.push('');
}
writeFileSync(join(here, 'sheet.md'), md.join('\n'));
console.log(`${Object.keys(pool).length} keys, ${Object.values(pool).reduce((a, x) => a + x.length, 0)} lines`);
