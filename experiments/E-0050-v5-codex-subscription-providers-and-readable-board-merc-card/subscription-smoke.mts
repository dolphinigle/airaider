// Two distinct game artifacts, one per approved Codex model. Uses ChatGPT login; no API key.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { aiRequests, newGame } from '../../v5/src/engine/index';
import { aiCommand, aiLog, promptFor } from '../../v5/src/ai/index';
import { codexTransport } from '../../v5/src/ai/codex';

const raw = new URL('./raw/', import.meta.url);
mkdirSync(raw, { recursive: true });
const requests = aiRequests(newGame({ seed: 7 })).filter(r => r.kind === 'quest');
for (const [index, provider] of (['codex-luna', 'codex-sol'] as const).entries()) {
  const req = requests[index]!;
  writeFileSync(new URL(`isolated-${provider}-prompt.json`, raw), JSON.stringify(promptFor(req), null, 2));
  await aiCommand(req, { provider, transport: codexTransport(provider) });
  const rec = aiLog.at(-1)!;
  writeFileSync(new URL(`isolated-${provider}-result.json`, raw), JSON.stringify(rec, null, 2));
  console.log(`${provider}: ${rec.status}, ${rec.ms} ms, ${rec.tokensIn}/${rec.tokensOut} tokens, ${rec.cost}${rec.error ? ': ' + rec.error : ''}`);
  assert.equal(rec.cost, 'subscription');
  assert.notEqual(rec.status, 'fallback', rec.error);
}
