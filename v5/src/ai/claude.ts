// The claude transport for Sonnet (D-0211) and Haiku (D-0275), Node only: one headless `claude -p` process per call, on the designer's
// Claude subscription.
//   claude -p --model sonnet --effort medium --system-prompt <system> --json-schema <schema> --output-format json --tools ""
//          --no-session-persistence   (+ isolation flags, below)   with the user message on stdin
// The answer is the result JSON's `structured_output` (else JSON.parse(result)). is_error, a non-zero exit or 60 s = a failed call, which
// falls back like any other. Haiku: `--model haiku` and no --effort (D-0275). Each provider has its own queue (PROVIDERS[p].parallel:
// Sonnet 2, Haiku 3) inside one machine-wide cap (CLAUDE_PARALLEL 4); the rest wait their turn (the 60 s starts at spawn).
//
// Isolation: the CLI loads the repo's CLAUDE.md, the auto-memory and the user's settings and MCP servers from its working directory
// (measured: ~8k tokens of this repo's notes reached the prompt). So it runs in the OS temp dir with no setting sources, no MCP servers
// and no slash commands; what is left is the CLI's own short environment block. ANTHROPIC_API_KEY is removed from its environment so it
// always uses the subscription login, never a paid key.
//
// The prompts' schemas (src/ai/prompts/common.ts) are already plain JSON Schema (object / string / enum / array with min/maxItems,
// additionalProperties false, every key required): OpenAI's strict mode only adds the { name, strict } wrapper, which is not sent here.

import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { delimiter, resolve } from 'node:path';
import { P } from '../engine/params';
import { CLAUDE_PARALLEL, PROVIDERS, type ClaudeProvider } from './providers';
import type { AiPrompt, AiReply, Transport } from './types';

/** the claude CLI: $CLAUDE_BIN, ~/.local/bin/claude, else the first `claude` on PATH; null when there is none */
export function claudeBin(): string | null {
  if (process.env.CLAUDE_BIN) return process.env.CLAUDE_BIN;
  const local = resolve(homedir(), '.local/bin/claude');
  if (existsSync(local)) return local;
  for (const dir of (process.env.PATH ?? '').split(delimiter)) if (dir && existsSync(resolve(dir, 'claude'))) return resolve(dir, 'claude');
  return null;
}

export function claudeArgs(p: AiPrompt, provider: ClaudeProvider = 'sonnet', model = PROVIDERS[provider].model, effort = PROVIDERS[provider].effort): string[] {
  return [
    '-p', '--model', model, ...(effort ? ['--effort', effort] : []), '--system-prompt', p.system, '--json-schema', JSON.stringify(p.schema),
    '--output-format', 'json', '--tools', '', '--no-session-persistence',
    '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands',
  ];
}

interface ClaudeResult {
  is_error?: boolean; subtype?: string; result?: string; structured_output?: unknown; total_cost_usd?: number;
  usage?: { input_tokens?: number; output_tokens?: number; cache_creation_input_tokens?: number; cache_read_input_tokens?: number };
  modelUsage?: Record<string, unknown>;
}

/** the CLI's stdout (one JSON result) → the reply; throws on an error result or an answer that is not a JSON object */
export function parseClaudeOutput(stdout: string): AiReply {
  const j = JSON.parse(stdout) as ClaudeResult;
  if (j.is_error) throw new Error(`claude: ${j.result ?? j.subtype ?? 'error'}`.slice(0, 300));
  const out = j.structured_output ?? (typeof j.result === 'string' ? JSON.parse(j.result) as unknown : undefined);
  if (!out || typeof out !== 'object' || Array.isArray(out)) throw new Error('claude: no structured output');
  const u = j.usage ?? {}, model = Object.keys(j.modelUsage ?? {})[0];
  return {
    text: JSON.stringify(out),
    tokensIn: (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0),
    tokensOut: u.output_tokens ?? 0,
    ...(model ? { model } : {}),
    ...(typeof j.total_cost_usd === 'number' ? { listUsd: j.total_cost_usd } : {}),
  };
}

/** a queue: at most n tasks run at once, the rest start in arrival order as slots free up */
export function limiter(n: number): <T>(task: () => Promise<T>) => Promise<T> {
  let running = 0;
  const waiting: (() => void)[] = [];
  return async task => {
    if (running >= n) await new Promise<void>(go => waiting.push(go));
    running++;
    try { return await task(); } finally { running--; waiting.shift()?.(); }
  };
}
const machine = limiter(CLAUDE_PARALLEL);
const queues: Record<ClaudeProvider, <T>(task: () => Promise<T>) => Promise<T>> = {
  opus: limiter(PROVIDERS.opus.parallel ?? 1), sonnet: limiter(PROVIDERS.sonnet.parallel ?? 1), haiku: limiter(PROVIDERS.haiku.parallel ?? 1),
};

function runClaude(bin: string, p: AiPrompt, provider: ClaudeProvider, model: string, timeoutMs: number, effort?: string): Promise<AiReply> {
  return new Promise((ok, no) => {
    const env = { ...process.env };
    delete env.ANTHROPIC_API_KEY;
    const child = spawn(bin, claudeArgs(p, provider, model, effort), { cwd: tmpdir(), env, stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '', err = '', done = false;
    const finish = (f: () => void): void => { if (!done) { done = true; clearTimeout(timer); f(); } };
    const timer = setTimeout(() => finish(() => { child.kill('SIGTERM'); no(new Error(`claude: timed out after ${timeoutMs / 1000} s`)); }), timeoutMs);
    child.stdout.on('data', c => { out += c; if (out.length > 5e6) finish(() => { child.kill('SIGTERM'); no(new Error('claude: answer too big')); }); });
    child.stderr.on('data', c => { err = (err + c).slice(-2000); });
    child.on('error', e => finish(() => no(new Error(`claude: ${e.message}`))));
    child.on('close', code => finish(() => {
      let reply: AiReply;
      try { reply = parseClaudeOutput(out); } catch (e) {
        // an error result (is_error) exits non-zero with its reason on stdout: report that reason, not just the exit code (E-0040)
        const why = e instanceof Error && e.message.startsWith('claude:') ? e.message : err.trim().slice(-300);
        return no(code === 0 ? (e instanceof Error ? e : new Error(String(e))) : new Error(`claude: exit ${code}${why ? ': ' + why : ''}`));
      }
      if (code !== 0) return no(new Error(`claude: exit ${code}`));
      ok(reply);
    }));
    child.stdin.on('error', () => undefined); // a process that dies early closes stdin; the close handler reports it
    child.stdin.end(p.user);
  });
}

/** one Sonnet or Haiku call through the claude CLI (queued: the provider's own limit, then the machine's) */
export async function callClaude(p: AiPrompt, provider: ClaudeProvider = 'sonnet', model = PROVIDERS[provider].model, timeoutMs = P.ai.timeoutMs, effort?: string): Promise<AiReply> {
  const bin = claudeBin();
  if (!bin) throw new Error('claude: CLI not found (install Claude Code and log in)');
  return queues[provider](() => machine(() => runClaude(bin, p, provider, model, timeoutMs, effort)));
}

export const claudeTransport = (provider: ClaudeProvider): Transport => (p, model) => callClaude(p, provider, model);
