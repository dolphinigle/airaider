// E-0206 final prompt tests (designer, 2026-11-13: "you can let the fable know it can TEST the image generation itself, just limit it to like 100
// calls max"). Runs prompt-final.mjs on gpt-image-2.5-sunburst, medium, the same two calls as gen9.mjs (FACES=c) and gen10.mjs (LAYOUT=r13).
//   node gen-final.mjs splash  <id> <draw>          ->  raw/final-splashfaces-<id>-<draw>.png   (images/generations, 1024x1024)
//   node gen-final.mjs sprites <id> <draw> [ref]    ->  raw/final-sprites-<id>-<draw>.png       (images/edits, 1280x1024; ref = a PNG in raw/,
//                                                       default final-splashfaces-<id>-<draw>.png, or its first letter's draw when <draw> is e.g. a2)
// <id>: a key of specs-final.json (wolf, alch) or specs-final-extra.json (test characters). VARIANT=<name> picks a prompt variant from
// prompt-variants.mjs when that file exists (tag suffix -<name>). DRY=1 prints the prompt and makes no call.
// Every call (retries too) takes a slot in final-calls.json first; the runner stops at 100 slots. Usage and cost go to cost.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const CAP = +process.env.CAP || 100, MODEL = 'gpt-image-2.5-sunburst', q = 'medium';
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const SPECS = { ...JSON.parse(fs.readFileSync(path.join(here, 'specs-final.json'), 'utf8')), ...(fs.existsSync(path.join(here, 'specs-final-extra.json')) ? JSON.parse(fs.readFileSync(path.join(here, 'specs-final-extra.json'), 'utf8')) : {}) };
const [mode, id, draw, refArg] = process.argv.slice(2);
if (!['splash', 'sprites'].includes(mode) || !SPECS[id]?.poses || !draw) { console.error('usage: node gen-final.mjs <splash|sprites> <id> <draw> [ref.png]'); process.exit(1); }
const V = process.env.VARIANT;
const P = V ? (await import('./prompt-variants.mjs'))[V] : await import('./prompt-final.mjs');
const p = mode === 'splash' ? P.splashFacesPrompt(SPECS[id]) : P.spritePrompt(SPECS[id]);
const tag = `final-${mode === 'splash' ? 'splashfaces' : 'sprites'}-${id}-${draw}${V ? '-' + V : ''}`;
fs.writeFileSync(path.join(here, 'raw', tag + '.txt'), p);
if (process.env.DRY) { console.log(p); process.exit(0); }
const ref = path.join(here, 'raw', refArg ?? `final-splashfaces-${id}-${draw[0]}.png`);
if (mode === 'sprites' && !fs.existsSync(ref)) { console.error('no reference image', ref); process.exit(1); }

// A directory lock, so runs in parallel count calls and log costs without losing a line.
const lock = path.join(here, 'raw', '.final-lock');
const locked = async fn => { for (let i = 0; ; i++) { try { fs.mkdirSync(lock); break; } catch { if (i > 600) throw new Error('lock stuck: ' + lock); await new Promise(r => setTimeout(r, 50)); } } try { return fn(); } finally { fs.rmdirSync(lock); } };
const callsFile = path.join(here, 'final-calls.json'), costFile = path.join(here, 'cost.json');
const takeSlot = () => locked(() => { const c = fs.existsSync(callsFile) ? JSON.parse(fs.readFileSync(callsFile, 'utf8')) : { cap: CAP, calls: [] }; if (c.calls.length >= CAP) return 0; c.calls.push({ at: new Date().toISOString(), tag }); fs.writeFileSync(callsFile, JSON.stringify(c, null, 1)); return c.calls.length; });

const once = async () => {
  const n = await takeSlot();
  if (!n) { console.error('STOP: the 100-call cap is reached'); process.exit(2); }
  const t0 = Date.now(); let r;
  if (mode === 'splash') {
    r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY }, body: JSON.stringify({ model: MODEL, prompt: p, size: '1024x1024', quality: q, n: 1 }) });
  } else {
    const fd = new FormData();
    fd.append('model', MODEL); fd.append('prompt', p); fd.append('size', '1280x1024'); fd.append('quality', q);
    fd.append('image[]', new Blob([fs.readFileSync(ref)], { type: 'image/png' }), 'splash.png');
    r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd });
  }
  const j = await r.json().catch(() => ({}));
  const u = j?.usage, imgIn = u?.input_tokens_details?.image_tokens || 0, cost = u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0;
  await locked(() => { const log = JSON.parse(fs.readFileSync(costFile, 'utf8')); log.push({ at: new Date().toISOString(), tag, model: MODEL, size: mode === 'splash' ? '1024x1024' : '1280x1024', quality: q, status: r.status, in: u?.input_tokens ?? null, imgIn, usage: u ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data, ...(mode === 'sprites' ? { ref: path.basename(ref) } : {}) }); fs.writeFileSync(costFile, JSON.stringify(log, null, 2)); });
  return { n, r, j, u, cost, s: (Date.now() - t0) / 1000 };
};
let o = await once();
const err = o => JSON.stringify(o.j?.error ?? o.j).slice(0, 300).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…');
if (!o.j.data && /moderation|safety/i.test(err(o))) { console.error('refused, one retry:', tag, err(o)); o = await once(); }
if (!o.j.data) { console.error('FAIL', tag, o.r.status, err(o), 'call', o.n + '/' + CAP); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', tag + '.png'), Buffer.from(o.j.data[0].b64_json, 'base64'));
console.log('ok', tag, 'text in', o.u.input_tokens - (o.u.input_tokens_details?.image_tokens || 0), 'out', o.u.output_tokens, '$' + o.cost.toFixed(4), o.s + 's', 'call', o.n + '/' + CAP);
