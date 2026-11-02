// The AI text providers (D-0124, D-0211, D-0275), browser-safe. Same prompts, same one call per artifact, same engine checks; only the transport
// and the model differ. Luna is the default until the designer picks.
//   luna:   gpt-6-luna, reasoning effort low, OpenAI Chat Completions (src/ai/openai.ts), billed per token (P.ai.price)
//   sonnet: Sonnet at medium effort, through the local `claude` CLI on the designer's Claude subscription (src/ai/claude.ts, Node only)
//   haiku:  the newest Haiku, same CLI transport, the cheapest (D-0275); no --effort (the CLI's default for the model)

import { P } from '../engine/params';

export type Provider = 'luna' | 'sonnet' | 'haiku';
export type ClaudeProvider = Exclude<Provider, 'luna'>;
// parallel: the claude providers' own queue (D-0211: Sonnet 2; D-0275: Haiku is light, 3); CLAUDE_PARALLEL caps them together
export const PROVIDERS: Record<Provider, { label: string; model: string; effort?: string; parallel?: number }> = {
  luna: { label: 'Luna', model: P.ai.model, effort: P.ai.effort },
  sonnet: { label: 'Sonnet', model: 'sonnet', effort: 'medium', parallel: 2 },
  haiku: { label: 'Haiku', model: 'haiku', parallel: 3 },
};
export const DEFAULT_PROVIDER: Provider = 'luna';
export const CLAUDE_PARALLEL = 4; // at most 4 claude processes on the machine at once, whatever the provider (a 4-core machine); the rest wait
export const isProvider = (v: unknown): v is Provider => v === 'luna' || v === 'sonnet' || v === 'haiku';
export const isClaudeProvider = (v: unknown): v is ClaudeProvider => v === 'sonnet' || v === 'haiku';
