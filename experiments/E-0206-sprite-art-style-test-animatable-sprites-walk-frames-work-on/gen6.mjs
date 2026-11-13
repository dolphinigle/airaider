// E-0206 round 6 (designer, 2026-11-13: "you can test the new models in particular the prices"): the same prompts as earlier rounds on
// the newer GPT Image models, to measure price (usage logged raw) and look. Prompts are read verbatim from the gpt-image-2 runs:
//   splash  = raw/r3-splash-wolf-1024x1024-a.txt (generations, 1024x1024)
//   sprites = raw/r5-mini-wolf-w3.txt (edits, 1024x1024, the gpt-image-2 square splash draw a as the reference, so only the model changes)
//   gif     = a short walk loop (edits, the same splash as reference, output_format gif)
//   node gen6.mjs <model> <splash|sprites|gif> [quality=low] [frames=4]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const [model, kind, q = 'low', frames = '4'] = process.argv.slice(2);
const REF = path.join(here, 'raw', 'r3-splash-wolf-1024x1024-a.png');
const GIF = `The reference image is this character's splash art. Animate this exact character (same face, fur, outfit, colors and greatsword) as a small in-game sprite in stylized "mini" anime game style with compact heroic proportions about 3.5 heads tall, a thick clean dark outline, flat cel colors: a side view of him walking to the right in place, a looping walk cycle. The legs alternate: in one step his left leg is in front, in the next his right leg is in front. The greatsword rests on his shoulder. Full body, head to feet, the same size and position in every frame, the camera still. Plain flat solid magenta (#FF00FF) background.`;
const prompt = kind === 'splash' ? fs.readFileSync(path.join(here, 'raw', 'r3-splash-wolf-1024x1024-a.txt'), 'utf8')
  : kind === 'sprites' ? fs.readFileSync(path.join(here, 'raw', 'r5-mini-wolf-w3.txt'), 'utf8') : GIF;
const tag = `r6-${model}-${kind}-${q}${kind === 'gif' ? '-f' + frames : ''}`;
const size = kind === 'gif' ? '512x512' : '1024x1024';
const t0 = Date.now();
let r;
if (kind === 'splash') r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
  body: JSON.stringify({ model, prompt, size, quality: q, n: 1 }) });
else {
  const fd = new FormData();
  fd.append('model', model); fd.append('prompt', prompt); fd.append('size', size); fd.append('quality', q);
  if (kind === 'gif') { fd.append('output_format', 'gif'); fd.append('frame_count', frames); fd.append('frame_duration_ms', '200'); }
  fd.append('image[]', new Blob([fs.readFileSync(REF)], { type: 'image/png' }), 'splash.png');
  r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd });
}
const j = await r.json();
const u = j?.usage, imgIn = u?.input_tokens_details?.image_tokens || 0;
const cost = u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; // $/M: text in 5, image in 8, image out 30 (pricing page, 2.5/2.6 and 2)
const costFile = path.join(here, 'cost.json'), log = JSON.parse(fs.readFileSync(costFile, 'utf8'));
log.push({ at: new Date().toISOString(), tag, model, size, quality: q, status: r.status, in: u?.input_tokens ?? null, imgIn, usage: u ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data });
fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
if (!j.data) { console.error('FAIL', tag, r.status, JSON.stringify(j).slice(0, 400).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', tag + (kind === 'gif' ? '.gif' : '.png')), Buffer.from(j.data[0].b64_json, 'base64'));
console.log('ok', tag, 'in', u.input_tokens, `(img ${imgIn})`, 'out', u.output_tokens, '$' + cost.toFixed(4), ((Date.now() - t0) / 1000).toFixed(1) + 's', JSON.stringify(u.output_tokens_details || {}));
