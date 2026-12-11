// E-0496: the raw lines the code checks dropped (before the 20-a-moment cap). Run from v5: npx tsx ../experiments/E-0496-*/dropped.mts [tag]
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { POOLS } from '../../tools/pools/specs.mts';
const tag = process.argv[2] ?? 'p1', dir = join(dirname(fileURLToPath(import.meta.url)), 'raw/thrall-speech', tag), p = POOLS.find(x => x.name === 'thrall-speech')!;
const FIG = /\b(bites?|biting|bit me|stings? (?:me|you)|howls? at|whispers? to me|screams? at|sings? to me|groans? at|creaks? at|calling my name|kicked the bucket)\b/i, ADDR = /\b(my lord|my lady|milord|milady|sir|ma'am|madam|captain|commander|boss)\b/i;
for (const f of readdirSync(dir)) {
  const r = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  for (const raw of (r.text as string).split('\n').filter((x: string) => x.trim())) {
    const m = /^([^|]+?)\s*\|\s*(.+)$/.exec(raw.trim()); if (!m) { console.log(`${r.key}: no tag: ${raw}`); continue; }
    const l = m[2]!.trim().replace(/^["“](.*)["”]$/, '$1'), w = l.split(' ').length, why = w > p.words[1] ? 'words' : l.length > p.chars ? 'chars' : /[\d<>*_`\\[\]]/.test(l) ? 'markup' : FIG.test(l) ? 'figurative' : ADDR.test(l) ? 'address' : !(p.check as (x: string, k: string) => boolean)(l, r.key) ? 'check' : '';
    if (why) console.log(`${r.key} / ${m[1]}: [${why}] ${l}`);
  }
}
