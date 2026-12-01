// E-0429 image runner: E-0213 run.mjs's direct path (the latest merc pipeline, as E-0354 ran it) for the specs in looks/<tag>.json.
// Splash with four faces (images/generations 1024x1024), then the sheet (images/edits 1280x1024 with E-0213's stand-in height template
// t-<cm>-clear.png and the splash). gpt-image-2.5-sunburst, quality medium, background transparent, PNG, direct (no Batch), no re-rolls.
//   node art.mjs <tag ...>     -> raw/art/<tag>-splash.png, -sheet.png, the sent prompts; cost.json (stops before $0.95 in all)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { splashFacesPrompt, spritePrompt } from '../E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/prompt-final.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const E13 = path.join(here, '../E-0213-unit-art-full-set-poses-for-all-540-e-0208-rows-variety-pass');
const MODEL = 'gpt-image-2.5-sunburst', Q = 'medium', STOP = 1.95;
const KEY = fs.readFileSync(path.join(here, '../../.env'), 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].trim().replace(/^"|"$/g, '');
const dir = path.join(here, 'raw', 'art'); fs.mkdirSync(dir, { recursive: true });
const costFile = path.join(here, 'cost.json');
const log = () => fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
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
const template = cm => {
  const f = path.join(E13, 'templates', `t-${cm}-clear.png`);
  if (!fs.existsSync(f)) execFileSync('python3', [path.join(E13, 'make-template.py'), String(cm), f]);
  return f;
};
const OPTS = { template: true, standin: true };
const one = async tag => {
  const L = JSON.parse(fs.readFileSync(path.join(here, 'looks', tag + '.json'), 'utf8')), sp = L.spec_drawn ?? L.spec;
  const sPng = path.join(dir, `${tag}-splash.png`), shPng = path.join(dir, `${tag}-sheet.png`);
  if (!fs.existsSync(sPng)) {
    guard(0.06, 'splash ' + tag);
    const prompt = splashFacesPrompt(sp); fs.writeFileSync(path.join(dir, `${tag}-splash-prompt.txt`), prompt);
    const t0 = Date.now();
    const r = await api('images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model: MODEL, prompt, size: '1024x1024', quality: Q, n: 1, background: 'transparent', output_format: 'png' }) });
    fs.writeFileSync(sPng, Buffer.from(r.data[0].b64_json, 'base64'));
    add({ run: 'art', tag: 'splash-' + tag, model: MODEL, quality: Q, direct: true, usage: r.usage ?? null, seconds: (Date.now() - t0) / 1000, cost: +price(r.usage).toFixed(5) });
    console.log('splash', tag, '$' + price(r.usage).toFixed(4), ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
  if (!fs.existsSync(shPng)) {
    guard(0.06, 'sheet ' + tag);
    const prompt = spritePrompt(sp, OPTS); fs.writeFileSync(path.join(dir, `${tag}-sheet-prompt.txt`), prompt);
    const fd = new FormData();
    for (const [k, v] of Object.entries({ model: MODEL, prompt, size: '1280x1024', quality: Q, background: 'transparent', output_format: 'png' })) fd.append(k, v);
    fd.append('image[]', new Blob([fs.readFileSync(template(sp.height_cm))], { type: 'image/png' }), 'template.png');
    fd.append('image[]', new Blob([fs.readFileSync(sPng)], { type: 'image/png' }), 'splash.png');
    const t0 = Date.now();
    const r = await api('images/edits', { method: 'POST', body: fd });
    fs.writeFileSync(shPng, Buffer.from(r.data[0].b64_json, 'base64'));
    add({ run: 'art', tag: 'sheet-' + tag, model: MODEL, quality: Q, direct: true, usage: r.usage ?? null, seconds: (Date.now() - t0) / 1000, cost: +price(r.usage).toFixed(5) });
    console.log('sheet', tag, '$' + price(r.usage).toFixed(4), ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
};
// one at a time per merc, two mercs at once (the budget guard reads the log before each call)
const tags = process.argv.slice(2); const q = [...tags];
const worker = async () => { while (q.length) { const t = q.shift(); try { await one(t); } catch (e) { console.log('FAILED', t, String(e).slice(0, 300)); } } };
await Promise.all([worker(), worker()]);
console.log(`spent so far $${total().toFixed(4)}`);
