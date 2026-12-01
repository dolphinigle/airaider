// E-0429, the designer's test: the sheet drawn on the separator-only template (make-sep-template.py) with the separator splash
// (sep.mjs) as the look reference. images/edits 1280x1024, gpt-image-2.5-sunburst medium, transparent, direct, no re-rolls. The prompt is
// prompt-final.mjs's spritePrompt (stand-in template variant) with only the words about boxes and outlines changed (each swap is checked).
//   node sepsheet.mjs <tag ...>   -> raw/art/<tag>-sep-sheet.png (+ prompt); cost.json (run "sep", tag "<tag>-sep-sheet")
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spritePrompt } from '../E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/prompt-final.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = 'gpt-image-2.5-sunburst', Q = 'medium', STOP = 0.95;
const KEY = fs.readFileSync(path.join(here, '../../.env'), 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].trim().replace(/^"|"$/g, '');
const costFile = path.join(here, 'cost.json');
const log = () => JSON.parse(fs.readFileSync(costFile, 'utf8'));
const total = () => log().reduce((s, e) => s + e.cost, 0);
const add = e => { const L = log(); L.push({ at: new Date().toISOString(), ...e }); fs.writeFileSync(costFile, JSON.stringify(L, null, 1)); };
const price = u => { const im = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - im) * 5 + im * 8 + u.output_tokens * 30) / 1e6 : 0; };
const V = process.env.VARIANT || 'sep'; // sep2: the round-2 template (full-length separators, samples filling their cells)
const SWAPS = [
  ['keeping its cyan boxes exactly where they are, the inside of every box transparent', 'keeping its thin cyan separator lines exactly where they are, every cell between them transparent; there is no outline around the image and no box around any cell'],
  [/Layout: the image \(1280 by 1024 pixels\) is divided into boxes that fill it edge to edge, each outlined with a thin solid cyan \(#00FFFF\) line, transparent inside, separated by thin empty gaps, in 3 rows/,
   'Layout: the image (1280 by 1024 pixels) is divided into cells (called boxes below) by thin solid cyan (#00FFFF) separator lines that run only between neighbouring cells: no line along the outer edge of the image and no box drawn around any cell; the cells are transparent, in 3 rows'],
  ['nothing touches or crosses a box line', 'nothing touches or crosses a separator line or the image edge'],
  ["this character's splash art (the large panel) and four face portraits (the column on the right)", "this character's splash art (left of the cyan line) and four face portraits (the column on the right)"],
];
if (V === 'sep2') SWAPS.push(
  ['the standing height about 75% of the box height', 'the standing figure as tall as the stand-in, from the yellow line just under the top of its cell down to the ground line'],
  ["this character's splash art (left of the cyan line) and four face portraits (the column on the right)", "this character's splash art (left of the vertical cyan line) and four face portraits (the column on the right)"]);
for (const tag of process.argv.slice(2)) {
  const out = path.join(here, 'raw', 'art', `${tag}-${V}-sheet.png`); if (fs.existsSync(out)) continue;
  if (total() + 0.04 > STOP) { console.error('BUDGET stop'); process.exit(2); }
  const L = JSON.parse(fs.readFileSync(path.join(here, 'looks', tag + '.json'), 'utf8')), sp = L.spec_drawn ?? L.spec;
  let p = spritePrompt(sp, { template: true, standin: true });
  for (const [a, b] of SWAPS) { const q = p.replace(a, b); if (q === p) { console.error('swap did not apply:', String(a).slice(0, 60)); process.exit(1); } p = q; }
  fs.writeFileSync(out.replace('.png', '-prompt.txt'), p);
  const fd = new FormData();
  for (const [k, v] of Object.entries({ model: MODEL, prompt: p, size: '1280x1024', quality: Q, background: 'transparent', output_format: 'png' })) fd.append(k, v);
  fd.append('image[]', new Blob([fs.readFileSync(path.join(here, 'templates', `t-${sp.height_cm}-${V}.png`))], { type: 'image/png' }), 'template.png');
  fd.append('image[]', new Blob([fs.readFileSync(path.join(here, 'raw', 'sep', `${tag}-${V}.png`))], { type: 'image/png' }), 'splash.png');
  const t0 = Date.now();
  const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd });
  const j = await r.json(); if (!r.ok) { console.log('FAILED', tag, JSON.stringify(j).slice(0, 300)); continue; }
  fs.writeFileSync(out, Buffer.from(j.data[0].b64_json, 'base64'));
  add({ run: 'sep', tag: tag + '-' + V + '-sheet', model: MODEL, quality: Q, direct: true, usage: j.usage ?? null, seconds: (Date.now() - t0) / 1000, cost: +price(j.usage).toFixed(5) });
  console.log(tag + '-' + V + '-sheet', '$' + price(j.usage).toFixed(4));
}
console.log(`spent so far $${total().toFixed(4)}`);
