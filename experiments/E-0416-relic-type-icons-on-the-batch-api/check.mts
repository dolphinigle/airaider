// E-0416: every relic Type's picture resolves to a file, through look.ts itself, and no two Types share one.
//   cd v5 && npx tsx ../experiments/E-0416-relic-type-icons-on-the-batch-api/check.mts
// Each of RELIC_TYPES through typeImg, plus the plain relic (no Type). Prints each path; exit 1 if a file is missing or shared.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { typeImg } from '../../v5/src/web/look';
import { RELIC_TYPES } from '../../v5/src/engine/data/content';

const PUB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../v5/public');
const paths = RELIC_TYPES.map(t => [t, typeImg(t)] as const);
const miss = [...paths, ['(none)', typeImg()] as const].filter(([, p]) => !fs.existsSync(path.join(PUB, p)));
const shared = paths.length - new Set(paths.map(([, p]) => p)).size;
for (const [t, p] of paths) console.log(`${t.padEnd(10)} ${p}`);
console.log(`types ${RELIC_TYPES.length}: ${miss.length} missing, ${shared} sharing a picture`);
for (const [t, p] of miss) console.log(`  missing ${t} (${p})`);
process.exitCode = miss.length || shared ? 1 : 0;
