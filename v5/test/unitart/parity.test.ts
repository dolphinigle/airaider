// D-1214: check the original v76 prompt wording outside later changes, including D-1254's splash framing and sheet reference.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { ArtSpec } from '../../src/unitart/build';
import type { Deal } from '../../src/unitart/deal';
import { OPAQUE_SPLASH, sheetPrompt, splashPrompt } from '../../src/unitart/prompts';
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
const noInk = (p: string): string => p.split('\n').filter(l => !l.startsWith('Ink and paint: ') && !l.startsWith('Vignette: ')) // D-1103 point 1400: the splash's vignette line, after E-0429
  .map(l => l.replace(", their effects, the splash's vignette and the four portraits.", ', their effects and the four portraits.')).join('\n');
const pre919 = (p: string): string => noInk(p.replace(', a rough layout guide', '')).split('\n').filter(l => !l.startsWith('Sharpness: ')).join('\n');
/** D-1103 point 1057 (E-0462, magenta, no effects drawn): the sheet's four changed phrases back to E-0429's, its Effects line dropped,
 *  its magenta Background line back to the transparent one. */
const PRE1057: [string, string][] = [
  ['keeping its thin cyan separator lines exactly where they are. Each', 'keeping its thin cyan separator lines exactly where they are and the cells\' backgrounds transparent. Each'],
  ['how far the attack reaches (its burst shape only marks that reach): replace it with the character in that cell\'s pose, and leave no stand-in and no burst.', 'how far the attack\'s burst reaches: replace it with the character in that cell\'s pose, and leave no stand-in.'],
  ['The wind-up and the attack are shown by the pose and the weapon alone, well inside the cell.', 'The wind-up and the attack show at most a short burst just leaving the hand or weapon, well inside the cell, like the wide cell\'s stand-in burst; the game adds the big effects later.'],
];
const pre1057 = (p: string): string => PRE1057.reduce((s, [now, then]) => { expect(s).toContain(now); return s.replace(now, then); }, p).split('\n')
  .filter(l => !l.startsWith('Effects: ')).map(l => l.startsWith('Background: ') ? 'Background: transparent in every cell; the image holds only the cyan separator lines, the figures, their tools and small effects.' : l).join('\n');
const splashLayoutStyle = (p: string): string => p.split('\n').filter(line => /^(Subject|Scales|In the splash|Writing|Style|Rendering)/.test(line)).join('\n'); // D-1103 point 1599: the layout, the scene and the faces' magenta are the full illustration's own
const withoutReference = (p: string): string => p.replace(/ The second input[^\n]*/, '');

describe.skipIf(!RAW)('E-0429 v76 prompts, word for word', () => {
  if (!RAW) console.warn('parity skipped: E-0429 raw/ (the rendered v76 prompts) is not in this checkout or ../airaider');
  for (const m of MERCS) {
    it(`${m}: the splash and faces prompt`, () => {
      const sp0 = drawn(m);
      expect(splashLayoutStyle(splashPrompt({ ...sp0, faces: tidy(sp0).faces }, true))).toBe(splashLayoutStyle(raw(`sep/${m}-v76-prompt.txt`)));
    });
    it(`${m}: the sheet prompt`, () => {
      expect(withoutReference(pre919(pre1057(sheetPrompt(v76spec(drawn(m), m)))))).toBe(withoutReference(raw(`art/${m}-v76-sheet-prompt.txt`)));
    });
  }
});

describe('the writer prompt', () => {
  it('keeps the historical Firoz writer outside D-1254 splash staging', () => {
    const d = json<Deal>('deals/firoz.json'), w = renderWrite(e0429Input('firoz', d), d);
    const previous = readFileSync(new URL('./fixtures/write-firoz.txt', import.meta.url), 'utf8');
    const comparable = (p: string) => p.replace(/^- (?:splash|vignette):.*\n/gm, '')
      .replace(/^- A grown adult, sexy and hot, still safe for work.*\n/m, '')
      .replace('- The sprites face right', '- The figure faces right')
      .replace('- Every sprite box', '- The splash is its own big panel. Every other box');
    expect(w.user).toContain('pick mid-work, mid-attack, or a quiet moment');
    expect(w.user).toContain('"vignette":');
    expect(comparable(`${w.system}\n\n${w.user}`)).toBe(comparable(previous));
  });
});

it('D-1103 point 1599: the splash is a full illustration, its scene solid to the edges in the character\'s own finish, the faces on magenta', () => {
  const original = drawn('veylan');
  const posed: ArtSpec = { ...original, posture: 'kneeling', vignette: 'a small forge with a rack of swords', poses: { ...original.poses, splash: 'kneels beside the anvil and hammers a blade' } };
  const splash = splashPrompt(posed), sheet = sheetPrompt(posed), line = (k: string) => splash.split('\n').find(l => l.startsWith(k))!;
  expect(line('Splash:')).toContain(posed.poses.splash);
  expect(line('Scene:')).toContain(posed.vignette);
  expect(line('Splash:')).not.toContain(posed.vignette);
  expect(line('Scene:')).toContain('fully opaque color to all four edges of the left panel');
  expect(line('Scene:')).toContain('reflect from its own materials onto the character');
  expect(line('Style:')).toContain('crisp dark lineart with soft shading');
  expect(splash).not.toMatch(/flat color blocks|cel.shad|dense ink hatching|strong rim light|Ink and paint:/i);
  for (const k of ['Use:', 'Layout:', 'Splash:', 'Scene:', 'Background:']) expect(line(k)).not.toMatch(/transparent|fade|fading|vignette|soft/i); // the words that drew a blurry, half-clear background
  expect(splashPrompt(original)).toContain('the place the pose names, else a place that fits them');
  expect(splash.split('\n').at(-1)).toMatch(/^Background: the faces column.*#FF00FF/);
  expect(sheet).toBe(sheetPrompt(original));
  expect(sheet).toContain('take only the character from it, none of its scenery');
  expect(sheet.split('\n').at(-1)).toContain('#FF00FF');
  // a look prepared for the bulk tools before D-1273 keeps its cut-out layout
  expect(splashPrompt(posed, true)).toMatch(/Vignette: a small forge.*\n.*Background: fully transparent/);
});

it('paints the new left panel edge to edge and keeps the faces transparent', () => {
  const original = drawn('veylan');
  const spec: ArtSpec = {
    ...original,
    _offlineSplashDelivery: OPAQUE_SPLASH,
    vignette: 'a small vignette of soot-dark hearth stones fading out around the anvil feet',
  };
  for (const [inset, equipment] of [[false, undefined], [true, undefined], [true, 'Outfit: ragged work clothes.']] as const) {
    const splash = splashPrompt(spec, inset, equipment);
    expect(splash).toContain('Setting: soot-dark hearth stones beside the anvil feet.');
    expect(splash).toContain('one square 1024 × 1024 pixel canvas (1:1)');
    expect(splash).toContain('cyan (#00FFFF) separator runs from top to bottom at 75% of the width');
    expect(splash).toContain('painted left panel is 768 × 1024 pixels (3:4)');
    expect(splash).toContain('four faces occupy the right 256-pixel strip');
    expect(splash).toContain('show the whole figure from hair, ears or horns to soles');
    expect(splash).toContain('The four portraits have no scenery.');
    expect(splash).not.toMatch(/fading out|partial background|transparent margin|transparent everywhere|Ink and paint:/i);
    expect(splash.split('\n').at(-1)).toMatch(/^Background: opaque .* Transparent space .* portraits on the right/);
    expect(sheetPrompt(spec, inset)).toBe(sheetPrompt(original, inset));
  }
});
