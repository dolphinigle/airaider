// D-1215 (docs/design/unit-art.md sections 4-7): the regenerate's side-effecting pipeline with every OpenAI call stubbed: E-0429's Luna
// answer and its two v76 images (Firoz) as the canned replies, the real cut.py with a canned height read (E-0429's Haiku read), no effects
// read and no Haiku check (--no-ai, --no-fx). Also the job store, the prices and the image calls' request shapes.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { editImage, generateImage, imageUsd, textUsd, type Fetch } from '../src/ai/images';
import { getJob, pruneJobs, regenerate, startJob, STEPS } from '../server/unitart';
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

  it('writes the 19 webps on the game canvas, the report and the run log, and returns the art set', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'unitart-')); tmp.push(dir);
    const answer = JSON.stringify(JSON.parse(readFileSync(resolve(RAW!, 'luna/firoz.json'), 'utf8')).answer);
    const { f, asked } = stubFetch(answer, readFileSync(resolve(RAW!, 'sep/firoz-v76.png')), readFileSync(resolve(RAW!, 'art/firoz-v76-sheet.png')));
    const steps: [number, number, string][] = [];
    const r = await regenerate(input, { key: KEY, dir, fetch: f, seed: 42, onStep: (n, of, l) => steps.push([n, of, l]),
      cutFlags: ['--no-ai', '--no-fx'], env: { ...process.env, UNITART_READ: FIXTURE } });
    expect(steps.map(s => s[0])).toEqual(Array.from({ length: STEPS }, (_, i) => i + 1));
    expect(steps.map(s => s[2])).toEqual(['Choosing ideas', 'Writing the look', 'Drawing splash and faces', 'Drawing the sprite sheet',
      'Cutting', 'Checking', 'Reading height', 'Scaling the frames', 'Checking the images', 'Reading effects', 'Saving']);
    expect(asked.map(a => a.url.split('/').pop())).toEqual(['completions', 'generations', 'edits']);
    const chat = JSON.parse(asked[0]!.body as string);
    expect(chat).toMatchObject({ model: 'gpt-6-luna', reasoning_effort: 'medium', response_format: { type: 'json_object' } });

    const run = join(dir, r.run.split('/').pop()!);
    expect(r.run.split('/').pop()).toMatch(/^firoz-[0-9a-z]+$/);
    expect(r.art).toMatchObject({ base: `img/gen/${r.run.split('/').pop()}/u`, drawnCm: 177, week: 0 });
    expect(r.look.seed).toBe(42);
    const files = readdirSync(run);
    for (const n of [...FRAMES, 'splash', ...FACES]) expect(files).toContain(`u-${n}.webp`);
    expect(files.filter(x => x.endsWith('.webp'))).toHaveLength(19);
    for (const n of ['splash.png', 'sheet.png', 'prompts.txt', 'answer.json', 'look.json', 'report.json', 'run.json', 'idle-ruler.jpg']) expect(files).toContain(n);

    const sizes = JSON.parse(spawnSync('python3', ['-c', `import json,sys\nfrom PIL import Image\nprint(json.dumps({n: Image.open(sys.argv[1] + '/u-' + n + '.webp').size for n in sys.argv[2:]}))`,
      run, ...FRAMES, ...FACES], { encoding: 'utf8' }).stdout) as Record<string, [number, number]>;
    for (const n of FRAMES) expect(sizes[n]).toEqual(n === 'attack' ? [1280, 512] : [640, 512]);
    for (const n of FACES) expect(sizes[n]).toEqual([256, 256]);

    const rep = JSON.parse(readFileSync(join(run, 'report.json'), 'utf8')), ref = json('looks/firoz-v76.json').v76;
    expect(rep.read.source).toBe('haiku');
    expect(Math.abs(rep.read.px_per_cm / ref.idle_read.px_per_cm - 1)).toBeLessThan(0.01);
    // E-0429 failed rest (left 19 px) and attack (top 4 px) on the separators' anti-aliased teal edge, not the figure (a Haiku read of
    // the two cells, 2026-12-02: nothing touches); the cut now strips that edge with the line, so all 14 pass and nothing else changes
    expect(ref.frames_pass).toBe(12);
    expect(rep.checks.frames_pass).toBe(14);
    expect(rep.checks.frames.idle.alpha_bottom).toBe(ref.frames.idle.alpha_bottom);
    expect(rep.checks.splash.faces_split.how).toBe('empty-row gaps');
    expect(rep.checks.cells_found).toBe(14);
    expect(rep.checks.flags).toEqual(r.art.checks.flags);
    expect(r.art.checks.ok).toBe(rep.checks.flags.length === 0);

    const log = JSON.parse(readFileSync(join(run, 'run.json'), 'utf8'));
    expect(log.calls.map((c: { step: string }) => c.step)).toEqual(['look', 'splash', 'sheet']);
    expect(log.openaiUsd).toBeCloseTo(textUsd(4200, 2400) + 2 * imageUsd(usage), 5);
    expect(r.art.costUsd).toBe(log.openaiUsd);
    for (const x of files) if (/\.(json|txt)$/.test(x)) expect(readFileSync(join(run, x), 'utf8')).not.toContain('sk-');
    expect(existsSync(join(run, 'u.fx.json'))).toBe(false); // --no-fx
  }, 180_000);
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
