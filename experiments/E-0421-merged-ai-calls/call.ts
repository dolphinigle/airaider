// E-0421 step 3: every call once through Haiku (the cheap-model stand-in; never OpenAI), single-shot, through the game's own claude
// transport. Writes raw/replies.json: { [callId]: { ms, tokensIn, tokensOut, listUsd, text | error } }. Resumable (skips done calls).
//   npx tsx experiments/E-0421-merged-ai-calls/call.ts
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { callClaude, limiter } from '../../v5/src/ai/claude';
import type { Call } from './render';

const here = dirname(fileURLToPath(import.meta.url)), out = resolve(here, 'raw/replies.json');
const calls = JSON.parse(readFileSync(resolve(here, 'raw/calls.json'), 'utf8')) as Call[];
const replies: Record<string, unknown> = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : {};
const todo = calls.filter(c => !replies[c.id] || (replies[c.id] as { error?: string }).error);
console.log(`${todo.length} calls to make`);
const three = limiter(3); // Haiku's own queue size, so a call's ms is its own time, not time spent waiting in the queue
void Promise.all(todo.map(c => three(async () => {
  const t0 = Date.now();
  try {
    const r = await callClaude(c.prompt, 'haiku', 'haiku', 180000); // the game's timeout is 60 s; the test waits longer and reports ms
    replies[c.id] = { ms: Date.now() - t0, tokensIn: r.tokensIn, tokensOut: r.tokensOut, listUsd: r.listUsd, model: r.model, text: r.text };
  } catch (e) {
    replies[c.id] = { ms: Date.now() - t0, error: e instanceof Error ? e.message : String(e) };
  }
  writeFileSync(out, JSON.stringify(replies, null, 1));
  console.log(`${c.id} ${((Date.now() - t0) / 1000).toFixed(1)} s ${(replies[c.id] as { error?: string }).error ?? 'ok'}`);
})));
