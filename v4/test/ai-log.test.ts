// The GUI's AI log helpers (designer 2026-10-26: AI query/response log, as v3's AI ledger) and the file tail the proxy serves.
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { logTotals, prettyJson } from '../src/ai/log';
import { tailLog } from '../src/ai/node';
import type { AiCallRecord } from '../src/ai/types';

const rec = (p: Partial<AiCallRecord>): AiCallRecord => ({
  at: '2026-10-26T00:00:00.000Z', kind: 'quest', id: 'quest:1', provider: 'luna', model: 'gpt-6-luna', ms: 10, tokensIn: 100, tokensOut: 20,
  cost: 0.001, status: 'ok', prompt: { system: 's', user: 'u' }, raw: '{}', ...p,
});

describe('AI log', () => {
  it('totals: tokens, Luna USD, subscription calls, statuses', () => {
    const t = logTotals([rec({}), rec({ cost: 0.002, status: 'partial', rejected: ['title'] }), rec({ provider: 'sonnet', cost: 'subscription', listUsd: 0.05, status: 'fallback', error: 'x' })]);
    expect(t).toMatchObject({ calls: 3, tokensIn: 300, tokensOut: 60, subscription: 1, ok: 1, partial: 1, fallback: 1 });
    expect(t.usd).toBeCloseTo(0.003);
    expect(t.listUsd).toBeCloseTo(0.05);
    expect(logTotals([]).calls).toBe(0);
  });
  it('pretty-prints JSON, leaves other text as is', () => {
    expect(prettyJson('{"a":1}')).toBe('{\n  "a": 1\n}');
    expect(prettyJson('not json')).toBe('not json');
  });
  it('tailLog: the last n records, a torn line skipped', () => {
    const f = join(mkdtempSync(join(tmpdir(), 'ailog-')), 'calls.jsonl');
    writeFileSync(f, [rec({ id: 'a' }), rec({ id: 'b' }), rec({ id: 'c' })].map(r => JSON.stringify(r)).join('\n') + '\n{"torn":\n');
    expect(tailLog(3, f).map(r => r.id)).toEqual(['b', 'c']);
    expect(tailLog(10, f).map(r => r.id)).toEqual(['a', 'b', 'c']);
    expect(tailLog(5, join(f, '..', 'none.jsonl'))).toEqual([]);
  });
});
