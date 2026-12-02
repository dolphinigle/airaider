// D-1214: the ported prompts equal E-0429's rendered ones word for word: the v76 splash (sep.mjs), the v76 sheet (sepsheet.mjs, on
// v76spec: tidy plus E-0429's hand fixes, applied here only, as the game has no hand step) and the writer prompt (write.py render).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { ArtSpec } from '../../src/unitart/build';
import type { Deal } from '../../src/unitart/deal';
import { sheetPrompt, splashPrompt } from '../../src/unitart/prompts';
import { tidy } from '../../src/unitart/tidy';
import { renderWrite } from '../../src/unitart/write';
import { e0429Input, json, RAW } from './helpers';

const MERCS = ['firoz', 'hedran'];
const drawn = (m: string): ArtSpec => { const L = json(`looks/${m}.json`); return L.spec_drawn ?? L.spec; };
/** tidy.mjs v76spec: tidy, then spec-fixes-v76.json field by field */
function v76spec(sp: ArtSpec, m: string): ArtSpec {
  const t = tidy(sp) as any, f = json('spec-fixes-v76.json')[m] ?? {};
  for (const [k, v] of Object.entries<any>(f)) {
    if (k.startsWith('_')) continue;
    if (k === 'poses') for (const [pk, pv] of Object.entries<any>(v)) t.poses[pk] = typeof pv === 'string' ? pv : { ...t.poses[pk], ...pv };
    else t[k] = v;
  }
  return t;
}
const raw = (p: string) => readFileSync(resolve(RAW!, p), 'utf8');
/** D-1103 point 919 added the sharpness line and "a rough layout guide" to the sheet prompt, point 924 the ink line to both; the rest
 *  is still E-0429's word for word. */
const noInk = (p: string): string => p.split('\n').filter(l => !l.startsWith('Ink and paint: ')).join('\n');
const pre919 = (p: string): string => noInk(p.replace(', a rough layout guide', '')).split('\n').filter(l => !l.startsWith('Sharpness: ')).join('\n');

describe.skipIf(!RAW)('E-0429 v76 prompts, word for word', () => {
  if (!RAW) console.warn('parity skipped: E-0429 raw/ (the rendered v76 prompts) is not in this checkout or ../airaider');
  for (const m of MERCS) {
    it(`${m}: the splash and faces prompt`, () => {
      const sp0 = drawn(m);
      expect(noInk(splashPrompt({ ...sp0, faces: tidy(sp0).faces }))).toBe(raw(`sep/${m}-v76-prompt.txt`));
    });
    it(`${m}: the sheet prompt`, () => {
      expect(pre919(sheetPrompt(v76spec(drawn(m), m)))).toBe(raw(`art/${m}-v76-sheet-prompt.txt`));
    });
  }
});

describe('the writer prompt', () => {
  it('equals write.py render for Firoz (fixture from E-0429 write.py on mercs.json + deals/firoz.json)', () => {
    const d = json<Deal>('deals/firoz.json'), w = renderWrite(e0429Input('firoz', d), d);
    expect(`${w.system}\n\n${w.user}`).toBe(readFileSync(new URL('./fixtures/write-firoz.txt', import.meta.url), 'utf8'));
  });
});
