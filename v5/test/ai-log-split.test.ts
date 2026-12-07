// D-1103 point 1235: the AI log's totals keep image spending apart from everything else.
import { describe, expect, it } from 'vitest';
import { isImageCall, logTotals } from '../src/ai/log';

describe('D-1103 point 1235: the AI log splits image spending', () => {
  it('a gpt-image call counts as images, any other paid call as everything else; subscription calls in neither', () => {
    const rec = (model: string, cost: number | string) => ({ model, cost, tokensIn: 0, tokensOut: 0, status: 'ok' }) as never;
    const t = logTotals([rec('gpt-image-2.5-sunburst', 0.04), rec('gpt-6-luna', 0.002), rec('gpt-image-2.5-sunburst', 0.03), rec('claude-haiku-5-5', 'sub')]);
    expect(t.usdImages).toBeCloseTo(0.07, 9);
    expect(t.usdOther).toBeCloseTo(0.002, 9);
    expect(t.usd).toBeCloseTo(0.072, 9);
    expect(t.subscription).toBe(1);
    expect(isImageCall({ model: 'gpt-6-luna' } as never)).toBe(false);
  });
});
