// Reading the call log (browser- and Node-safe): totals over a list of AiCallRecords and the pretty form of a prompt or answer, for the GUI's
// AI log (src/web/ai-log.tsx; designer 2026-10-26: AI query/response log, as v3's AI ledger).

import type { AiCallRecord } from './types';

export interface LogTotals {
  calls: number; tokensIn: number; tokensOut: number;
  usd: number;                 // luna: summed list-price USD
  usdImages: number;           // D-1103 point 1235: the part spent drawing images (a gpt-image model)
  usdOther: number;            // the rest: text, look and pose writing, reads
  subscription: number;        // calls covered by Claude or Codex subscriptions
  listUsd: number;             // those calls' list-price figure, for information
  ok: number; partial: number; fallback: number;
}

/** D-1103 point 1235 (the designer: "the ai log should disntinguish $ spent on images and $ spent on everything else"): a call that draws an image. */
export const isImageCall = (r: Pick<AiCallRecord, 'model'>): boolean => /^gpt-image|^dall-e/i.test(String(r.model ?? ''));

export function logTotals(recs: readonly AiCallRecord[]): LogTotals {
  const t: LogTotals = { calls: recs.length, tokensIn: 0, tokensOut: 0, usd: 0, usdImages: 0, usdOther: 0, subscription: 0, listUsd: 0, ok: 0, partial: 0, fallback: 0 };
  for (const r of recs) {
    t.tokensIn += r.tokensIn; t.tokensOut += r.tokensOut;
    if (typeof r.cost === 'number') { t.usd += r.cost; if (isImageCall(r)) t.usdImages += r.cost; else t.usdOther += r.cost; }
    else { t.subscription++; t.listUsd += r.listUsd ?? 0; }
    t[r.status]++;
  }
  return t;
}

/** JSON pretty-printed when it parses, else the text as is */
export const prettyJson = (t: string): string => { try { return JSON.stringify(JSON.parse(t), null, 2); } catch { return t; } };
