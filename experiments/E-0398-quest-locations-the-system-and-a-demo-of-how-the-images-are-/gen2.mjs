// E-0398 round 2 runner: direct image edits (inputs: the mercs' style strip for the anime style; room 1 of the location for rooms 2-4).
// gpt-image-2.5-sunburst, medium, 1824 x 1024. Logs cost.json beside round 1; stops at a $1 total for this experiment (point 200: $2).
//   node gen2.mjs            -> raw2/<style>-<room>.png, room 1 of each location and style first, then the rest
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOCS, prompt } from './prompts2.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = 'gpt-image-2.5-sunburst', Q = 'medium', SIZE = '1824x1024', CAP = 1.0;
const STYLE_PNG = path.join(here, '../E-0393-enemy-sprite-sheets-third-layout-narrow-corpse-pile-battle-c/style-ref.png');
const env = fs.readFileSync('/home/irvan/airaider/.env', 'utf8');
const KEY = env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
const dir = path.join(here, 'raw2'); fs.mkdirSync(dir, { recursive: true });
const costFile = path.join(here, 'cost.json');
const readLog = () => JSON.parse(fs.existsSync(costFile) ? fs.readFileSync(costFile, 'utf8') : '[]');
const spent = () => readLog().reduce((a, e) => a + (e.cost || 0), 0);
const price = u => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };
const one = async (loc, i, style) => {
  const id = `${style}-${LOCS[loc].rooms[i][0]}`, out = path.join(dir, id + '.png');
  if (fs.existsSync(out)) { console.log('have', id); return; }
  if (spent() > CAP - 0.05) { console.log('cap: skipping', id); return; }
  if (i > 0 && !fs.existsSync(path.join(dir, `${style}-${LOCS[loc].rooms[0][0]}.png`))) { console.log('no room 1 yet: skipping', id); return; }
  const fd = new FormData();
  fd.append('model', MODEL); fd.append('prompt', prompt(loc, i, style)); fd.append('size', SIZE); fd.append('quality', Q);
  if (style === 'anime') fd.append('image[]', new Blob([fs.readFileSync(STYLE_PNG)], { type: 'image/png' }), 'style.png');
  if (i > 0 && fs.existsSync(path.join(dir, `${style}-${LOCS[loc].rooms[0][0]}.png`))) fd.append('image[]', new Blob([fs.readFileSync(path.join(dir, `${style}-${LOCS[loc].rooms[0][0]}.png`))], { type: 'image/png' }), 'room1.png');
  fs.writeFileSync(path.join(dir, id + '-prompt.txt'), prompt(loc, i, style));
  const hasImg = style === 'anime' || i > 0;
  const r = hasImg ? await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd })
    : await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: MODEL, prompt: prompt(loc, i, style), size: SIZE, quality: Q, n: 1 }) });
  const t = await r.text();
  if (!r.ok) { console.log('fail', id, r.status, t.slice(0, 300).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')); return; }
  const j = JSON.parse(t);
  fs.writeFileSync(out, Buffer.from(j.data[0].b64_json, 'base64'));
  const log = readLog(); log.push({ at: new Date().toISOString(), round: 2, tag: id, size: SIZE, quality: Q, direct: true, usage: j.usage ?? null, cost: +price(j.usage).toFixed(5) }); fs.writeFileSync(costFile, JSON.stringify(log, null, 1));
  console.log('ok', id, '$' + price(j.usage).toFixed(4));
};
const pool = async jobs => { const q = [...jobs]; await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const [l, i, s] = q.shift(); await one(l, i, s); } })); };
const STYLES = ['anime', 'film'], L = Object.keys(LOCS);
await pool(L.flatMap(l => STYLES.map(s => [l, 0, s])));
await pool(L.flatMap(l => STYLES.flatMap(s => [1, 2, 3].map(i => [l, i, s]))));
console.log('total $' + spent().toFixed(4));
