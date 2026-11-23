// E-0398 image runner: direct calls (a trial, D-0587), gpt-image-2.5-sunburst, medium, text only. Logs cost.json; stops before any
// call that would take the run's total past the cap (D-1103 point 200: $2 for Claude's own spend; this demo is planned at well under $1).
//   node gen.mjs <id ...|all>      -> raw/<id>.png
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { IMAGES } from './prompts.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = 'gpt-image-2.5-sunburst', Q = 'medium', SIZE = process.env.SIZE || '1824x1024', CAP = 1.0;
const env = fs.readFileSync('/home/irvan/airaider/.env', 'utf8');
const KEY = env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
const ids0 = process.argv.slice(2), ids = ids0[0] === 'all' ? Object.keys(IMAGES) : ids0;
for (const id of ids) if (!IMAGES[id]) { console.error('unknown id', id); process.exit(1); }
const dir = path.join(here, 'raw'); fs.mkdirSync(dir, { recursive: true });
const costFile = path.join(here, 'cost.json');
const readLog = () => JSON.parse(fs.existsSync(costFile) ? fs.readFileSync(costFile, 'utf8') : '[]');
const spent = () => readLog().reduce((a, e) => a + (e.cost || 0), 0);
const price = u => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };
const one = async id => {
  if (fs.existsSync(path.join(dir, id + '.png'))) { console.log('have', id); return; }
  if (spent() > CAP - 0.06) { console.log('cap: skipping', id, 'spent $' + spent().toFixed(3)); return; }
  const r = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST', headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: MODEL, prompt: IMAGES[id], size: SIZE, quality: Q, n: 1 }),
  });
  const t = await r.text();
  if (!r.ok) { console.log('fail', id, r.status, t.slice(0, 300).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')); return; }
  const j = JSON.parse(t);
  fs.writeFileSync(path.join(dir, id + '.png'), Buffer.from(j.data[0].b64_json, 'base64'));
  const log = readLog(); log.push({ at: new Date().toISOString(), tag: id, size: SIZE, quality: Q, direct: true, usage: j.usage ?? null, cost: +price(j.usage).toFixed(5) }); fs.writeFileSync(costFile, JSON.stringify(log, null, 1));
  console.log('ok', id, '$' + price(j.usage).toFixed(4));
};
const queue = [...ids];
await Promise.all([0, 1, 2].map(async () => { while (queue.length) await one(queue.shift()); }));
console.log('total $' + spent().toFixed(4));
