// The AI orchestrator (stage 6, D-0208, D-0322; ported from v4), shared by both UIs. Node- and browser-safe: the transport is passed in.
//
//   const reqs = aiRequests(state);                 // what the engine wants AI text for (engine/text/ai.ts): one request per artifact
//   for (const g of callGroups(reqs)) {             // D-1191: the requests one call answers (the run's two, a board's cards; else one)
//     const cmds = await aiCommands(g, opts);       // one call; never throws; one { t: 'aiText', id, out | null } per request
//     for (const c of cmds) state = step(state, c).state; // the engine checks each `out` against its request, keeps its fallback otherwise
//   }
//
// or `await settle(state, opts)` to answer every waiting request (the CLI does this after each step with --ai). The UI may apply a
// command to a later state than the one it was asked from: the engine finds the request by id, and drops it if its artifact is gone.
// Mode off: no calls at all; the engine's own picks from its deals and its fallback text stand (D-0321 principle 13).
// D-1191 (FT-058, E-0421): a call may answer several requests. The engine keeps one request per artifact, each with its own field
// checks (auditAi) and fallback; the answer is cut back into each request's own answer, so a bad field or a missing card loses only that.

import { P } from '../engine/params';
import { aiRequests, auditAi, step } from '../engine/index';
import type { AiRequest, Command, GameEvent, GameState } from '../engine/types';
import type { AiCallRecord, AiOptions, AiPrompt } from './types';
import { DEFAULT_PROVIDER, PROVIDERS, type Provider } from './providers';
import { runOut, runPrompt } from './prompts/run';
import { recruitPrompt } from './prompts/recruit';
import { abilitiesPrompt } from './prompts/abilities';
import { relicPrompt } from './prompts/relic';
import { themePrompt } from './prompts/theme';
import { reportPrompt } from './prompts/report';
import { eventPrompt } from './prompts/event';
import { epithetPrompt } from './prompts/epithet';
import { momentPrompt } from './prompts/moment';
import { chatPrompt } from './prompts/chat';
import { thrallPrompt } from './prompts/thrall';
import { aiFacing, fromAi } from './prompts/common';

export type { AiCallRecord, AiOptions, AiPrompt, AiReply, Transport, Provider } from './types';
export { PROVIDERS, DEFAULT_PROVIDER, isProvider } from './providers';

/** ui-ai.md: off, or one of the providers */
export type AiMode = 'off' | Provider;
export const AI_MODES: AiMode[] = ['off', ...(Object.keys(PROVIDERS) as Provider[]).filter(p => p !== 'grok' && p !== 'grok-sub')]; // points 1546, 1554: Grok is the talk's toggle only

/** every call this process made (the CLI's `ailog` reads the file log instead, across runs) */
export const aiLog: AiCallRecord[] = [];
export const callCost = (tokensIn: number, tokensOut: number): number => (tokensIn * P.ai.price[0]! + tokensOut * P.ai.price[1]!) / 1e6;

type AiText = Extract<Command, { t: 'aiText' }>;
type Out = Record<string, unknown>;

/** D-1191: the requests that share one call, in request order: a quest's run (its before lines, then its after lines); every other
 *  request alone (a board's cards are dealt from the pools, E-0470) */
export function callGroups(reqs: readonly AiRequest[]): AiRequest[][] {
  const out: AiRequest[][] = [], by = new Map<string, AiRequest[]>();
  for (const r of reqs) {
    const k = r.kind === 'run' ? `run:${r.ref}` : '';
    const g = k ? by.get(k) : undefined;
    if (g) { g.push(r); continue; }
    const fresh = [r];
    if (k) by.set(k, fresh);
    out.push(fresh);
  }
  const late = (r: AiRequest): number => Number(r.kind === 'run' && !!r.after);
  for (const g of out) if (g[0]!.kind === 'run') g.sort((x, y) => late(x) - late(y));
  return out;
}

type Of<K extends AiRequest['kind']> = Extract<AiRequest, { kind: K }>;
/** the rendered prompt for a group of requests (callGroups), or for one request alone; skill names as the model reads them (aiFacing) */
export const promptFor = (reqs: AiRequest | readonly AiRequest[]): AiPrompt => aiFacing(built(reqs));
function built(reqs: AiRequest | readonly AiRequest[]): AiPrompt {
  const g: readonly AiRequest[] = Array.isArray(reqs) ? reqs : [reqs as AiRequest], req = g[0]!;
  switch (req.kind) {
    case 'run': return runPrompt(...g as Of<'run'>[]);
    case 'recruit': return recruitPrompt(req);
    case 'abilities': return abilitiesPrompt(req);
    case 'relic': return relicPrompt(req);
    case 'theme': return themePrompt(req);
    case 'report': return reportPrompt(req);
    case 'event': return eventPrompt(req); // D-1103 point 1889
    case 'epithet': return epithetPrompt(req);
    case 'moment': return momentPrompt(req);
    case 'thrall': return thrallPrompt(req);
    case 'chat': return chatPrompt(req); // D-1103 point 1446
  }
}

/** a group's answer cut back into each request's own answer (null: that request keeps its fallback) */
export function splitOut(reqs: readonly AiRequest[], out: Out): (Out | null)[] {
  const req = reqs[0]!;
  if (req.kind === 'run') { const x = runOut(out); return reqs.map(r => (r.kind === 'run' && r.after ? x.after : x.before)); }
  return [out];
}

/** one call for a group of requests (callGroups): one aiText command per request, in order (out null on any failure: the fallback stays).
 *  The call is logged once; when it answered several requests, its rejected fields carry their request's id. */
export async function aiCommands(reqs: readonly AiRequest[], opts: AiOptions): Promise<AiText[]> {
  const provider = opts.provider ?? DEFAULT_PROVIDER, model = opts.model ?? PROVIDERS[provider].model;
  const prompt = promptFor(reqs), t0 = Date.now(), many = reqs.length > 1;
  const rec: AiCallRecord = {
    at: new Date().toISOString(), kind: reqs[0]!.kind, id: reqs.map(r => r.id).join(' + '), provider, model, ms: 0, tokensIn: 0, tokensOut: 0,
    cost: provider === 'luna' || provider === 'grok' ? 0 : 'subscription', status: 'fallback', prompt: { system: prompt.system, user: prompt.user }, raw: '',
  };
  let outs: (Out | null)[] = reqs.map(() => null);
  try {
    const reply = await opts.transport(prompt, model, provider);
    Object.assign(rec, { raw: reply.text, tokensIn: reply.tokensIn, tokensOut: reply.tokensOut });
    if (reply.model) rec.model = reply.model;
    if (provider === 'luna') rec.cost = callCost(reply.tokensIn, reply.tokensOut);
    if (provider === 'grok') rec.cost = reply.usd ?? (reply.tokensIn * P.ai.grokPrice[0]! + reply.tokensOut * P.ai.grokPrice[1]!) / 1e6; // point 1546: xAI's own figure
    if (reply.listUsd != null) rec.listUsd = reply.listUsd;
    const parsed: unknown = JSON.parse(reply.text);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not a JSON object');
    outs = splitOut(reqs, fromAi(parsed, prompt.schema) as Out); // an AI skill name picked back to the engine's (aiFacing)
    const rejected = reqs.flatMap((r, i) => { const o = outs[i]; return (o ? auditAi(r, o) : ['(missing)']).map(f => (many ? `${r.id}.${f}` : f)); });
    rec.status = rejected.length ? 'partial' : 'ok';
    if (rejected.length) rec.rejected = rejected;
  } catch (e) {
    rec.error = e instanceof Error ? e.message : String(e);
    outs = reqs.map(() => null);
  }
  rec.ms = Date.now() - t0;
  aiLog.push(rec);
  try { opts.onCall?.(rec); } catch { /* a log sink never breaks the game */ }
  return reqs.map((r, i) => ({ t: 'aiText', id: r.id, out: outs[i] ?? null }));
}

/** one call for one request alone */
export const aiCommand = async (req: AiRequest, opts: AiOptions): Promise<AiText> => (await aiCommands([req], opts))[0]!;

/** answer every waiting request (one call per group, groups in parallel, applied in request order), again until none is left; returns the new state */
export async function settle(state: GameState, opts: AiOptions, o: { maxRounds?: number } = {}): Promise<{ state: GameState; events: GameEvent[]; calls: number }> {
  const events: GameEvent[] = [], done = new Set<string>();
  let calls = 0;
  for (let round = 0; round < (o.maxRounds ?? 3); round++) { // round 2: the abilities calls a landed reveal asks for
    const groups = callGroups(aiRequests(state).filter(r => !done.has(r.id)));
    if (!groups.length) break;
    const cmds: AiText[] = [];
    for (let i = 0; i < groups.length; i += P.ai.parallel) for (const xs of await Promise.all(groups.slice(i, i + P.ai.parallel).map(g => aiCommands(g, opts)))) cmds.push(...xs);
    for (const c of cmds) { done.add(c.id); const r = step(state, c); state = r.state; events.push(...r.events); }
    calls += groups.length;
  }
  return { state, events, calls };
}
