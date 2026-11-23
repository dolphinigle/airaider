import fs from 'node:fs';
const env = fs.readFileSync('/home/irvan/airaider/.env', 'utf8');
const KEY = env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
const prompt = fs.readFileSync(process.argv[2], 'utf8');
const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
  body: JSON.stringify({ model: 'gpt-image-2.5-sunburst', prompt, size: process.argv[4] || '1536x1536', quality: 'medium', n: 1, background: 'transparent', output_format: 'png' }) });
const t = await r.text();
if (!r.ok) { console.log('fail', r.status, t.slice(0, 400).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')); process.exit(1); }
const j = JSON.parse(t); fs.writeFileSync(process.argv[3], Buffer.from(j.data[0].b64_json, 'base64'));
const u = j.usage, imgIn = u?.input_tokens_details?.image_tokens || 0, c = ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6;
const log = JSON.parse(fs.readFileSync('cost.json', 'utf8')); log.push({ at: new Date().toISOString(), round: 'slice', tag: process.argv[3], quality: 'medium', direct: true, usage: u, cost: +c.toFixed(5) }); fs.writeFileSync('cost.json', JSON.stringify(log, null, 1));
console.log('ok $' + c.toFixed(4));
