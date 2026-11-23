// E-0398 v29: one curio sheet with the sprites' style strip as the input image, transparent (gen3's curio settings, for a single redraw)
import fs from 'node:fs';
const env = fs.readFileSync('/home/irvan/airaider/.env', 'utf8');
const KEY = env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
const [promptFile, out] = process.argv.slice(2);
const fd = new FormData();
fd.append('model', 'gpt-image-2.5-sunburst'); fd.append('prompt', fs.readFileSync(promptFile, 'utf8')); fd.append('size', '1536x1536'); fd.append('quality', 'medium');
fd.append('background', 'transparent'); fd.append('output_format', 'png');
fd.append('image[]', new Blob([fs.readFileSync('../E-0393-enemy-sprite-sheets-third-layout-narrow-corpse-pile-battle-c/style-ref.png')], { type: 'image/png' }), 'ref.png');
const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd });
const t = await r.text(); if (!r.ok) { console.log('fail', r.status, t.slice(0, 300).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')); process.exit(1); }
const j = JSON.parse(t); fs.writeFileSync(out, Buffer.from(j.data[0].b64_json, 'base64'));
const u = j.usage, imgIn = u?.input_tokens_details?.image_tokens || 0, c = ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6;
const log = JSON.parse(fs.readFileSync('cost.json', 'utf8')); log.push({ at: new Date().toISOString(), round: 'slice', tag: out, quality: 'medium', direct: true, usage: u, cost: +c.toFixed(5) }); fs.writeFileSync('cost.json', JSON.stringify(log, null, 1));
console.log('ok $' + c.toFixed(4));
