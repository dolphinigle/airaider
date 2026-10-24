// D-0199: placeholder fight sprites, generated ONCE (an asset step, not a game call).
// node gen.mjs   → generates every sprite in list.tsv missing from public/sprites/, 2 at a time, then writes manifest.json.
// Needs OPENAI_API_KEY (from /home/irvan/airaider/.env). Model: gpt-image-1.5 (gpt-image-2 has no transparent background).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, '../../public/sprites');
const env = fs.readFileSync(path.resolve(here, '../../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const STYLE = 'A single full-body character sprite for a 2D side-view turn-based dungeon RPG, in the art style of Darkest Dungeon: heavy black ink outlines, gothic hand-painted look, muted desaturated colors, deep shadows, grim mood.';
const rows = fs.readFileSync(path.join(here, 'list.tsv'), 'utf8').trim().split('\n').map(l => { const [key, shape, face, desc] = l.split('\t'); return { key, shape, face, desc }; });
async function gen({ key, shape, face, desc }) {
  const file = path.join(out, key + '.png');
  if (fs.existsSync(file)) return;
  const dir = face === 'R' ? 'facing right (side view, three-quarter), as a hero on the left of the screen' : 'facing left (side view, three-quarter), as an enemy on the right of the screen';
  const prompt = `${STYLE} ${desc}, ${dir}. Whole body visible from head to feet, centered, feet near the bottom edge. Transparent background, no ground, no shadow, no text, no frame.`;
  const body = { model: 'gpt-image-1.5', prompt, size: shape === 'W' ? '1536x1024' : '1024x1536', background: 'transparent', quality: 'medium', n: 1 };
  const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY }, body: JSON.stringify(body) });
  const j = await r.json();
  if (!j.data) { console.error('FAIL', key, r.status, JSON.stringify(j).slice(0, 300)); return; }
  fs.writeFileSync(file, Buffer.from(j.data[0].b64_json, 'base64'));
  console.log('ok', key);
}
fs.mkdirSync(out, { recursive: true });
const queue = [...rows];
await Promise.all([0, 1].map(async () => { while (queue.length) await gen(queue.shift()); }));
const manifest = Object.fromEntries(rows.filter(r => fs.existsSync(path.join(out, r.key + '.png'))).map(r => [r.key, { file: r.key + '.png', faces: r.face === 'R' ? 'right' : 'left', wide: r.shape === 'W' }]));
fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log('DONE', Object.keys(manifest).length, 'sprites');
