// Shared AI types (Node- and browser-safe). See src/ai/index.ts for the orchestrator and ARCHITECTURE.md "AI text".

import type { Provider } from './providers';
export type { Provider } from './providers';

/** one rendered prompt: the model sees system + user and must answer JSON matching `schema` (OpenAI structured outputs, strict) */
export interface AiPrompt { name: string; system: string; user: string; schema: Record<string, unknown> }
export interface AiReply {
  text: string; tokensIn: number; tokensOut: number;
  model?: string;              // the model that answered, when the transport reports it (the claude CLI names the exact Sonnet / Haiku)
  listUsd?: number;            // sonnet, haiku: the CLI's list-price total_cost_usd (for information; the subscription pays)
  usd?: number;                // grok: xAI's own cost of the call (point 1546)
}
/** how a prompt reaches the model: Node calls OpenAI or the claude CLI (src/ai/node.ts), the browser posts to the local proxy (src/ai/proxy.ts) */
export type Transport = (p: AiPrompt, model: string, provider: Provider) => Promise<AiReply>;

/** one call, as logged (in memory and in saves/ai-calls.jsonl): enough to read the prose later */
export interface AiCallRecord {
  at: string;                  // ISO time (the orchestrator stamps it; the engine never sees time)
  kind: string;                // quest, run, recruit, abilities, relic, theme, report, moment; the unit art redraw's art-look, art-poses, art-splash, art-sheet, art-read (its one height and effects read, D-1103 point 1568)
  id: string;                  // the request id
  provider?: Provider | 'openai'; // Luna API, Claude or Codex (D-0336) (absent in logs from before D-0211: luna); 'openai': the image API (the unit art redraw, D-1103 point 915)
  model: string;
  ms: number;
  tokensIn: number;
  tokensOut: number;
  cost: number | 'subscription'; // luna: USD at the model's list price; Claude/Codex: 'subscription'
  listUsd?: number;            // sonnet, haiku: the CLI's list-price figure, for information
  status: 'ok' | 'partial' | 'fallback'; // partial: some fields kept the engine's fallback
  rejected?: string[];         // the fields that kept the fallback
  error?: string;
  prompt: { system: string; user: string };
  raw: string;                 // the model's raw answer
}

export interface AiOptions {
  transport: Transport;
  provider?: Provider;         // default luna (D-0211)
  model?: string;              // default: the provider's (gpt-6-luna, D-0124; sonnet, D-0211; haiku, D-0275)
  onCall?: (r: AiCallRecord) => void; // a log sink (file, proxy); every call also lands in `aiLog`
}
