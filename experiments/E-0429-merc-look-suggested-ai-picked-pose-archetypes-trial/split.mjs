// E-0429 fix (the coordinator, 2026-12-02): on the transparent canvas the splash-and-faces layout's cyan lines came back as thick bands
// (30-90 px margins, a divider up to 180 px) that clipped the full-panel figure (every cut splash touched its top and bottom, 26 of 28 faces
// their top). So the two are drawn apart, with no lines or panels at all:
//   1. the splash alone: images/generations 1024x1536, the same spec text and splash pose, empty space above the head and below the feet;
//   2. the four faces: images/edits 1024x1024 with the new splash as the look reference, a 2x2 grid with wide empty gaps, no lines.
// gpt-image-2.5-sunburst medium, background transparent, PNG, direct, no re-rolls. The text is prompt-final.mjs's own lines, with only the
// layout, framing and background lines replaced.
//   node split.mjs <tag ...>   -> raw/art2/<tag>-splash.png, -faces.png and their prompts; cost.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { splashFacesPrompt, DEFAULT_FACES } from '../E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/prompt-final.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = 'gpt-image-2.5-sunburst', Q = 'medium', STOP = 1.95;
const KEY = fs.readFileSync(path.join(here, '../../.env'), 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].trim().replace(/^"|"$/g, '');
const dir = path.join(here, 'raw', 'art2'); fs.mkdirSync(dir, { recursive: true });
const costFile = path.join(here, 'cost.json');
const log = () => JSON.parse(fs.readFileSync(costFile, 'utf8'));
const total = () => log().reduce((s, e) => s + e.cost, 0);
const add = e => { const L = log(); L.push({ at: new Date().toISOString(), ...e }); fs.writeFileSync(costFile, JSON.stringify(L, null, 1)); };
const guard = (x, what) => { if (total() + x > STOP) { console.error(`BUDGET: ${what} would pass $${STOP} ($${total().toFixed(4)} spent)`); process.exit(2); } };
const price = u => { const im = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - im) * 5 + im * 8 + u.output_tokens * 30) / 1e6 : 0; };
const api = async (p, init) => {
  for (let t = 0; ; t++) {
    const r = await fetch('https://api.openai.com/v1/' + p, { ...init, headers: { Authorization: 'Bearer ' + KEY, ...(init.headers ?? {}) } });
    const s = await r.text(); if (r.ok) return JSON.parse(s);
    if ((r.status === 429 || r.status >= 500) && t < 3) { await new Promise(res => setTimeout(res, 5000 * (t + 1))); continue; }
    throw new Error(`${p} ${r.status} ${s.slice(0, 400)}`);
  }
};
const lines = sp => splashFacesPrompt(sp).split('\n');
const keep = (L, pre) => L.filter(l => pre.some(p => l.startsWith(p)));
const use = sp => (sp.furry ? 'Use: one character\'s art for a Japanese anime mobile gacha game with kemono (furry) heroes:' : 'Use: one character\'s art for a Japanese anime mobile gacha game:');
const splashPrompt = sp => {
  const L = lines(sp);
  return [
    `${use(sp)} one full-body splash illustration of the character, alone on a transparent background.`,
    ...keep(L, ['Subject:', 'Scales:']),
    `Framing: the whole body from the top of the head (hair, ears and horns included) to the soles of the feet, and everything they hold, fits inside the image with clear empty space all round: about a tenth of the image height empty above the head and below the feet, and empty space at both sides; nothing touches or is cut off by the image edge. Seen from a full-body distance with the camera near chest height, the face fully visible and turned toward the viewer.`,
    `Pose: ${sp.poses.splash.replace(/[.\s]+$/, "")}.`,
    ...keep(L, ['In the splash the clothes', 'Every layer', 'Writing:', 'Style:', 'Rendering:']),
    'No frame, panel, border, box or lines anywhere in the image.',
    'Background: fully transparent; the image holds only the character, what they hold and their effects.',
  ].join('\n');
};
const snout = sp => sp.furry === true ? ', so the muzzle shows its length in profile' : sp.furry === 'scales' ? ', so the snout shows its length in profile' : '';
const facesPrompt = sp => {
  const L = lines(sp), f = { ...DEFAULT_FACES, ...(sp.faces ?? {}) };
  return [
    `The input image is this character's full-body splash art: draw exactly this character, with the same face, hair, ${sp.furry === true ? 'fur, ' : sp.furry === 'scales' ? 'scales, ' : 'skin, '}outfit and colors.`,
    `${use(sp)} four face portraits of the same character.`,
    ...keep(L, ['Subject:']),
    `Layout: four chest-up portraits arranged in a 2x2 grid, one in each quarter of the image, with wide empty transparent gaps between them and around them; no lines, boxes, frames or borders anywhere. In each portrait the head is large, and the whole head with its hair${sp.furry ? ', ears' : ''} and anything on it stays inside its quarter with clear empty space above it; the portrait ends at the chest. The head is in three-quarter view, turned about 30 degrees to the right${snout(sp)}, the eyes looking at the viewer; the head and shoulders move with each expression (a tilt, the chin raised, a recoil).`,
    `Top left, neutral: ${f.neutral}. Top right, happy and confident: ${f.happy}. Bottom left, serious and angry: ${f.serious}. Bottom right, shocked and flustered, comically: ${f.shocked}.`,
    ...keep(L, ['Writing:', 'Style:', 'Rendering:']),
    'Background: fully transparent; the image holds only the four portraits.',
  ].join('\n');
};
const one = async tag => {
  const Lk = JSON.parse(fs.readFileSync(path.join(here, 'looks', tag + '.json'), 'utf8')), sp = Lk.spec_drawn ?? Lk.spec;
  const sPng = path.join(dir, `${tag}-splash.png`), fPng = path.join(dir, `${tag}-faces.png`);
  if (!fs.existsSync(sPng)) {
    guard(0.07, 'splash ' + tag);
    const prompt = splashPrompt(sp); fs.writeFileSync(path.join(dir, `${tag}-splash-prompt.txt`), prompt);
    const t0 = Date.now();
    const r = await api('images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: MODEL, prompt, size: '1024x1536', quality: Q, n: 1, background: 'transparent', output_format: 'png' }) });
    fs.writeFileSync(sPng, Buffer.from(r.data[0].b64_json, 'base64'));
    add({ run: 'art2', tag: 'splash2-' + tag, model: MODEL, quality: Q, direct: true, usage: r.usage ?? null, seconds: (Date.now() - t0) / 1000, cost: +price(r.usage).toFixed(5) });
    console.log('splash2', tag, '$' + price(r.usage).toFixed(4));
  }
  if (!fs.existsSync(fPng)) {
    guard(0.07, 'faces ' + tag);
    const prompt = facesPrompt(sp); fs.writeFileSync(path.join(dir, `${tag}-faces-prompt.txt`), prompt);
    const fd = new FormData();
    for (const [k, v] of Object.entries({ model: MODEL, prompt, size: '1024x1024', quality: Q, background: 'transparent', output_format: 'png' })) fd.append(k, v);
    fd.append('image[]', new Blob([fs.readFileSync(sPng)], { type: 'image/png' }), 'splash.png');
    const t0 = Date.now();
    const r = await api('images/edits', { method: 'POST', body: fd });
    fs.writeFileSync(fPng, Buffer.from(r.data[0].b64_json, 'base64'));
    add({ run: 'art2', tag: 'faces2-' + tag, model: MODEL, quality: Q, direct: true, usage: r.usage ?? null, seconds: (Date.now() - t0) / 1000, cost: +price(r.usage).toFixed(5) });
    console.log('faces2', tag, '$' + price(r.usage).toFixed(4));
  }
};
const q = process.argv.slice(2);
const worker = async () => { while (q.length) { const t = q.shift(); try { await one(t); } catch (e) { console.log('FAILED', t, String(e).slice(0, 300)); } } };
await Promise.all([worker(), worker()]);
console.log(`spent so far $${total().toFixed(4)}`);
