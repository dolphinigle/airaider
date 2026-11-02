// The OpenAI request itself (browser-safe, no key here): Chat Completions with strict JSON-schema structured outputs and reasoning
// effort low (D-0124). Used by the Node transport (src/ai/node.ts) and the local proxy (server/main.ts).

import { P } from '../engine/params';
import type { AiPrompt, AiReply } from './types';

export const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';

export function openaiBody(p: AiPrompt, model: string): Record<string, unknown> {
  return {
    model, reasoning_effort: P.ai.effort,
    messages: [{ role: 'system', content: p.system }, { role: 'user', content: p.user }],
    response_format: { type: 'json_schema', json_schema: { name: p.name, strict: true, schema: p.schema } },
  };
}

/** POST one prompt to OpenAI with a key (Node or the proxy; never the browser) */
export async function callOpenai(key: string, p: AiPrompt, model: string, timeoutMs = P.ai.timeoutMs): Promise<AiReply> {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const r = await fetch(OPENAI_URL, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` }, body: JSON.stringify(openaiBody(p, model)), signal: ctl.signal });
    const j = await r.json() as { choices?: { message?: { content?: string; refusal?: string } }[]; usage?: { prompt_tokens?: number; completion_tokens?: number }; error?: { message?: string } };
    if (!r.ok) throw new Error(`OpenAI ${r.status}: ${j.error?.message ?? 'error'}`);
    const m = j.choices?.[0]?.message;
    if (!m?.content) throw new Error(m?.refusal ? `refusal: ${m.refusal}` : 'empty answer');
    return { text: m.content, tokensIn: j.usage?.prompt_tokens ?? 0, tokensOut: j.usage?.completion_tokens ?? 0 };
  } finally { clearTimeout(timer); }
}
