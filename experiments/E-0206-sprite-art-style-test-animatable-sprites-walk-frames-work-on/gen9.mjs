// E-0206 round 9 (gen9.mjs; designer, 2026-11-13: "for the 1024 x 1024 splash image generation, ask ai to generate the splash image on the left, then
// the 256 / 1024 on the right should be for FOUR boxes of expressions: base, happy/confident, serious, sad/hurt maybe? ... they are used for talking
// instead", then "we probably can do face cards / splash together, since they are the same art style. generate splash first"): one 1024x1024 medium
// generations call per merc: the splash in a 768x1024 panel on the left, four 256x256 face portraits stacked on the right. The splash text is E-0041's
// (raw/r3-splash-<char>-1024x1024-a.txt) with a layout line, a portraits line and the background line changed.
//   node gen9.mjs <wolf|alch>   ->  raw/r9-splashfaces-<char>[-TAG].png
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const E41 = path.join(here, '..', fs.readdirSync(path.join(here, '..')).find(d => d.startsWith('E-0041-')));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const spec = (file, skill) => JSON.parse(fs.readFileSync(path.join(E41, 'specs', file), 'utf8')).find(s => s.skill === skill);
const SP = { wolf: spec('wolfkin-man.json', 'Two-handed'), alch: spec('human-woman.json', 'Alchemy') };
const [ck] = process.argv.slice(2);
if (!SP[ck]) { console.error('usage: node gen9.mjs <wolf|alch>'); process.exit(1); }
const sp = SP[ck];
const lines = fs.readFileSync(path.join(here, 'raw', `r3-splash-${ck}-1024x1024-a.txt`), 'utf8').trim().split('\n');
const out = [];
for (const l of lines) {
  if (l.startsWith('Use:')) out.push(l.replace(/: a full-body splash\.?$/, ': a full-body splash on the left and four face portraits of the same character on the right.'));
  else if (l.startsWith('Background:')) out.push('Background: plain flat solid magenta (#FF00FF) inside the splash panel and every portrait box; the image holds only the panel, the boxes, the character, what they hold and their effects.');
  else out.push(l);
  if (l.startsWith('Subject:')) out.push('Layout: the image is divided edge to edge into five parts, each outlined with a thin solid cyan (#00FFFF) line, plain magenta inside: on the left the splash panel, three quarters of the image wide (768 pixels) and its full height; on the right a column a quarter of the image wide (256 pixels) holding four equal square boxes (256 by 256 pixels) stacked top to bottom. Nothing touches or crosses a cyan line.');
  if (l.startsWith('Splash:')) out.push(`Portraits: in each square box the same character from the chest up, the head large and centred, the face turned toward the viewer, with the same face, hair, ${sp.furry ? 'fur, ' : ''}outfit and colors as the splash, drawn in the same style and rendering as the splash. The Subject's expression belongs to the splash; each portrait shows only its own expression. Top to bottom: 1 neutral: a calm, relaxed resting face, the mouth closed; 2 happy and confident: their signature look, ${sp.expression}; 3 serious and angry: a hard stare, the brows lowered, the jaw set; 4 sad and hurt: the brows drawn up and together, the eyes glistening, the mouth turned down.`);
}
const p = out.join('\n');
const MODEL = 'gpt-image-2.5-sunburst', size = '1024x1024', q = 'medium', tag = `r9-splashfaces-${ck}${process.env.TAG ? '-' + process.env.TAG : ''}`;
fs.writeFileSync(path.join(here, 'raw', tag + '.txt'), p);
if (process.env.DRY) { console.log(p); process.exit(0); }
const t0 = Date.now();
const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
  body: JSON.stringify({ model: MODEL, prompt: p, size, quality: q, n: 1 }) });
const j = await r.json();
const u = j?.usage, imgIn = u?.input_tokens_details?.image_tokens || 0, cost = u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0;
const costFile = path.join(here, 'cost.json'), log = JSON.parse(fs.readFileSync(costFile, 'utf8'));
log.push({ at: new Date().toISOString(), tag, model: MODEL, size, quality: q, status: r.status, in: u?.input_tokens ?? null, imgIn, usage: u ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data });
fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
if (!j.data) { console.error('FAIL', tag, r.status, JSON.stringify(j).slice(0, 300).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', tag + '.png'), Buffer.from(j.data[0].b64_json, 'base64'));
console.log('ok', tag, 'out', u.output_tokens, '$' + cost.toFixed(4), (Date.now() - t0) / 1000 + 's');
