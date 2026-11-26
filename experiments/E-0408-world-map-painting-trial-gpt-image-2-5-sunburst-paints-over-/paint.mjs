// E-0408: one painting, direct (a trial, not Batch): gpt-image-2.5-sunburst edits with the layout as the reference image.
//   node paint.mjs 1 medium   -> paint-1-medium.png, cost logged to cost.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { prompt } from './prompt.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const KEY = fs.readFileSync('/home/irvan/airaider/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
const price = u => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };
const n = process.argv[2] || '1', q = process.argv[3] || 'medium', v = process.argv[4] || 'v1', sfx = (v === 'v1' ? '' : '-' + v) + (process.env.SIZE ? '-' + process.env.SIZE : '');
const j = JSON.parse(fs.readFileSync(path.join(here, `layout-${n}.json`), 'utf8')), p = prompt(j, v);
fs.writeFileSync(path.join(here, `prompt-${n}${sfx}.txt`), p);
const fd = new FormData();
fd.append('model', 'gpt-image-2.5-sunburst'); fd.append('prompt', p); fd.append('size', process.env.SIZE || '1536x1024'); fd.append('quality', q); fd.append('n', '1'); fd.append('output_format', 'png');
fd.append('image[]', new Blob([fs.readFileSync(path.join(here, `layout-${n}.png`))], { type: 'image/png' }), `layout-${n}.png`);
const t0 = Date.now();
const res = await (await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd })).json();
if (!res.data) { console.error(JSON.stringify(res.error || res).slice(0, 400)); process.exit(1); }
fs.writeFileSync(path.join(here, `paint-${n}-${q}${sfx}.png`), Buffer.from(res.data[0].b64_json, 'base64'));
const costF = path.join(here, 'cost.json'), log = fs.existsSync(costF) ? JSON.parse(fs.readFileSync(costF, 'utf8')) : [];
const secs = Math.round((Date.now() - t0) / 1000);
log.push({ at: new Date().toISOString(), tag: `paint-${n}-${q}${sfx}`, usage: res.usage ?? null, cost: +price(res.usage).toFixed(5), secs });
fs.writeFileSync(costF, JSON.stringify(log, null, 1));
console.log(`paint-${n}-${q}${sfx}.png $${price(res.usage).toFixed(3)} ${secs}s`);
