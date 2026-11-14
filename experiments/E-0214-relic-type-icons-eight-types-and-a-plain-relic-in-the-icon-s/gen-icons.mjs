// E-0214: the eight relic Type icons and a plain relic picture, E-0212's keyed icon recipe (pure magenta ground, 3x3 sheet,
// cut to 256 px transparent PNGs by cut.py), on gpt-image-2.5-sunburst at low, as ONE direct synchronous images call
// (D-0587: a single sheet is trial-sized, so no Batch API). D-0589: a relic slot asks exactly one Type, shown as its picture.
//   node gen-icons.mjs [tag]   one call; saves raw/sheet-<tag>.png, logs cost.json, cuts raw/icons-<tag>/<name>.png
// The key: OPENAI_API_KEY from the environment or the main checkout's .env (absolute path); never printed.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const RAW = path.join(here, 'raw');
fs.mkdirSync(RAW, { recursive: true });
const MODEL = 'gpt-image-2.5-sunburst', SIZE = '1024x1024', QUALITY = 'low';

export const ICONS = [
  ['furniture', 'an ornate carved wooden armchair with a red velvet cushion'],
  ['decor', 'a framed landscape painting in a thick gold frame'],
  ['tool', 'a steel hammer crossed over a wrench with wooden handles'],
  ['literature', 'a thick closed book with a blue leather cover, gold corners and a red ribbon bookmark'],
  ['baubles', 'a gold ring set with a large cut blue gem, with a small sparkle'],
  ['restraint', 'a pair of dark iron shackles joined by a short chain'],
  ['equipment', 'a steel breastplate with gold trim and brown leather straps'],
  ['provision', 'a wicker basket holding a round loaf of bread, a wedge of yellow cheese and a red apple'],
  ['relic', 'an ornate antique golden urn with two handles and a glowing teal gem set in its front'],
];

export const promptFor = icons => `Use: nine separate game icons for a fantasy colony-management game: the kinds of relics (treasured objects) a building or a mercenary can hold. They are shown small (about 20 to 40 px) on an item slot, so each must read at a glance.
Layout: exactly nine separate icons arranged in an even 3x3 grid, each centred in its own equal third of the image, with clear empty space between them so none touch. Reading order, left to right, top to bottom.
Every icon: one flat solid pure magenta (#FF00FF) background, the same everywhere, with no shadow on it; one bold object (or a tight group of at most three) centred and filling about 70% of its third, thick dark outline, simple chunky shapes, strong silhouette, distinct colours from the other icons, no ground, no tiny details, no text.
${icons.map(([, d], i) => `Icon ${i + 1}: ${d}.`).join('\n')}
Style: clean modern game icon illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.`;

const envFile = '/home/irvan/airaider/.env';
const env = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8') : '';
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const redact = s => String(s).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…');
// The sync price at the published rates (text in $5, image in $8, image out $30 per 1M).
const price = u => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };

if (import.meta.url === `file://${process.argv[1]}`) {
  if (!KEY) { console.error('No OPENAI_API_KEY.'); process.exit(1); }
  const tag = process.argv[2] ?? 'a';
  const prompt = promptFor(ICONS);
  fs.mkdirSync(path.join(here, 'prompts'), { recursive: true });
  fs.writeFileSync(path.join(here, 'prompts', `prompt-${tag}.txt`), prompt);
  const t0 = Date.now();
  const r = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: MODEL, prompt, size: SIZE, quality: QUALITY, n: 1, output_format: 'png' }),
  });
  const t = await r.text();
  const secs = (Date.now() - t0) / 1000;
  const body = r.ok ? JSON.parse(t) : null, u = body?.usage;
  const cost = price(u);
  const costFile = path.join(here, 'cost.json');
  const log = fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
  log.push({ at: new Date().toISOString(), sheet: tag, model: MODEL, size: SIZE, quality: QUALITY, api: 'sync', status: r.status, usage: u ?? null, cost: +cost.toFixed(5), seconds: +secs.toFixed(1), ok: !!body?.data });
  fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
  if (!body?.data) { console.error('no image', r.status, redact(t.slice(0, 400))); process.exit(2); }
  const png = path.join(RAW, `sheet-${tag}.png`), out = path.join(RAW, `icons-${tag}`);
  fs.writeFileSync(png, Buffer.from(body.data[0].b64_json, 'base64'));
  fs.mkdirSync(out, { recursive: true });
  const f = spawnSync('python3', [path.join(here, 'cut.py'), png, out, ICONS.map(([n]) => n).join(',')]);
  console.log('saved', tag, 'out', u?.output_tokens, '$' + cost.toFixed(5), secs.toFixed(1) + 's', f.status === 0 ? 'cut ok' : 'cut FAIL ' + String(f.stderr).slice(0, 300));
}
