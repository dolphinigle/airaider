// D-1215: regenerate with stubbed OpenAI calls, E-0429's writer answer and sheet, and a synthetic full-art splash.
// The real cutter uses a canned height read and skips all provider calls (--no-ai, --no-fx).
// Also covers the job store, prices, and image request shapes.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { IMAGE_GEN_PICKS, IMAGE_MODEL, imageGenModel, editImage, generateImage, imageUsd, parseArtWriter, parseImageGen, textUsd, type Fetch } from '../src/ai/images';
import { EventEmitter } from 'node:events';
import { PassThrough } from 'node:stream';
import { getJob, isSplashFlag, partFor, pruneJobs, regenerate, setLook, setSprites, setWrittenLook, SHEET_FILES, SPLASH_FILES, startJob, STEP_LABELS, type RegenResult } from '../server/unitart';
import type { AiCallRecord } from '../src/ai/types';
import type { ArtSpec } from '../src/unitart/build';
import { LOOK_ROWS, lookText } from '../src/unitart/edits';
import { e0429Input, json, RAW } from './unitart/helpers';

const KEY = 'sk-testkey-not-real-0123456789';
const FIXTURE = resolve(__dirname, 'unitart/fixtures/firoz-v76-read.json');
const FRAMES = ['idle', 'idle-b', 'leisure', 'rest', 'rest-b', 'serious', 'hurt', 'celebrate', 'work', 'work-b', 'walk', 'walk-b', 'windup', 'attack'];
const FACES = ['face', 'face-happy', 'face-serious', 'face-shocked'];
const tmp: string[] = [];
afterAll(() => { for (const d of tmp) rmSync(d, { recursive: true, force: true }); });

const reply = (j: unknown, status = 200) => new Response(JSON.stringify(j), { status, headers: { 'content-type': 'application/json' } });
const usage = { input_tokens: 1500, output_tokens: 1100, input_tokens_details: { image_tokens: 1000, text_tokens: 500 } };

/** A fetch that answers like OpenAI from canned replies, and records what was asked. */
function stubFetch(answer: string, splash: Buffer, sheet: Buffer) {
  const asked: { url: string; body: unknown }[] = [];
  const f = (async (url: string | URL | Request, init?: RequestInit) => {
    const u = String(url); asked.push({ url: u, body: init?.body });
    if (u.endsWith('/chat/completions')) return reply({ choices: [{ message: { content: answer } }], usage: { prompt_tokens: 4200, completion_tokens: 2400 } });
    if (u.endsWith('/images/generations')) return reply({ data: [{ b64_json: splash.toString('base64') }], usage });
    if (u.endsWith('/images/edits')) return reply({ data: [{ b64_json: sheet.toString('base64') }], usage });
    return reply({ error: { message: 'unknown' } }, 404);
  }) as Fetch;
  return { f, asked };
}

describe('prices (E-0429)', () => {
  it('text: $0.10 in, $0.50 out a million; images: text in $5, image in $8, out $30 a million', () => {
    expect(textUsd(4200, 2400)).toBeCloseTo(0.00162, 6);
    expect(imageUsd(usage)).toBeCloseTo((500 * 5 + 1000 * 8 + 1100 * 30) / 1e6, 9);
    expect(imageUsd(null)).toBe(0);
  });
});

describe('the image calls', () => {
  it('generations: gpt-image-2.5-sunburst, medium, transparent, png, 1024x1024', async () => {
    const { f, asked } = stubFetch('{}', Buffer.from('a'), Buffer.from('b'));
    const r = await generateImage(KEY, 'a prompt', f);
    expect(r.png.toString()).toBe('a');
    expect(JSON.parse(asked[0]!.body as string)).toEqual({ model: 'gpt-image-2.5-sunburst', prompt: 'a prompt', size: '1024x1024', quality: 'medium', n: 1, background: 'transparent', output_format: 'png' });
  });
  it('edits: multipart with the input images in order', async () => {
    const { f, asked } = stubFetch('{}', Buffer.from('a'), Buffer.from('b'));
    await editImage(KEY, 'p', [Buffer.from('T'), Buffer.from('S')], '1280x1008', f);
    const fd = asked[0]!.body as FormData;
    expect(fd.get('quality')).toBe('medium'); expect(fd.get('size')).toBe('1280x1008'); expect(fd.get('background')).toBe('transparent');
    const ims = fd.getAll('image[]') as Blob[];
    expect(await Promise.all(ims.map(b => b.text()))).toEqual(['T', 'S']);
  });
  it('an OpenAI error is thrown with its message', async () => {
    const f = (async () => reply({ error: { message: 'billing' } }, 400)) as unknown as Fetch;
    await expect(generateImage(KEY, 'p', f)).rejects.toThrow(/400: billing/);
  });
});

// D-1103 point 1559 (the designer: "image generator ai should be changeable ... grok ... and resolution ... gpt low, gpt medium, gpt hight")
describe('D-1103 point 1559: the image AI picked', () => {
  it('passes all six Sunburst choices to both calls and the log', async () => {
    const seen = new Set<string>();
    for (const pick of IMAGE_GEN_PICKS) {
      const gen = parseImageGen(pick.gen())!;
      const { f, asked } = stubFetch('{}', Buffer.from('a'), Buffer.from('b'));
      await generateImage(KEY, 'p', f, '1024x1024', undefined, gen.quality, 'transparent', gen.model);
      await editImage(KEY, 'p', [Buffer.from('T')], '1280x1008', f, undefined, 'opaque', gen.quality, gen.model);
      const body = JSON.parse(asked[0]!.body as string), form = asked[1]!.body as FormData;
      expect(body).toMatchObject({ model: gen.model, quality: gen.quality, background: 'transparent' });
      expect([form.get('model'), form.get('quality'), form.get('background')]).toEqual([gen.model, gen.quality, 'opaque']);
      expect(imageGenModel(gen)).toBe(`${gen.model} ${gen.quality}`);
      seen.add(imageGenModel(gen));
    }
    expect(seen.size).toBe(6);
  });
  it('GPT at the picked quality', async () => {
    const { f, asked } = stubFetch('{}', Buffer.from('a'), Buffer.from('b'));
    await generateImage(KEY, 'p', f, '1024x1024', undefined, 'high');
    expect(JSON.parse(asked[0]!.body as string).quality).toBe('high');
    await editImage(KEY, 'p', [Buffer.from('T')], '1280x1008', f, undefined, 'opaque', 'low');
    expect((asked[1]!.body as FormData).get('quality')).toBe('low');
  });
  it('a request\'s pick is checked', () => {
    expect(parseImageGen({ provider: 'gpt', quality: 'high' })).toEqual({ provider: 'gpt', model: IMAGE_MODEL, quality: 'high' });
    expect(parseImageGen({ provider: 'gpt', model: 'gpt-image-2.6-flare', quality: 'high' })).toBeNull();
    // D-1103 point 1569: Grok pictures removed: a Grok pick is refused
    expect(parseImageGen({ provider: 'grok', model: 'grok-imagine-image-2.0', resolution: '1k', quality: 'low' })).toBeNull();
    expect(parseImageGen({ provider: 'gpt', quality: 'ultra' })).toBeNull();
    expect(parseImageGen({ provider: 'grok', model: 'grok-9', resolution: '1k' })).toBeNull();
  });
});

describe('D-1103 point 1560: the look and pose writer picked', () => {
  it('a request\'s writer is checked', () => {
    const all = ['luna', 'sonnet', 'haiku', 'codex-luna', 'codex-sol', 'grok', 'grok-sub'];
    expect(all.map(parseArtWriter)).toEqual(all);
    expect(parseArtWriter('off')).toBeNull();
  });
});

describe('the job store', () => {
  it('relays the steps, keeps the result, and drops jobs an hour old', async () => {
    let finish!: () => void;
    const id = startJob(onStep => new Promise(ok => { onStep(3, 11, 'Drawing splash and faces'); finish = () => ok({ look: { seed: 1 } as any, art: { base: 'img/gen/x/u' } as any }); }), 1000);
    expect(getJob(id)).toMatchObject({ step: 3, of: 11, label: 'Drawing splash and faces', done: false });
    finish(); await new Promise(r => setTimeout(r, 0));
    expect(getJob(id)).toMatchObject({ done: true, result: { art: { base: 'img/gen/x/u' } } });
    const bad = startJob(() => Promise.reject(new Error(`OpenAI 401: Incorrect API key provided: ${KEY}`)), 1000);
    await new Promise(r => setTimeout(r, 0));
    expect(getJob(bad)?.error).toMatch(/^OpenAI 401/);
    expect(getJob(bad)?.error).not.toContain(KEY);
    pruneJobs(1000 + 3_600_001);
    expect(getJob(id)).toBeUndefined();
  });
});

describe.skipIf(spawnSync('python3', ['-c', 'import numpy, PIL, scipy'], { timeout: 20_000 }).status !== 0)('D-1103 point 1599: the cut of a full splash', () => {
  it('an opaque splash.png: the illustration left of the line whole and solid (a blue sky is no line), the four faces keyed off the magenta', () => {
    const d = mkdtempSync(join(tmpdir(), 'fullsplash-')); tmp.push(d);
    const make = `
from PIL import Image, ImageDraw
im = Image.new('RGB', (1536, 1536), (255, 0, 255)); g = ImageDraw.Draw(im)
g.rectangle((0, 0, 1151, 1535), fill=(90, 200, 250)); g.rectangle((0, 1000, 1151, 1535), fill=(70, 120, 50)); g.rectangle((500, 300, 650, 1400), fill=(120, 60, 40))
g.rectangle((1150, 0, 1153, 1535), fill=(0, 255, 255))
for k in range(4): g.ellipse((1230, 30 + 384 * k, 1480, 350 + 384 * k), fill=(200, 160, 130), outline=(15, 15, 15), width=6)
im.save(r'${join(d, 'splash.png')}')`;
    expect(spawnSync('python3', ['-c', make]).status).toBe(0);
    expect(spawnSync('python3', [resolve(__dirname, '../server/unitart/cut.py'), d, '180', '--no-ai', '--no-fx', '--part', 'splash']).status).toBe(0);
    const rep = JSON.parse(readFileSync(join(d, 'report.json'), 'utf8'));
    expect(rep.checks.flags).toEqual([]);
    expect(rep.checks.splash.splash).toMatchObject({ full: true, pass: true });
    const look = spawnSync('python3', ['-c', `
from PIL import Image
s = Image.open(r'${join(d, 'u-splash.webp')}'); f = Image.open(r'${join(d, 'u-face.webp')}').convert('RGBA')
print(s.mode, s.size[0], s.size[1], f.size[0], f.getpixel((2, 2))[3], f.getpixel((128, 128))[3])`], { encoding: 'utf8' }).stdout.trim().split(' ');
    expect(look[0]).toBe('RGB'); // solid: no clear px
    expect(Number(look[1])).toBeGreaterThan(1140); expect(Number(look[1])).toBeLessThan(1152); expect(look[2]).toBe('1532');
    expect(look.slice(3)).toEqual(['256', '0', '255']);
  }, 60_000);
  it('point 2034: dark violet hair in a face stays solid, breath over the magenta turns white and see-through, a painted backdrop is flagged', () => {
    const draw = (back: string): { d: string; report: any } => {
      const d = mkdtempSync(join(tmpdir(), 'facekey-')); tmp.push(d);
      expect(spawnSync('python3', ['-c', `
from PIL import Image, ImageDraw
im = Image.new('RGB', (1024, 1024), ${back}); g = ImageDraw.Draw(im); g.rectangle((0, 0, 767, 1023), fill=(90, 110, 60)); g.rectangle((766, 0, 768, 1023), fill=(0, 255, 255))
for k in range(4): g.ellipse((800, 256 * k + 30, 990, 256 * k + 250), fill=(130, 30, 160), outline=(15, 15, 15), width=6); g.rectangle((775, 256 * k + 40, 795, 256 * k + 60), fill=(255, 190, 255))
for k in (1, 2, 3): g.rectangle((766, 256 * k - 1, 1023, 256 * k + 1), fill=(0, 255, 255))
im.save(r'${join(d, 'splash.png')}')`]).status).toBe(0);
      expect(spawnSync('python3', [resolve(__dirname, '../server/unitart/cut.py'), d, '180', '--no-ai', '--no-fx', '--part', 'splash']).status).toBe(0);
      return { d, report: JSON.parse(readFileSync(join(d, 'report.json'), 'utf8')) };
    };
    const { d, report } = draw('(255, 0, 255)');
    expect(report.checks.flags).toEqual([]);
    expect(report.checks.splash.key.puffs).toBe(4);
    const px = JSON.parse(spawnSync('python3', ['-c', `
import json, numpy as np
from PIL import Image
a = np.asarray(Image.open(r'${join(d, 'u-face.webp')}').convert('RGBA')).astype(int); al = a[..., 3]; hair = al[80:200, 90:180]
soft = (al > 150) & (al < 230) & (a[..., :3].min(-1) > 240)
print(json.dumps([int(hair.min()), a[140, 130, :3].tolist(), int(soft.sum()), int(al[2, 2])]))`], { encoding: 'utf8' }).stdout) as [number, number[], number, number];
    expect(px[0]).toBe(255);
    for (const [i, want] of [130, 30, 160].entries()) expect(Math.abs(px[1][i]! - want)).toBeLessThan(12);
    expect(px[2]).toBeGreaterThan(200);
    expect(px[3]).toBe(0);
    expect(draw('(40, 60, 80)').report.checks.flags.join()).toContain('Some faces keep a painted background');
  }, 60_000);
  it.each([false, true])('points 1781, 1787: cyan dividers preserve light blue faces (native alpha %s)', (native) => {
    const d = mkdtempSync(join(tmpdir(), 'linedfaces-')); tmp.push(d);
    const make = `
from PIL import Image, ImageDraw
im = Image.new('RGBA', (1024, 1024), ${native ? '(0, 0, 0, 0)' : '(255, 0, 255, 255)'}); g = ImageDraw.Draw(im)
g.rectangle((0, 0, 765, 1023), fill=(90, 110, 60, ${native ? 248 : 255}))
for k in range(4): g.rectangle((790, 256 * k + 20, 1000, 256 * k + 255), fill=(130, 200, 240)); g.rectangle((770, 256 * k + 180, 1023, 256 * k + 255), fill=(120 + 30 * k, 60, 40))
g.rectangle((766, 0, 769, 1023), fill=(0, 255, 255))
for k in (1, 2, 3): g.rectangle((766, 256 * k - 2, 1023, 256 * k + 1), fill=(0, 255, 255))
im.save(r'${join(d, 'splash.png')}')`;
    expect(spawnSync('python3', ['-c', make]).status).toBe(0);
    expect(spawnSync('python3', [resolve(__dirname, '../server/unitart/cut.py'), d, '180', '--no-ai', '--no-fx', '--part', 'splash']).status).toBe(0);
    const ch = JSON.parse(readFileSync(join(d, 'report.json'), 'utf8')).checks;
    expect(ch.flags).toEqual([]);
    expect('key' in ch.splash).toBe(!native);
    expect(ch.splash.splash.full).toBe(true);
    expect(ch.splash).toMatchObject({ face_lines_found: 3, faces_split: { how: 'drawn lines' } });
    const px = spawnSync('python3', ['-c', `
from PIL import Image
for n in ('', '-happy', '-serious', '-shocked'):
    f = Image.open(r'${d}/u-face' + n + '.webp').convert('RGBA'); print(f.getpixel((128, 3))[3], f.getpixel((128, 100))[3], f.getpixel((3, 252))[3], f.getpixel((128, 240))[0] // 30)`], { encoding: 'utf8' }).stdout.trim().split('\n');
    expect(px).toEqual(['255 255 255 4', '255 255 255 5', '255 255 255 6', '255 255 255 7']);
  }, 60_000);
});

/** A merc's facts with no E-0429 files (the stub-cut test runs in any checkout). */
const e0429InputLite = {
  id: 'm7', name: 'Testa', race: 'westerner', gender: 'woman', background: 'Sellsword', weapon: 'longsword', styles: ['Two-handed'], battle: ['Melee'],
  traits: ['Brave'], personality: ['Brave'], archetypes: ['knight'], persona: 'knight', bio: 'A sellsword.', workSkills: ['Smithing'],
  body: 'athletic', heightCm: 172, job: 'Smithing',
};
const py = spawnSync('python3', ['-c', 'import numpy, PIL'], { timeout: 20_000 }).status === 0;
describe.skipIf(!RAW || !py)('one regenerate, every call stubbed (E-0429 Firoz v76)', () => {
  if (!RAW) console.warn('pipeline skipped: E-0429 raw/ (the v76 images and Luna answers) is not in this checkout or ../airaider');
  const input = e0429Input('firoz');

  it('a bad look answer ends the run before any image call, with a plain error', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'unitart-')); tmp.push(dir);
    const { f, asked } = stubFetch('not json at all', Buffer.alloc(0), Buffer.alloc(0));
    await expect(regenerate(input, { key: KEY, dir, fetch: f, seed: 7 })).rejects.toThrow(/^The look writer gave no usable answer/);
    expect(asked.map(a => a.url.split('/').pop())).toEqual(['completions']);
  });

  // the whole set (point 1242: a first draw, then its poses and sprites): the parts below start from it as the merc's current art
  let dir = '', full: RegenResult | undefined;
  const answer = () => JSON.stringify(JSON.parse(readFileSync(resolve(RAW!, 'luna/firoz.json'), 'utf8')).answer);
  const paintedSplash = () => {
    const fixture = spawnSync('python3', ['-c', `
import sys
from PIL import Image, ImageDraw
image = Image.new('RGB', (1024, 1024), (255, 0, 255))
draw = ImageDraw.Draw(image)
draw.rectangle((0, 0, 767, 1023), fill=(82, 65, 47, 255))
draw.rectangle((0, 640, 767, 1023), fill=(119, 90, 63, 255))
draw.ellipse((260, 84, 506, 911), fill=(165, 104, 71, 255))
draw.rectangle((768, 0, 771, 1023), fill=(0, 255, 255, 255))
for top in (36, 292, 548, 804):
    draw.ellipse((800, top, 988, top + 188), fill=(150, 100, 82, 255))
image.save(sys.stdout.buffer, 'PNG')
`]);
    if (fixture.status !== 0) throw new Error(fixture.stderr.toString());
    return fixture.stdout;
  };
  const sheet = () => readFileSync(resolve(RAW!, 'art/firoz-v76-sheet.png'));
  const images = () => [paintedSplash(), sheet()] as const;
  const cut = { cutFlags: ['--no-ai', '--no-fx'], env: { ...process.env, UNITART_READ: FIXTURE } };

  // D-1103 point 1242: a first draw is the look and splash only (splash-only set); 'sprites' then draws the sheet from that splash
  let first: RegenResult | undefined;
  it('point 1242: a first draw (no art of its own, no shared set) is the writer and the splash only: a splash-only set, no sheet', async () => {
    dir = mkdtempSync(join(tmpdir(), 'unitart-')); tmp.push(dir);
    const { f, asked } = stubFetch(answer(), ...images());
    const steps: [number, number, string][] = [], logged: AiCallRecord[] = [];
    const r = await regenerate(input, { key: KEY, dir, fetch: f, seed: 42, onStep: (n, of, l) => steps.push([n, of, l]), log: x => logged.push(x), ...cut });
    first = r;
    expect(r.part).toBe('look');
    expect(steps.map(s => s[2])).toEqual(STEP_LABELS.look);
    expect(steps.map(s => s[0])).toEqual(STEP_LABELS.look.map((_, i) => i + 1));
    expect(asked.map(a => a.url.split('/').pop())).toEqual(['completions', 'generations']); // no sheet call
    expect(JSON.parse(asked[1]!.body as string)).toMatchObject({ background: 'opaque', size: '1024x1024' }); // point 1997: the faces on magenta, keyed by the cut
    const chat = JSON.parse(asked[0]!.body as string);
    expect(chat).toMatchObject({ model: 'gpt-6-luna', reasoning_effort: 'medium', response_format: { type: 'json_object' } });
    expect(logged.map(x => x.kind)).toEqual(['art-look', 'art-splash']);

    const run = join(dir, r.run.split('/').pop()!);
    expect(r.run.split('/').pop()).toMatch(/^firoz-[0-9a-z]+$/);
    expect(r.art!).toMatchObject({ base: `img/gen/${r.run.split('/').pop()}/u`, drawnCm: input.heightCm, week: 0, splashOnly: true });
    expect(r.look.seed).toBe(42);
    const files = readdirSync(run);
    expect(files.filter(x => x.endsWith('.webp')).sort()).toEqual(['splash', ...FACES].map(n => `u-${n}.webp`).sort());
    expect(files).not.toContain('sheet.png');
    for (const n of ['splash.png', 'prompts.txt', 'answer.json', 'look.json', 'report.json', 'run.json']) expect(files).toContain(n);
    const prompts = readFileSync(join(run, 'prompts.txt'), 'utf8');
    expect(prompts).toContain(`== splash\n${logged[1]!.prompt.user}\n`);
    expect(prompts).not.toContain('== sheet');
    const rep = JSON.parse(readFileSync(join(run, 'report.json'), 'utf8'));
    expect(rep.checks.splash.faces_split.how).toBe('empty-row gaps');
    expect(r.look.spec?._offlineSplashDelivery).toBeUndefined(); // D-1103 point 1599: the game's own layout, not the bulk one's (D-1273)
    expect(rep.checks.splash.splash).toMatchObject({ full: true, pass: true });
    expect(r.art!.checks.flags).toEqual(rep.checks.flags);
    const log = JSON.parse(readFileSync(join(run, 'run.json'), 'utf8'));
    expect(log).toMatchObject({ part: 'look', ok: true });
    expect(log.calls.map((c: { step: string }) => c.step)).toEqual(['look', 'splash']);
    expect(log.openaiUsd).toBeCloseTo(textUsd(4200, 2400) + imageUsd(usage), 5);
    for (const x of files) if (/\.(json|txt)$/.test(x)) expect(readFileSync(join(run, x), 'utf8')).not.toContain('sk-');

    // a look or splash redraw on a splash-only set stays splash-only (no sprites of its own to keep; its splash.png is all it needs)
    const again = stubFetch(answer(), ...images());
    const s2 = await regenerate(input, { key: KEY, dir, fetch: again.f, seed: 43, part: 'splash', current: { art: r.art!, look: r.look }, ...cut });
    expect(again.asked.map(a => a.url.split('/').pop())).toEqual(['generations']);
    expect(s2.art!.splashOnly).toBe(true);
    expect(readdirSync(join(dir, s2.run.split('/').pop()!)).filter(x => x.endsWith('.webp'))).toHaveLength(5);
  }, 180_000);

  it('D-1103 points 1567, 1599: a splash drawn with clear parts after all is still cut and saved: a paid picture never ends the redraw', async () => {
    const oddDir = mkdtempSync(join(tmpdir(), 'unitart-')); tmp.push(oddDir);
    const { f } = stubFetch(answer(), readFileSync(resolve(RAW!, 'sep/firoz-v76.png')), sheet());
    const r = await regenerate(input, { key: KEY, dir: oddDir, fetch: f, seed: 42, ...cut });
    expect(r.art).toBeTruthy();
    expect(readdirSync(r.run).filter(x => x.endsWith('.webp'))).toHaveLength(5);
  }, 120_000);


  it('then poses and sprites on the splash-only set: the sheet from its splash, the 19 webps on the game canvas, a whole set', async () => {
    expect(first).toBeDefined();
    const old = join(dir, first!.run.split('/').pop()!);
    const { f, asked } = stubFetch(answer(), ...images());
    const steps: string[] = [], logged: AiCallRecord[] = [];
    const r = await regenerate(input, { key: KEY, dir, fetch: f, seed: 44, part: 'sprites', current: { art: first!.art!, look: first!.look }, onStep: (_n, _of, l) => steps.push(l), log: x => logged.push(x), ...cut });
    full = r;
    expect(r.part).toBe('sprites');
    expect(steps).toEqual(STEP_LABELS.sprites);
    expect(asked.map(a => a.url.split('/').pop())).toEqual(['completions', 'edits']);
    // D-1103 point 1057: the sheet is drawn opaque on the magenta template, from the kept splash
    expect((asked[1]!.body as FormData).get('background')).toBe('opaque');
    const ims = (asked[1]!.body as FormData).getAll('image[]') as Blob[];
    expect(Buffer.from(await ims[1]!.arrayBuffer()).equals(readFileSync(join(old, 'splash.png')))).toBe(true);
    expect(logged.map(x => x.kind)).toEqual(['art-poses', 'art-sheet']);

    const run = join(dir, r.run.split('/').pop()!);
    expect(r.art!).toMatchObject({ base: `img/gen/${r.run.split('/').pop()}/u`, drawnCm: input.heightCm, week: 0 });
    expect(r.art!.splashOnly).toBeUndefined();
    const files = readdirSync(run);
    for (const n of [...FRAMES, 'splash', ...FACES]) expect(files).toContain(`u-${n}.webp`);
    expect(files.filter(x => x.endsWith('.webp'))).toHaveLength(19);
    for (const x of SPLASH_FILES) expect(readFileSync(join(run, x)).equals(readFileSync(join(old, x)))).toBe(true);
    for (const n of ['splash.png', 'sheet.png', 'prompts.txt', 'answer.json', 'look.json', 'report.json', 'run.json', 'idle-ruler.jpg']) expect(files).toContain(n);

    const sizes = JSON.parse(spawnSync('python3', ['-c', `import json,sys\nfrom PIL import Image\nprint(json.dumps({n: Image.open(sys.argv[1] + '/u-' + n + '.webp').size for n in sys.argv[2:]}))`,
      run, ...FRAMES, ...FACES], { encoding: 'utf8' }).stdout) as Record<string, [number, number]>;
    for (const n of FRAMES) expect(sizes[n]).toEqual(n === 'attack' ? [1280, 512] : [640, 512]);
    for (const n of FACES) expect(sizes[n]).toEqual([256, 256]);
    const rep = JSON.parse(readFileSync(join(run, 'report.json'), 'utf8')), ref = json('looks/firoz-v76.json').v76;
    expect(rep.part).toBe('sheet');
    expect(rep.read.source).toBe('haiku');
    expect(Math.abs(rep.read.px_per_cm / ref.idle_read.px_per_cm - 1)).toBeLessThan(0.01);
    // E-0429 failed rest (left 19 px) and attack (top 4 px) on the separators' anti-aliased teal edge, not the figure (a Haiku read of
    // the two cells, 2026-12-02: nothing touches); the cut now strips that edge with the line, so all 14 pass and nothing else changes
    expect(ref.frames_pass).toBe(12);
    expect(rep.checks.frames_pass).toBe(14);
    expect(rep.checks.frames.idle.alpha_bottom).toBe(ref.frames.idle.alpha_bottom);
    expect(rep.checks.cells_found).toBe(14);
    expect(r.art!.checks.flags).toEqual([...rep.checks.flags, ...first!.art!.checks.flags.filter(isSplashFlag)]);

    const log = JSON.parse(readFileSync(join(run, 'run.json'), 'utf8'));
    expect(log.calls.map((c: { step: string }) => c.step)).toEqual(['poses', 'sheet']);
    expect(log.openaiUsd).toBeCloseTo(textUsd(4200, 2400) + imageUsd(usage), 5);
    expect(r.art!.costUsd).toBe(log.openaiUsd);
    for (const x of files) if (/\.(json|txt)$/.test(x)) expect(readFileSync(join(run, x), 'utf8')).not.toContain('sk-');
    expect(existsSync(join(run, 'u.fx.json'))).toBe(false); // --no-fx
    const name = r.run.split('/').pop()!;
    for (const x of logged) expect(x).toMatchObject({ id: name, status: 'ok' });
    expect(readFileSync(join(run, 'prompts.txt'), 'utf8')).toContain(`== sheet\n${logged[1]!.prompt.user}\n`);
    expect(logged[1]!.raw).toContain(join(run, 'sheet.png'));
    for (const x of logged) expect(JSON.stringify(x)).not.toContain('sk-');
  }, 180_000);

  it('look and splash: the writer and the splash only; the current sprites are copied in and the new set is whole', async () => {
    expect(full).toBeDefined();
    const old = join(dir, full!.run.split('/').pop()!);
    const { f, asked } = stubFetch(answer(), ...images());
    const steps: string[] = [], logged: AiCallRecord[] = [];
    const flagged = { ...full!.art!, checks: { ok: false, flags: ['Some frames touch their edge: walk', 'The splash touches its edge or the line'] } };
    const r = await regenerate(input, { key: KEY, dir, fetch: f, seed: 43, part: 'look', current: { art: flagged, look: full!.look }, onStep: (_n, _of, l) => steps.push(l), log: x => logged.push(x), ...cut });
    expect(r.part).toBe('look');
    expect(steps).toEqual(STEP_LABELS.look);
    expect(asked.map(a => a.url.split('/').pop())).toEqual(['completions', 'generations']);
    expect(logged.map(x => x.kind)).toEqual(['art-look', 'art-splash']);
    const run = join(dir, r.run.split('/').pop()!), files = readdirSync(run);
    expect(files.filter(x => x.endsWith('.webp'))).toHaveLength(19);
    for (const x of SHEET_FILES) if (existsSync(join(old, x))) expect(readFileSync(join(run, x)).equals(readFileSync(join(old, x)))).toBe(true);
    expect(r.art!.drawnCm).toBe(full!.art!.drawnCm);
    expect(r.art!.base).toBe(`img/gen/${r.run.split('/').pop()}/u`);
    // the sheet's flag is kept from the current set, the splash's comes from this run's cut
    expect(r.art!.checks.flags).toContain('Some frames touch their edge: walk');
    expect(r.art!.checks.flags.filter(isSplashFlag)).toEqual(JSON.parse(readFileSync(join(run, 'report.json'), 'utf8')).checks.flags);
    expect(JSON.parse(readFileSync(join(run, 'run.json'), 'utf8'))).toMatchObject({ part: 'look', ok: true });
    expect(readFileSync(join(run, 'prompts.txt'), 'utf8')).not.toContain('== sheet');
  }, 180_000);

  it('poses and sprites: the pose writer on the current look, the sheet from the current splash; the splash and faces are copied in', async () => {
    expect(full).toBeDefined();
    const old = join(dir, full!.run.split('/').pop()!);
    const { f, asked } = stubFetch(answer(), ...images());
    const steps: string[] = [], logged: AiCallRecord[] = [];
    const r = await regenerate(input, { key: KEY, dir, fetch: f, seed: 44, part: 'sprites', current: { art: full!.art!, look: full!.look }, onStep: (_n, _of, l) => steps.push(l), log: x => logged.push(x), ...cut });
    expect(r.part).toBe('sprites');
    expect(steps).toEqual(STEP_LABELS.sprites);
    expect(asked.map(a => a.url.split('/').pop())).toEqual(['completions', 'edits']);
    expect(logged.map(x => x.kind)).toEqual(['art-poses', 'art-sheet']);
    const user = JSON.parse(asked[0]!.body as string).messages[1].content as string;
    expect(user).toContain('THE LOOK (already drawn');
    expect(user).toContain(`Clothes: ${full!.look.look.clothes}`);
    const ims = (asked[1]!.body as FormData).getAll('image[]') as Blob[];
    expect(Buffer.from(await ims[1]!.arrayBuffer()).equals(readFileSync(join(old, 'splash.png')))).toBe(true);
    const run = join(dir, r.run.split('/').pop()!);
    for (const x of SPLASH_FILES) expect(readFileSync(join(run, x)).equals(readFileSync(join(old, x)))).toBe(true);
    expect(readdirSync(run).filter(x => x.endsWith('.webp'))).toHaveLength(19);
    const was = full!.look.spec as unknown as ArtSpec, now = r.look.spec as unknown as ArtSpec;
    expect(r.look.look).toEqual(full!.look.look);
    expect(now.poses.splash).toBe(was.poses.splash);
    expect(now.faces).toEqual(was.faces);
    expect(now.clothes).toBe(was.clothes);
    expect(r.art!.drawnCm).toBe(input.heightCm);
    expect(JSON.parse(readFileSync(join(run, 'report.json'), 'utf8')).part).toBe('sheet');
  }, 180_000);

  it('point 923: poses and sprites on the shared set art: the set\'s spec as the look, a reference composed from its splash and faces', async () => {
    const SET = 'img/units/easterner-woman/alchemy', look = setLook(SET);
    const { f, asked } = stubFetch(answer(), ...images());
    const r = await regenerate(input, { key: KEY, dir, fetch: f, seed: 45, part: 'sprites', set: SET, ...cut });
    expect(r.part).toBe('sprites');
    expect(asked.map(a => a.url.split('/').pop())).toEqual(['completions', 'edits']);
    const user = JSON.parse(asked[0]!.body as string).messages[1].content as string;
    expect(user).toContain(`Clothes: ${look.look.clothes}`);
    const run = join(dir, r.run.split('/').pop()!), units = resolve(__dirname, '../public/img/units/easterner-woman');
    const ims = (asked[1]!.body as FormData).getAll('image[]') as Blob[];
    expect(Buffer.from(await ims[1]!.arrayBuffer()).equals(readFileSync(join(run, 'splash.png')))).toBe(true);
    for (const n of ['splash', ...FACES]) expect(readFileSync(join(run, `u-${n}.webp`)).equals(readFileSync(join(units, `alchemy-${n}.webp`)))).toBe(true);
    expect(readdirSync(run).filter(x => x.endsWith('.webp'))).toHaveLength(19);
    // the composed reference reads as a redraw's splash.png: one separator, the four faces apart (cut.py's own splash check)
    const ref = mkdtempSync(join(tmpdir(), 'unitart-ref-')); tmp.push(ref);
    writeFileSync(join(ref, 'splash.png'), readFileSync(join(run, 'splash.png')));
    expect(spawnSync('python3', [resolve(__dirname, '../server/unitart/cut.py'), ref, '170', '--part', 'splash', '--no-ai', '--no-fx'], { cwd: ref }).status).toBe(0);
    const sp = JSON.parse(readFileSync(join(ref, 'report.json'), 'utf8')).checks;
    expect([sp.splash.separators_found, sp.splash.faces_split.how, sp.flags]).toEqual([1, 'empty-row gaps', []]);
    const now = r.look.spec as unknown as ArtSpec;
    expect(r.look.look).toEqual(look.look);
    expect(now.poses.splash).toBe((look.spec as unknown as ArtSpec).poses.splash);
    expect(r.art!.drawnCm).toBe(input.heightCm);
    expect(JSON.parse(readFileSync(join(run, 'run.json'), 'utf8'))).toMatchObject({ part: 'sprites', ok: true, kept: SET });
    await expect(regenerate(input, { key: KEY, dir, fetch: f, part: 'sprites', set: 'img/units/catkin-man/no-such-key' })).rejects.toThrow(/^No spec or pictures for the shared art/);
  }, 180_000);

  it('point 927: look and splash on the shared set art: the splash only, the set\'s sprites and effects copied in at its drawn height', async () => {
    const SET = 'img/units/easterner-woman/alchemy', units = resolve(__dirname, '../public/img/units/easterner-woman');
    const { f, asked } = stubFetch(answer(), ...images());
    const steps: string[] = [];
    const r = await regenerate(input, { key: KEY, dir, fetch: f, seed: 46, part: 'look', set: SET, onStep: (_n, _of, l) => steps.push(l), ...cut });
    expect(r.part).toBe('look');
    expect(steps).toEqual(STEP_LABELS.look);
    expect(asked.map(a => a.url.split('/').pop())).toEqual(['completions', 'generations']);
    const run = join(dir, r.run.split('/').pop()!);
    for (const n of ['idle', 'idle-b', 'walk', 'attack', 'hurt']) expect(readFileSync(join(run, `u-${n}.webp`)).equals(readFileSync(join(units, `alchemy-${n}.webp`)))).toBe(true);
    expect(readFileSync(join(run, 'u-splash.webp')).equals(readFileSync(join(units, 'alchemy-splash.webp')))).toBe(false);
    expect(readdirSync(run).filter(x => x.endsWith('.webp'))).toHaveLength(19);
    expect(r.art!.drawnCm).toBe(setSprites(SET)!.cm);
    expect(partFor(undefined)).toBe('look'); // point 1242: no part draws the splash and the sprites at once
  }, 180_000);

  it('D-1103 point 1044: splash only: no writer, the kept look with the player\'s edits draws the splash; the sprites stay; on the shared art too', async () => {
    expect(full).toBeDefined();
    const old = join(dir, full!.run.split('/').pop()!);
    const { f, asked } = stubFetch(answer(), ...images());
    const steps: string[] = [], edited = { ...input, edits: { face: 'silver fur with a black mask, amber eyes' } };
    const r = await regenerate(edited, { key: KEY, dir, fetch: f, seed: 47, part: 'splash', current: { art: full!.art!, look: full!.look }, onStep: (_n, _of, l) => steps.push(l), ...cut });
    expect(r.part).toBe('splash');
    expect(steps).toEqual(STEP_LABELS.splash);
    expect(asked.map(a => a.url.split('/').pop())).toEqual(['generations']); // no writer call
    expect((r.look.spec as { face?: string }).face).toBe('silver fur with a black mask, amber eyes');
    const run = join(dir, r.run.split('/').pop()!);
    expect(readFileSync(join(run, 'prompts.txt'), 'utf8')).toContain('silver fur with a black mask, amber eyes');
    for (const x of SHEET_FILES) if (existsSync(join(old, x))) expect(readFileSync(join(run, x)).equals(readFileSync(join(old, x)))).toBe(true);
    expect(r.art!.drawnCm).toBe(full!.art!.drawnCm);
    // the shared art: the set's spec is the kept look, its sprites stay
    const SET = 'img/units/easterner-woman/alchemy', shared = stubFetch(answer(), ...images());
    const s2 = await regenerate(input, { key: KEY, dir, fetch: shared.f, seed: 48, part: 'splash', set: SET, ...cut });
    expect(shared.asked.map(a => a.url.split('/').pop())).toEqual(['generations']);
    expect((s2.look.spec as { body?: string }).body).toBe(setWrittenLook(SET)!.body);
    // no kept look and no set: refused before any call
    const none = stubFetch(answer(), ...images());
    await expect(regenerate(input, { key: KEY, dir, fetch: none.f, part: 'splash' })).rejects.toThrow(/^Redraw the look and splash first/);
    expect(none.asked).toEqual([]);
  }, 180_000);

  it('D-1103 point 1345: splash only draws the kept look as written: a pose the spec check fails is never swapped for a dealt one', async () => {
    expect(full).toBeDefined();
    const pose = 'a sadistic grin, cracking the whip toward the viewer, one boot planted forward', spec = full!.look.spec as Record<string, unknown>;
    const kept = { ...full!.look, spec: { ...spec, _kit: ['bullwhip'], poses: { ...(spec.poses as object), splash: pose } } };
    for (const seed of [51, 52]) {
      const { f } = stubFetch(answer(), ...images());
      const r = await regenerate(input, { key: KEY, dir, fetch: f, seed, part: 'splash', current: { art: full!.art!, look: kept }, ...cut });
      const got = r.look.spec as { poses: { splash: string }; clothes?: string; body?: string };
      expect(got.poses.splash).toBe(pose); // the check fails it (no "bullwhip"), and it stands
      expect(got.clothes).toBe(spec.clothes); expect(got.body).toBe(spec.body); // nothing tidied
    }
  }, 180_000);

  it('D-1103 point 1083: Look only: one writer call, no image, the whole look as edits; then Splash on the shared art draws from the edited look', async () => {
    const SET = 'img/units/easterner-woman/alchemy', one = stubFetch(answer(), ...images()), steps: string[] = [];
    const w = await regenerate(input, { key: KEY, dir, fetch: one.f, seed: 49, part: 'lookonly', set: SET, onStep: (_n, _of, l) => steps.push(l), ...cut });
    expect(one.asked.map(a => a.url.split('/').pop())).toEqual(['completions']); // the writer alone
    expect(steps).toEqual(STEP_LABELS.lookonly);
    expect(w.part).toBe('lookonly');
    expect(w.art).toBeUndefined();
    expect(Object.keys(w.edits!).sort()).toEqual(LOOK_ROWS.map(r => r.key).sort()); // every line the splash reads
    expect(w.edits).toEqual(lookText(w.look.spec));
    expect(readdirSync(join(dir, w.run.split('/').pop()!)).sort()).toEqual(['answer.json', 'look.json', 'prompts.txt', 'run.json']);
    // the player edits two lines; Splash draws the written look with them, every line of it (not the set's)
    const edits = { ...w.edits, clothes: 'a plain green wool tunic, brown trousers, soft boots', colours: 'moss green, walnut and cream' };
    const two = stubFetch(answer(), ...images());
    const r = await regenerate({ ...input, edits }, { key: KEY, dir, fetch: two.f, seed: 50, part: 'splash', set: SET, ...cut });
    expect(two.asked.map(a => a.url.split('/').pop())).toEqual(['generations']);
    const sent = JSON.parse(String(two.asked[0]!.body)) as { prompt: string };
    for (const k of ['body', 'expression', 'details', 'clothes', 'gear', 'pose', 'neutral', 'happy', 'serious', 'shocked'] as const) expect(sent.prompt.toLowerCase(), k).toContain(edits[k]!.toLowerCase());
    expect(sent.prompt).toContain(`${edits.name!.toLowerCase()}, ${edits.face!.replace(' face:', " woman;")}`); // the people once: "a Persian man; warm ..."
    expect(lookText(r.look.spec)).toMatchObject({ clothes: edits.clothes, colours: edits.colours, pose: edits.pose });
    expect(r.art!.drawnCm).toBe(setSprites(SET)!.cm); // the set's sprites stay
  }, 180_000);

  it('point 2034: an answer that holds no look ends the redraw before a picture is paid for', async () => {
    const { f, asked } = stubFetch('{}', ...images());
    await expect(regenerate(input, { key: KEY, dir, fetch: f, ...cut })).rejects.toThrow(/^The look writer gave no usable answer/);
    expect(asked).toHaveLength(1);
  });

  it('poses and sprites without a kept look is refused before any call; a failed image call is logged as a fallback', async () => {
    const { f, asked } = stubFetch(answer(), ...images());
    await expect(regenerate(input, { key: KEY, dir, fetch: f, part: 'sprites' })).rejects.toThrow(/^Redraw the look and splash first/);
    await expect(regenerate(input, { key: KEY, dir, fetch: f, part: 'look', current: { art: { ...full!.art!, base: 'img/gen/gone-1/u' } } })).rejects.toThrow(/^The current art's folder is missing/);
    expect(asked).toEqual([]);
    const logged: AiCallRecord[] = [];
    const bad = (async (url: string | URL | Request, init?: RequestInit) => (String(url).endsWith('/images/generations') ? reply({ error: { message: 'billing' } }, 400) : f(url, init))) as Fetch;
    await expect(regenerate(input, { key: KEY, dir, fetch: bad, log: x => logged.push(x) })).rejects.toThrow(/^The splash and faces could not be drawn \(OpenAI image 400: billing\)/);
    expect(logged.map(x => [x.kind, x.status])).toEqual([['art-look', 'ok'], ['art-splash', 'fallback']]);
    expect(logged[1]!.error).toBe('OpenAI image 400: billing');
    expect(logged[1]!.prompt.user).toMatch(/^A square 1024 × 1024 PNG game asset sheet/);
  });
});

describe('the height read check (cut.py)', () => {
  it('keeps a head read below a haft held up over the head (the 2026-12-02 live run: halberd tip 57 px above the skull)', () => {
    const dir = mkdtempSync(join(tmpdir(), 'unitart-')); tmp.push(dir);
    const read = join(dir, 'read.json');
    // an idle: a 4 px haft from row 10, a 40 px head from row 60, a 60 px body to row 350; the read puts the skull at 62, the feet at 350
    const py = `import sys, json; sys.path.insert(0, sys.argv[1]); import numpy as np; import cut
a = np.zeros((356, 255, 4), np.uint8); a[10:60, 100:104] = 255; a[60:100, 80:120] = 255; a[100:351, 70:130] = 255
fi = {'alpha_top': 10, 'alpha_bottom': 350, 'alpha_height_px': 341}
print(json.dumps(cut.height_read(a, fi, 180.0, sys.argv[2], False)))`;
    writeFileSync(read, JSON.stringify({ skull_top: 62, feet_bottom: 350 }));
    const r = spawnSync('python3', ['-c', py, resolve(__dirname, '../server/unitart'), dir], { encoding: 'utf8', env: { ...process.env, UNITART_READ: read } });
    const out = JSON.parse(r.stdout) as Record<string, unknown>;
    expect(out).toMatchObject({ wide_top_px: 60, source: 'haiku', skull_top_px: 62 });
    writeFileSync(read, JSON.stringify({ skull_top: 120, feet_bottom: 350 })); // a read at the chest still falls back to the alpha box
    const bad = JSON.parse(spawnSync('python3', ['-c', py, resolve(__dirname, '../server/unitart'), dir], { encoding: 'utf8', env: { ...process.env, UNITART_READ: read } }).stdout) as Record<string, unknown>;
    expect(bad).toMatchObject({ source: 'alpha', skull_top_px: 10 });
  });
});

describe('D-1103 point 1568: cut.py\'s one height and effects read in the AI log (a stub cut: no python, no Haiku)', () => {
  const call = { system: 'You locate.', user: 'Task 1, the height. Task 2, the effects read.', model: 'claude-haiku-5', images: 3, tokens_in: 4200, tokens_out: 900, ms: 21000 };
  const regen = async (report: Record<string, unknown>) => {
    const dir = mkdtempSync(join(tmpdir(), 'unitart-')); tmp.push(dir);
    const spawn = ((_cmd: string, _args: string[], o: { cwd: string }) => {
      const child = Object.assign(new EventEmitter(), { stdout: new PassThrough(), stderr: new PassThrough() });
      setTimeout(() => { writeFileSync(join(o.cwd, 'report.json'), JSON.stringify(report)); child.stdout.write('STEP 1 Cutting\n'); child.emit('close', 0); }, 5);
      return child;
    }) as never;
    const { f } = stubFetch(JSON.stringify({ face: 'a plain face' }), Buffer.from('s'), Buffer.from('h'));
    const logged: AiCallRecord[] = [];
    const r = await regenerate({ ...e0429InputLite, id: 'm7' }, { key: KEY, dir, fetch: f, spawn, seed: 1, log: x => logged.push(x) });
    return { logged, name: r.run.split('/').pop()! };
  };
  it('one art-read row for the one call, its prompt and its whole answer; no image check or separate effects rows', async () => {
    const answer = '{"height": {"skull_top": 40, "feet_bottom": 480}, "cells": []}';
    const { logged, name } = await regen({ read: { source: 'haiku', answer, cli_cost_usd: 0.004, call }, haiku: {}, fx: { ok: true, flags: [], merged: true },
      checks: { ok: true, flags: [] }, cost: { haiku_list_usd: 0.004 } });
    expect(logged.map(x => [x.kind, x.id, x.status])).toEqual([['art-look', name, 'ok'], ['art-splash', name, 'ok'], ['art-read', name, 'ok']]);
    expect(logged[2]).toMatchObject({ provider: 'haiku', model: 'claude-haiku-5', cost: 'subscription', listUsd: 0.004, tokensIn: 4200, tokensOut: 900, ms: 21000, raw: answer });
    expect(logged[2]!.prompt.user).toContain('Task 2, the effects read.');
  });
  it('a failed call is a fallback row, and the redraw still finishes (point 1567): the height from the outline, no effects', async () => {
    const { logged, name } = await regen({ read: { source: 'alpha', why_alpha: 'no read', error: 'refused', answer: null, call }, haiku: {}, fx: { error: 'refused' },
      checks: { ok: true, flags: [] }, cost: { haiku_list_usd: 0 } });
    expect(logged.map(x => [x.kind, x.id, x.status])).toEqual([['art-look', name, 'ok'], ['art-splash', name, 'ok'], ['art-read', name, 'fallback']]);
    expect(logged[2]!.error).toBe('refused; refused; no effects');
  });
});

// D-1245 (E-0462): the live sheet comes back opaque on magenta; cut.py keys it (magenta_key.py) before the cut, the cyan lines kept for
// the cell finder. Here E-0429's transparent Firoz sheet is laid flat on #FF00FF (a stand-in for the model's opaque draw).
describe.skipIf(!RAW || !py)('D-1245: cut.py keys an opaque magenta sheet', () => {
  it('cuts all 14 frames from it, writes sheet-keyed.png and the key in the report', () => {
    const run = mkdtempSync(join(tmpdir(), 'unitart-mag-')); tmp.push(run);
    const flat = spawnSync('python3', ['-c', `import sys; from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA'); bg = Image.new('RGBA', im.size, (255, 0, 255, 255)); bg.alpha_composite(im); bg.convert('RGB').save(sys.argv[2])`,
      resolve(RAW!, 'art/firoz-v76-sheet.png'), join(run, 'sheet.png')]);
    expect(flat.status).toBe(0);
    writeFileSync(join(run, 'splash.png'), readFileSync(resolve(RAW!, 'sep/firoz-v76.png')));
    const p = spawnSync('python3', [resolve('server/unitart/cut.py'), run, '177', '--no-ai', '--no-fx'], { encoding: 'utf8', env: { ...process.env, UNITART_READ: FIXTURE }, timeout: 120_000 });
    expect(p.status, p.stderr).toBe(0);
    const files = readdirSync(run), report = JSON.parse(readFileSync(join(run, 'report.json'), 'utf8'));
    for (const n of SHEET_FILES.filter(f => f.startsWith('u-') && f.endsWith('.webp'))) expect(files).toContain(n);
    expect(files).toContain('sheet-keyed.png');
    expect(report.key.K[0]).toBeGreaterThan(240); expect(report.key.bgShare).toBeGreaterThan(0.3);
  }, 150_000);
});
