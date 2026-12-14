// D-0336: one isolated, ephemeral Codex CLI process per game artifact, using ChatGPT login.
// Never reads API keys or repository instructions; stdout is the CLI's JSONL event stream.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join, resolve } from 'node:path';
import { P } from '../engine/params';
import { limiter } from './claude';
import { PROVIDERS, type CodexProvider } from './providers';
import type { AiPrompt, AiReply, Transport } from './types';

export function codexBin(): string | null {
  if (process.env.CODEX_BIN) return process.env.CODEX_BIN;
  for (const dir of (process.env.PATH ?? '').split(delimiter)) if (dir && existsSync(resolve(dir, 'codex'))) return resolve(dir, 'codex');
  return null;
}

/** `schema` '': no --output-schema (D-1103 point 1562: the unit art writer's any-object answer; OpenAI's structured output needs every object's properties). */
export function codexArgs(provider: CodexProvider, schema: string, instructions: string, model = PROVIDERS[provider].model): string[] {
  return [
    'exec', '--ignore-user-config', '--ignore-rules', '--ephemeral', '--skip-git-repo-check', '--sandbox', 'read-only',
    '--disable', 'shell_tool', '--disable', 'multi_agent', '--enable', 'skip_host_skill_discovery',
    '-c', 'forced_login_method="chatgpt"', '-c', 'model_provider="openai"', '-c', 'web_search="disabled"',
    '-c', `model_reasoning_effort=${JSON.stringify(PROVIDERS[provider].effort)}`,
    '-c', `model_instructions_file=${JSON.stringify(instructions)}`,
    '--model', model, ...(schema ? ['--output-schema', schema] : []), '--json', '-',
  ];
}

export function parseCodexOutput(stdout: string): AiReply {
  let text = '', tokensIn = 0, tokensOut = 0, completed = false, failure: string | undefined;
  for (const line of stdout.split('\n').filter(l => l.trim())) {
    const e = JSON.parse(line);
    if (e.type === 'error') failure = e.message;
    if (e.type === 'turn.failed') throw new Error(`codex: ${e.error?.message ?? 'turn failed'}`.slice(0, 300));
    if (e.type === 'item.completed' && e.item?.type === 'agent_message') text = e.item.text;
    if (e.type === 'turn.completed') {
      completed = true;
      tokensIn = e.usage?.input_tokens ?? 0; tokensOut = e.usage?.output_tokens ?? 0;
    }
  }
  if (!completed) throw new Error(`codex: ${failure ?? 'no completed turn'}`.slice(0, 300));
  const a = text.indexOf('{'), b = text.lastIndexOf('}'); // a free answer (no schema) may wrap its object in a fence
  const out: unknown = JSON.parse(a >= 0 && b > a ? text.slice(a, b + 1) : text);
  if (!out || typeof out !== 'object' || Array.isArray(out)) throw new Error('codex: no structured output');
  return { text: JSON.stringify(out), tokensIn, tokensOut };
}

// One shared queue across the two model options, so switching never doubles the process cap.
const queue = limiter(PROVIDERS['codex-luna'].parallel ?? 1);
export async function callCodex(p: AiPrompt, provider: CodexProvider, model = PROVIDERS[provider].model, timeoutMs = P.ai.timeoutMs): Promise<AiReply> {
  const bin = codexBin();
  if (!bin) throw new Error('codex: CLI not found (install Codex and sign in with ChatGPT)');
  return queue(() => new Promise((ok, no) => {
    const dir = mkdtempSync(join(tmpdir(), 'airaider-codex-')), schema = join(dir, 'schema.json'), instructions = join(dir, 'instructions.txt');
    const loose = !(p.schema as { properties?: unknown }).properties; // point 1562: an any-object prompt asks without a schema
    if (!loose) writeFileSync(schema, JSON.stringify(p.schema));
    writeFileSync(instructions, p.system); // Replace the coding-agent preamble with this artifact's existing game prompt.
    const env = { ...process.env };
    delete env.OPENAI_API_KEY; delete env.CODEX_API_KEY; delete env.OPENAI_BASE_URL;
    const child = spawn(bin, codexArgs(provider, loose ? '' : schema, instructions, model), { cwd: dir, env, stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '', err = '', done = false;
    const finish = (f: () => void): void => {
      if (done) return;
      done = true; clearTimeout(timer); rmSync(dir, { recursive: true, force: true }); f();
    };
    const timer = setTimeout(() => { child.kill('SIGTERM'); finish(() => no(new Error(`codex: timed out after ${timeoutMs / 1000} s`))); }, timeoutMs);
    child.stdout.on('data', c => {
      out += c;
      if (out.length > 5e6) { child.kill('SIGTERM'); finish(() => no(new Error('codex: answer too big'))); }
      // codex-cli 0.166 (2026-12-02): the answer lands in ~5 s, then the process lingers ~50 s before it exits, past the timeout:
      // take the reply at its turn.completed line and stop the process
      else if (/"type":"turn\.completed".*\n/.test(out)) {
        let reply: AiReply;
        try { reply = parseCodexOutput(out); } catch { return; } // not parseable yet: wait for the exit
        child.kill('SIGTERM');
        finish(() => ok({ ...reply, model }));
      }
    });
    child.stderr.on('data', c => { err = (err + c).slice(-2000); });
    child.stdin.on('error', () => undefined);
    child.on('error', e => finish(() => no(new Error(`codex: ${e.message}`))));
    child.on('close', code => finish(() => {
      try {
        const reply = parseCodexOutput(out);
        if (code !== 0) throw new Error(`codex: exit ${code}`);
        ok({ ...reply, model });
      } catch (e) { no(e instanceof Error && e.message.startsWith('codex:') ? e : new Error(`codex: ${err.trim().slice(-300) || String(e)}`)); }
    }));
    child.stdin.end(p.user);
  }));
}
export const codexTransport = (provider: CodexProvider): Transport => (p, model) => callCodex(p, provider, model);
