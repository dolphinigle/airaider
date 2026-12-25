// Browser-side AI pieces: the transport that posts to the local proxy (server/main.ts holds the key; Vite proxies /ai to port 3212),
// a ping to switch AI mode on when the proxy answers, a log sink that sends each call record to the proxy's file log, and the log read back
// (designer 2026-10-26: AI query/response log, as v3's AI ledger).

import { emptyProviders } from './providers';
import type { AiCallRecord, AiReply, Provider, Transport } from './types';

export const proxyTransport = (base = '/ai'): Transport => async (prompt, model, provider) => {
  const r = await fetch(`${base}/chat`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt, model, provider }) });
  const j = await r.json() as Partial<AiReply> & { error?: string };
  if (!r.ok || typeof j.text !== 'string') throw new Error(j.error ?? `proxy ${r.status}`);
  return { text: j.text, tokensIn: j.tokensIn ?? 0, tokensOut: j.tokensOut ?? 0, ...(j.model ? { model: j.model } : {}), ...(j.listUsd != null ? { listUsd: j.listUsd } : {}), ...(j.usd != null ? { usd: j.usd } : {}) };
};

/** Which providers the proxy can serve (Luna API: a key; Claude/Codex: their CLI); all false when down. */
export async function proxyAlive(base = '/ai'): Promise<Record<Provider, boolean>> {
  try {
    const r = await fetch(`${base}/ping`);
    const j = (await r.json()) as { ok?: boolean; providers?: Partial<Record<Provider, boolean>> };
    return { luna: r.ok && (j.providers?.luna ?? j.ok === true), opus: r.ok && j.providers?.sonnet === true, sonnet: r.ok && j.providers?.sonnet === true, haiku: r.ok && j.providers?.haiku === true, 'codex-luna': r.ok && j.providers?.['codex-luna'] === true, 'codex-sol': r.ok && j.providers?.['codex-sol'] === true, grok: r.ok && j.providers?.grok === true, 'grok-sub': r.ok && j.providers?.['grok-sub'] === true };
  } catch { return emptyProviders(); }
}

/** the log sink; resolves once the proxy has the record (or failed), so a log view can read it back */
export const proxyLog = (base = '/ai') => (rec: AiCallRecord): Promise<void> =>
  fetch(`${base}/log`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(rec) }).then(() => undefined, () => undefined);

/** the last n logged calls (saves/ai-calls.jsonl), newest first; null when the proxy is down */
export async function proxyHistory(base = '/ai', n = 200): Promise<AiCallRecord[] | null> {
  try {
    const r = await fetch(`${base}/log?n=${n}`);
    const j = (await r.json()) as unknown;
    return r.ok && Array.isArray(j) ? (j as AiCallRecord[]) : null;
  } catch { return null; }
}
/** empty the log (DELETE /ai/log); false when the proxy is down or older than the route (restart npm run gui) */
export async function proxyResetLog(base = '/ai'): Promise<boolean> {
  try { return (await fetch(`${base}/log`, { method: 'DELETE' })).ok; } catch { return false; }
}
