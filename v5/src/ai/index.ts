// The AI orchestrator (stage 6, D-0208, D-0322; ported from v4), shared by both UIs. Node- and browser-safe: the transport is passed in.
//
//   const reqs = aiRequests(state);                 // what the engine wants AI text for (engine/text/ai.ts)
//   const cmd = await aiCommand(req, opts);          // one call per artifact; never throws; { t: 'aiText', id, out | null }
//   state = step(state, cmd).state;                  // the engine checks `out` against the request and keeps its fallback otherwise
//
// or `await settle(state, opts)` to answer every waiting request (the CLI does this after each step with --ai). The UI may apply a
// command to a later state than the one it was asked from: the engine finds the request by id, and drops it if its artifact is gone.
// Mode off: no calls at all; the engine's own picks from its deals and its fallback text stand (D-0321 principle 13).

import { P } from '../engine/params';
import { aiRequests, auditAi, step } from '../engine/index';
import type { AiRequest, Command, GameEvent, GameState } from '../engine/types';
import type { AiCallRecord, AiOptions, AiPrompt } from './types';
import { DEFAULT_PROVIDER, PROVIDERS, isClaudeProvider } from './providers';
import { questPrompt } from './prompts/quest';
import { runPrompt } from './prompts/run';
import { recruitPrompt } from './prompts/recruit';
import { abilitiesPrompt } from './prompts/abilities';
import { relicPrompt } from './prompts/relic';
import { materialPrompt } from './prompts/material';
import { forgePrompt } from './prompts/forge';
import { themePrompt } from './prompts/theme';
import { reportPrompt } from './prompts/report';

export type { AiCallRecord, AiOptions, AiPrompt, AiReply, Transport, Provider } from './types';
export { PROVIDERS, DEFAULT_PROVIDER, isProvider } from './providers';

/** ui-ai.md: off, or one of the providers */
export type AiMode = 'off' | 'luna' | 'sonnet' | 'haiku';
export const AI_MODES: AiMode[] = ['off', 'luna', 'sonnet', 'haiku'];

/** every call this process made (the CLI's `ailog` reads the file log instead, across runs) */
export const aiLog: AiCallRecord[] = [];
export const callCost = (tokensIn: number, tokensOut: number): number => (tokensIn * P.ai.price[0]! + tokensOut * P.ai.price[1]!) / 1e6;

/** the rendered prompt for a request */
export function promptFor(req: AiRequest): AiPrompt {
  switch (req.kind) {
    case 'quest': return questPrompt(req);
    case 'run': return runPrompt(req);
    case 'recruit': return recruitPrompt(req);
    case 'abilities': return abilitiesPrompt(req);
    case 'relic': return relicPrompt(req);
    case 'material': return materialPrompt(req);
    case 'forge': return forgePrompt(req);
    case 'theme': return themePrompt(req);
    case 'report': return reportPrompt(req);
  }
}

/** one call for one request: the aiText command to send to the engine (out null on any failure: the fallback stays) */
export async function aiCommand(req: AiRequest, opts: AiOptions): Promise<Extract<Command, { t: 'aiText' }>> {
  const provider = opts.provider ?? DEFAULT_PROVIDER, model = opts.model ?? PROVIDERS[provider].model;
  const prompt = promptFor(req), t0 = Date.now();
  const rec: AiCallRecord = {
    at: new Date().toISOString(), kind: req.kind, id: req.id, provider, model, ms: 0, tokensIn: 0, tokensOut: 0,
    cost: isClaudeProvider(provider) ? 'subscription' : 0, status: 'fallback', prompt: { system: prompt.system, user: prompt.user }, raw: '',
  };
  let out: Record<string, unknown> | null = null;
  try {
    const reply = await opts.transport(prompt, model, provider);
    Object.assign(rec, { raw: reply.text, tokensIn: reply.tokensIn, tokensOut: reply.tokensOut });
    if (reply.model) rec.model = reply.model;
    if (provider === 'luna') rec.cost = callCost(reply.tokensIn, reply.tokensOut);
    if (reply.listUsd != null) rec.listUsd = reply.listUsd;
    const parsed: unknown = JSON.parse(reply.text);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not a JSON object');
    out = parsed as Record<string, unknown>;
    const rejected = auditAi(req, out);
    rec.status = rejected.length ? 'partial' : 'ok';
    if (rejected.length) rec.rejected = rejected;
  } catch (e) {
    rec.error = e instanceof Error ? e.message : String(e);
    out = null;
  }
  rec.ms = Date.now() - t0;
  aiLog.push(rec);
  try { opts.onCall?.(rec); } catch { /* a log sink never breaks the game */ }
  return { t: 'aiText', id: req.id, out };
}

/** answer every waiting request (calls in parallel, applied in request order), again until none is left; returns the new state */
export async function settle(state: GameState, opts: AiOptions, o: { maxRounds?: number } = {}): Promise<{ state: GameState; events: GameEvent[]; calls: number }> {
  const events: GameEvent[] = [], done = new Set<string>();
  let calls = 0;
  for (let round = 0; round < (o.maxRounds ?? 3); round++) { // round 2: the abilities calls a landed reveal asks for
    const reqs = aiRequests(state).filter(r => !done.has(r.id));
    if (!reqs.length) break;
    const cmds: Extract<Command, { t: 'aiText' }>[] = [];
    for (let i = 0; i < reqs.length; i += P.ai.parallel) cmds.push(...await Promise.all(reqs.slice(i, i + P.ai.parallel).map(r => aiCommand(r, opts))));
    for (const c of cmds) { done.add(c.id); const r = step(state, c); state = r.state; events.push(...r.events); calls++; }
  }
  return { state, events, calls };
}
