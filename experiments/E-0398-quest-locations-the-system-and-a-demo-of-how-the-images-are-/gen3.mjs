// E-0398 version 25, the vertical slice (D-1103 points 230-231): the trial LOCATION's 12 rooms and its curio sheets, direct (a trial).
// gpt-image-2.5-sunburst, medium. Rooms 1824 x 1024, room 1 by text, rooms 2-12 with room 1 as the input image (round 2's method).
// Curio sheets 1536 x 1536, two curios a sheet, both states (point 231). Logs cost.json; stops at $1.20 this run.
//   node gen3.mjs rooms | curios
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { roomPrompt, curioSheetPrompt } from './prompts3.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = 'gpt-image-2.5-sunburst', Q = 'medium', RUN_CAP = 1.2;
const env = fs.readFileSync('/home/irvan/airaider/.env', 'utf8');
const KEY = env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
const LOCF = path.join(here, process.env.LOC || 'curios/out/wilderness/bandits.json'); // point 239: any LOCATION
const STYLE_PNG = path.join(here, '../E-0393-enemy-sprite-sheets-third-layout-narrow-corpse-pile-battle-c/style-ref.png'); // the sprites' style (point 233)
const loc = JSON.parse(fs.readFileSync(LOCF, 'utf8'));
const inp = JSON.parse(fs.readFileSync(path.join(here, 'curios/input.json'), 'utf8'))[loc.locationType].find((x) => x.enemy === loc.enemy);
const dir = path.join(here, process.env.OUT || 'slice/raw-b'); fs.mkdirSync(dir, { recursive: true }); // round B: text-only rooms, transparent curio sheets
const costFile = path.join(here, 'cost.json');
const readLog = () => JSON.parse(fs.existsSync(costFile) ? fs.readFileSync(costFile, 'utf8') : '[]');
let runSpent = 0;
const price = (u) => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function draw(id, prompt, size, inputPng) {
  const out = path.join(dir, id + '.png');
  if (fs.existsSync(out)) { console.log('have', id); return; }
  if (runSpent > RUN_CAP - 0.05) { console.log('cap: skipping', id); return; }
  fs.writeFileSync(path.join(dir, id + '-prompt.txt'), prompt);
  let r;
  if (inputPng) {
    const fd = new FormData();
    fd.append('model', MODEL); fd.append('prompt', prompt); fd.append('size', size); fd.append('quality', Q);
    fd.append('image[]', new Blob([fs.readFileSync(inputPng)], { type: 'image/png' }), 'ref.png');
    if (size === '1536x1536') { fd.append('background', 'transparent'); fd.append('output_format', 'png'); }
    r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd });
  } else {
    r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: MODEL, prompt, size, quality: Q, n: 1, ...(size === '1536x1536' ? { background: 'transparent', output_format: 'png' } : {}) }) });
  }
  const t = await r.text();
  if (!r.ok) { console.log('fail', id, r.status, t.slice(0, 300).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')); return; }
  const j = JSON.parse(t);
  fs.writeFileSync(out, Buffer.from(j.data[0].b64_json, 'base64'));
  const c = +price(j.usage).toFixed(5); runSpent += c;
  const log = readLog(); log.push({ at: new Date().toISOString(), round: 'slice', tag: id, size, quality: Q, direct: true, usage: j.usage ?? null, cost: c });
  fs.writeFileSync(costFile, JSON.stringify(log, null, 1));
  console.log('ok', id, '$' + c.toFixed(4));
}
const pool = async (jobs, n = 4) => { const q = [...jobs]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await q.shift()(); })); };

const what = process.argv[2];
if (what === 'rooms') {
  const id = (r) => 'room-' + slug(r.name), first = path.join(dir, id(loc.rooms[0]) + '.png');
  await pool(loc.rooms.map((r, i) => () => draw(id(r), roomPrompt(loc, r, i === 0, inp.signs, inp.line, i), '1824x1024')));
}
if (what === 'curios') {
  const cs = loc.curios, pairs = [];
  for (let i = 0; i < cs.length; i += 2) pairs.push([cs[i], cs[i + 1] || null]);
  fs.writeFileSync(path.join(dir, 'sheets.json'), JSON.stringify(pairs.map(([a, b]) => ({ id: 'sheet-' + slug(a.name), top: a.name, bottom: b ? b.name : null })), null, 1));
  await pool(pairs.map(([a, b]) => () => draw('sheet-' + slug(a.name), curioSheetPrompt(a, b, loc.locationType), '1536x1536', STYLE_PNG)));
}
console.log('this run $' + runSpent.toFixed(4));
