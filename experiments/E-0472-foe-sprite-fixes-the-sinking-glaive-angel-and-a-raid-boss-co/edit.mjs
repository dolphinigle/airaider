// E-0472: one sprite frame repaired by images/edits (opaque, on magenta, medium). node edit.mjs <prompt.txt> <input.png> <out.png> <size>
import fs from 'node:fs';
const [promptFile, input, out, size] = process.argv.slice(2);
const key = /OPENAI_API_KEY=["']?([^\s"']+)/.exec(fs.readFileSync('/home/irvan/.airaider/openai.env', 'utf8'))[1];
const fd = new FormData();
for (const [k, v] of Object.entries({ model: 'gpt-image-2.5-sunburst', prompt: fs.readFileSync(promptFile, 'utf8'), size, quality: 'medium', background: 'opaque', output_format: 'png', n: '1' })) fd.append(k, v);
fd.append('image[]', new Blob([fs.readFileSync(input)], { type: 'image/png' }), 'image1.png');
const t0 = Date.now(), r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { authorization: `Bearer ${key}` }, body: fd }), j = await r.json();
if (!r.ok) { console.error(JSON.stringify(j).slice(0, 800)); process.exit(1); }
fs.writeFileSync(out, Buffer.from(j.data[0].b64_json, 'base64'));
fs.appendFileSync('cost.jsonl', JSON.stringify({ at: new Date().toISOString(), out, seconds: (Date.now() - t0) / 1000, usage: j.usage }) + '\n');
console.log('ok', out, JSON.stringify(j.usage));
