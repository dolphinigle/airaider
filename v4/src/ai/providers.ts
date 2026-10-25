// The AI text providers (D-0124, D-0211), browser-safe. Same prompts, same one call per artifact, same engine checks; only the transport
// and the model differ. Luna is the default until the designer picks.
//   luna:   gpt-6-luna, reasoning effort low, OpenAI Chat Completions (src/ai/openai.ts), billed per token (P.ai.price)
//   sonnet: Sonnet at medium effort, through the local `claude` CLI on the designer's Claude subscription (src/ai/claude.ts, Node only)

import { P } from '../engine/params';

export type Provider = 'luna' | 'sonnet';
export const PROVIDERS: Record<Provider, { label: string; model: string; effort: string }> = {
  luna: { label: 'Luna', model: P.ai.model, effort: P.ai.effort },
  sonnet: { label: 'Sonnet', model: 'sonnet', effort: 'medium' },
};
export const DEFAULT_PROVIDER: Provider = 'luna';
export const SONNET_PARALLEL = 2; // D-0211: at most 2 claude processes at once (a 4-core machine); the rest wait
export const isProvider = (v: unknown): v is Provider => v === 'luna' || v === 'sonnet';
