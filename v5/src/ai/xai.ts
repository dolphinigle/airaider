// D-1103 point 1546 (the designer: "add Grok specifically for chat only ... use grok 4.3 first since its the cheapest model. for chat, there
// should be a toggle if you want to use GROK or the default one used in settings. grok should ONLY be used for chat since its $$$" / "and
// only when requested"): xAI's Chat Completions (OpenAI-shaped), the same strict JSON-schema reply, reasoning off (`none`: a reply with
// low reasoning cost 4x as much, 2026-12-14 test). The key stays in the proxy (XAI_API_KEY in .env); the cost is xAI's own figure.

import { P } from '../engine/params';
import type { AiPrompt, AiReply } from './types';

export const XAI_URL = 'https://api.x.ai/v1/chat/completions';

/** POST one prompt to xAI with a key (the proxy; never the browser). tokensOut counts the reasoning too; usd is xAI's cost_in_usd_ticks (1e-10 USD). */
/** D-1103 point 1560: `o.object` asks for any JSON object (json_object: the unit art's look and pose writer has no schema), `o.effort` its reasoning. */
export async function callXai(key: string, p: AiPrompt, model: string, timeoutMs = P.ai.timeoutMs, o: { object?: boolean; effort?: string } = {}): Promise<AiReply> {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const body = { model, reasoning_effort: o.effort ?? P.ai.grokEffort, messages: [{ role: 'system', content: p.system }, { role: 'user', content: p.user }],
      response_format: o.object ? { type: 'json_object' } : { type: 'json_schema', json_schema: { name: p.name, strict: true, schema: p.schema } } };
    const r = await fetch(XAI_URL, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` }, body: JSON.stringify(body), signal: ctl.signal });
    const j = await r.json() as { choices?: { message?: { content?: string; refusal?: string } }[]; usage?: { prompt_tokens?: number; completion_tokens?: number; completion_tokens_details?: { reasoning_tokens?: number }; cost_in_usd_ticks?: number }; error?: string | { message?: string }; model?: string };
    if (!r.ok) throw new Error(`xAI ${r.status}: ${typeof j.error === 'string' ? j.error : j.error?.message ?? 'error'}`);
    const m = j.choices?.[0]?.message, u = j.usage;
    if (!m?.content) throw new Error(m?.refusal ? `refusal: ${m.refusal}` : 'empty answer');
    return { text: m.content, tokensIn: u?.prompt_tokens ?? 0, tokensOut: (u?.completion_tokens ?? 0) + (u?.completion_tokens_details?.reasoning_tokens ?? 0),
      ...(j.model ? { model: j.model } : {}), ...(u?.cost_in_usd_ticks != null ? { usd: u.cost_in_usd_ticks / 1e10 } : {}) };
  } finally { clearTimeout(timer); }
}
