// Browser-side AI pieces: the transport that posts to the local proxy (server/main.ts holds the key; Vite proxies /ai to port 3211),
// a ping to switch AI mode on when the proxy answers, and a log sink that sends each call record to the proxy's file log.

import type { AiCallRecord, Transport } from './types';

export const proxyTransport = (base = '/ai'): Transport => async (prompt, model) => {
  const r = await fetch(`${base}/chat`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt, model }) });
  const j = await r.json() as { text?: string; tokensIn?: number; tokensOut?: number; error?: string };
  if (!r.ok || typeof j.text !== 'string') throw new Error(j.error ?? `proxy ${r.status}`);
  return { text: j.text, tokensIn: j.tokensIn ?? 0, tokensOut: j.tokensOut ?? 0 };
};

/** true when the proxy is up and holds a key (the GUI's AI toggle defaults on then) */
export async function proxyAlive(base = '/ai'): Promise<boolean> {
  try { const r = await fetch(`${base}/ping`); return r.ok && ((await r.json()) as { ok?: boolean }).ok === true; } catch { return false; }
}

export const proxyLog = (base = '/ai') => (rec: AiCallRecord): void => {
  void fetch(`${base}/log`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(rec) }).catch(() => undefined);
};
