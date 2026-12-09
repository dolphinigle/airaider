// E-0481: the Mermen frontline mage boss (mermen--frontline-mage--boss, The Maelstrom Blade) redrawn on the OpenAI API, with the production prompts
// (tools/foe-art-prompts.mjs, the redesigned row of docs/design/enemy-concepts-data.json, D-1103 point 1295): the splash first
// (images/generations), then the sheet from the v76c template, the splash and the style strip (images/edits), as E-0436 / E-0439 drew
// them on Codex. gpt-image-2.5-sunburst at medium, transparent (the production run's backgrounds).
//   node draw.mjs splash|sheet   -> raw/mermen--frontline-mage--boss-<kind>.png, prompts/, cost.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(here, '..', '..');
const { jobs, TEMPLATE, STYLE } = await import(path.join(ROOT, 'tools/foe-art-prompts.mjs'));
const ID = 'mermen--frontline-mage--boss', kind = process.argv[2], MODEL = 'gpt-image-2.5-sunburst', Q = 'medium';
const job = jobs.find(j => j.id === ID && j.kind === kind);
if (!job) throw new Error('no job ' + kind);
fs.mkdirSync(path.join(here, 'prompts'), { recursive: true }); fs.mkdirSync(path.join(here, 'raw'), { recursive: true });
fs.writeFileSync(path.join(here, 'prompts', `${ID}-${kind}.txt`), job.prompt);
const out = path.join(here, 'raw', `${ID}-${kind}.png`);
if (fs.existsSync(out)) { console.log('drawn already', out); process.exit(0); }
const KEY = fs.readFileSync(path.join(ROOT, '.env'), 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].trim().replace(/^["']|["']$/g, '');
const price = u => { const im = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - im) * 5 + im * 8 + u.output_tokens * 30) / 1e6 : 0; };
const t0 = Date.now();
let r;
if (kind === 'splash') {
  r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: MODEL, prompt: job.prompt, size: '1024x1024', quality: Q, n: 1, background: 'transparent', output_format: 'png' }) });
} else {
  const splash = path.join(here, 'raw', `${ID}-splash.png`);
  if (!fs.existsSync(splash)) throw new Error('draw the splash first');
  const fd = new FormData();
  for (const [k, v] of Object.entries({ model: MODEL, prompt: job.prompt, size: '1280x1008', quality: Q, background: 'transparent', output_format: 'png' })) fd.append(k, v);
  for (const [f, n] of [[TEMPLATE, 'template.png'], [splash, 'splash.png'], [STYLE, 'style-ref.png']]) fd.append('image[]', new Blob([fs.readFileSync(f)], { type: 'image/png' }), n);
  r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${KEY}` }, body: fd });
}
const j = await r.json();
if (!r.ok) { console.log('FAILED', kind, JSON.stringify(j).slice(0, 400).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')); process.exit(1); }
fs.writeFileSync(out, Buffer.from(j.data[0].b64_json, 'base64'));
const costFile = path.join(here, 'cost.json'), L = fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
L.push({ at: new Date().toISOString(), tag: `${ID}-${kind}`, model: MODEL, quality: Q, usage: j.usage ?? null, seconds: (Date.now() - t0) / 1000, cost: price(j.usage) });
fs.writeFileSync(costFile, JSON.stringify(L, null, 1));
console.log(kind, 'saved', '$' + price(j.usage).toFixed(4), ((Date.now() - t0) / 1000).toFixed(0) + ' s');
