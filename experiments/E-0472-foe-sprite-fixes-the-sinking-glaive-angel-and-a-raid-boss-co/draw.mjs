// E-0472: one foe sheet redraw on the direct API (images/edits), opaque on the magenta foe template (D-1245), medium.
// node draw.mjs <prompt.txt> <out.png>
import fs from 'node:fs';
const [promptFile, out] = process.argv.slice(2);
const env = fs.readFileSync('/home/irvan/.airaider/openai.env', 'utf8');
const key = /OPENAI_API_KEY=["']?([^\s"']+)/.exec(env)[1];
const fd = new FormData();
for (const [k, v] of Object.entries({ model: 'gpt-image-2.5-sunburst', prompt: fs.readFileSync(promptFile, 'utf8'), size: '1280x1008', quality: 'medium', background: 'opaque', output_format: 'png', n: '1' })) fd.append(k, v);
for (const [i, p] of ['t-foe-v76c-mag.png', '../E-0393-enemy-sprite-sheets-third-layout-narrow-corpse-pile-battle-c/style-ref.png'].entries())
  fd.append('image[]', new Blob([fs.readFileSync(p)], { type: 'image/png' }), `image${i + 1}.png`);
const t0 = Date.now();
const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { authorization: `Bearer ${key}` }, body: fd });
const j = await r.json();
if (!r.ok) { console.error(JSON.stringify(j).slice(0, 800)); process.exit(1); }
fs.writeFileSync(out, Buffer.from(j.data[0].b64_json, 'base64'));
fs.appendFileSync('cost.jsonl', JSON.stringify({ at: new Date().toISOString(), out, seconds: (Date.now() - t0) / 1000, usage: j.usage }) + '\n');
console.log('ok', out, JSON.stringify(j.usage));
