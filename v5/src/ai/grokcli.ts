// D-1103 point 1554 (the designer: "ive installged grok cli ("grok") -- can you giving chat an option to also use the grok sub intsead
// of grok api"): the talk's Grok on the designer's Grok subscription, through the local `grok` CLI (Grok Build), Node only:
//   grok -p <system + user + the JSON ask> --verbatim --output-format json --no-memory --disable-web-search --no-subagents --no-plan
//        --max-turns 1 --tools ""        in an empty folder of its own
// The subscription runs on Cursor-managed inference, which (measured 2026-12-14) refuses --json-schema and puts its own system prompt
// before a replaced one. So the game's system prompt goes first in the one message, the schema after the user part, and the answer is
// the reply's JSON object (fences and stray words around it dropped); the engine's checks judge it like any other provider's. The CLI
// picks its model (grok-4.7, no effort levels). One call at a time: it is the chat's only and a reply takes ~15 s.

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { delimiter, resolve } from 'node:path';
import { P } from '../engine/params';
import { limiter } from './claude';
import type { AiPrompt, AiReply } from './types';

/** the grok CLI: $GROK_BIN, ~/.local/bin/grok, else the first `grok` on PATH; null when there is none */
export function grokBin(): string | null {
  if (process.env.GROK_BIN) return process.env.GROK_BIN;
  const local = resolve(homedir(), '.local/bin/grok');
  if (existsSync(local)) return local;
  for (const dir of (process.env.PATH ?? '').split(delimiter)) if (dir && existsSync(resolve(dir, 'grok'))) return resolve(dir, 'grok');
  return null;
}

/** the one message: the game's system prompt, the user part, then the answer's shape */
export function grokCliMessage(p: AiPrompt): string {
  return `${p.system}\n\n${p.user}\n\nAnswer with only one JSON object that matches this JSON Schema, and no other words:\n${JSON.stringify(p.schema)}`;
}

export function grokCliArgs(p: AiPrompt, model?: string): string[] {
  return ['-p', grokCliMessage(p), '--verbatim', '--output-format', 'json', '--no-memory', '--disable-web-search', '--no-subagents', '--no-plan',
    '--max-turns', '1', '--tools', '', ...(model ? ['-m', model] : [])];
}

interface GrokResult {
  type?: string; is_error?: boolean; message?: string; result?: string;
  usage?: { inputTokens?: number; outputTokens?: number; cacheReadTokens?: number; reasoningTokens?: number };
  modelUsage?: Record<string, unknown>;
}

/** the reply's JSON object: the text from its first `{` to its last `}` (a fence or a stray word around it is dropped) */
export function jsonObjectIn(text: string): Record<string, unknown> {
  const a = text.indexOf('{'), b = text.lastIndexOf('}');
  if (a < 0 || b < a) throw new Error('grok: no JSON object in the reply');
  const out = JSON.parse(text.slice(a, b + 1)) as unknown;
  if (!out || typeof out !== 'object' || Array.isArray(out)) throw new Error('grok: the reply is not a JSON object');
  return out as Record<string, unknown>;
}

/** the CLI's stdout (one JSON result) → the reply; throws on an error result */
export function parseGrokCliOutput(stdout: string): AiReply {
  const j = JSON.parse(stdout) as GrokResult;
  if (j.type === 'error' || j.is_error) throw new Error(`grok: ${j.message ?? j.result ?? 'error'}`.slice(0, 300));
  const out = jsonObjectIn(j.result ?? ''), u = j.usage ?? {}, model = Object.keys(j.modelUsage ?? {})[0];
  return {
    text: JSON.stringify(out),
    tokensIn: (u.inputTokens ?? 0) + (u.cacheReadTokens ?? 0),
    tokensOut: (u.outputTokens ?? 0) + (u.reasoningTokens ?? 0),
    ...(model ? { model } : {}),
  };
}

const queue = limiter(1);

function runGrok(bin: string, p: AiPrompt, model: string | undefined, timeoutMs: number): Promise<AiReply> {
  const cwd = resolve(tmpdir(), 'airaider-grok'); // an empty folder: the CLI reads project notes from its working directory
  if (!existsSync(cwd)) mkdirSync(cwd, { recursive: true });
  return new Promise((ok, no) => {
    const child = spawn(bin, grokCliArgs(p, model), { cwd, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '', err = '', done = false;
    const finish = (f: () => void): void => { if (!done) { done = true; clearTimeout(timer); f(); } };
    const timer = setTimeout(() => finish(() => { child.kill('SIGTERM'); no(new Error(`grok: timed out after ${timeoutMs / 1000} s`)); }), timeoutMs);
    child.stdout.on('data', c => { out += c; if (out.length > 5e6) finish(() => { child.kill('SIGTERM'); no(new Error('grok: answer too big')); }); });
    child.stderr.on('data', c => { err = (err + c).slice(-2000); });
    child.on('error', e => finish(() => no(new Error(`grok: ${e.message}`))));
    child.on('close', code => finish(() => {
      try { ok(parseGrokCliOutput(out)); } catch (e) {
        const why = e instanceof Error && e.message.startsWith('grok:') ? e.message : err.trim().slice(-300);
        no(new Error(code === 0 ? why : `grok: exit ${code}${why ? ': ' + why : ''}`));
      }
    }));
  });
}

/** one talk reply through the grok CLI on the subscription (queued: one at a time) */
export async function callGrokCli(p: AiPrompt, model?: string, timeoutMs = P.ai.timeoutMs): Promise<AiReply> {
  const bin = grokBin();
  if (!bin) throw new Error('grok: CLI not found (install Grok Build and log in)');
  return queue(() => runGrok(bin, p, model, timeoutMs));
}
