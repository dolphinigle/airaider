// The AI text providers (D-0124, D-0211, D-0275, D-0336), browser-safe. Same prompts, same one call per artifact, same engine checks; only the transport
// and the model differ. Luna is the default until the designer picks.
//   luna:   gpt-6-luna, reasoning effort low, OpenAI Chat Completions (src/ai/openai.ts), billed per token (P.ai.price)
//   sonnet: Sonnet at medium effort, through the local `claude` CLI on the designer's Claude subscription (src/ai/claude.ts, Node only)
//   haiku:  the newest Haiku, same CLI transport, the cheapest (D-0275); no --effort (the CLI's default for the model)

import { P } from '../engine/params';

export type Provider = 'luna' | 'opus' | 'sonnet' | 'haiku' | 'codex-luna' | 'codex-sol' | 'grok' | 'grok-sub'; // grok: point 1546, the chat's only, when asked; grok-sub: point 1554, the same on the Grok CLI's subscription
export type ClaudeProvider = 'opus' | 'sonnet' | 'haiku';
export type CodexProvider = 'codex-luna' | 'codex-sol';
// parallel: the claude providers' own queue (D-0211: Sonnet 2; D-0275: Haiku is light, 3); CLAUDE_PARALLEL caps them together
export const PROVIDERS: Record<Provider, { label: string; model: string; effort?: string; parallel?: number }> = {
  luna: { label: 'Luna', model: P.ai.model, effort: P.ai.effort },
  opus: { label: 'Opus', model: 'opus', effort: 'low', parallel: 2 }, // D-1103 point 2455: the unit art's writer only, never a game-wide mode
  sonnet: { label: 'Sonnet', model: 'sonnet', effort: 'medium', parallel: 2 },
  haiku: { label: 'Haiku', model: 'haiku', parallel: 3 },
  'codex-luna': { label: 'Luna (Codex)', model: 'gpt-6-luna', effort: 'low', parallel: 2 },
  'codex-sol': { label: 'Sol (Codex)', model: 'gpt-6.1-sol', effort: 'low', parallel: 2 },
  grok: { label: 'Grok', model: 'grok-4.3', effort: 'none' }, // point 1546: never a game-wide mode (AI_MODES leaves it out), only the talk's toggle
  'grok-sub': { label: 'Grok (subscription)', model: 'grok-4.7' }, // point 1554: the talk's toggle only; the grok CLI (src/ai/grokcli.ts)
};
export const DEFAULT_PROVIDER: Provider = 'luna';
export const CLAUDE_PARALLEL = 4; // at most 4 claude processes on the machine at once, whatever the provider (a 4-core machine); the rest wait
export const isProvider = (v: unknown): v is Provider => typeof v === 'string' && Object.hasOwn(PROVIDERS, v);
export const isClaudeProvider = (v: unknown): v is ClaudeProvider => v === 'sonnet' || v === 'haiku';
export const isCodexProvider = (v: unknown): v is CodexProvider => v === 'codex-luna' || v === 'codex-sol';
export const emptyProviders = (): Record<Provider, boolean> => ({ luna: false, opus: false, sonnet: false, haiku: false, 'codex-luna': false, 'codex-sol': false, grok: false, 'grok-sub': false });
export const isGrokProvider = (v: unknown): v is 'grok' | 'grok-sub' => v === 'grok' || v === 'grok-sub';
