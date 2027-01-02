import { ProviderDown, type Order, type Writer, type Written } from './writer.ts';

const Address = 'https://api.openai.com/v1/chat/completions', Model = 'gpt-6-luna', Effort = 'low';
const OurFaults = new Set(['insufficient_quota', 'invalid_api_key', 'billing_hard_limit_reached']);

interface Reply {
  choices?: { finish_reason?: string; message?: { content?: string | null; refusal?: string | null } }[];
  usage?: { prompt_tokens?: number; completion_tokens?: number; prompt_tokens_details?: { cached_tokens?: number } };
  error?: { code?: string | null; type?: string };
}

export const openAi = (key: string): Writer => ({
  model: Model,
  async write(order: Order, stop: AbortSignal): Promise<Written> {
    let status: number, reply: Reply;
    try {
      const response = await fetch(Address, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model: Model, reasoning_effort: Effort, max_completion_tokens: order.mostOut, store: false,
          messages: [{ role: 'system', content: order.system }, { role: 'user', content: order.user }],
          response_format: { type: 'json_schema', json_schema: { name: order.kind, strict: true, schema: order.shape } },
        }),
        signal: stop,
      });
      status = response.status;
      reply = await response.json() as Reply;
    }
    catch (fault) { throw new ProviderDown(fault instanceof Error ? fault.name : 'no answer'); }
    const code = reply.error?.code ?? reply.error?.type ?? '';
    if (code === 'content_filter' || code === 'content_policy_violation') return { outcome: 'refused' };
    // Never its message: it may repeat what we sent.
    if (status === 429 || status === 401 || status === 403 || status >= 500) throw new ProviderDown(`${status} ${code}`.trim(), OurFaults.has(code) || status === 401 || status === 403);
    if (status !== 200) throw new Error(`the provider said ${status} ${code}`.trim());
    const said = reply.choices?.[0], all = reply.usage?.prompt_tokens ?? 0, remembered = reply.usage?.prompt_tokens_details?.cached_tokens ?? 0;
    if (said?.message?.refusal || said?.finish_reason === 'content_filter') return { outcome: 'refused' };
    return { outcome: 'answered', text: said?.message?.content ?? '', used: { in: all - remembered, remembered, out: reply.usage?.completion_tokens ?? 0 } };
  },
});
