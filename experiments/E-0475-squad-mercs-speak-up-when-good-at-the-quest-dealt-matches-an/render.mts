// E-0475: render the run call alone, as `npm run -s cli -- prompts` does (test/prompts/run.txt), without touching the other prompt files
// (another session edits the recruit call in this folder). Run from v5: npx tsx ../experiments/E-0475-*/render.mts [seed] [--print]
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { sampleEntries } from '../../v5/src/cli/ai';
import { promptFor } from '../../v5/src/ai/index';
import { V5_ROOT } from '../../v5/src/ai/node';

const seed = Number(process.argv[2] ?? 7), entries = sampleEntries(seed), of = (k: string) => entries.find(([x]) => x === k)?.[1];
const p = promptFor([of('run')!, of('run-after')!]);
const text = `=== system\n${p.system}\n\n=== user\n${p.user}\n\n=== schema\n${JSON.stringify(p.schema, null, 1)}\n`;
if (process.argv.includes('--print')) console.log(text.split('=== schema')[0]);
else writeFileSync(resolve(V5_ROOT, 'test/prompts/run.txt'), text);
console.log(`run ${p.system.length + p.user.length} chars (system ${p.system.length} + user ${p.user.length}); words ${(p.system + ' ' + p.user).split(/\s+/).length}`);
