// E-0496 -> the game: the kept thrall lines (pilot.json, this experiment's reader-checked set) into the engine's pool file
// v5/src/engine/data/pools/thrall-speech.json, keyed "<disposition>/<moment>" (greeting, job, quest, thanks), in TEMPERAMENTS order.
// A line on the drop list (drop.json, the reader's struck clever lines) is left out here too, in case pilot.json predates it.
// Run from v5: npx tsx ../experiments/E-0496-*/merge-data.mts   (Claude's, D-1103 point 1388: the wiring of the thrall lines)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TEMPERAMENTS } from '../../v5/src/engine/roster/archetypes';

const here = dirname(fileURLToPath(import.meta.url)), out = join(here, '../../v5/src/engine/data/pools/thrall-speech.json');
const MOMENTS = ['greeting', 'job', 'quest', 'thanks'];
const norm = (x: string): string => x.toLowerCase().replace(/[^a-z]+/g, ' ').trim();
const pilot = JSON.parse(readFileSync(join(here, 'pilot.json'), 'utf8')) as Record<string, string[]>;
const dropFile = join(here, 'drop.json');
const drop = existsSync(dropFile) ? JSON.parse(readFileSync(dropFile, 'utf8')) as Record<string, string[]> : {};
const pool: Record<string, string[]> = {}, short: string[] = [];
for (const t of TEMPERAMENTS) for (const k of MOMENTS) {
  const key = `${t}/${k}`, struck = new Set((drop[key] ?? []).map(norm));
  const xs = [...new Set((pilot[key] ?? []).map(x => x.trim()).filter(Boolean))].filter(x => !struck.has(norm(x)));
  if (xs.length < 4) short.push(`${key} ${xs.length}`);
  pool[key] = xs;
}
writeFileSync(out, JSON.stringify(pool, null, 1) + '\n');
const n = Object.values(pool).reduce((a, x) => a + x.length, 0);
console.log(`thrall-speech: ${Object.keys(pool).length} keys, ${n} lines -> v5/src/engine/data/pools/thrall-speech.json${short.length ? `; under 4 lines: ${short.join(', ')}` : ''}`);
