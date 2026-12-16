// The ten new backgrounds' trait icons (D-1103 point 1628; the designer: "you can use api to generate icons for these"): E-0384's icon prompt and
// style, the API's transparent background, gpt-image-2.5-sunburst at MEDIUM (D-1203), 1024x1024, direct. Cut by E-0384's cut-alpha.py.
//   node gen.mjs <a|b> [--dry]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = 'gpt-image-2.5-sunburst', SIZE = '1024x1024', QUALITY = 'medium';
const A = [
  ['fighter', 'a pair of red boxing-style leather hand wraps around a raised clenched fist.'],
  ['jailer', 'a big iron ring with three chunky silver keys.'],
  ['nomad', 'a round tan felt tent (a yurt) with a red door and a red pattern band.'],
  ['wanderer', 'a wooden walking stick with a red cloth bundle tied to its end.'],
  ['engineer', 'a big brass gear with a pair of steel drawing compasses in front of it.'],
  ['tailor', 'a pair of open silver scissors over a spool of bright blue thread.'],
  ['attendant', 'a round silver serving tray with a steaming white teapot on it.'],
  ['scientist', 'a brass telescope on a small wooden tripod, pointing up, with one yellow star.'],
  ['official', 'a rolled parchment with a big red wax seal and a purple ribbon.'],
];
const B = [
  ['artist', 'a wooden painter\'s palette with blobs of bright paint and one brush.'],
  ['fighter#2', 'two crossed wooden practice clubs with red grips.'],
  ['wanderer#2', 'a worn brown leather travel boot with a green leaf stuck to it.'],
  ['attendant#2', 'a shiny brass hand bell with a black wooden handle.'],
];
const NUM = { 9: ['nine', '3x3', 'third'], 4: ['four', '2x2', 'quarter'] };
const prompt = xs => { const [n, grid, part] = NUM[xs.length]; return `Use: ${n} separate game icons for a fantasy colony-management game: the walks of life a mercenary can come from. They are shown small (about 20 to 40 px) beside numbers, so each must read at a glance.
Layout: exactly ${n} separate icons arranged in an even ${grid} grid, each centred in its own equal ${part} of the image, with clear empty space between them so none touch. Reading order, left to right, top to bottom.
Every icon: one bold object (or a tight group of at most three) centred and filling about 70% of its ${part}, thick dark outline, simple chunky shapes, strong silhouette, no ground, no badge or frame, no tiny details, no text.
${xs.map(([, l], i) => `Icon ${i + 1}: ${l}`).join('\n')}
Style: clean modern game icon illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.
Background: fully transparent everywhere around and between the icons, with no shadow on it.`; };
const SHEETS = { a: [() => prompt(A), true], b: [() => prompt(B), true] };

function key() {
  if (process.env.OPENAI_API_KEY) return process.env.OPENAI_API_KEY;
  for (const f of [path.join(os.homedir(), 'airaider/.env'), path.join(os.homedir(), '.airaider/openai.env')]) {
    const m = fs.existsSync(f) && fs.readFileSync(f, 'utf8').match(/^OPENAI_API_KEY=(.*)$/m);
    if (m) return m[1].trim().replace(/^["']|["']$/g, '');
  }
  return null;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const name = process.argv[2], sheet = SHEETS[name];
  if (!sheet) { console.error('usage: node gen.mjs <sheet> [--dry]'); process.exit(1); }
  const [mk, transparent] = sheet, p = mk();
  if (process.argv.includes('--dry')) { console.log(p, `\n\n[${p.split(/\s+/).length} words]`); process.exit(0); }
  const KEY = key();
  if (!KEY) { console.error('No OPENAI_API_KEY found.'); process.exit(1); }
  const redact = s => String(s).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…');
  fs.mkdirSync(path.join(here, 'raw'), { recursive: true }); fs.mkdirSync(path.join(here, 'prompts'), { recursive: true });
  fs.writeFileSync(path.join(here, 'prompts', `${name}.txt`), p);
  const body = { model: MODEL, prompt: p, size: SIZE, quality: QUALITY, n: 1, output_format: 'png', ...(transparent ? { background: 'transparent' } : {}) };
  const t0 = Date.now(); let r, j;
  try {
    r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY }, body: JSON.stringify(body) });
    j = await r.json();
  } catch (e) { j = { error: { message: e.message } }; }
  const u = j?.usage, cost = u ? (u.input_tokens * 5 + u.output_tokens * 30) / 1e6 : 0;
  const rec = { at: new Date().toISOString(), sheet: name, model: MODEL, size: SIZE, quality: QUALITY, background: body.background ?? 'auto', status: r?.status ?? null,
    in: u?.input_tokens ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data };
  if (!j?.data) rec.error = redact(j?.error?.message ?? JSON.stringify(j).slice(0, 200));
  const costFile = path.join(here, 'cost.json'), log = fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
  log.push(rec); fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
  if (!j?.data) { console.error('FAIL', rec); process.exit(1); }
  fs.writeFileSync(path.join(here, 'raw', `${name}.png`), Buffer.from(j.data[0].b64_json, 'base64'));
  console.log('ok', JSON.stringify(rec));
}
