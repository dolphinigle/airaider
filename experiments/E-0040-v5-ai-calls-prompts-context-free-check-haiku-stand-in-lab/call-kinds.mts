// E-0040: one call per kind per seed through the real orchestrator (aiCommand: prompt, transport, auditAi, the call log), from the
// `prompts` sample requests (cli/ai.ts sampleRequests). For the kinds a short game rarely fires (forge needs a Smithy) and for the
// Sonnet comparison. Run from v5/:  npx tsx ../experiments/E-0040-*/call-kinds.mts <haiku|sonnet> <seeds,comma> [kinds,comma]
import { aiCommand } from '../../v5/src/ai/index';
import { logToFile, nodeTransport } from '../../v5/src/ai/node';
import { sampleRequests } from '../../v5/src/cli/ai';
import type { AiCallRecord } from '../../v5/src/ai/types';

const [provider = 'haiku', seeds = '7', kinds = ''] = process.argv.slice(2);
const t = nodeTransport(provider as 'haiku');
if ('missing' in t) throw new Error(t.missing);
const want = kinds ? kinds.split(',') : null;
const reqs = seeds.split(',').flatMap(s => sampleRequests(Number(s))).filter(r => !want || want.includes(r.kind));
const recs: AiCallRecord[] = [];
await Promise.all(reqs.map(r => aiCommand(r, { transport: t.transport, provider: provider as 'haiku', onCall: rec => { logToFile(rec); recs.push(rec); } })));
for (const r of recs) console.log(`${r.kind.padEnd(10)} ${r.status.padEnd(8)} ${(r.ms / 1000).toFixed(1)} s ${r.rejected ? `(${r.rejected.join(', ')})` : ''}${r.error ? r.error : ''}\n  ${r.raw}`);
