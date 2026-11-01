// AI text requests (stage 6, D-0208, D-0322). The engine records a request with the inputs it dealt and a fallback, uses the
// fallback meanwhile, and checks every field of a reply. Empty until stage 6. Rules: docs/design/ui-ai.md "The AI calls".

export type AiKind = 'quest' | 'run' | 'reveal' | 'forge' | 'abilities' | 'theme' | 'bubbles';

export interface AiRequest {
  id: string;
  kind: AiKind;
  ref: string;             // the artifact it writes for (quest id, unit id, gear id, building name, 'week:N')
  inputs: Record<string, unknown>; // what the engine dealt (picks must stay on these deals)
  fallback: Record<string, unknown>; // what stands with no reply
  week: number;
}

export interface AiState { requests: AiRequest[] }

/** The orchestrator's answer (out null = keep the fallback). Not a player choice: index.ts takes it outside choices(). */
export type TextCommand = { t: 'aiText'; id: string; out: Record<string, unknown> | null };
