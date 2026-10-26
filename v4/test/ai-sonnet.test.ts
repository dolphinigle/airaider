// D-0211, D-0275: the Sonnet and Haiku providers (claude CLI transport) — offline: no claude process is spawned and no model is called here.
import { describe, expect, it } from 'vitest';
import { aiRequests, newGame } from '../src/engine/index';
import { aiCommand, aiLog, promptFor } from '../src/ai/index';
import { claudeArgs, limiter, parseClaudeOutput } from '../src/ai/claude';
import type { AiReply, Transport } from '../src/ai/types';
import { PROVIDERS, isProvider } from '../src/ai/providers';

const quest = () => aiRequests(newGame({ seed: 5, mode: 'campaign' })).find(r => r.kind === 'quest')!;
const answer = JSON.stringify({ title: 'The Ash Vault', hook: 'Something below the chapel keeps the dead awake.', emoji: '🕯️', image: 'a chapel at dusk' });

describe('Sonnet provider (D-0211)', () => {
  it('builds the claude -p command with the prompt system text and a plain JSON Schema', () => {
    const p = promptFor(quest()), a = claudeArgs(p);
    expect(a.slice(0, 5)).toEqual(['-p', '--model', 'sonnet', '--effort', 'medium']);
    expect(a[a.indexOf('--system-prompt') + 1]).toBe(p.system);
    // D-0275: Haiku is the same command with --model haiku and no --effort
    const h = claudeArgs(p, 'haiku');
    expect(h.slice(0, 4)).toEqual(['-p', '--model', 'haiku', '--system-prompt']);
    expect(h).not.toContain('--effort');
    expect(h.slice(3)).toEqual(a.slice(5));
    expect(JSON.parse(a[a.indexOf('--json-schema') + 1]!)).toEqual(p.schema);
    expect(a[a.indexOf('--tools') + 1]).toBe('');
    for (const f of ['--no-session-persistence', '--strict-mcp-config']) expect(a).toContain(f);
    expect(a.join(' ')).not.toContain(p.user); // the user message goes on stdin
  });

  it('reads structured_output, falls back to result, and fails on an error result', () => {
    const ok = parseClaudeOutput(JSON.stringify({
      is_error: false, result: 'ignored', structured_output: { title: 'x' }, total_cost_usd: 0.018,
      usage: { input_tokens: 2, cache_creation_input_tokens: 900, cache_read_input_tokens: 100, output_tokens: 55 }, modelUsage: { 'claude-sonnet-x': {} },
    }));
    expect(ok).toEqual({ text: '{"title":"x"}', tokensIn: 1002, tokensOut: 55, model: 'claude-sonnet-x', listUsd: 0.018 });
    expect(parseClaudeOutput(JSON.stringify({ is_error: false, result: '{"title":"y"}' })).text).toBe('{"title":"y"}');
    expect(() => parseClaudeOutput(JSON.stringify({ is_error: true, result: 'Not logged in' }))).toThrow(/Not logged in/);
    expect(() => parseClaudeOutput(JSON.stringify({ is_error: false, result: 'plain words' }))).toThrow();
  });

  it('the queue runs at most 2 at once', async () => {
    const q = limiter(2);
    let now = 0, peak = 0;
    const task = () => q(async () => { now++; peak = Math.max(peak, now); await new Promise(r => setTimeout(r, 5)); now--; return 1; });
    expect((await Promise.all(Array.from({ length: 7 }, task))).length).toBe(7);
    expect(peak).toBe(2);
  });

  it('three providers; each claude provider has its own parallel limit (D-0275)', () => {
    expect(['luna', 'sonnet', 'haiku'].every(isProvider)).toBe(true);
    expect(isProvider('opus')).toBe(false);
    expect([PROVIDERS.sonnet.parallel, PROVIDERS.haiku.parallel]).toEqual([2, 3]);
  });

  it('logs provider, model and cost: subscription with the list price for Sonnet, USD for Luna', async () => {
    const seen: string[] = [];
    const fake = (extra: Partial<AiReply>): Transport => async (_p, model, provider) => { seen.push(`${provider}:${model}`); return { text: answer, tokensIn: 1000, tokensOut: 100, ...extra }; };
    const s = await aiCommand(quest(), { transport: fake({ model: 'claude-sonnet-x', listUsd: 0.02 }), provider: 'sonnet' });
    expect(s.out).toBeTruthy();
    expect(aiLog.at(-1)).toMatchObject({ provider: 'sonnet', model: 'claude-sonnet-x', cost: 'subscription', listUsd: 0.02 });
    expect(aiLog.at(-1)!.status).not.toBe('fallback');
    await aiCommand(quest(), { transport: fake({}) });
    const l = aiLog.at(-1)!;
    expect(l).toMatchObject({ provider: 'luna', model: 'gpt-6-luna' });
    expect(typeof l.cost).toBe('number');
    expect(seen.slice(0, 2)).toEqual(['sonnet:sonnet', 'luna:gpt-6-luna']);
    await aiCommand(quest(), { transport: fake({ model: 'claude-haiku-x', listUsd: 0.002 }), provider: 'haiku' });
    expect(aiLog.at(-1)).toMatchObject({ provider: 'haiku', model: 'claude-haiku-x', cost: 'subscription', listUsd: 0.002 });
    expect(seen.at(-1)).toBe('haiku:haiku');
    // a failed Sonnet call falls back like any other
    const f = await aiCommand(quest(), { transport: async () => { throw new Error('claude: timed out after 60 s'); }, provider: 'sonnet' });
    expect(f.out).toBeNull();
    expect(aiLog.at(-1)).toMatchObject({ provider: 'sonnet', cost: 'subscription', status: 'fallback', error: 'claude: timed out after 60 s' });
  });
});
