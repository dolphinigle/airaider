// E-0496: the pilot's kept lines (the pool's own code checks, 20 a moment) into pilot.json, and a readable sheet.md with a few a moment.
// Run from v5: npx tsx ../experiments/E-0496-*/sheet.mts [tags, default p3 t1 t2]
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { POOLS } from '../../tools/pools/specs.mts';
const here = dirname(fileURLToPath(import.meta.url)), p = POOLS.find(x => x.name === 'thrall-speech')!;
// the kept lines come from the pool tool itself (dump --uncapped: its code checks and the drop list), p3 first, then each top-up tag in
// order (t1: the 16 dispositions the clever-line drops left short; t2: the three still short after t1), one line once, 20 a moment: exactly what a merge of these tags keeps
const tags = process.argv.slice(2).length ? process.argv.slice(2) : ['p3', 't1', 't2'], cap = 20;
const norm = (x: string): string => x.toLowerCase().replace(/[^a-z{} ]/g, '').replace(/\s+/g, ' ').trim();
const pool: Record<string, string[]> = {}, seen: Record<string, Set<string>> = {};
for (const t of tags) {
  const d = JSON.parse(execFileSync('npx', ['tsx', '../tools/pools.mts', 'dump', 'thrall-speech', '--tag', t, '--uncapped'], { encoding: 'utf8' })) as Record<string, string[]>;
  for (const [k, xs] of Object.entries(d)) for (const x of xs) {
    const s = (seen[k] ??= new Set()), n = norm(x);
    if ((pool[k] ??= []).length < cap && !s.has(n)) { s.add(n); pool[k]!.push(x); }
  }
}
writeFileSync(join(here, 'pilot.json'), JSON.stringify(pool, null, 1) + '\n');
const KINDS = ['greeting', 'job', 'quest', 'thanks'], pick = (xs: string[], n: number): string[] => Array.from({ length: Math.min(n, xs.length) }, (_, i) => xs[Math.floor(i * xs.length / n)]!);
const md = [`# Thrall speech pilot (E-0496, tags ${tags.join(' + ')}, the clever-line drop list applied): four lines of each moment per disposition`, '', 'The full pilot (20 a moment, 80 a disposition) is `pilot.json`. Moments: **greeting** (the leader comes to see them; also their card), **job** (put to work), **quest** (picked for a quest), **thanks** (a sickbed or a relic given).', ''];
for (const k of p.keys()) {
  md.push(`## ${k.key}`, '');
  for (const m of KINDS) md.push(`- **${m}:** ${pick(pool[`${k.key}/${m}`] ?? [], 4).map(x => `“${x}”`).join(' · ')}`);
  md.push('');
}
writeFileSync(join(here, 'sheet.md'), md.join('\n'));
console.log(`${Object.keys(pool).length} keys, ${Object.values(pool).reduce((a, x) => a + x.length, 0)} lines; under ${cap}: ${Object.entries(pool).filter(([, x]) => x.length < cap).map(([k, x]) => `${k} ${x.length}`).join(', ') || 'none'}`);
