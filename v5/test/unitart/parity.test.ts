// D-1214: check the original v76 prompt wording outside later changes, including D-1254's splash framing and sheet reference.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { ArtSpec } from '../../src/unitart/build';
import type { Deal } from '../../src/unitart/deal';
import { BODY_LOOK, OPAQUE_SPLASH, sheetPrompt, splashPrompt } from '../../src/unitart/prompts';
import { tidy } from '../../src/unitart/tidy';
import { renderWrite } from '../../src/unitart/write';
import { e0429Input, json, RAW, SPRITE_LINES } from './helpers';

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
  const d = json<Deal>('deals/firoz.json'), input = e0429Input('firoz', d), w = renderWrite(input, d);
  it('keeps the historical Firoz writer\'s facts', () => {
    const previous = readFileSync(new URL('./fixtures/write-firoz.txt', import.meta.url), 'utf8');
    const part = (p: string) => p.slice(p.indexOf('THE MERC'), p.indexOf('SUGGESTIONS')).replace(/^(People|Work trade): .*$/gm, '');
    expect(part(w.user)).toBe(part(previous));
  });
  it('point 2034: the splash is its own section and its own answer fields, the kind the writer\'s to choose', () => {
    const splash = w.user.slice(w.user.indexOf('THE SPLASH AND FACES'), w.user.indexOf('ANSWER with JSON'));
    for (const x of ['Start from the person', '"movement"', '"attitude"', '"quiet"', '12 to 22 words', 'his face and eyes on the viewer', 'a plain place in common words', '2 to 5 words each']) expect(splash).toContain(x);
    for (const f of ['"kind":', '"splash":', '"vignette":', '"skin":', '"cover":', '"faces":']) expect(w.user).toContain(f);
    expect(w.user).not.toMatch(/Dynamic action shot|THRALL|thrall|"restraints"|"posture"/);
    expect(w.user).not.toMatch(/sprite pose|"poses"/i); // point 2455: the sprites are written on their own
  });
});

it('D-1103 points 1599, 2034: the splash is E-0564\'s lean prompt, block by block, the faces on magenta said last', () => {
  const original = drawn('veylan');
  const posed: ArtSpec = { ...original, vignette: 'at dusk, in a small forge', expression: 'smiling proudly', clothes: 'a red wool tunic closed to the neck, brown trousers', colors: [['red', '#aa2222'], ['brown', '#664422']],
    poses: { ...original.poses, splash: 'he hammers a glowing blade, smiling proudly, his face turned to the viewer' } };
  const splash = splashPrompt(posed), sheet = sheetPrompt(posed, false), [layout, left, right, ...style] = splash.split('\n');
  expect(layout).toMatch(/^A square 1024 × 1024 PNG game asset sheet: an anime game splash(, kemono)?\. A thin vertical cyan \(#00FFFF\) line at 75% of the width splits it in two\.$/);
  expect(left).toMatch(/^Left: a full painted scene to every edge, with his whole figure from head to feet\. An attractive /);
  expect(left).toContain(posed.body.replace(/^A/, 'a').replace(/\.$/, '') + '. He is a grown adult with a mature adult face and adult proportions. He wears a red wool tunic closed to the neck, brown trousers. He has ');
  expect(left!.endsWith(' He hammers a glowing blade, smiling proudly, his face turned to the viewer. At dusk, in a small forge.')).toBe(true);
  expect(left).not.toMatch(/Expression:|Colours|Character:|Pose:|Place:|Dynamic/); // each said already, or not the player's
  expect(right).toMatch(/four isolated cutout portraits.*tightly framed in its square.*thin horizontal cyan line separates each square from the next/);
  expect(style.pop()).toMatch(/^Background: The painted scene fills the whole left panel.* one flat solid magenta \(#FF00FF\) fills everything around each head and shoulders.*no magenta light on the character\.$/);
  expect(style).toEqual(Object.values(JSON.parse(readFileSync(resolve('src/unitart/illustration-style.json'), 'utf8'))));
  expect(style.map(line => line.split(':')[0])).toEqual(['Style', 'Characters', 'Setting', 'Lighting', 'No text, letters or numbers anywhere.']);
  expect(splash).not.toMatch(/transparent|alpha|fading|chest-up|\.\.|undefined/i);
  // a line that is no sentence (a typed one, an older look's) takes its label
  const typed = splashPrompt({ ...posed, vignette: 'a ship deck', poses: { ...posed.poses, splash: 'kneeling beside the anvil' }, colors: [['navy', '']], _own: ['personality'] });
  for (const x of [' Pose: kneeling beside the anvil.', ' Expression: smiling proudly.', ' Place: a ship deck.', ' Colours: navy.', ` Character: ${posed.personality.replace(/\.$/, '')}.`]) expect(typed).toContain(x);
  expect(splashPrompt({ ...posed, poses: { ...posed.poses, splash: 'dynamic action shot: he leaps, his coat flying' } })).toContain(' Dynamic action shot: he leaps, his coat flying.');
  expect(splashPrompt({ ...original, vignette: undefined })).toContain('Place: a plain place that fits who they are and what they are doing');
  expect(sheet).toBe(sheetPrompt({ ...posed, vignette: 'elsewhere' }, false));
  expect(sheet.split('\n').at(-1)).toContain('#FF00FF');
  // a look prepared for the bulk tools before D-1273 keeps its cut-out layout
  expect(splashPrompt({ ...posed, vignette: 'a small forge with swords' }, true)).toMatch(/Vignette: a small forge.*\n.*Background: fully transparent/);
});

it('points 2023, 1988, 2010: elf ears once and never by length, the build under closed clothes, restraints on their own', () => {
  const base = drawn('veylan'), at = (o: Partial<ArtSpec>) => splashPrompt({ ...base, ...o }).split('\n')[1]!;
  const elf = (face: string, details = 'a brass ring') => at({ race: 'elf', furry: false, gender: 'woman', name: 'Elf herb thrall', face, details });
  expect(elf('fair skin, very long, slender pointed ears, green eyes', 'long pointed ears')).toContain('An attractive herb thrall, an elf woman; fair skin, pointed ears, green eyes; ');
  for (const f of ['fair skin, long pointed ears', 'fair skin, green eyes', 'loose hair, pointed ear tips peeking out of the hair']) expect(elf(f).match(/\bpointed ears?\b/g)).toHaveLength(1);
  expect(elf('fair skin, green eyes')).toContain('an elf woman, pointed ears; ');
  const body = `${BODY_LOOK.man.bara}, fair skin`, big = { gender: 'man', clothes: 'a long grey tunic closed to the neck', body, _sheet: { ...base._sheet, body: 'bara' } };
  expect(at(big)).toContain(`${body}.`);
  expect(at({ ...big, _cover: 'clothes' })).toContain('massive pecs, very broad shoulders, thick arms and thighs, all covered by his clothes, fair skin.');
  expect(at({ ...big, _cover: 'clothes', clothes: 'a sleeveless grey tunic' })).toContain('thighs, his chest and belly covered by his clothes, fair skin.');
  expect(at({ ...big, _cover: 'clothes', body: `${BODY_LOOK.man.bara}, grey fur, a white chest` })).toContain('covered by his clothes, grey fur.');
  expect(at({ ...big, _cover: 'armour' })).toContain('thighs, all under the closed armour, fair skin.');
  const res = { clothes: 'grey rags, an iron collar on his neck', _restraints: 'an iron collar on his neck', gender: 'man', thrall: true as const, colors: [['grey', '']] as [string, string][] };
  expect(at(res)).toContain('He wears grey rags. Restraints: an iron collar on his neck. He has ');
  expect(at({ ...res, clothes: 'a blue coat' })).toContain('He wears a blue coat. Colours of the clothes: grey. He has '); // the player rewrote the line
  expect(sheetPrompt({ ...base, ...res }, false)).toContain('an iron collar on his neck'); // the sprites wear it
  // E-0622: a colour named after a thing says its plain colour too, in a new look only, and never twice
  const honey = { clothes: 'a sky-enamel coat, honeycomb cuffs, honeycomb yellow hose, wine red boots', colors: [['sky enamel', '#5aa7e0'], ['honeycomb', '#e0a820'], ['wine red', '#702030']] as [string, string][] };
  expect(at({ ...honey, _lean: true })).toContain('a sky-enamel blue coat, honeycomb yellow cuffs, honeycomb yellow hose, wine red boots.');
  expect(at(honey)).toContain('honeycomb cuffs');
  expect(at({ ...honey, _lean: true, _own: ['clothes'] })).toContain('honeycomb cuffs'); // a line the player typed stands
  expect(sheetPrompt({ ...base, ...honey, _lean: true }, false)).not.toContain('honeycomb yellow cuffs');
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

it('point 2455: the game\'s sheet is v6\'s: fourteen pictures from the sprite lines, the walks by their arms, the torn clothes, a silhouette', () => {
  const sp: ArtSpec = { ...drawn('veylan'), sprites: { art: SPRITE_LINES } }, sheet = sheetPrompt(sp), his = sp.gender === 'woman' ? 'her' : 'his';
  expect(sheet.split('\n').filter(l => /^\d+\. /.test(l)).map(l => parseInt(l))).toEqual(Array.from({ length: 14 }, (_, i) => i + 1));
  expect(sheet).toMatch(/^Draw a 2D RPG sprite sheet, 1280 × 1008 pixels \(80:63\): fourteen full-body pictures of one adult\./);
  expect(sheet).toContain('The character: adult a lean man with short black hair.'.replace('a lean', 'A lean'));
  expect(sheet).toContain('5. Struck by a blow and shocked, clothes torn. He stumbles back on one foot, eyes wide. Torn, plain to see: one sleeve ripped open.');
  expect(sheet).toContain(`11. Walking to the right, RIGHT LEG FORWARD. Body turned a little toward us, we see some of ${his} chest. Left arm forward. Staff over the right shoulder.`);
  expect(sheet).toContain(`12. Walking to the right, LEFT LEG FORWARD. Body turned a little away from us, we see some of ${his} back. Left arm back. Staff over the right shoulder.`);
  expect(sheet).toContain('In the wind-up and in the attack alike: both hands on the weapon, the near hand lower on the grip.');
  expect(sheet).not.toMatch(/silhouette without|undefined|\.\./);
  const more = sheetPrompt({ ...sp, gender: 'man', furry: true, sprites: { art: { ...SPRITE_LINES, other: 'a kneeling thrall' } } });
  expect(more).toContain('The kneeling thrall is there in both work pictures, 9 and 10, as a flat dark silhouette without a face, a grown adult man.');
  expect(more).toContain('His whole body is covered in fur: where the clothes are torn, the same fur as on his arms shows.');
  expect(sheetPrompt({ ...sp, sprites: { art: { ...SPRITE_LINES, torn: '' } } })).toContain('5. Struck by a blow and shocked. He stumbles');
  expect(() => sheetPrompt(drawn('veylan'))).toThrow(/no sprite lines yet/);
});
