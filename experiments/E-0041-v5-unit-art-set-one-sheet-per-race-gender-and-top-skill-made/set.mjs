// E-0041: generates the whole fixed art set from specs/*.json (designer, 2026-11-02: "go ahead and generate image for all"), gpt-image-2 low (D-0209).
// One sheet per race x gender x top skill, keyed the way the game looks it up: raw/set/<race>-<gender>/<skill>.png; foes: raw/set/foes/<name>.png.
// Resumable: a sheet already on disk is skipped. Moderation blocks are retried; a sheet that still fails is listed in raw/set/manifest.json.
//   node set.mjs [concurrency=4]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { subject } from './units.mjs';
import { sheet, foeSheet } from './prompt.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const OUT = path.join(here, 'raw', 'set');
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const jobs = fs.readdirSync(path.join(here, 'specs')).filter(f => f.endsWith('.json')).flatMap(f => {
  const group = f.replace('.json', ''), foe = group === 'foes';
  return JSON.parse(fs.readFileSync(path.join(here, 'specs', f), 'utf8')).map(sp => ({
    group, sp, file: path.join(OUT, group, (foe ? slug(sp.name) : slug(sp.skill)) + '.png'),
    prompt: foe ? foeSheet({ who: subject(sp), ...sp.poses }) : sheet({ who: subject(sp), furry: sp.furry, posture: sp.posture, race: sp.race, gender: sp.gender, foe, ...sp.poses }),
  }));
});
const manPath = path.join(OUT, 'manifest.json');
fs.mkdirSync(OUT, { recursive: true });
const man = fs.existsSync(manPath) ? JSON.parse(fs.readFileSync(manPath, 'utf8')) : { cost: 0, done: {}, failed: {} };
const save = () => fs.writeFileSync(manPath, JSON.stringify(man, null, 1));
async function one(j) {
  if (fs.existsSync(j.file)) return;
  fs.mkdirSync(path.dirname(j.file), { recursive: true });
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
        body: JSON.stringify({ model: 'gpt-image-2', prompt: j.prompt, size: '2048x1024', quality: 'low', n: 1 }) });
      const d = await r.json();
      if (d.data) {
        fs.writeFileSync(j.file, Buffer.from(d.data[0].b64_json, 'base64'));
        const c = (d.usage.input_tokens * 5 + d.usage.output_tokens * 30) / 1e6;
        man.cost += c; man.done[path.relative(OUT, j.file)] = { name: j.sp.name, cost: +c.toFixed(4), attempt }; delete man.failed[path.relative(OUT, j.file)]; save();
        console.log('ok', path.relative(OUT, j.file), 'try', attempt, 'total $' + man.cost.toFixed(3));
        return;
      }
      man.failed[path.relative(OUT, j.file)] = { name: j.sp.name, status: r.status, error: String(d.error?.code || d.error?.message || '').slice(0, 120) }; save();
      console.log('fail', path.relative(OUT, j.file), r.status, d.error?.code, 'try', attempt);
      if (r.status !== 400 && r.status !== 429 && r.status < 500) return;
    } catch (e) { console.log('error', path.relative(OUT, j.file), e.message, 'try', attempt); }
    await new Promise(res => setTimeout(res, 3000 * attempt));
  }
}
const N = +process.argv[2] || 4;
let next = 0;
await Promise.all(Array.from({ length: N }, async () => { while (next < jobs.length) await one(jobs[next++]); }));
console.log('done', Object.keys(man.done).length, 'of', jobs.length, 'failed', Object.keys(man.failed).length, 'cost $' + man.cost.toFixed(3));
