// D-1214: check the original v76 prompt wording outside later changes, including D-1254's splash framing and sheet reference.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { ArtSpec } from '../../src/unitart/build';
import type { Deal } from '../../src/unitart/deal';
import { OPAQUE_SPLASH, sheetPrompt, splashPrompt } from '../../src/unitart/prompts';
import { tidy } from '../../src/unitart/tidy';
import { renderPoses, renderWrite } from '../../src/unitart/write';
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
      const previous = raw(`art/${m}-v76-sheet-prompt.txt`);
      const sheet = sheetPrompt(v76spec(drawn(m), m), false);
      // Restore only the style, proportion and idle changes (pts 1797, 1802) for the historical comparison.
      const oldStyle = previous.split('\n').find(line => line.startsWith('Style: '))!;
      const oldIdle = previous.match(/2 idle B, .*?; 3 leisure/)![0];
      const restored = sheet.replace(/^Style: .*$/m, oldStyle)
        .replace('with a mature adult face.', 'with a mature adult face and adult proportions.')
        .replace('The rest, work and walk pairs,', 'Each A and B pair,')
        .replace(/2 idle B\. .*? 3 leisure/, oldIdle)
        .replace('The leisure and rest cells show', 'The leisure, rest and work cells show').replace(/ The work cells draw the work props[^\n]*?inside the cell\./, ''); // the designer 2026-12-20: the work cells' props
      expect(withoutReference(pre919(pre1057(restored)))).toBe(withoutReference(previous));
    });
  }
});

it('uses Shaded Mini G and shows a visible breath without a head turn in both layouts (pts 1802, 1805, 1923)', () => {
  const guide = readFileSync(resolve('../docs/design/art.md'), 'utf8');
  for (const inset of [false, true]) {
    const sheet = sheetPrompt(drawn('veylan'), inset);
    const styles = sheet.split('\n').filter(line => line.startsWith('Style: '));
    expect(styles).toHaveLength(1);
    expect(styles[0]).toContain('Super-deformed anime miniatures, 2.5 heads tall');
    expect(styles[0]).toContain('broad compact torsos and oversized hands and feet');
    expect(styles[0]).toContain('sharp controlled linework, clean digital colouring, hard-edged cel shadows');
    expect(guide).toContain('> ' + styles[0]!.slice('Style: '.length));
    const idle = sheet.match(/2 idle B\. (.*?) 3 leisure/)![1]!;
    expect(guide).toContain('> ' + idle);
    expect(idle).toMatch(/Redraw Idle A.*torso rise visibly.*feet planted.*head angle, gaze and expression unchanged.*same grip/);
    expect(sheet).not.toMatch(/heaved up|angle any held gear up|flat cut-paper|clean flat color fills|Each A and B pair|adult proportions/);
    expect(sheet).toContain('clearly different leg outlines');
    expect(sheet).toContain('Ink and paint: strong solid near-black outlines, thickest around the outer silhouette. Opaque shapes.');
    expect(sheet).not.toMatch(/3\.5 heads tall/);
  }
});

describe('the writer prompt', () => {
  it('keeps the historical Firoz writer outside splash staging and point 1807 pose guidance', () => {
    const d = json<Deal>('deals/firoz.json'), w = renderWrite(e0429Input('firoz', d), d);
    const previous = readFileSync(new URL('./fixtures/write-firoz.txt', import.meta.url), 'utf8');
    const comparable = (p: string) => p.replace(/^- (?:(?:splash|vignette|faces|rest|work):|For rest and work,|Each (?:sprite )?pose line ).*\n/gm, '').replace(/\nANSWER with JSON[\s\S]*$/, '') // point 1781: the answer's lengths are the lean prompt's
      .replace(/^For look, .*$/m, '')
      .replace(/ (?:He|She) works at the [^.\n]*\./, '') // the designer 2026-12-20: the work pose's buildings
      .replace(/^- A grown adult, sexy and hot, still safe for work.*\n/m, '')
      .replace('- The sprites face right', '- The figure faces right')
      .replace('- Every sprite box', '- The splash is its own big panel. Every other box');
    expect(w.user).toContain('"Dynamic action shot: he <one big movement');
    expect(w.user).toContain('a PLAIN place in common words');
    expect(w.user).toContain('"vignette":');
    const { body, clothes, gear, name } = drawn('firoz');
    const poses = renderPoses(e0429Input('firoz', d), d, { body, clothes, gear, look: name });
    for (const prompt of [w.user, poses.user]) {
      expect(prompt).toContain('one clear moment in 12 to 18 words');
      expect(prompt).toContain('two visibly different ends of one motion');
      expect(prompt).toContain('12-18 words>');
    }
    expect(w.user).toContain('Describe only the eyes, brows or mouth.');
    expect(comparable(`${w.system}\n\n${w.user}`)).toBe(comparable(previous));
  });
});

it('D-1103 points 1599, 1781: the splash is E-0564\'s lean prompt: a full painted scene, the faces filling squares split by cyan lines', () => {
  const original = drawn('veylan');
  const posed: ArtSpec = { ...original, posture: 'kneeling', vignette: 'a small forge with a rack of swords', poses: { ...original.poses, splash: 'kneels beside the anvil and hammers a blade' } };
  const splash = splashPrompt(posed), sheet = sheetPrompt(posed), [layout, left, right, ...style] = splash.split('\n');
  expect(layout).toContain('transparent PNG game asset sheet');
  expect(layout).toContain('cyan (#00FFFF) line at 75% of the width');
  expect(left).toContain('a full painted scene to every edge');
  expect(left).toContain(`Pose: ${posed.poses.splash}.`);
  expect(left).toContain(`Place: ${posed.vignette}.`);
  expect(left).toContain(`Build: ${posed.body.replace(/\.$/, '')}.`);
  expect(left).toContain('is a grown adult with a mature adult face and adult proportions.');
  expect(right).toMatch(/four isolated cutout portraits.*tightly framed in its square.*thin horizontal cyan line separates each square from the next/);
  expect(style.pop()).toBe('Background: Transparent canvas. Leave clear space (alpha 0) around each head and shoulders. Only the rectangular illustration on the left has a painted background.');
  expect(style).toEqual(Object.values(JSON.parse(readFileSync(resolve('src/unitart/illustration-style.json'), 'utf8'))));
  expect(style.map(line => line.split(':')[0])).toEqual(['Style', 'Characters', 'Setting', 'Lighting', 'No text, letters or numbers anywhere.']);
  expect(splash).not.toMatch(/magenta|#FF00FF|fading|chest-up|no lines between|\.\.|undefined/i);
  expect(splashPrompt({ ...posed, poses: { ...posed.poses, splash: 'dynamic action shot: he leaps, his coat flying' } })).toContain(' Dynamic action shot: he leaps, his coat flying.');
  expect(splashPrompt(original)).toContain('Place: a plain place that fits who they are and what they are doing');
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

it('uses the E-0589 angle once in the portrait column of every layout (pt 1806)', () => {
  const angle = 'In all four portraits, keep the head level and turned 15° toward the left edge of the image, both eyes visible.';
  const sp = drawn('veylan');
  for (const splash of [splashPrompt(sp), splashPrompt(sp, true), splashPrompt({ ...sp, _offlineSplashDelivery: OPAQUE_SPLASH })]) {
    expect(splash.split(angle)).toHaveLength(2);
    const faces = splash.split('\n').find(line => line.includes(angle));
    expect(faces).toMatch(/^(In the right column|Faces:).*15°.*1 neutral:.*2 happy.*3 serious.*4 shocked/);
    expect(faces).not.toMatch(/30 degrees|head and shoulders move/);
  }
});

it('lays out all fourteen live frames like E-0586 F, with the approved breathing change (pt 1807)', () => {
  const sp = drawn('veylan'), sheet = sheetPrompt(sp);
  const frames = sheet.split('\n').filter(line => /^\d+ /.test(line));
  expect(frames.map(line => parseInt(line))).toEqual(Array.from({ length: 14 }, (_, i) => i + 1));
  expect(frames[1]).toMatch(/Idle B.*torso rise visibly.*head angle, gaze and expression unchanged.*same grip/);
  expect(frames[3]).toContain(sp.poses.rest.a);
  expect(frames[4]).toContain(sp.poses.rest.b);
  expect(frames[8]).toContain(sp.poses.work.a);
  expect(frames[9]).toContain(sp.poses.work.b);
  expect(frames[13]).toContain('Body on left, strike to the right');
  expect(sheet).toContain('Style: Super-deformed anime miniatures, 2.5 heads tall');
  expect(sheet).toContain('Copy its thin cyan separators exactly');
  expect(sheet).not.toMatch(/15°|undefined|[.][.]/);
});
