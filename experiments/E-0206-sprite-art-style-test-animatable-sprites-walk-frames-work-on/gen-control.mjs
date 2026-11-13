// E-0206 control (designer, 2026-11-13: "are you sure the prompts are the same? because even for the splash only one, the two looks
// very different?"): E-0041's exact sheet prompt, its exact settings (gpt-image-2, 2048x1024, low, generations), for the two mercs:
// the version that drew today's sheets (wolf: commit d5984212, alchemist: a7e8b978) and the current version (specs rewritten 11-04).
// Prompts are frozen in prompts-e41/ (rebuilt from git by node <scratch>/p.mjs; see README).   node gen-control.mjs <file in prompts-e41>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const name = process.argv[2], p = fs.readFileSync(path.join(here, 'prompts-e41', name), 'utf8'), tag = 'ctl-' + name.replace('.txt', ''), t0 = Date.now();
const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
  body: JSON.stringify({ model: 'gpt-image-2', prompt: p, size: '2048x1024', quality: 'low', n: 1 }) });
const j = await r.json(); const u = j?.usage, cost = u ? (u.input_tokens * 5 + u.output_tokens * 30) / 1e6 : 0;
const costFile = path.join(here, 'cost.json'); const log = JSON.parse(fs.readFileSync(costFile, 'utf8'));
log.push({ at: new Date().toISOString(), tag, size: '2048x1024', quality: 'low', status: r.status, in: u?.input_tokens ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data });
fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
if (!j.data) { console.error('FAIL', tag, r.status, JSON.stringify(j).slice(0, 300).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', tag + '.png'), Buffer.from(j.data[0].b64_json, 'base64'));
console.log('ok', tag, 'in', u.input_tokens, 'out', u.output_tokens, '$' + cost.toFixed(4));
