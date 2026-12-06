// Node-only AI pieces: the key (read at run time, never printed), the transports (OpenAI direct for luna, the claude CLI for sonnet/haiku and Codex for codex-luna/codex-sol),
// the call log file.
// The CLI and the proxy server use these; the browser never imports this file.

import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { callOpenai } from './openai';
import { claudeBin, claudeTransport } from './claude';
import { isClaudeProvider, isCodexProvider } from './providers';
import { codexBin, codexTransport } from './codex';
import type { AiCallRecord, Provider, Transport } from './types';

export const V5_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const CALL_LOG = resolve(V5_ROOT, 'saves/ai-calls.jsonl');

/** OPENAI_API_KEY from the environment, the repo's .env, or ~/.airaider/openai.env; null when none (everything runs on fallback text) */
export function loadKey(): string | null {
  if (process.env.OPENAI_API_KEY) return process.env.OPENAI_API_KEY;
  for (const p of [resolve(V5_ROOT, '../.env'), resolve(V5_ROOT, '.env'), resolve(homedir(), '.airaider/openai.env')]) {
    try {
      const m = readFileSync(p, 'utf8').match(/OPENAI_API_KEY\s*=\s*"?([^"\n]+)"?/);
      if (m) return m[1]!.trim();
    } catch { /* next */ }
  }
  return null;
}

export const openaiTransport = (key: string): Transport => (p, model) => callOpenai(key, p, model);

/** the Node transport for a provider, or why there is none (luna needs OPENAI_API_KEY, sonnet and haiku the claude CLI, logged in) */
export function nodeTransport(provider: Provider): { transport: Transport } | { missing: string } {
  if (isCodexProvider(provider)) return codexBin() ? { transport: codexTransport(provider) } : { missing: 'no codex CLI found (sign in with ChatGPT)' };
  if (isClaudeProvider(provider)) return claudeBin() ? { transport: claudeTransport(provider) } : { missing: 'no claude CLI found' };
  const key = loadKey();
  return key ? { transport: openaiTransport(key) } : { missing: 'no OPENAI_API_KEY found' };
}

/** append one call to saves/ai-calls.jsonl (gitignored): the full prompt and raw answer, so the prose can be read later */
export function logToFile(rec: AiCallRecord, path = CALL_LOG): void {
  if (!existsSync(dirname(path))) mkdirSync(dirname(path), { recursive: true });
  appendFileSync(path, JSON.stringify(rec) + '\n');
}
/** the last n calls, oldest first; a torn line (a write cut short) is skipped */
export function tailLog(n: number, path = CALL_LOG): AiCallRecord[] {
  if (!existsSync(path) || n <= 0) return [];
  const out: AiCallRecord[] = [];
  for (const l of readFileSync(path, 'utf8').split('\n').filter(Boolean).slice(-n)) {
    try { out.push(JSON.parse(l) as AiCallRecord); } catch { /* torn line */ }
  }
  return out;
}
/** empty the log (designer 2026-12-06: "add a way to reset ai log"); the calls move to ai-calls.old.jsonl, the one copy kept, so a
 *  reset by mistake can be read back once. Returns how many calls it moved. */
export function resetLog(path = CALL_LOG): number {
  if (!existsSync(path)) return 0;
  const n = readFileSync(path, 'utf8').split('\n').filter(Boolean).length;
  renameSync(path, path.replace(/\.jsonl$/, '.old.jsonl'));
  return n;
}
export function readLog(path = CALL_LOG): AiCallRecord[] {
  if (!existsSync(path)) return [];
  return readFileSync(path, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l) as AiCallRecord);
}
